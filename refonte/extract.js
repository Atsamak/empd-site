// Decode original public files locally. Callers decide whether and where to translate the text.
const T=(fr,en)=>window.schoolLocale.translate(fr,en)
const ocrCodes={fr:'fra',en:'eng',de:'deu',es:'spa',zh:'chi_sim',tr:'tur',pt:'por',ru:'rus',ar:'ara',it:'ita',sw:'swa'}
export async function readCaptions(file){
 if(file.size>1500000)throw Error('size')
 const raw=(await file.text()).replace(/^\uFEFF/,'')
 if(!raw.trim())throw Error('empty')
 if(/\.txt$/i.test(file.name))return {text:raw.trim()}
 const secs=t=>t.replace(',','.').split(':').reduce((n,v)=>60*n+Number(v),0)
 const chunks=[]
 for(const block of raw.replace(/\r/g,'').split(/\n\s*\n/)){
  const lines=block.split('\n')
  const i=lines.findIndex(l=>l.includes('-->'))
  if(i<0)continue
  const m=lines[i].match(/([\d:]+[.,]\d+)\s*-->\s*([\d:]+[.,]\d+)/)
  if(!m)continue
  const start=secs(m[1]),end=secs(m[2])
  const text=lines.slice(i+1).join(' ').replace(/<[^>]*>/g,'').trim()
  if(text&&Number.isFinite(start)&&Number.isFinite(end)&&end>start)chunks.push({text,start,end})
 }
 if(!chunks.length)throw Error('empty')
 return {text:chunks.map(c=>c.text).join('\n'),chunks}
}
async function fileFor(input,signal){
 if(input instanceof Blob){
  if(!input.size)throw Error('empty')
  if(input.size>157286400)throw Error('size')
  return input
 }
 const u=new URL(input)
 if(u.protocol!=='https:')throw Error('scheme')
 const r=await fetch(u,{signal,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{throw Error('file')})
 if(!r.ok||Number(r.headers.get('content-length'))>52428800)throw Error('file')
 const result=await r.blob()
 if(result.size>52428800)throw Error('size')
 return result
}
let activeSpeech,idleSpeech
function stopSpeech(){
 clearTimeout(idleSpeech)
 activeSpeech?.terminate();activeSpeech=null
}
function fallbackDecode(bytes,ext,signal,progress){
 const worker=new Worker('/unpack.js',{type:'module'})
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>end('codec'),180000)
  const end=(err,out)=>{
   clearTimeout(timer);worker.terminate()
   signal.removeEventListener('abort',cancel)
   if(err)reject(Error(err));else resolve(out)
  }
  const cancel=()=>end('cancel')
  if(signal.aborted)return cancel()
  signal.addEventListener('abort',cancel,{once:true})
  worker.onmessage=({data})=>{
   if(data.progress!=null)progress('Audio · '+data.progress+' %')
   if(data.error||data.pcm)end(data.error,data.pcm)
  }
  worker.onerror=()=>end('codec')
  worker.postMessage({bytes,ext},[bytes])
 })
}
async function decode(blob,signal,progress){
 const bytes=await blob.arrayBuffer()
 signal.throwIfAborted()
 try{
  const ctx=new OfflineAudioContext(1,1,16000)
  const data=await ctx.decodeAudioData(bytes)
  const pcm=new Float32Array(data.length)
  for(let c=0;c<data.numberOfChannels;c++){
   const channel=data.getChannelData(c)
   for(let i=0;i<pcm.length;i++)pcm[i]+=channel[i]/data.numberOfChannels
  }
  if(!pcm.length)throw Error('codec')
  return pcm
 }catch{
  signal.throwIfAborted()
  progress(T('Conversion audio…','Converting audio…'))
  return fallbackDecode(bytes.byteLength?bytes:await blob.arrayBuffer(),blob.name?.split('.').pop()||blob.type.split('/')[1],signal,progress)
 }
}
async function listen(blob,code,signal,progress,partial){
 progress(T('Préparation de l’audio…','Preparing audio…'))
 // Overlap model setup and decoding. Avoid simultaneous large downloads on metered devices.
 clearTimeout(idleSpeech)
 const worker=activeSpeech??=new Worker('/transcribe.js',{type:'module'})
 const cancelLoad=()=>stopSpeech()
 signal.addEventListener('abort',cancelLoad,{once:true})
 let loadError=false,pcm
 worker.onerror=()=>{loadError=true}
 try{
  if(!navigator.connection?.saveData&&blob.size<30000000)worker.postMessage({prepare:true})
  pcm=await decode(blob,signal,progress)
 }catch(e){stopSpeech();throw e}
 finally{signal.removeEventListener('abort',cancelLoad)}
 if(loadError){stopSpeech();throw Error('model')}
 signal.throwIfAborted()
 if(pcm.length>16000*5400){stopSpeech();throw Error('duration')}
 let nonzero=false
 for(let i=0;i<pcm.length;i+=4)if(Math.abs(pcm[i])>.0005){nonzero=true;break}
 if(!nonzero){stopSpeech();throw Error('track')}
 progress(T('Préparation de la transcription…','Preparing transcription…'))
 const chunks=[]
 return new Promise((resolve,reject)=>{
  let timer
  const touch=()=>{clearTimeout(timer);timer=setTimeout(()=>finish('model'),180000)}
  const cancel=()=>finish('cancel')
  const finish=error=>{
   clearTimeout(timer);signal.removeEventListener('abort',cancel)
   worker.onerror=worker.onmessage=null
   if(error){stopSpeech();reject(Error(error));return}
   idleSpeech=setTimeout(stopSpeech,120000)
   const text=chunks.map(c=>c.text).join('\n')
   if(!text.trim())reject(Error('speech'))
   else resolve({text,chunks})
  }
  signal.addEventListener('abort',cancel,{once:true})
  worker.onerror=()=>finish('model')
  worker.onmessage=({data})=>{
   touch()
   if(data.error)return finish(data.error)
   if(data.chunk){
    chunks.push(...data.chunk)
    partial?.(data.chunk)
   }
   if(data.progress)progress(data.progress)
   if(data.done)finish()
  }
  touch()
  worker.postMessage({pcm,code},[pcm.buffer])
 })
}
let reader,readerCode,ocrIdle
function release(){
 clearTimeout(ocrIdle);reader?.terminate();reader=null;readerCode=null
}
function recognition(code,signal,progress){
 const language=ocrCodes[code]||'fra'
 let timer
 const stop=()=>{clearTimeout(timer);release()}
 signal.addEventListener('abort',stop,{once:true})
 return {
  close(){
   clearTimeout(timer)
   signal.removeEventListener('abort',stop)
   if(reader)ocrIdle=setTimeout(release,60000)
  },
  async read(source){
   signal.throwIfAborted()
   clearTimeout(ocrIdle)
   if(readerCode!==language)release()
   try{
    if(!reader){
     progress(T('Chargement de la reconnaissance…','Loading text recognition…'))
     const mod=await import('tesseract.js')
     signal.throwIfAborted()
     const createWorker=mod.createWorker||mod.default.createWorker
     const path=location.origin+'/engines/ocr'
     const pending=createWorker(language,1,{
      workerPath:path+'/worker.min.js',corePath:path,langPath:path,workerBlobURL:false,
      errorHandler:()=>{},cachePath:'gswg-fast-v1'
     })
     let abandoned=false
     pending.then(w=>{if(abandoned||signal.aborted)w.terminate()}).catch(()=>{})
     const until=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('ocr')),55000)})
     try{
      const loaded=await Promise.race([pending,until])
      signal.throwIfAborted()
      reader=loaded;readerCode=language
     }catch(err){abandoned=true;throw err}
     finally{clearTimeout(timer)}
    }
    signal.throwIfAborted()
    progress(T('Lecture du texte…','Reading text…'))
    const work=reader
    const result=await work.recognize(source)
    let text=result.data.text.trim()
    if(text.length<2||result.data.confidence<36){
     signal.throwIfAborted()
     await work.setParameters({tessedit_pageseg_mode:'11'})
     const retry=(await work.recognize(source)).data
     if(retry.text.trim()&&(!text||retry.confidence>=result.data.confidence))text=retry.text.trim()
     await work.setParameters({tessedit_pageseg_mode:'6'})
    }
    return text
   }catch{stop();throw Error('ocr')}
  }
 }
}
async function imageText(file,ocr,signal){
 const url=URL.createObjectURL(file)
 try{
  const image=new Image()
  image.src=url
  await image.decode().catch(()=>{throw Error('image')})
  signal.throwIfAborted()
  const size=Math.max(image.naturalWidth,image.naturalHeight)
  const factor=Math.min(2.5,Math.max(1200,Math.min(2900,size))/size)
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(image.naturalWidth*factor))
  canvas.height=Math.max(1,Math.round(image.naturalHeight*factor))
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.filter='grayscale(1) contrast(115%)'
  ctx.drawImage(image,0,0,canvas.width,canvas.height)
  const result=await ocr.read(canvas)
  canvas.width=canvas.height=0
  if(!/[\p{Letter}\p{Number}]/u.test(result))throw Error('noText')
  return result
 }finally{URL.revokeObjectURL(url)}
}
async function documentText(blob,signal,progress,ocr){
 const [pdf,worker]=await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'),import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')])
 signal.throwIfAborted()
 pdf.GlobalWorkerOptions.workerSrc=worker.default
 const task=pdf.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false,useSystemFonts:true})
 const destroy=()=>task.destroy()
 signal.addEventListener('abort',destroy,{once:true})
 try{
  const doc=await task.promise
  const pages=[]
  for(let n=1;n<=doc.numPages;n++){
   signal.throwIfAborted()
   progress('PDF · '+n+' / '+doc.numPages)
   const page=await doc.getPage(n)
   const content=await page.getTextContent()
   let text=content.items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join('').trim()
   if(!text){
    const canvas=document.createElement('canvas')
    const box=page.getViewport({scale:1})
    const viewport=page.getViewport({scale:Math.min(2,2100/Math.max(box.width,box.height))})
    canvas.width=viewport.width;canvas.height=viewport.height
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
    text=await ocr.read(canvas)
    canvas.width=canvas.height=0
   }
   pages.push(text)
   page.cleanup()
  }
  return pages.join('\n\n').trim()
 }finally{signal.removeEventListener('abort',destroy);await destroy()}
}
export async function extract(input,kind,code,cancel,progress,partial){
 const signal=AbortSignal.any([cancel,AbortSignal.timeout(['audio','video'].includes(kind)?7200000:1200000)])
 signal.throwIfAborted()
 const work=async()=>{
  const file=await fileFor(input,signal)
  if(kind==='audio'||kind==='video')return listen(file,code,signal,progress,partial)
  if(kind==='text'||kind==='captions')return readCaptions(file)
  const ocr=recognition(code,signal,progress)
  try{
   const text=kind==='pdf'?await documentText(file,signal,progress,ocr):await imageText(file,ocr,signal)
   if(!text)throw Error('noText')
   return {text}
  }finally{ocr.close()}
 }
 return Promise.race([work(),new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('cancel')),{once:true}))])
}
