// Fallback for containers or audio tracks that Web Audio cannot open on this device.
self.onmessage=async({data:{bytes,ext}})=>{
 try{
  const settings=await fetch('/engines/runtime.json').then(r=>r.json())
  const base=new URL(settings.decoder,self.location.origin).href
  const {default:create}=await import(base+'ffmpeg-core.js')
  const core=await create({mainScriptUrlOrBlob:base+'ffmpeg-core.js#'+btoa(JSON.stringify({wasmURL:base+'ffmpeg-core.wasm'}))})
  const input='input.'+(/^[a-z0-9]{2,6}$/i.test(ext)?ext:'bin')
  core.FS.writeFile(input,new Uint8Array(bytes))
  let noTrack=false
  core.setLogger(({message})=>{if(/matches no streams|does not contain any stream/i.test(message))noTrack=true})
  core.setProgress(({progress})=>{if(progress>=0&&progress<=1)postMessage({progress:Math.round(progress*100)})})
  const ret=core.exec('-v','error','-protocol_whitelist','file,pipe','-i',input,'-map','0:a:0','-vn','-ac','1','-ar','16000','-f','f32le','out.pcm')
  if(ret!==0){postMessage({error:noTrack?'track':'codec'});return}
  const buf=core.FS.readFile('out.pcm')
  if(!buf.length)throw Error()
  const pcm=new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4)
  postMessage({pcm},[pcm.buffer])
 }catch{postMessage({error:'codec'})}
}
