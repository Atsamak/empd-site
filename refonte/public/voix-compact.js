// Self-contained speech fallback. The separate meSpeak distribution is in /speech/mespeak.
// meSpeak © Norbert Landsteiner, GPL. See /speech/mespeak/README.md and /speech/mespeak/COPYING.
'use strict'
const root='/speech/mespeak/'
self.module={exports:{}}
importScripts(root+'src/ESpeak.js')
const engine=self.module.exports
self.module={exports:{}}
self.require=()=>engine
importScripts(root+'src/index.js')
const synth=self.module.exports
let ready
const codes={en:'en/en-us',fr:'fr',es:'es',de:'de',it:'it',pt:'pt',tr:'tr',zh:'zh'}
async function data(path){
 const res=await fetch(root+path+'.json')
 if(!res.ok)throw Error()
 return res.json()
}
async function init(code){
 const [cfg,lang]=await Promise.all([data('src/mespeak_config'),data('voices/'+codes[code])])
 synth.loadConfig(cfg)
 synth.loadVoice(lang)
}
self.onmessage=async({data:{voice,sentence,speed,init:prime}})=>{
 try{
  if(!Object.hasOwn(codes,voice))throw Error()
  await (ready??=init(voice))
  if(prime)return
  const wav=synth.speak(sentence,{variant:'f3',amplitude:92,pitch:47,speed:Math.round(159*speed),rawdata:true})
  if(!wav||wav.byteLength<48)throw Error()
  const view=new DataView(wav)
  const samples=Float32Array.from(new Int16Array(wav,44),v=>v/32768)
  self.postMessage({samples,rate:view.getUint32(24,true)},[samples.buffer])
 }catch{ready=null;if(!prime)self.postMessage({error:true})}
}
