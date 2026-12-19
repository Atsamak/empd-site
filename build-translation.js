import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'

// Pin the executable files and weights. Only the required assets are requested by each visitor.
const runtime='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/'
const ffmpeg='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm/'
const model='Xenova/whisper-tiny'
const revision='5332fcc35e32a33b86612b9a57a89be7906102b1'
const hf='https://huggingface.co/'+model+'/resolve/'+revision+'/'
const assets={
 'transformers.min.js':[runtime,'SJrp+j3q5O7Sj4O5+UoyNCxjz/2r1WrZkPdtKMhYocI='],
 'ort-wasm-simd-threaded.jsep.mjs':[runtime,'CPuG7EM8eL+wMsXYSmi46OWo2BJo+jniQxQXmldnpbk='],
 'ort-wasm-simd-threaded.jsep.wasm':[runtime,'xGZV6KlK/EUzjUyyuEBHX4jlAS1SRQmRblBQecAL+jk='],
 'ffmpeg-core.js':[ffmpeg,'Z6SPEWRfhUOfP95PIRkELBazdLkQIGt6eiTzQuKNyuM='],
 'ffmpeg-core.wasm':[ffmpeg,'n1eUelvVMNjwDFs/LLKjSS+qfl2CMxU0LWqGVtCmt7c='],
 'config.json':[hf,'2b2e4e519084e0ea028b19b153f95202735a971870d6844aa26e559edd292e94'],
 'generation_config.json':[hf,'68ac791fcb4999461a313472125042934656240ba1cba7d1c2627fcbb19ac24c'],
 'preprocessor_config.json':[hf,'a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d'],
 'tokenizer.json':[hf,'27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566'],
 'tokenizer_config.json':[hf,'2a4c4281cf9f51ac6ccc406fdc711a087afe6530f671fa7b80953edc498275ce'],
 'onnx/encoder_model_quantized.onnx':[hf,'fd9d995b9dcb0520f0dbf6cf68651af639fc385f594d9d876e69ca2802dc438e'],
 'onnx/decoder_model_merged_quantized.onnx':[hf,'6c0c125986b007d2e3734bec84c18bda0152071b90b87fadac6d7764499927a0']
}
const ok=(data,hash)=>createHash('sha256').update(data).digest(hash.length===64?'hex':'base64')===hash
async function mirror(dir,path,[base,hash]){
 const local=base===hf?'models/'+model+'/'+path:'bin/'+path
 const dest=resolve(dir,local)
 await mkdir(dirname(dest),{recursive:true})
 const cache=resolve(process.env.GSWG_MODEL_CACHE||'node_modules/.cache/gswg',local)
 let buffer=await readFile(cache).catch(()=>null)
 if(!buffer||!ok(buffer,hash)){
  if(!process.env.VERCEL&&!process.env.GSWG_MIRROR&&!process.env.CI)return false
  let found=false
  for(const url of [base+path,base===hf?base.replace(revision,'main')+path+'?download=true':base+path+'?retry=1']){
   try{
    const response=await fetch(url,{signal:AbortSignal.timeout(65000)})
    if(!response.ok)throw Error('HTTP '+response.status)
    buffer=Buffer.from(await response.arrayBuffer())
    if(!ok(buffer,hash))throw Error('SHA-256 mismatch')
    found=true;break
   }catch(err){console.warn('Optional mirror unavailable:',path,err.message)}
  }
  if(!found)return false
  await mkdir(dirname(cache),{recursive:true})
  await writeFile(cache,buffer)
 }
 await writeFile(dest,buffer)
 return true
}
export async function buildTranslation(out){
 const base=resolve(out,'engines')
 const ocr=resolve(base,'ocr')
 await mkdir(ocr,{recursive:true})
 for(const lang of ['fra','eng','deu','spa','por','rus','tur','chi_sim','ara','ita','swa']){
  const name=lang+'.traineddata.gz'
  await copyFile(resolve('node_modules/@tesseract.js-data',lang,'4.0.0_best_int',name),resolve(ocr,name))
 }
 for(const name of ['tesseract-core-simd-lstm.wasm.js','tesseract-core-lstm.wasm.js','LICENSE']){
  await copyFile(resolve('node_modules/tesseract.js-core',name),resolve(ocr,name))
 }
 await copyFile(resolve('node_modules/tesseract.js/dist/worker.min.js'),resolve(ocr,'worker.min.js'))
 const resources=await Promise.all(Object.entries(assets).map(async ([path,info])=>[path,await mirror(base,path,info)]))
 const has=url=>resources.filter(([name])=>assets[name][0]===url).every(([,ok])=>ok)
 const manifest={model,revision,transformers:has(runtime)?'/engines/bin/':runtime,decoder:has(ffmpeg)?'/engines/bin/':ffmpeg,localWeights:has(hf)}
 await writeFile(resolve(base,'runtime.json'),JSON.stringify(manifest))
 await writeFile(resolve(base,'NOTICE.txt'),[
  'Tesseract.js and Tesseract data, Apache-2.0, https://github.com/naptha/tesseract.js',
  'Transformers.js 3.7.2, Apache-2.0, https://github.com/huggingface/transformers.js',
  'ONNX Runtime, Microsoft, MIT, https://github.com/microsoft/onnxruntime',
  'OpenAI Whisper tiny (Xenova ONNX conversion), Apache-2.0, https://huggingface.co/'+model+'/tree/'+revision,
  'FFmpeg.wasm core 0.12.10, GPL, source https://github.com/ffmpegwasm/ffmpeg.wasm and https://github.com/ffmpegwasm/ffmpeg',
  'The model runs locally on the end user device. No user files are included in this distribution.'
 ].join('\n'))
 console.log('Translation assets:',manifest)
}
