self.onmessage=async({data:{pcm,code}})=>{
 try{
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
  env.allowLocalModels=false
  env.backends.onnx.wasm.numThreads=1
  const transcribe=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{dtype:'q8',device:'wasm',progress_callback:e=>{
   if(e.status==='progress'&&e.progress)self.postMessage({progress:'Whisper · '+Math.round(e.progress)+' %'})
  }})
  const step=16000*60
  for(let offset=0;offset<pcm.length;offset+=step){
   self.postMessage({progress:'Whisper · '+(1+offset/step)+' / '+Math.ceil(pcm.length/step)})
   const block=pcm.subarray(offset,offset+step)
   const output=await transcribe(block,{language:code,task:'transcribe',return_timestamps:true,chunk_length_s:30,stride_length_s:5})
   const parts=output.chunks?.length?output.chunks:[{text:output.text}]
   const chunk=parts.filter(c=>c.text?.trim()).map(c=>({text:c.text.trim(),start:offset/16000+(c.timestamp?.[0]||0),end:offset/16000+(c.timestamp?.[1]??block.length/16000)}))
   self.postMessage({chunk})
  }
  self.postMessage({done:true})
 }catch{self.postMessage({error:true})}
}
