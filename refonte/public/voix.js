'use strict'
window.schoolSpeech=(()=>{
 const voices={
  en:[['kokoro:af_heart','Heart · US'],['kokoro:bf_emma','Emma · UK'],['kokoro:am_michael','Michael · US'],['piper:en_US-amy-medium','Amy · US'],['piper:en_US-joe-medium','Joe · US']],
  fr:[['piper:fr_FR-siwis-medium','Siwis · FR'],['piper:fr_FR-tom-medium','Tom · FR']]
 }
 const samples={
  en:'Welcome. Take a quiet moment to listen to the Word of God.',fr:'Bienvenue. Prenons un instant pour écouter la Parole de Dieu.',
  es:'Bienvenidos. Tomemos un momento para escuchar la Palabra de Dios.',de:'Willkommen. Nehmen wir uns Zeit, auf Gottes Wort zu hören.',
  tr:'Hoş geldiniz. Tanrı’nın sözünü dinlemek için bir an duralım.',ru:'Добро пожаловать. Давайте послушаем Слово Божье.',
  pt:'Boas-vindas. Vamos ouvir a Palavra de Deus com calma.',zh:'欢迎。让我们静心聆听上帝的话语。',it:'Benvenuti. Ascoltiamo insieme la Parola di Dio.',
  sw:'Karibu. Tusikilize Neno la Mungu kwa utulivu.',ar:'أهلًا بكم. لنستمع معًا إلى كلمة الله بهدوء.'
 }
 const rate=code=>Math.min(1.15,Math.max(.8,Number(getPref('voice-speed-'+code,'0.94'))||.94))
 const local=()=>$('#privateMode')?.checked??(getPref('translate-mode','')==='local')
 const language=area=>area.querySelector('.resultWrap')?.hidden?sourceCode(area):area.querySelector('.result')?.lang||area.querySelector('.readerLang')?.value||'fr'
 const pref=code=>getPref('voice-choice-'+code,'fast')
 function neural(code){
  const model=langs[code]?.[2]
  return voices[code]||(model?[[ 'piper:'+model,model.split('-')[1]+' · '+code.toUpperCase() ]]:[])
 }
 const high=v=>/natural|neural|premium|enhanced|google|online|siri/i.test(v.name)
 function system(code){
  const list=window.speechSynthesis?.getVoices?.()||[]
  return list.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===code&&(!local()||v.localService))
   .sort((a,b)=>Number(high(b))-Number(high(a))||Number(b.default)-Number(a.default))
 }
 const sysKey=v=>'browser:'+(v.voiceURI||v.name)
 const speechName=model=>model.startsWith('compact:')?'meSpeak':model.startsWith('kokoro:')?model.split('_')[1].replace(/^./,x=>x.toUpperCase()):model.split('-')[1]
 const speedLabel=n=>Number(n).toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2})+'×'
 function controls(){
  return `<details class="speechPrefs"><summary>${ico('AudioLines',18)}<span>${t('Voix et débit','Voice and speed')}</span><small class="voiceName"></small>${ico('ChevronDown',15)}</summary>
  <div class="speechOptions"><label>${t('Voix de lecture','Reading voice')}<select class="voiceSelect"></select></label>
  <label class="tempo">${t('Débit','Speed')} <output></output><input type="range" min="0.8" max="1.15" step="0.01" class="voiceSpeed"></label>
  <button type="button" class="tryVoice">${ico('CirclePlay',18)}${t('Écouter un extrait','Preview voice')}</button>
  <small class="voiceHint"></small></div></details><small class="voiceStatus" role="status"></small>`
 }
 function refresh(area){
  const panel=area.querySelector('.speechPrefs')
  if(!panel)return
  const code=language(area),sys=system(code),opts=[['fast',t('Lecture rapide','Quick playback')],['auto',t('Douce · automatique','Soft · automatic')],...neural(code),...sys.map(v=>[sysKey(v),v.name])]
  const compatible=!!sys.length||!!neural(code).length
  panel.querySelector('.tryVoice').disabled=!compatible&&!langs[code]
  const chosen=opts.find(([key])=>key===pref(code))||opts[0]
  const select=panel.querySelector('.voiceSelect')
  select.replaceChildren(...opts.map(([value,label])=>new Option(label,value,false,value===chosen[0])))
  panel.querySelector('.voiceSpeed').value=rate(code)
  panel.querySelector('output').textContent=speedLabel(rate(code))
  panel.querySelector('.voiceName').textContent=chosen[1].split(' · ')[0]+' · '+speedLabel(rate(code))
  panel.querySelector('.voiceHint').textContent=chosen[0]==='fast'?t('La lecture rapide utilise la voix disponible sur cet appareil. Sans voix compatible, un premier téléchargement est nécessaire.','Quick playback uses a voice on this device. If none is available, a first download is needed.'):(langs[code]?languageName(code):code)+' — '+t('Les voix de synthèse se téléchargent au premier usage. Le fichier WAV utilise une voix de synthèse.','Neural voices download on first use. WAV uses a neural voice.')
 }
 const languageName=code=>visitorLanguages[code]||langs[code][1]
 function refreshAll(){$$('[data-reader]').forEach(refresh)}
 const info=(area,s)=>{const n=area?.querySelector('.voiceStatus');if(n)n.textContent=s}
 const loading=()=>t('Préparation de la voix…','Preparing voice…')
 const fallbackLabel=()=>t('Voix de secours de l’appareil','Device fallback voice')
 const unavailable=()=>t('Voix indisponible. Essayez une autre voix ou vérifiez votre connexion.','Voice unavailable. Try another voice or check your connection.')
 const clips=new Map()
 let preparing,prepareTimer
 const compact=code=>['en','fr','de','tr','zh','es','pt','it'].includes(code)?'compact:'+code:null
 const fastModel=code=>compact(code)||neural(code)[0]?.[0]
 const clipKey=(voice,sentence,speed)=>JSON.stringify([voice,speed,sentence])
 function cancelPreparation(){
  clearTimeout(prepareTimer)
  if(preparing){preparing.abort.abort();preparing=null}
 }
 let worker,workerKey='',pending=false,idle,playing=null,ctx
 const canPrepare=()=>!navigator.connection?.saveData&&navigator.connection?.type!=='cellular'&&!/2g|3g/.test(navigator.connection?.effectiveType||'')
 function prime(code){
  if(!canPrepare()||pref(code)!=='fast'||!compact(code)||system(code).length||worker||playing||pending)return
  try{
   worker=new Worker('/voix-compact.js')
   workerKey=compact(code)
   worker.onerror=dispose
   worker.postMessage({voice:code,init:true})
   idle=setTimeout(dispose,180000)
  }catch{dispose()}
 }
 const active=run=>playing===run&&!run.abort.signal.aborted&&run.area.isConnected
 function dispose(){
  clearTimeout(idle)
  worker?.terminate();worker=null;workerKey='';pending=false
 }
 function stop(){
  const run=playing
  if(!run)return
  playing=null
  run.abort.abort()
  if(pending)dispose()
  if(run.speaker)window.speechSynthesis?.cancel()
  try{run.node?.stop()}catch{}
  if(run.area.isConnected){
   if(run.preview)run.button.innerHTML=ico('CirclePlay',18)+t('Écouter un extrait','Preview voice')
   else run.button.innerHTML=ico('Headphones',17)+t('Écouter','Listen')
   info(run.area,'')
  }
 }
 function phrases(text,code){
  const sentences=[]
  const formatted=text.replace(/(\d+)\s*:\s*(\d+)/g,'$1, $2').replace(/[\t ]+/g,' ').trim()
  for(const para of formatted.split(/\n+/).filter(Boolean)){
   const parts=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(code,{granularity:'sentence'}).segment(para),s=>s.segment):[para]
   for(let s of parts){
    s=s.trim()
    while(s.length>195){
     const head=s.slice(0,191)
     let n=Math.max(head.lastIndexOf(', '),head.lastIndexOf('，'),head.lastIndexOf('; '))
     if(n<74)n=head.lastIndexOf(' ')
     if(n<50)n=180
     if(/[\uD800-\uDBFF]/.test(s[n]))n++
     sentences.push(s.slice(0,n+1).trim());s=s.slice(n+1).trim()
    }
    if(s)sentences.push(s)
   }
  }
  return sentences.filter(Boolean)
 }
 async function generate(run,selected,sentence){
  const key=clipKey(selected,sentence,run.speed)
  if(clips.has(key))return clips.get(key)
  if(preparing&&run!==preparing){
   if(preparing.key===key){
    const job=preparing
    const stopJob=()=>job.abort.abort()
    run.abort.signal.addEventListener('abort',stopJob,{once:true})
    try{
     const result=await job.promise
     if(result)return result
    }finally{run.abort.signal.removeEventListener('abort',stopJob)}
   }else cancelPreparation()
  }
  if(run.abort.signal.aborted)throw Error('cancel')
  const data=await requestClip(run,selected,sentence)
  if(clips.size>=30)clips.delete(clips.keys().next().value)
  clips.set(key,data)
  return data
 }
 function prepare(area,preview=false){
  clearTimeout(prepareTimer)
  if(!area||playing||!canPrepare())return
  prepareTimer=setTimeout(async()=>{
   if(!area.isConnected||readingTask||playing||document.hidden||preparing||pending)return
   const code=language(area),choice=pref(code)
   const sys=system(code)
   if(choice==='fast'&&sys.length||choice==='auto'&&sys.some(high)||choice.startsWith('browser:'))return
   const voice=choice==='fast'?fastModel(code):selected(code)
   const text=preview?(samples[code]||visitorLanguages[code]||code):getResult(area)
   if(!text||!voice)return
   const speed=rate(code)
   const parts=phrases(text,code).slice(0,3)
   for(const sentence of parts){
    if(playing||readingTask||!area.isConnected||pending||language(area)!==code||rate(code)!==speed||pref(code)!==choice)return
    const job=preparing={area,speed,abort:new AbortController(),key:clipKey(voice,sentence,speed),warming:true}
    job.promise=generate(job,voice,sentence).catch(()=>null)
    const ok=await job.promise
    if(preparing===job)preparing=null
    if(!ok||job.abort.signal.aborted)return
   }
  },pref(language(area))==='fast'?15:preview?120:280)
 }
 async function requestClip(run,selected,sentence){
  if(!active(run)&&!run.warming)run.voiceJob=true
  if(run.abort.signal.aborted)throw Error("cancel")
  clearTimeout(idle)
  const [engine,voice]=selected.split(':'),key=engine==='kokoro'?engine:selected
  if(workerKey!==key){dispose();worker=engine==='compact'?new Worker('/voix-compact.js'):new Worker('/voix-worker.js',{type:'module'});workerKey=key}
  pending=true
  try{
   return await new Promise((resolve,reject)=>{
    let timer
    const signal=run.abort.signal
    const done=(err,result)=>{
     clearTimeout(timer);signal.removeEventListener('abort',cancel)
     if(worker){worker.onmessage=null;worker.onerror=null}
     pending=false
     if(err){dispose();reject(err)}
     else{idle=setTimeout(dispose,180000);resolve(result)}
    }
    const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>done(Error('timeout')),45000)}
    const cancel=()=>done(Error('cancel'))
    signal.addEventListener('abort',cancel,{once:true})
    worker.onerror=()=>done(Error('worker'))
    worker.onmessage=({data})=>{
     if(data.error)return done(Error('speech'))
     if(data.progress!=null){reset();if(run.voiceJob)note(run.area,loading()+' '+data.progress+' %');else if(active(run))info(run.area,loading()+' '+data.progress+' %');return}
     done(null,data)
    }
    reset()
    worker.postMessage({engine,voice,sentence,speed:run.speed})
   })
  }catch(e){throw e}
 }
 async function neuralAudio(run,choice,sentence){
  const audio=await generate(run,choice,sentence)
  if(!active(run))throw Error('cancel')
  if(audio.samples){
   const buf=ctx.createBuffer(1,audio.samples.length,audio.rate)
   buf.copyToChannel(audio.samples,0);return buf
  }
  return ctx.decodeAudioData(await audio.blob.arrayBuffer())
 }
 function playBuffer(run,buffer,choice){
  return new Promise((resolve,reject)=>{
   const node=run.node=ctx.createBufferSource()
   node.buffer=buffer
   node.connect(ctx.destination)
   node.onended=()=>{node.disconnect();if(active(run))resolve();else reject(Error('cancel'))}
   node.start()
  })
 }
 function say(run,v,text){
  return new Promise((resolve,reject)=>{
   const synth=window.speechSynthesis
   const part=run.speaker=new SpeechSynthesisUtterance(text)
   if(!v.guess)part.voice=v
   part.lang=v.lang;part.rate=run.speed;part.pitch=1.02
   let timer
   const finish=error=>{
    clearTimeout(timer);run.abort.signal.removeEventListener('abort',cancel)
    part.onstart=part.onend=part.onerror=null
    if(error)reject(Error('synthesis'));else resolve()
   }
   const cancel=()=>finish(true)
   run.abort.signal.addEventListener('abort',cancel,{once:true})
   timer=setTimeout(cancel,v.guess?850:2500)
   part.onstart=()=>{clearTimeout(timer);timer=setTimeout(cancel,60000)}
   part.onend=()=>finish(false);part.onerror=cancel
   synth.speak(part)
  })
 }
 async function play(area,text,code,preview=false){
  if(playing?.area===area&&playing.preview===preview){stop();return}
  clearSound()
  if(readingTask?.area===area||readingTask?.voiceJob)abortRead()
  const button=area.querySelector(preview?'.tryVoice':'[data-quick=listen]')
  const run=playing={area,button,preview,abort:new AbortController(),speed:rate(code)}
  if(!langs[code]&&!system(code).length){
   playing=null;info(area,t('Aucune voix compatible sur cet appareil.','No compatible voice on this device.'));return
  }
  const sentences=phrases(preview?(samples[code]||visitorLanguages[code]||code):text,code)
  const sys=system(code),choice=pref(code)
  const natural=neural(code)
  let model=natural.find(v=>v[0]===choice)?.[0]||natural[0]?.[0]
  let voice=sys.find(v=>sysKey(v)===choice)
  if(choice==='fast'){
   model=fastModel(code)
   voice=sys.find(v=>v.localService&&high(v))||sys.find(v=>v.localService)||sys[0]
   const first=clipKey(model,sentences[0],run.speed)
   if(!voice&&!compact(code)&&!local()&&!clips.has(first)&&!preparing&&window.speechSynthesis&&!window.speechSynthesis.getVoices?.().length&&window.SpeechSynthesisUtterance&&!window.noSystemVoice){
    voice={name:t('Lecture rapide','Quick playback'),lang:code==='zh'?'zh-CN':code,guess:true}
   }
  }
  if(!voice&&choice==='auto')voice=sys.find(high)
  if(voice)cancelPreparation()
  if(!model)voice=voice||sys[0]
  button.innerHTML=ico('Square',15)+t('Arrêter','Stop')
  info(area,loading())
  let backup=false,i=0
  try{
   if(!voice&&model){
    try{
     if(!ctx||ctx.state==='closed')ctx=new AudioContext()
     await deadline(ctx.resume(),3500,run.abort.signal)
    }catch{if(!sys[0])throw Error();voice=sys[0];backup=true}
   }
   for(;i<sentences.length&&active(run);i++){
    const progress=()=>info(area,(backup?fallbackLabel():voice?.name||speechName(model))+' · '+(i+1)+' / '+sentences.length)
    if(voice){
     progress()
     try{await say(run,voice,sentences[i])}
     catch{
      if(!active(run)||backup||!model)throw Error()
      if(voice.guess)window.noSystemVoice=true
      window.speechSynthesis?.cancel()
      voice=null
      if(!ctx||ctx.state==='closed')ctx=new AudioContext()
      await deadline(ctx.resume(),3500,run.abort.signal)
      i--;continue
     }
    }else{
     let buf
     try{buf=await (run.ahead||neuralAudio(run,model,sentences[i]));run.ahead=null;if(!buf)throw Error()}
     catch{
      run.ahead=null
      if(!active(run))return
      if(model?.startsWith('kokoro:')){model='piper:en_US-amy-medium';i--;continue}
      if(model?.endsWith('-low')){model=model.replace(/-low$/,'-medium');i--;continue}
      if(!sys.length&&compact(code)&&model!==compact(code)){model=compact(code);backup=true;i--;continue}
      if(!sys.length)throw Error()
      voice=sys[0];backup=true;i--;continue
     }
     if(!active(run))return
     progress()
     if(i+1<sentences.length)run.ahead=neuralAudio(run,model,sentences[i+1]).catch(()=>null)
     await playBuffer(run,buf,model)
    }
    if(i+1<sentences.length&&active(run))await new Promise(r=>setTimeout(r,85))
   }
   if(active(run))stop()
  }catch{
   if(active(run)){stop();info(area,unavailable())}
  }
 }
 function selected(code){
  if(pref(code)==='fast'&&compact(code))return compact(code)
  const list=neural(code)
  return (list.find(x=>x[0]===pref(code))||list[0])?.[0]
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('.tryVoice')
  if(!el)return
  const area=el.closest('[data-reader]')
  play(area,'',language(area),true)
 })
 document.addEventListener('change',e=>{
  if(e.target.matches('.voiceSelect')){
   const area=e.target.closest('[data-reader]')
   stop();cancelPreparation();setPref('voice-choice-'+language(area),e.target.value);refreshAll();prepare(area,true)
  }else if(e.target.matches('#privateMode,.readerLang')){stop();cancelPreparation();queueMicrotask(refreshAll)}
 })
 document.addEventListener('input',e=>{
  if(!e.target.matches('.voiceSpeed'))return
  const area=e.target.closest('[data-reader]')
  stop();cancelPreparation();setPref('voice-speed-'+language(area),e.target.value);refreshAll()
 })
 window.speechSynthesis?.addEventListener?.('voiceschanged',refreshAll)
 document.addEventListener('play',e=>{if(e.target.matches?.('audio,video'))stop()},true)
 document.addEventListener('pointerover',e=>{
  const button=e.target.closest?.('[data-quick=listen],.tryVoice')
  if(button&&button.closest('[data-post]'))prepare(button.closest('[data-reader]'),button.classList.contains('tryVoice'))
 })
 return {refresh,refreshAll,play,stop,controls,phrases,selected,rate,generate,prepare,cancelPreparation,prime}
})()
