'use strict'
const visitorLanguages=window.schoolLocale.languages
const chooseLang=(selected,all=false)=>options(all?{...visitorLanguages,it:'Italiano',ar:'العربية',sw:'Kiswahili'}:visitorLanguages,selected)
let readingTask=null,readingVoice=0,readerGeneration=0,earlier=[],openIndex=-1,quickFile=null,postOffset=0
let quick={text:'',from:'fr',to:null}
const quickButton=(act,txt,ic='',type='light')=>`<button type="button" class="btn ${type}" data-quick="${act}">${ic?ico(ic,17):''}${txt}</button>`
function safeURL(v){
 try{const u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}
}
function clearSound(){
 readingVoice++
 window.speechSynthesis?.cancel()
 $$('main audio').forEach(a=>a.pause())
 $$('[data-quick="listen"]').forEach(b=>{b.textContent=t('Écouter','Listen')})
}
function abortRead(){
 const task=readingTask
 if(!task)return
 readingTask=null;task.abort.abort();task.stop?.();task.w?.terminate()
 task.area.querySelector('.cancelRead').hidden=true
 task.area.querySelector('.note').textContent=''
 task.area.removeAttribute('aria-busy')
}
function resetReader(){
 readerGeneration++;abortRead();clearSound()
 if(route==='studio'&&$('#quickText')){
  quick.text=$('#quickText').value;quick.from=$('#fromQuick').value
 }
 quick.to=null
}
function note(area,txt){area.querySelector('.note').textContent=txt}
function progressLine(){return `<div class="progressLine"><small class="note" role="status"></small><button class="cancelRead" type="button" data-quick="cancel" hidden>${t('Annuler','Cancel')}</button></div>`}
function controls(){return `<div class="buttonRow">${quickButton('listen',t('Écouter','Listen'),'Volume2','green')}${quickButton('copy',t('Copier','Copy'),'Copy')}${quickButton('text',t('Texte','Text'),'Download')}${quickButton('wav',t('Voix WAV','WAV voice'),'AudioLines')}</div>`}
const warning=()=>t('Les modèles de traduction et de voix se téléchargent sur cet appareil au premier usage et peuvent nécessiter plusieurs centaines de Mo.','Translation and speech models download to this device on first use and may need several hundred MB.')
function quickScreen(){
 clearSound()
 const dest=quick.to||(lang===quick.from?(lang==='fr'?'en':'fr'):lang)
 main.innerHTML=`<section class="readerTop"><div class="wrap"><div class="eyebrow">${t('Langues et audio','Languages and audio')}</div><h1>${t('Traduction rapide','Quick translation')}</h1><p>${t('Choisissez un audio ou collez un texte. Écoutez la traduction dans votre langue.','Choose audio or paste text and listen to the translation in your language.')}</p></div></section>
 <section class="wrap block readerMain">
 <article data-reader class="translateBox"><div class="translateCols">
 <div class="fromPane"><label>${t('Langue d’origine','Original language')}<select id="fromQuick">${chooseLang(quick.from,true)}</select></label>
 <label class="filePick">${ico('Upload')}${t('Choisir un audio','Choose audio')}<input id="quickFile" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.mpeg"></label>
 <div id="selectedFile"></div>
 <textarea dir="auto" id="quickText" aria-label="${t('Texte source','Source text')}" placeholder="${t('Ou collez le texte ici…','Or paste text here…')}" rows="6">${esc(quick.text)}</textarea>
 ${quickButton('translate',t('Traduire','Translate'),'Languages','green')}</div>
 <div class="toPane"><label>${t('Traduire en','Translate to')}<select class="readerLang" id="toQuick">${chooseLang(dest,true)}</select></label>
 <textarea dir="auto" rows="10" aria-label="${t('Traduction','Translation')}" class="result" placeholder="${t('Votre traduction apparaîtra ici.','Your translation will appear here.')}"></textarea>${controls()}</div>
 </div>${progressLine()}<small>${warning()}</small></article>
 <div class="readerFoot">${button('publications',t('Voir les publications','View posts'),'BookOpen','light')}${quickButton('advanced',t('Studio avancé','Advanced studio'),'SlidersHorizontal')}</div></section>`
 function fileLabel(){
  $('#selectedFile').innerHTML=quickFile?`<div class="fileName"><span>${esc(quickFile.name)}</span><button data-quick="clearFile" aria-label="${t('Retirer','Remove')}">${ico('X')}</button></div>`:''
  if(quickFile)$('#quickText').placeholder=t('Le texte de l’audio apparaîtra ici.','The transcript will appear here.')
 }
 fileLabel()
 $('#quickFile').onchange=e=>{
  if(!e.target.files[0])return
  abortRead();quickFile=e.target.files[0];$('#quickText').value='';$('.result').value='';fileLabel()
 }
 $('#quickText').oninput=e=>{quick.text=e.target.value;abortRead();$('.result').value=''}
 $('#fromQuick').onchange=e=>{quick.from=e.target.value;abortRead();$('.result').value=''}
}
function postScreen(){
 const version=readerGeneration
 earlier=[];postOffset=0
 main.innerHTML=`<section class="readerTop"><div class="wrap"><div class="eyebrow">EMPD · GSWG</div>
 <h1>${t('Publications','Posts')}</h1><p>${t('Lisez les messages de l’école ou écoutez-les dans votre langue.','Read school messages or listen in your language.')}</p></div></section>
 <section class="wrap readerMain block">
 <div class="postHeader"><div class="languageMark">${ico('Languages')}${visitorLanguages[lang]}</div>
 ${button('studio',t('Traduction rapide','Quick translation'),'AudioLines','light')}</div>
 <div id="posts"><p role="status">${t('Chargement…','Loading…')}</p></div>
 <div id="moreArea"></div><small class="readInfo">${warning()}</small></section>`
 loadPosts(version)
}
async function loadPosts(version){
 const section=$('#posts')
 $('#moreArea').innerHTML=''
 try{
  const data=await window.schoolPosts(postOffset)
  if(version!==readerGeneration||!section.isConnected)return
  if(!postOffset)section.innerHTML=''
  const last=earlier.length
  earlier.push(...data.slice(0,8))
  postOffset+=8
  if(!earlier.length){section.innerHTML=`<div class="noPosts">${ico('BookOpen',36)}<h2>${t('Aucun message pour le moment','No messages yet')}</h2>${button('rencontres',t('Nos rencontres','Our gatherings'),'CalendarDays','light')}</div>`;return}
  section.insertAdjacentHTML('beforeend',earlier.slice(last).map((p,i)=>postCard(p,i+last)).join(''))
  if(data.length>8)$('#moreArea').innerHTML=quickButton('more',t('Voir plus','Show more'))
  if(lang!=='fr'){
   for(let index=last;index<earlier.length;index++){
    if(version!==readerGeneration)return
    const row=$('[data-post="'+index+'"]')
    if(!readingTask&&row&&!row.dataset.chosen)await perform(row,'translate',true)
   }
  }
 }catch{
  if(version!==readerGeneration)return
  if(!earlier.length)section.innerHTML='<p>'+t('Publications indisponibles.','Posts unavailable.')+'</p>'
  $('#moreArea').innerHTML=quickButton('more',t('Réessayer','Retry'))
 }
}
function postCard(p,i){
 const src=safeURL(p.attachment_url),photo=safeURL(p.image_url)
 const sound=!!src&&(/^audio\//i.test(p.attachment_mime_type||'')||/\.(mp3|wav|m4a|ogg|mpeg)(\?|$)/i.test(src))
 return `<article class="postCard" data-post="${i}" data-reader>
 <div class="postMeta"><span>${dateName(new Date(p.published_at||p.created_at))}</span><select aria-label="${t('Traduire en','Translate to')}" class="readerLang">${chooseLang(lang)}</select></div>
 <h2 dir="auto" class="postTitle">${esc(p.title)}</h2>
 ${photo?`<img loading="lazy" alt="" src="${esc(photo)}">`:''}
 <p class="postCopy" lang="fr" dir="auto">${esc(p.body)}</p>
 ${sound?`<div class="audioSource"><label>${t('Audio original','Original audio')} · FR<audio preload="none" controls src="${esc(src)}"></audio></label>
 <div class="buttonRow">${quickButton('audio',t('Traduire l’audio','Translate audio'),'AudioLines','green')}${quickButton('original',t('Télécharger l’original','Download original'),'Download')}</div></div>`:src?`<a class="btn light" href="${esc(src)}" target="_blank" rel="noopener noreferrer">${esc(p.attachment_name||t('Document','Document'))}</a>`:''}
 <div class="postTools">${quickButton('translate',t('Traduire','Translate'),'Languages')}${quickButton('source',t('Original','Original'))}</div>
 <div class="resultWrap" hidden><small class="typeTag"></small><div class="result" dir="auto"></div></div>
 ${progressLine()}${controls()}</article>`
}
function getResult(area){
 const result=area.querySelector('.result')
 if(result.tagName==='TEXTAREA')return result.value.trim()
 if(!area.querySelector('.resultWrap').hidden)return result.dataset.full || result.textContent.trim()
 const p=earlier[area.dataset.post];return [p.title,p.body].filter(Boolean).join('\n\n')
}
function showResult(area,text,to,audio=false){
 const out=area.querySelector('.result')
 if(out.tagName==='TEXTAREA'){out.value=text;out.lang=to;return}
 area.querySelector('.resultWrap').hidden=false
 area.querySelector('.postCopy').hidden=true
 const p=earlier[area.dataset.post]
 const lines=text.split('\n\n')
 area.querySelector('.postTitle').textContent=audio?p.title:lines[0]||p.title
 out.lang=to;out.textContent=text;out.dataset.full=text
 area.querySelector('.typeTag').textContent=(audio?t('Audio transcrit','Transcribed audio'):t('Traduction','Translation'))+' · '+visitorLanguages[to]
 if(!audio&&lines.length>1)out.textContent=lines.slice(1).join('\n\n')
 if(!audio&&lines.length===1)out.textContent=''
}
function originalView(area){
 const p=earlier[area.dataset.post]
 area.querySelector('.postTitle').textContent=p.title
 area.querySelector('.postCopy').hidden=false
 area.querySelector('.resultWrap').hidden=true
 area.querySelector('.result').textContent=''
 note(area,'')
}
async function workerCall(task,payload){
 if(task.abort.signal.aborted)throw Error()
 const source=URL.createObjectURL(new Blob(['('+languageWorker.toString()+')()'],{type:'text/javascript'}))
 try{
  return await new Promise((resolve,reject)=>{
   task.stop=()=>reject(Error('cancel'))
   task.w=new Worker(source,{type:'module'})
   task.w.onerror=()=>reject(Error('load'))
   task.w.onmessage=({data})=>{
    if(data.error)reject(Error('model'))
    else if(data.progress)note(task.area,data.progress)
    else resolve(data)
   }
   task.w.postMessage(payload,payload.audio?[payload.audio.buffer]:[])
  })
 }finally{task.w?.terminate();task.w=null;task.stop=null;URL.revokeObjectURL(source)}
}
function splitSpeech(text){
 return text.match(/[\s\S]{1,195}(?:[.!?。！？]\s*|\s|$)|[\s\S]{1,195}/gu)||[]
}
function readAloud(area,text,to){
 const control=area.querySelector('[data-quick=listen]')
 if(control.dataset.reading==='yes'&&window.speechSynthesis?.speaking){clearSound();delete control.dataset.reading;return}
 clearSound()
 const id=readingVoice,synth=window.speechSynthesis
 const error=()=>{if(id!==readingVoice)return;note(area,t('Voix indisponible. Essayez la voix WAV.','Voice unavailable. Try WAV voice.'));clearSound()}
 if(!synth)return error()
 const voices=synth.getVoices().filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===to)
 const chosen=voices.find(v=>v.localService)||voices[0]
 if(!chosen&&synth.getVoices().length)return error()
 const pieces=splitSpeech(text)
 control.dataset.reading='yes';control.textContent=t('Arrêter','Stop')
 const next=()=>{
  if(id!==readingVoice)return
  if(!pieces.length){delete control.dataset.reading;clearSound();return}
  const part=new SpeechSynthesisUtterance(pieces.shift());part.lang=to==='zh'?'zh-CN':to
  if(chosen)part.voice=chosen
  part.rate=.96;part.onend=next;part.onerror=error
  synth.speak(part)
 }
 next()
}
async function translated(task,inputs,from,to,automatic){
 if(from===to)return inputs
 const opts={sourceLanguage:from,targetLanguage:to}
 if(window.Translator){
  try{
   const state=await Translator.availability(opts)
   if(state==='available'||((!automatic||window.explicitTranslation)&&state!=='unavailable')){
    const engine=await Translator.create({...opts,signal:task.abort.signal})
    try{
     const all=[]
     for(const text of inputs){
      const pieces=text.match(/[\s\S]{1,1200}(?:\s|$)|[\s\S]{1,1200}/gu)||[]
      const lines=[]
      for(const part of pieces)lines.push(await engine.translate(part,{signal:task.abort.signal}))
      all.push(lines.join(' '))
     }
     if(all.every(s=>s.trim()))return all
    }finally{engine.destroy()}
   }
  }catch{}
 }
 const connection=navigator.connection
 const metered=connection?.saveData||connection?.type==='cellular'||/2g|3g/.test(connection?.effectiveType||'')
 if(automatic&&getPref('local-translate','')!=='ok'&&(metered||!window.explicitTranslation))return null
 note(task.area,t('Chargement de la traduction…','Loading translation…'))
 const result=await workerCall(task,{action:'translate',from,to,inputs})
 if(!result.output?.length)throw Error()
 setPref('local-translate','ok');return result.output
}
async function perform(area,action,automatic=false){
 if(automatic&&readingTask)return
 abortRead()
 const row=area.dataset.post,p=row==null?null:earlier[row]
 const to=area.querySelector('.readerLang').value
 const from=p?'fr':$('#fromQuick').value
 let sound=action==='audio'||(!p&&quickFile&&!$('#quickText').value.trim())
 if(p&&action==='translate'&&!p.body?.trim()&&area.querySelector('audio')&&!automatic)sound=true
 const task=readingTask={area,abort:new AbortController()}
 const valid=()=>readingTask===task&&area.isConnected
 area.setAttribute('aria-busy','true')
 area.querySelector('.cancelRead').hidden=false
 note(area,t('Préparation…','Preparing…'))
 try{
  if(action==='wav'){
   const text=getResult(area)
   if(!text)throw Error('empty')
   const target=area.querySelector('.resultWrap')?.hidden?'fr':area.querySelector('.result').lang||to
   const clips=await workerCall(task,{action:'generate',voice:langs[target][2],inputs:splitSpeech(text)})
   const pieces=[]
   for(const blob of clips.blobs){if(!valid())return;pieces.push({start:0,data:await mono(blob,22050)})}
   if(valid()){download('EMPD-'+target+'.wav',wav(pieces,22050));note(area,'')}
   return
  }
  const key=p?'gswg-msg-'+p.id+'-'+p.updated_at+'-'+to+'-'+!!sound:null
  if(key){let cached;try{cached=sessionStorage.getItem(key)}catch{}if(cached){showResult(area,cached,to,sound);note(area,'');return}}
  if(p&&!sound&&to==='fr'){originalView(area);return}
  let texts=p?[p.title,p.body].map(s=>s?.trim()).filter(Boolean):[$('#quickText').value.trim()]
  if(sound||action==='original'){
   let file=quickFile
   if(p){
    const resp=await fetch(safeURL(p.attachment_url),{signal:task.abort.signal})
    if(!resp.ok)throw Error('audio')
    file=await resp.blob()
   }
   if(!valid())return
   if(action==='original'){download(p.attachment_name||'Audio.mp3',file);note(area,'');return}
   note(area,t('Transcription de la voix…','Transcribing speech…'))
   const result=await workerCall(task,{action:'transcribe',from,audio:await mono(file,16000)})
   const transcript=result.chunks?.map(c=>c.text).join(' ').trim()
   if(!transcript)throw Error('audio')
   texts=[transcript]
   if(!p&&valid()){$('#quickText').value=transcript;quick.text=transcript}
   else if(valid())showResult(area,transcript,from,true)
  }
  if(!texts[0])throw Error('empty')
  const translatedLines=await translated(task,texts,from,to,automatic)
  if(!valid())return
  if(!translatedLines){note(area,t('Cliquez sur Traduire pour activer cette langue sur cet appareil.','Select Translate to activate this language on this device.'));return}
  const result=translatedLines.join('\n\n')
  if(key&&result.length<100000)try{sessionStorage.setItem(key,result)}catch{}
  showResult(area,result,to,sound);note(area,'')
 }catch(err){
  if(valid())note(area,err.message==='empty'?t('Ajoutez du texte ou un audio.','Add some text or audio.'):t('Opération impossible. Vérifiez le format, la connexion et la mémoire disponible.','Unable to complete. Check the format, connection and available memory.'))
 }finally{
  if(valid()){readingTask=null;area.querySelector('.cancelRead').hidden=true;area.removeAttribute('aria-busy')}
 }
}
document.addEventListener('change',e=>{
 if(!e.target.matches('.readerLang'))return
 clearSound();abortRead()
 const area=e.target.closest('[data-reader]')
 if(area.dataset.post!=null){area.dataset.chosen='1';originalView(area);if(e.target.value!=='fr')perform(area,'translate')}
 else {quick.to=e.target.value;area.querySelector('.result').value=''}
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-quick]');if(!b)return
 const key=b.dataset.quick,area=b.closest('[data-reader]')
 if(key==='advanced'){resetReader();studioOpen();return}
 if(key==='simple'){project=null;studioLeave();quickScreen();return}
 if(key==='cancel'){abortRead();return}
 if(key==='more'){loadPosts(readerGeneration);return}
 if(key==='clearFile'){abortRead();quickFile=null;$('#quickText').value='';$('.result').value='';quick.text='';$('#quickFile').value='';$('#selectedFile').innerHTML='';return}
 if(!area)return
 if(key!=='listen')clearSound()
 if(key==='source'){area.dataset.chosen='1';abortRead();originalView(area);return}
 if(['translate','audio','wav','original'].includes(key))return perform(area,key)
 const text=getResult(area)
 if(!text)return note(area,t('Ajoutez du texte ou un audio.','Add some text or audio.'))
 const code=area.querySelector('.resultWrap')?.hidden?'fr':area.querySelector('.result').lang||area.querySelector('.readerLang').value
 if(key==='copy'){
  try{await navigator.clipboard.writeText(text);note(area,t('Texte copié','Text copied'))}catch{download('EMPD-'+code+'.txt',text)}
 }
 if(key==='text')download('EMPD-'+code+'.txt',text)
 if(key==='listen'){
  const btn=area.querySelector('.readerLang')
  if(area.querySelector('.resultWrap')?.hidden && btn.value!=='fr' && !area.dataset.chosen){
   await perform(area,'translate')
   if(!area.isConnected||area.querySelector('.resultWrap').hidden)return
   return readAloud(area,getResult(area),area.querySelector('.result').lang)
  }
  readAloud(area,text,code)
 }
})
