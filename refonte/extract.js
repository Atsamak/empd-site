// Decode original public files locally. Callers decide whether and where to translate the text.
const T=(fr,en)=>window.schoolLocale.translate(fr,en)
const ocrCodes={fr:'fra',en:'eng',de:'deu',es:'spa',zh:'chi_sim',tr:'tur',pt:'por',ru:'rus'}
export async function readCaptions(file){
 if(file.size>1500000)throw Error('size')
 const raw=await file.text()
 const text=/\.txt$/i.test(file.name)?raw:raw.split(/\r?\n/).filter(s=>!s.includes('-->')&&!/^(?:WEBVTT|NOTE|STYLE|\d+\s*$)/.test(s)).join('\n').replace(/<[^>]*>/g,'').replace(/\n{2,}/g,'\n')
 if(!text.trim())throw Error('empty')
 return {text:text.trim()}
}
async function fileFor(input,signal){
 if(input instanceof Blob)return input
 const u=new URL(input)
 if(u.protocol!=='https:')throw Error('scheme')
 const r=await fetch(u,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok||Number(r.headers.get('content-length'))>52428800)throw Error('file')
 const result=await r.blob()
 if(result.size>52428800)throw Error('size')
 return result
}
async function listen(blob,code,signal,progress){
 progress(T('Transcription de la voix…','Transcribing speech…'))
 let decoded
 try{
  const ctx=new OfflineAudioContext(1,1,16000)
  decoded=await ctx.decodeAudioData(await blob.arrayBuffer())
 }catch{throw Error('codec')}
 signal.throwIfAborted()
 const pcm=new Float32Array(decoded.length)
 for(let c=0;c<decoded.numberOfChannels;c++){
  const channel=decoded.getChannelData(c)
  for(let i=0;i<pcm.length;i++)pcm[i]+=channel[i]/decoded.numberOfChannels
 }
 decoded=null
 const worker=new Worker('/transcribe.js',{type:'module'})
 const chunks=[]
 try{
  return await new Promise((resolve,reject)=>{
   const cancel=()=>reject(Error('cancel'))
   signal.addEventListener('abort',cancel,{once:true})
   worker.onerror=()=>reject(Error('model'))
   worker.onmessage=({data})=>{
    if(data.error)return reject(Error('model'))
    if(data.chunk)chunks.push(...data.chunk)
    if(data.progress)progress(data.progress)
    if(data.done){
     const text=chunks.map(c=>c.text).join(' ').trim()
     if(!text)reject(Error('empty'))
     else resolve({text,chunks})
    }
   }
   worker.postMessage({pcm,code},[pcm.buffer])
  })
 }finally{worker.terminate()}
}
function recognition(code,signal,progress){
 let worker
 const terminate=()=>worker?.terminate()
 signal.addEventListener('abort',terminate,{once:true})
 return {
  close(){terminate();signal.removeEventListener('abort',terminate)},
  async read(source){
   signal.throwIfAborted()
   if(!worker){
    const [ocrModule,{default:workerPath}]=await Promise.all([import('tesseract.js'),import('tesseract.js/dist/worker.min.js?url')])
    signal.throwIfAborted()
    const createWorker=ocrModule.createWorker||ocrModule.default.createWorker
    worker=await createWorker(ocrCodes[code]||'fra',1,{workerPath,logger:evt=>{if(!signal.aborted&&evt.status==='recognizing text')progress('OCR · '+Math.round(evt.progress*100)+' %')}})
   }
   if(signal.aborted){terminate();signal.throwIfAborted()}
   const result=await worker.recognize(source)
   return result.data.text.trim()
  }
 }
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
export async function extract(input,kind,code,cancel,progress){
 const signal=AbortSignal.any([cancel,AbortSignal.timeout(1200000)])
 signal.throwIfAborted()
 const work=async()=>{
  const file=await fileFor(input,signal)
  if(kind==='audio'||kind==='video')return listen(file,code,signal,progress)
  const ocr=recognition(code,signal,progress)
  try{
   const text=kind==='pdf'?await documentText(file,signal,progress,ocr):await ocr.read(file)
   if(!text)throw Error('empty')
   return {text}
  }finally{ocr.close()}
 }
 return Promise.race([work(),new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('cancel')),{once:true}))])
}
