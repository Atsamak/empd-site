// One model per worker, reused across files and languages while this studio is active.
let engine,settings,loading
async function init(){
 if(engine)return engine
 const result=await fetch('/engines/runtime.json',{signal:AbortSignal.timeout(30000)})
 if(!result.ok)throw Error('model')
 settings=await result.json()
 const base=new URL(settings.transformers,self.location.origin).href
 const {pipeline,env}=await import(base+'transformers.min.js')
 env.allowLocalModels=settings.localWeights
 env.allowRemoteModels=!settings.localWeights
 env.localModelPath=self.location.origin+'/engines/models/'
 env.backends.onnx.wasm.numThreads=1
 env.backends.onnx.wasm.wasmPaths=base
 env.useBrowserCache=true
 let last=0
 const bytes={}
 const opts={device:'wasm',dtype:'q8',progress_callback:e=>{
  if(e.status==='progress'){
   bytes[e.file]=e.loaded||0
   const n=Math.floor(Object.values(bytes).reduce((a,b)=>a+b,0)/1048576)
   if(n>last){last=n;postMessage({progress:'Whisper · '+n+' / 41 MB'})}
  }
 }}
 if(!settings.localWeights)opts.revision=settings.revision
 engine=await pipeline('automatic-speech-recognition',settings.model,opts)
 return engine
}
function audible(samples){
 let power=0
 for(let i=0;i<samples.length;i+=8)power+=samples[i]**2
 return power*8>samples.length*1e-8
}
self.onmessage=async({data:{pcm,code}})=>{
 let model
 try{model=await (loading??=init())}catch{
  loading=null
  if(!pcm)return
  postMessage({progress:'Whisper · 2 / 2'})
  try{model=await (loading=init())}catch{loading=null;postMessage({error:'model'});return}
 }
 if(!pcm)return
 try{
  const hz=16000,step=hz*26
  let offset=0,idx=0
  while(offset<pcm.length){
   let end=Math.min(offset+step,pcm.length)
   // Choose a quiet boundary near the end of each window, instead of cutting a word.
   if(end<pcm.length){
    let best=Infinity,start=end
    for(let n=end-hz*2;n<end;n+=800){
     let energy=0
     for(let i=n;i<n+800;i+=4)energy+=pcm[i]*pcm[i]
     if(energy<best){best=energy;start=n+400}
    }
    end=start
   }
   postMessage({progress:'Whisper · '+Math.floor(offset/hz)+' / '+Math.ceil(pcm.length/hz)+' s'})
   const audio=pcm.subarray(offset,end)
   if(audible(audio)){
    let peak=0
    for(let i=0;i<audio.length;i++)peak=Math.max(peak,Math.abs(audio[i]))
    if(peak<.35){
     const gain=Math.min(30,.7/peak)
     for(let i=0;i<audio.length;i++)audio[i]*=gain
    }
    const out=await model(audio,{language:code,task:'transcribe',return_timestamps:true,do_sample:false,num_beams:1})
    const list=out.chunks?.length?out.chunks:[{text:out.text}]
    let prev=offset/hz
    const chunk=[]
    for(const item of list){
     const text=item.text?.trim()
     if(!text)continue
     const start=Math.max(prev,(item.timestamp?.[0]||0)+offset/hz)
     const stop=Math.min(end/hz,(item.timestamp?.[1]??audio.length/hz)+offset/hz)
     if(start>=end/hz)continue
     chunk.push({text,start,end:Math.max(start+.05,stop)})
     prev=chunk.at(-1).end
    }
    if(chunk.length)postMessage({chunk,idx:idx++})
   }
   offset=end
  }
  postMessage({done:true})
 }catch{postMessage({error:'speech'})}
}
