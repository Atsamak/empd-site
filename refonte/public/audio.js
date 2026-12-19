'use strict'
let dbPromise,recording=null,audioUrls=[],job=null,playVersion=0
function storeDb(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open('empd-audio',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('audio')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 return dbPromise
}
async function audioStore(method,key,blob){
 const db=await storeDb()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('audio',method==='get'?'readonly':'readwrite')
  const store=tx.objectStore('audio'),req=method==='put'?store.put(blob,key):store[method](key)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
function stopAudio(){
 playVersion++
 window.speechSynthesis?.cancel()
 $$('audio').forEach(a=>a.pause())
 audioUrls.forEach(u=>URL.revokeObjectURL(u));audioUrls=[]
}
function loadPlayer(){
 const version=playVersion
 $$('audio').forEach(async el=>{
  try{
   const blob=await audioStore('get',el.dataset.audio||project.id)
   if(version!==playVersion)return
   if(!blob)throw Error()
   const url=URL.createObjectURL(blob);audioUrls.push(url);el.src=url
   el.onplay=()=>{$$('audio').filter(other=>other!==el).forEach(other=>other.pause())}
   el.onpause=()=>el.ontimeupdate=null
  }catch{toast(t('Audio local indisponible.','Local audio unavailable.'))}
 })
}
async function addTake(blob,name,row=current()){
 if(!blob?.size)return
 const id=uid()
 try{
  await audioStore('put',id,blob)
  row.takes.push({id,name})
  row.status=2;saveProjects()
  if(route==='studio'&&current()===row)editor()
 }catch{toast(t('Stockage insuffisant. Téléchargez cette prise.','Storage error. Save this take locally.'));download(name,blob)}
}
async function mic(){
 if(recording){stopRecording();return}
 const row=current()
 const stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(route!=='studio'||current()!==row||recording){stream.getTracks().forEach(track=>track.stop());return}
 try{
  const rec=new MediaRecorder(stream),parts=[]
  rec.ondataavailable=e=>parts.push(e.data)
  rec.onstop=()=>{
   stream.getTracks().forEach(track=>track.stop())
   if(recording===rec)recording=null
   const ext=rec.mimeType.includes('mp4')?'m4a':rec.mimeType.includes('ogg')?'ogg':'webm'
   addTake(new Blob(parts,{type:rec.mimeType}),t('Prise ','Take ')+(row.takes.length+1)+'.'+ext,row)
  }
  $$('audio').forEach(el=>el.pause());window.speechSynthesis?.cancel()
  rec.start();recording=rec
  $('#mic').innerHTML=ico('Square')+t('Arrêter','Stop');$('#mic').style.background='#ac3c27'
 }catch(err){stream.getTracks().forEach(track=>track.stop());throw err}
}
function stopRecording(){if(recording?.state==='recording')recording.stop()}
function cleanText(s){return s.replace(/[↗↘]/g,'').replace(/\/{2}/g,'. ').replace(/\//g,', ').trim()}
function speak(){
 if(!window.speechSynthesis)return toast(t('Lecture vocale indisponible. Essayez « Générer une voix ».','Speech unavailable. Try generating speech.'))
 const text=cleanText(current().target)
 if(!text)return toast(t('Saisissez la traduction.','Enter a translation.'))
 const synth=window.speechSynthesis
 if(synth.speaking){synth.cancel();return}
 $$('audio').forEach(a=>a.pause())
 const u=new SpeechSynthesisUtterance(text);u.lang=project.to
 const voices=synth.getVoices().filter(v=>v.lang.split(/[-_]/)[0]===project.to)
 const voice=voices.find(v=>v.localService)||voices[0]
 if(voice)u.voice=voice
 u.pitch=project.settings.pitch;u.rate=project.settings.rate
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast(t('Voix indisponible. Essayez « Générer une voix ».','Voice unavailable. Try generating speech.'))}
 synth.speak(u)
}
async function mono(blob,rate){
 if(!blob)throw Error('no media')
 const ctx=new OfflineAudioContext(1,1,rate)
 const decoded=await ctx.decodeAudioData(await blob.arrayBuffer())
 if(decoded.numberOfChannels===1)return decoded.getChannelData(0)
 const a=new Float32Array(decoded.length)
 for(let i=0;i<decoded.numberOfChannels;i++){
  const b=decoded.getChannelData(i)
  for(let j=0;j<a.length;j++)a[j]+=b[j]/decoded.numberOfChannels
 }
 return a
}
function wav(pieces,rate){
 const header=new ArrayBuffer(44),v=new DataView(header),parts=[header]
 const str=(k,s)=>[...s].forEach((c,i)=>v.setUint8(k+i,c.charCodeAt(0)))
 const u32=(k,n)=>v.setUint32(k,n,true),u16=(k,n)=>v.setUint16(k,n,true)
 str(0,'RIFF');str(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,rate);u32(28,2*rate);u16(32,2);u16(34,16);str(36,'data')
 let n=0
 for(const {start,data} of pieces){
  const gap=Math.max(0,Math.round(start*rate)-n)
  if(gap>rate*3600*3)throw Error('time')
  if(gap)parts.push(new Int16Array(gap))
  const a=new Int16Array(data.length)
  for(let i=0;i<a.length;i++)a[i]=Math.round(Math.max(-1,Math.min(1,data[i]))*32767)
  parts.push(a);n+=a.length+gap
 }
 u32(4,36+2*n);u32(40,2*n)
 return new Blob(parts,{type:'audio/wav'})
}
function cancelJob(){
 if(!job)return
 job.cancelled=true;job.abort?.abort();job.worker?.terminate();job.translator?.destroy?.();job=null
}
function beginJob(title){
 cancelJob()
 modal(`<h2>${title}</h2><p id="progress" role="status">${t('Préparation…','Preparing…')}</p><small>${t('Le premier chargement peut prendre plusieurs minutes.','First use may take several minutes.')}</small><div class="actions">${ctl('cancel',t('Annuler','Cancel'),'X')}</div>`)
 job={cancelled:false,abort:new AbortController()};return job
}
box.addEventListener('close',()=>{if(!box.open)cancelJob()})
function progress(task,txt){if(!task.cancelled&&$('#progress'))$('#progress').textContent=txt}
function jobError(task,copy){
 if(task?.cancelled)return
 cancelJob()
 modal(`<h2>${t('Opération interrompue','Operation interrupted')}</h2><p>${copy}</p>${ctl('cancel',t('Fermer','Close'),'X')}`)
}
function finish(task){if(!task.cancelled){cancelJob();box.close();editor()}}
async function mix(){
 const p=project,task=beginJob(t('Assemblage des prises','Combining takes')),pieces=[],rate=Number(p.settings.sample)
 try{
  for(const [i,s] of p.segments.entries()){
   if(task.cancelled)return
   progress(task,(i+1)+' / '+p.segments.length)
   pieces.push({start:s.start,data:await mono(await audioStore('get',s.takes.at(-1).id),rate)})
  }
  if(!task.cancelled){download(p.name+'.wav',wav(pieces,rate));finish(task)}
 }catch{jobError(task,t('Vérifiez les prises, les repères et la mémoire disponible.','Check recordings, timing and available memory.'))}
}
async function languageWorker(){
 self.onmessage=async ({data})=>{
 try{
  const {action,from,to,inputs,voice}=data
  const status=x=>postMessage({progress:x})
  if(action==='generate'){
   const tts=await import(self.origin+'/speech/piper.js')
   const model=await tts.TtsSession.create({voiceId:voice,wasmPaths:{onnxWasm:self.origin+'/speech/',piperData:'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data',piperWasm:'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm'},progress:e=>{if(e.total)status('Piper · '+Math.floor(e.loaded/e.total*100)+' %')}})
   const blobs=[]
   for(const [i,part] of inputs.entries()){status('Piper · '+(i+1)+' / '+inputs.length);blobs.push(await model.predict(part))}
   postMessage({blobs});return
  }
  const cfg=await fetch(self.origin+'/engines/runtime.json').then(r=>r.json())
  const base=new URL(cfg.transformers,self.origin).href
  const {pipeline,env}=await import(base+'transformers.min.js')
  env.backends.onnx.wasm.wasmPaths=base
  env.allowLocalModels=action==='transcribe'&&cfg.localWeights
  env.localModelPath=self.origin+'/engines/models/'
  env.allowRemoteModels=!env.allowLocalModels
  env.backends.onnx.wasm.numThreads=1
  const conf={dtype:'q8',device:'wasm',progress_callback:e=>{if(e.status==='progress'&&e.progress)status(e.file+' · '+Math.round(e.progress)+' %')}}
  if(action==='transcribe'){
   const model=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',conf)
   const audio=data.audio,chunks=[]
   for(let offset=0;offset<audio.length;offset+=16000*120){
    status('Whisper · '+(1+offset/1920000)+' / '+Math.ceil(audio.length/1920000))
    const out=await model(audio.subarray(offset,offset+1920000),{language:from,task:'transcribe',return_timestamps:true,chunk_length_s:30,stride_length_s:5})
    for(const c of out.chunks||[]){
     if(!c.text?.trim())continue
     chunks.push({text:c.text.trim(),start:offset/16000+(c.timestamp[0]||0),end:offset/16000+(c.timestamp[1]??Math.min(120,(audio.length-offset)/16000))})
    }
   }
   postMessage({chunks});return
  }
  const pair=['fr-en','en-fr'].includes(from+'-'+to)
  const model=await pipeline('translation',pair?'Xenova/opus-mt-'+from+'-'+to:'Xenova/m2m100_418M',conf)
  const output=[]
  for(const [i,val] of inputs.entries()){
   status((pair?'OPUS':'M2M100')+' · '+(i+1)+' / '+inputs.length)
   const lines=[]
   for(const piece of val.match(/[\s\S]{1,420}(?:\s|$)|[\s\S]{1,420}/gu)||[]){
    const got=await model(piece,pair?{max_new_tokens:280,num_beams:1}:{src_lang:from,tgt_lang:to,max_new_tokens:300,num_beams:1})
    lines.push(got[0].translation_text.trim())
   }
   output.push(lines.join(' '))
  }
  postMessage({output})
 }catch(e){postMessage({error:String(e.message||e)})}
 }
}
async function runModel(action){
 const p=project,s=current()
 const isText=action.startsWith('translate')
 const rows=action==='translateAll'?p.segments.filter(r=>r.source.trim()&&!r.target.trim()):[s]
 if(!rows.length)return toast(t('Aucun texte manquant à traduire.','No missing translations.'))
 if(isText&&!s.source.trim()&&action==='translate')return toast(t('Saisissez le texte source.','Enter source text.'))
 if(action==='generate'&&!cleanText(s.target))return toast(t('Saisissez la traduction.','Enter a translation.'))
 if(action==='transcribe'&&p.segments.some(v=>v.source||v.target||v.takes.length||v.notes||v.log.length)){
  if(!confirm(t('Créer une copie du projet avec la nouvelle transcription et conserver le projet actuel ?','Create a new transcript in a separate project and keep the original?')))return
 }
 if(action==='translate'&&s.target&&!confirm(t('Remplacer la traduction actuelle ?','Replace current translation?')))return
 const task=beginJob(isText?t('Traduction','Translation'):action==='generate'?t('Voix de synthèse','Speech generation'):'Transcription')
 const fail=()=>jobError(task,t('Le modèle ou le fichier n’a pas pu être chargé. Vérifiez votre connexion, le format du fichier et la mémoire disponible. Vous pouvez aussi saisir le texte ou importer une prise.','The model or file could not be loaded. Check your connection, file format and memory. You can also enter text or import a recording.'))
 try{
  const opts={action,from:p.from,to:p.to,inputs:rows.map(r=>r.source)}
  function translated(output){
   if(task.cancelled)return
   if(output.some(x=>!x?.trim())||output.length!==rows.length)return fail()
   rows.forEach((v,i)=>{v.target=output[i];v.status=1});saveProjects();finish(task)
  }
  if(isText){
   const direct=await browserText(opts.inputs,p.from,p.to,task.abort.signal)
   if(task.cancelled)return
   if(direct)return translated(direct)
  }
  if(action==='transcribe')opts.audio=await mono(await audioStore('get',p.id),16000)
  if(action==='generate'){
   opts.voice=langs[p.to][2]
   opts.inputs=cleanText(s.target).match(/[\s\S]{1,240}(?:[.!?]\s|\s|$)|[\s\S]{1,240}/gu)
  }
  if(task.cancelled)return
  progress(task,t('Chargement du modèle sur cet appareil…','Loading the model on this device…'))
  const src=URL.createObjectURL(new Blob(['('+languageWorker.toString()+')()'],{type:'text/javascript'}))
  const worker=task.worker=new Worker(src,{type:'module'});URL.revokeObjectURL(src)
  worker.onerror=fail
  worker.onmessage=async ({data})=>{
   if(task.cancelled)return
   try{
    if(data.error)return fail()
    if(data.progress)return progress(task,data.progress)
    if(data.output)return translated(data.output)
    if(data.blobs){
     const pieces=[]
     for(const blob of data.blobs)pieces.push({start:0,data:await mono(blob,22050)})
     if(task.cancelled)return
     await addTake(wav(pieces,22050),opts.voice+'.wav',s);finish(task)
    }
    if(data.chunks){
     if(!data.chunks.length)return jobError(task,t('Aucune parole détectée.','No speech detected.'))
     let dest=p
     if(p.segments.some(v=>v.source||v.target||v.takes.length||v.log.length||v.notes)){
      dest={...p,id:uid(),name:p.name+' · Transcription',settings:{...p.settings}}
      await audioStore('put',dest.id,await audioStore('get',p.id))
      if(task.cancelled)return
      projects.unshift(dest);project=dest
     }
     dest.segments=data.chunks.map(c=>segment(c.text,c.start,c.end));pos=0;filterBy='all';saveProjects();finish(task)
    }
   }catch{fail()}
  }
  worker.postMessage(opts,opts.audio?[opts.audio.buffer]:[])
 }catch{fail()}
}
async function audioAction(a,i){
 const s=current()
 try{
  if(a==='mic')return await mic()
  if(a==='clip'){
   const el=$('#original')
   if(!el.src||s.start>=el.duration)return toast(t('Vérifiez le début du passage.','Check the start time.'))
   el.currentTime=s.start;el.ontimeupdate=()=>{if(s.end>s.start&&el.currentTime>=s.end)el.pause()};await el.play()
  }
  if(a==='saveTake'){const rec=s.takes[i],blob=await audioStore('get',rec.id);if(!blob)throw Error();download(rec.name,blob)}
  if(a==='speak')return speak()
  if(['generate','transcribe','translate','translateAll'].includes(a))return await runModel(a)
  if(a==='mix')return await mix()
 }catch{toast(a==='mic'?t('Micro indisponible. Autorisez son accès en HTTPS ou importez une prise.','Microphone unavailable. Allow access on HTTPS or import a take.'):t('Audio indisponible. Vérifiez le format.','Audio unavailable. Check its format.'))}
}
