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
 const lists=inputs.map(splitOnline)
 const work=lists.flatMap((parts,i)=>parts.map((v,j)=>({v,i,j}))).filter(x=>x.v.trim())
 let pos=0,done=0
 const lang=code=>code==='zh'?'zh-CN':code
 async function translateNext(){
  while(pos<work.length){
   const {v,i,j}=work[pos++]
   if(signal.aborted)throw Error('cancel')
   const key=[from,to,v.trim()].join('\0')
   let result=translatedCache.get(key)
   if(!result){
    const url=new URL('https://api.mymemory.translated.net/get')
    url.search=new URLSearchParams({q:v.trim(),langpair:lang(from)+'|'+lang(to)})
    const response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(12500)]),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
    if(!response.ok)throw Error('service')
    const data=await response.json()
    if(Number(data.responseStatus)!==200||data.quotaFinished||!data.responseData?.translatedText?.trim())throw Error('service')
    result=data.responseData.translatedText.replace(/&(#39|apos|quot|amp|lt|gt);/g,(_,id)=>({'#39':"'",apos:"'",quot:'"',amp:'&',lt:'<',gt:'>'})[id])
    if(/^MYMEMORY WARNING/i.test(result))throw Error('service')
    if(translatedCache.size>180)translatedCache.delete(translatedCache.keys().next().value)
    translatedCache.set(key,result)
   }
   lists[i][j]=v.match(/^\s*/)[0]+result.trim()+v.match(/\s*$/)[0]
   report(++done,work.length)
  }
 }
 await Promise.all(Array.from({length:Math.min(work.length,3)},translateNext))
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
   const steps=inputs.reduce((n,text)=>n+Math.max(1,Math.ceil(text.length/360)),0)
   const limit=automatic?9500:Math.min(300000,16500+Math.max(0,steps-3)*1200)
   return await deadline(onlineText(inputs,from,to,network.signal,progress),limit,signal)
  }catch{throw Error('service')}
  finally{abort();signal.removeEventListener('abort',abort)}
 }
 note(task.area,t('Chargement de la traduction…','Loading translation…'))
 const result=await workerCall(task,{action:'translate',from,to,inputs})
 if(!result.output?.length)throw Error()
 return result.output
}
