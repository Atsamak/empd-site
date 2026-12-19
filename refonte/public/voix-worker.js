// Synthesis runs in the browser. Only the libraries, voices and model files are fetched.
let current='',model
let last=0
function report(value){
 const now=Date.now()
 if(now-last<220)return
 last=now
 postMessage({progress:Math.max(0,Math.min(100,Math.round(value)))})
}
async function load(engine,voice){
 const key=engine==='kokoro'?engine:voice
 if(current===key&&model)return
 if(engine==='kokoro'){
  const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm')
  model=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{
   dtype:'q8',device:'wasm',progress_callback:e=>{if(e.status==='progress'&&e.total>1000000)report(e.progress)}
  })
 }else{
  const {TtsSession}=await import(self.origin+'/speech/piper.js')
  model=await TtsSession.create({voiceId:voice,wasmPaths:{onnxWasm:self.origin+'/speech/',piperData:'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data',piperWasm:'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm'},progress:e=>{if(e.total)report(100*e.loaded/e.total)}})
 }
 current=key
}
self.onmessage=async({data})=>{
 const {engine,voice,sentence,speed}=data
 try{
  await load(engine,voice)
  if(engine==='kokoro'){
   const raw=await model.generate(sentence,{voice,speed})
   if(!raw.audio?.length)throw Error()
   postMessage({samples:raw.audio,rate:raw.sampling_rate||24000},[raw.audio.buffer])
  }else{
   const blob=await model.predict(sentence)
   if(!blob?.size)throw Error()
   const result=await piperSpeech(blob,speed)
   postMessage(result,result.samples?[result.samples.buffer]:[])
  }
 }catch{postMessage({error:true})}
}

// Align successive windows on the speech waveform so a slower pace preserves pitch.
function paced(data,rate,speed){
 if(Math.abs(speed-1)<.005||data.length<rate*.12)return data
 const hop=Math.round(.025*rate),scan=Math.round(.012*rate)
 const out=new Float32Array(Math.round(data.length/speed))
 out.set(data.subarray(0,2*hop))
 for(let dest=hop;dest<out.length;dest+=hop){
  const expected=Math.round(dest*speed)
  const start=Math.max(0,expected-scan),end=Math.min(data.length-hop,expected+scan)
  let best=Math.min(expected,data.length-1),bestScore=-Infinity
  const count=Math.min(hop,out.length-dest)
  for(let j=start;j<end;j+=2){
   let cross=0,power=1e-8
   for(let i=0;i<count;i+=5){
    const a=out[dest+i],b=data[j+i]
    cross+=a*b;power+=a*a+b*b
   }
   const score=2*cross/power-.02*Math.abs(j-expected)/scan
   if(score>bestScore){bestScore=score;best=j}
  }
  for(let i=0;i<count;i++){
   const t=i/hop
   out[dest+i]=(1-t)*out[dest+i]+t*(data[best+i]||0)
  }
  if(dest+hop<out.length)out.set(data.subarray(best+hop,best+hop+Math.min(hop,out.length-dest-hop)),dest+hop)
 }
 return out
}
async function piperSpeech(blob,speed){
 const raw=await blob.arrayBuffer(),h=new DataView(raw)
 if(raw.byteLength<46||h.getUint32(0)!==0x52494646||h.getUint16(20,true)!==1||h.getUint16(22,true)!==1||h.getUint16(34,true)!==16||h.getUint32(36)!==0x64617461)return {blob}
 const rate=h.getUint32(24,true)
 const pcm=Float32Array.from(new Int16Array(raw,44),v=>v/32768)
 return {samples:paced(pcm,rate,speed),rate}
}
