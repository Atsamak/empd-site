'use strict'
// The in-memory cache is cleared when the tab closes. No pasted text is stored on disk.
const translatedCache=new Map()
function deadline(promise,ms,signal){
 return new Promise((resolve,reject)=>{
  const abort=()=>finish(reject,Error('cancel'))
  const timer=setTimeout(()=>finish(reject,Error('timeout')),ms)
  function finish(fn,value){clearTimeout(timer);signal?.removeEventListener('abort',abort);fn(value)}
  if(signal?.aborted)abort()
  else signal?.addEventListener('abort',abort,{once:true})
  promise.then(value=>finish(resolve,value),error=>finish(reject,error))
 })
}
async function browserText(inputs,from,to,signal){
 if(from===to)return inputs
 const opts={sourceLanguage:from,targetLanguage:to}
 if(!window.Translator)return null
 const aborter=new AbortController()
 const stop=()=>aborter.abort()
 signal.addEventListener('abort',stop,{once:true})
 let engine
 try{
  if(await deadline(Translator.availability(opts),1000,signal)!=='available')return null
  engine=await deadline(Translator.create({...opts,signal:aborter.signal}),2200,signal)
  const all=[]
  for(const text of inputs){
   const pieces=text.match(/[\s\S]{1,1100}(?:\s|$)|[\s\S]{1,1100}/gu)||[]
   const lines=[]
   for(const part of pieces){
    if(signal.aborted)throw Error('cancel')
    lines.push(await deadline(engine.translate(part,{signal:aborter.signal}),6500,signal))
   }
   all.push(lines.join(' '))
  }
  return all.every(s=>s.trim())?all:null
 }catch{return null}
 finally{stop();engine?.destroy();signal.removeEventListener('abort',stop)}
}
function splitOnline(text){
 // Leave room below the service's 500-byte UTF-8 limit, including for Chinese.
 const encoder=new TextEncoder(),chunks=[]
 for(const line of text.split(/(\n+)/)){
  if(!line)continue
  if(/^\s+$/.test(line)){chunks.push(line);continue}
  let part=''
  for(const word of line.match(/[^\s。！？]+[.!?。！？]?\s*|[。！？]\s*|\s+/gu)||[]){
   if(encoder.encode(part+word).length>485){
    if(part)chunks.push(part)
    part=''
    for(const c of word){
     if(encoder.encode(part+c).length>485){chunks.push(part);part=''}
     part+=c
    }
   }else part+=word
  }
  if(part)chunks.push(part)
 }
 return chunks
}
async function onlineText(inputs,from,to,signal,report){
 const lists=inputs.map(splitOnline),jobs=new Map(),encoder=new TextEncoder()
 const lang=code=>code==='zh'?'zh-CN':code
 const groups=[]
 let done=0,pos=0
 // Deduplicate repetitions and send consecutive cues together, preserving each timestamp.
 lists.forEach((parts,i)=>parts.forEach((v,j)=>{
  const text=v.trim()
  if(!text)return
  const key=[from,to,text].join('\0')
  const assign=result=>{lists[i][j]=v.match(/^\s*/)[0]+result+v.match(/\s*$/)[0]}
  if(translatedCache.has(key))return assign(translatedCache.get(key))
  if(!jobs.has(key))jobs.set(key,{text,key,targets:[]})
  jobs.get(key).targets.push(assign)
 }))
 for(const entry of jobs.values()){
  let batch=groups.at(-1)
  const size=encoder.encode(entry.text).length
  if(!batch||batch.size+size+1>485||batch.entries.length===10){
   batch={size:0,entries:[]};groups.push(batch)
  }
  batch.entries.push(entry);batch.size+=size+1
 }
 async function request(entries){
  signal.throwIfAborted()
  const url=new URL('https://api.mymemory.translated.net/get')
  url.search=new URLSearchParams({q:entries.map(x=>x.text).join('\n'),langpair:lang(from)+'|'+lang(to)})
  const response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(12500)]),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
  if(!response.ok)throw Error('service')
  const data=await response.json()
  if(Number(data.responseStatus)!==200||data.quotaFinished||!data.responseData?.translatedText?.trim())throw Error('service')
  const result=data.responseData.translatedText.trim().replace(/&(#39|apos|quot|amp|lt|gt);/g,(_,id)=>({'#39':"'",apos:"'",quot:'"',amp:'&',lt:'<',gt:'>'})[id])
   .replace(/<\/?(?:g|x|ph|bpt|ept|it|mrk|bx|ex)\b[^>]{0,250}>/gi,'').trim()
  if(!result||/^(?:MYMEMORY WARNING|INVALID (?:SOURCE|TARGET|LANGUAGE)|UNSUPPORTED LANGUAGE)|IS NOT SUPPORTED|PLEASE (?:SELECT|USE) (?:A |TWO )?(?:VALID |DIFFERENT )?LANGUAGE/i.test(result))throw Error('service')
  const lines=entries.length===1?[result.replace(/\s*\n\s*/g,' ')]:result.split(/\n/).map(s=>s.trim()).filter(Boolean)
  // A service can merge or split lines. Never display an answer under the wrong cue.
  if(lines.length!==entries.length){
   for(const item of entries)await request([item])
   return
  }
  entries.forEach(({key,targets},i)=>{
   const value=lines[i]
   if(translatedCache.size>=450)translatedCache.delete(translatedCache.keys().next().value)
   translatedCache.set(key,value)
   targets.forEach(set=>set(value))
  })
  done+=entries.length;report(done,jobs.size)
 }
 async function translateNext(){
  while(pos<groups.length)await request(groups[pos++].entries)
 }
 await Promise.all(Array.from({length:Math.min(groups.length,3)},translateNext))
 return lists.map(parts=>parts.join(''))
}
async function translated(task,inputs,from,to,automatic){
 const signal=task.abort.signal
 const fixed=window.knownPassage?.(inputs,from,to)
 if(fixed)return fixed
 const ready=await browserText(inputs,from,to,signal)
 if(signal.aborted)throw Error('cancel')
 if(ready)return ready
 const local=task.area.querySelector('#privateMode')?.checked??(getPref('translate-mode','')==='local')
 if(local&&automatic)throw Error('local')
 if(!local){
  const network=new AbortController()
  const abort=()=>network.abort()
  signal.addEventListener('abort',abort,{once:true})
  try{
   const progress=(n,total)=>{if(!signal.aborted)note(task.area,t('Traduction','Translation')+' · '+n+' / '+total)}
   const steps=inputs.reduce((n,text)=>n+Math.max(1,Math.ceil(new TextEncoder().encode(text).length/360),Math.ceil(text.split('\n').length/8)),0)
   const limit=automatic?9500:Math.min(300000,16500+Math.max(0,steps-3)*2200)
   return await deadline(onlineText(inputs,from,to,network.signal,progress),limit,signal)
  }catch{throw Error('service')}
  finally{abort();signal.removeEventListener('abort',abort)}
 }
 note(task.area,t('Chargement de la traduction…','Loading translation…'))
 const result=await workerCall(task,{action:'translate',from,to,inputs})
 if(!result.output?.length)throw Error()
 return result.output
}
