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
 readingVoice++;window.schoolSpeech?.stop()
 window.speechSynthesis?.cancel()
 $$('main audio, main video').forEach(a=>a.pause())
 $$('[data-quick="listen"]').forEach(b=>{if(b.dataset.reading){b.innerHTML=ico('Volume2',17)+t('Écouter','Listen');delete b.dataset.reading}})
}
function abortRead(){
 const task=readingTask
 if(!task)return
 readingTask=null;task.abort.abort();task.stop?.();task.w?.terminate()
 task.area.querySelector('.cancelRead').hidden=true
 task.area.querySelector('.note').textContent=''
 task.area.removeAttribute('aria-busy');task.area.querySelector('[data-quick=translate]').disabled=false
}
function resetReader(){
 readerGeneration++;schoolSpeech.cancelPreparation();abortRead();clearSound();$$('[data-post]').forEach(removeCaptions)
 if(route==='studio'&&$('#quickText')){
  quick.text=$('#quickText').value;quick.from=$('#fromQuick').value
  quick.to=$('#toQuick').value;quick.result=$('.translateBox .result').value
 }
}
function note(area,txt){area.querySelector('.note').textContent=txt}
function progressLine(){return `<div class="progressLine"><small class="note" role="status"></small><button class="cancelRead" type="button" data-quick="cancel" hidden>${t('Annuler','Cancel')}</button></div>`}
function controls(){return `<div class="buttonRow">${quickButton('listen',t('Écouter','Listen'),'Volume2','green')}${quickButton('copy',t('Copier','Copy'),'Copy')}${quickButton('text',t('Texte','Text'),'Download')}${quickButton('wav',t('Voix WAV','WAV voice'),'AudioLines')}</div>${schoolSpeech.controls()}`}
const warning=()=>t('Les modèles de traduction et de voix se téléchargent sur cet appareil au premier usage et peuvent nécessiter plusieurs centaines de Mo.','Translation and speech models download to this device on first use and may need several hundred MB.')
function quickScreen(){
 clearSound()
 if(quick.siteLang!==lang){quick.to=null;quick.result=''}
 quick.siteLang=lang
 const dest=quick.to||(lang===quick.from?(lang==='fr'?'en':'fr'):lang)
 main.innerHTML=`<section class="readerTop studioHero"><div class="wrap"><div class="eyebrow">${t('Langues et audio','Languages and audio')}</div><h1>${t('Traduction rapide','Quick translation')}</h1></div></section>
 <section class="wrap block readerMain quickWrap">
 <article data-reader class="translateBox">
 <div class="translateCols">
 <div class="fromPane"><label>${t('Texte original','Source text')}<select id="fromQuick">${chooseLang(quick.from,true)}</select></label>
 <textarea dir="auto" id="quickText" aria-label="${t('Texte original','Source text')}" placeholder="${t('Écrivez ou collez votre texte…','Type or paste text…')}" rows="7">${esc(quick.text)}</textarea>
 <div id="selectedFile"></div>
 <div class="buttonRow"><label class="filePick">${ico('AudioLines',19)}${t('Choisir un audio','Choose audio')}<input id="quickFile" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.mpeg"></label>
 ${quickButton('translate',t('Traduire','Translate'),'Languages','green')}</div>
 </div>
 <div class="toPane"><label>${t('Traduction','Translation')}<select class="readerLang" id="toQuick">${chooseLang(dest,true)}</select></label>
 <textarea dir="auto" rows="7" aria-label="${t('Traduction','Translation')}" class="result" placeholder="${t('Votre traduction apparaîtra ici.','Your translation will appear here.')}"></textarea>${controls()}</div>
 </div>
 ${progressLine()}
 <div class="privacyLine"><label><input id="privateMode" type="checkbox" ${getPref('translate-mode','')==='local'?'checked':''}> ${t('Mode local','On device')}</label><small id="privacyNote"></small></div></article>
 <div class="readerFoot">${button('publications',t('Voir les publications','View posts'),'BookOpen','light')}${quickButton('advanced',t('Studio avancé','Advanced studio'),'SlidersHorizontal')}</div></section>`
 const out=$('.translateBox .result')
 out.value=quick.result||'';out.lang=dest
 schoolSpeech.refresh($('.translateBox'));schoolSpeech.prime(dest)
 const mode=$('#privateMode')
 $('.translateBox [data-quick=translate]').setAttribute('aria-describedby','privacyNote')
 function tell(){ $('#privacyNote').textContent=mode.checked?warning():t('Si nécessaire, le texte ou la transcription est envoyé à MyMemory. L’audio reste sur votre appareil.','If needed, text or transcripts go to MyMemory. Audio stays on your device.') }
 mode.onchange=()=>{abortRead();setPref('translate-mode',mode.checked?'local':'fast');tell()}
 tell()
 $('#quickText').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('.fromPane [data-quick="translate"]').click()}}
  function fileLabel(){
  $('#selectedFile').innerHTML=quickFile?`<div class="fileName"><span>${esc(quickFile.name)}</span><button data-quick="clearFile" aria-label="${t('Retirer','Remove')}">${ico('X')}</button></div>`:''
  if(quickFile)$('#quickText').placeholder=t('Le texte de l’audio apparaîtra ici.','The transcript will appear here.')
 }
 fileLabel()
 $('#quickFile').onchange=e=>{
  if(!e.target.files[0])return
  abortRead();quickFile=e.target.files[0];$('#quickText').value='';$('.result').value='';fileLabel()
 }
 out.oninput=()=>{abortRead();clearSound();note($('.translateBox'),'')}
 $('#quickText').oninput=e=>{schoolSpeech.cancelPreparation();clearSound();note($('.translateBox'),'');quick.text=e.target.value;abortRead();$('.result').value=''}
 $('#fromQuick').onchange=e=>{
  const previous=quick.from
  quick.from=e.target.value;clearSound();abortRead();$('.result').value='';note($('.translateBox'),'')
  if($('#toQuick').value===quick.from){$('#toQuick').value=previous;$('.result').lang=previous;schoolSpeech.refresh($('.translateBox'))}
 }
}
const fileTexts=new Map()
function sourceCode(area){
 const p=earlier[area.dataset.post]
 return p?schoolMedia.origin(p):$('#fromQuick')?.value||'fr'
}
function showFeedRefresh(id,edited=false){
 const banner=document.getElementById('feedFresh')
 if(!banner||!edited&&earlier.some(item=>item.id===id))return
 banner.innerHTML=quickButton('refreshPosts',t('Actualiser les publications','Refresh posts'),'RefreshCcw','green')
}
function postScreen(){
 const selected=new URLSearchParams(location.hash.split('?')[1]).get('type')||'all'
 const version=readerGeneration
 earlier=[];postOffset=0
 main.innerHTML=`<section class="readerTop"><div class="wrap"><div class="eyebrow">EMPD · GSWG</div>
 <h1>${t('Publications','Posts')}</h1><p>${t('Lisez les messages de l’école ou écoutez-les dans votre langue.','Read school messages or listen in your language.')}</p></div></section>
 <section class="wrap readerMain block">
 <div class="postHeader"><div class="languageMark">${ico('Languages')}${visitorLanguages[lang]}</div>
 ${button('studio',t('Traduction rapide','Quick translation'),'AudioLines','light')}</div>
 <div class="formatFilter">${['all','message','image','audio','video','pdf'].map(k=>`<a href="#publications${k==='all'?'':'?type='+k}" ${selected===k?'aria-current="true"':''}>${k==='all'?t('Toutes','All'):ico(schoolMedia.icons[k],17)+schoolMedia.label(k)}</a>`).join('')}</div>
 <div id="feedFresh" role="status"></div><div id="posts"><p role="status">${t('Chargement…','Loading…')}</p></div>
 <div id="moreArea"></div><small class="readInfo">${t('Les nouveaux textes publics peuvent être traduits par MyMemory. Les outils audio utilisent des modèles téléchargés sur votre appareil.','New public texts may be translated by MyMemory. Audio tools download models to your device.')}</small></section>`
 loadPosts(version)
}
async function loadPosts(version){
 const section=$('#posts')
 $('#moreArea').innerHTML=''
 try{
  const id=new URLSearchParams(location.hash.split('?')[1]).get('post')
  const data=id?await window.schoolPost(id):await window.schoolPosts(postOffset,new URLSearchParams(location.hash.split('?')[1]).get('type')||'all')
  if(version!==readerGeneration||!section.isConnected)return
  if(!postOffset)section.innerHTML=id?'<div class="backPosts">'+button('publications',t('Voir les publications','View posts'),'Newspaper','light')+'</div>':''
  const last=earlier.length
  earlier.push(...data.slice(0,8))
  postOffset+=8
  if(!earlier.length){section.innerHTML+=`<div class="noPosts">${ico('BookOpen',36)}<h2>${t('Aucun message pour le moment','No messages yet')}</h2>${button('rencontres',t('Nos rencontres','Our gatherings'),'CalendarDays','light')}</div>`;return}
  section.insertAdjacentHTML('beforeend',earlier.slice(last).map((p,i)=>postCard(p,i+last)).join(''))
  section.querySelectorAll('[data-reader]').forEach(schoolSpeech.refresh)
  if(!last)schoolSpeech.prime(lang)
  if(data.length>8)$('#moreArea').innerHTML=quickButton('more',t('Voir plus','Show more'))
  {
   const remaining=[]
   for(let i=last;i<earlier.length;i++){
    const row=$('[data-post="'+i+'"]'),fixed=window.publishedText(earlier[i],lang)
    if(lang===schoolMedia.origin(earlier[i]))continue
    if(fixed)showResult(row,fixed,lang)
    else remaining.push(row)
   }
   for(const row of remaining){
    if(version!==readerGeneration)return
    if(!readingTask&&row&&!row.dataset.chosen)await perform(row,'translate',true)
   }
  }
 }catch{
  if(version!==readerGeneration)return
  if(!earlier.length)section.innerHTML='<p>'+t('Publications indisponibles.','Posts unavailable.')+'</p>'
  $('#moreArea').innerHTML=quickButton('more',t('Réessayer','Retry'))
 }
}
function postBody(p){
 const body=(p.body||'').trim()
 if(schoolMedia.type(p)==='message'&&body.split(/\r?\n/)[0]===p.title)return body.slice(p.title.length).trimStart()
 return body
}
function postCard(p,i){
 const M=schoolMedia,type=M.type(p),source=M.origin(p),section=M.destination(p)
 const src=safeURL(p.attachment_url),photo=safeURL(p.image_url||(type==='image'?src:''))
 const actions={audio:t('Traduire l’audio','Translate audio'),video:t('Traduire la vidéo','Translate video'),image:t('Traduire l’image','Translate image'),pdf:t('Traduire le PDF','Translate PDF')}
 const media=type==='audio'?`<div class="audioSource"><label>${t('Audio original','Original audio')} · ${source.toUpperCase()}<audio preload="none" controls src="${esc(src)}"></audio></label></div>`:
  videoMarkup(p)||(src&&type!=='image'?ext(src,type==='pdf'?t('Ouvrir le PDF','Open PDF'):esc(p.attachment_name||t('Document','Document')),'btn light','FileText'):'')
 return `<article class="postCard" data-post="${i}" data-reader>
 <div class="postMeta"><div class="postTag">${ico(M.icons[type]||'FileText',18)}${M.label(type)} · <a href="#${section}">${M.section(section)}</a> · ${source.toUpperCase()}</div><span>${dateName(new Date(p.published_at||p.created_at))}</span>
 <label class="targetLabel">${ico('Languages',18)}${t('Traduire en','Translate to')}<select aria-label="${t('Traduire en','Translate to')}" class="readerLang">${chooseLang(source===lang?(lang==='fr'?'en':'fr'):lang)}</select></label></div>
 <h2 dir="auto" class="postTitle">${esc(p.title)}</h2>
 ${photo?`<a href="${esc(photo)}" target="_blank" rel="noopener noreferrer"><img loading="lazy" alt="${esc(p.title)}" src="${esc(photo)}"></a>`:''}
 <p class="postCopy" lang="${source}" dir="auto">${esc(postBody(p))}</p>
 ${media}
 <div class="postTools">${actions[type]?quickButton('extract',actions[type],type==='video'?'Captions':'Languages','green'):''}
 ${quickButton('translate',actions[type]?t('Traduire le texte','Translate text'):t('Traduire','Translate'),'Languages')}${quickButton('source',t('Original','Original'))}
 ${type==='audio'||type==='video'?quickButton('original',t('Télécharger l’original','Download original'),'Download'):''}</div>
 ${type==='youtube'?`<small class="mediaNote">${t('YouTube utilise ses propres sous-titres. Le texte joint peut être traduit ici.','YouTube manages its captions. Translate the accompanying text here.')}</small>`:''}
 <div class="resultWrap" hidden><small class="typeTag"></small><div class="result" dir="auto"></div></div>
 ${progressLine()}${controls()}</article>`
}
function removeCaptions(area){
 area.querySelectorAll('video track').forEach(el=>{URL.revokeObjectURL(el.src);el.remove()})
 const link=area.querySelector('.captionsDownload')
 if(link){URL.revokeObjectURL(link.href);link.remove()}
}
function captions(area,parts,lines,code){
 removeCaptions(area)
 if(!parts?.length||lines.length!==parts.length)return
 const time=seconds=>{
  const ms=Math.max(0,Math.round(seconds*1000))
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0')
 }
 const vtt='WEBVTT\n\n'+parts.map((p,i)=>time(p.start)+' --> '+time(Math.max(p.start+.1,p.end))+'\n'+lines[i].replace(/\s+/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join('\n\n')+'\n'
 const file=new Blob([vtt],{type:'text/vtt;charset=utf-8'})
 const video=area.querySelector('video')
 if(video){
  const track=document.createElement('track')
  track.src=URL.createObjectURL(file);track.kind='subtitles';track.srclang=code;track.label=visitorLanguages[code]||code;track.default=true
  video.append(track);track.track.mode='showing'
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file);link.download='GSWG-'+code+'.vtt';link.className='btn light captionsDownload'
 link.textContent=t('Sous-titres','Subtitles')+' · VTT'
 area.querySelector('.postTools').append(link)
}
async function translateMedia(task,p,area,to,from,valid){
 const type=schoolMedia.type(p)
 const key=[p.id,p.updated_at,schoolMedia.source(p),from].join(':')
 const signal=task.abort.signal
 let source=fileTexts.get(key)
 if(!source){
  note(area,t('Extraction du texte…','Extracting text…'))
  try{
   source=await window.extractPublication(safeURL(schoolMedia.source(p)),type,from,signal,txt=>{if(valid())note(area,txt)})
  }catch{throw Error('extraction')}
  if(!valid())return
  if(fileTexts.size>=10)fileTexts.delete(fileTexts.keys().next().value)
  fileTexts.set(key,source)
 }
 const parts=source.chunks
 const inputs=parts?parts.map(v=>v.text):[source.text]
 const display=(texts,code)=>{
  showResult(area,texts.join(' '),code,true)
  area.querySelector('.typeTag').textContent=schoolMedia.label(type)+' · '+visitorLanguages[code]
  captions(area,parts,texts,code)
 }
 display(inputs,from)
 area.dataset.media='1'
 if(from!==to){
  note(area,t('Traduction','Translation')+'…')
  source.translations??={}
  const result=source.translations[to]||await translated(task,inputs,from,to,false)
  if(!valid())return
  source.translations[to]=result;display(result,to)
 }
 note(area,'')
}
function getResult(area){
 const result=area.querySelector('.result')
 if(result.tagName==='TEXTAREA')return result.value.trim()
 if(!area.querySelector('.resultWrap').hidden)return result.dataset.full || result.textContent.trim()
 const p=earlier[area.dataset.post];return [p.title,postBody(p)].filter(Boolean).join('\n\n')
}
function showResult(area,text,to,audio=false){
 const out=area.querySelector('.result')
 if(out.tagName==='TEXTAREA'){out.value=text;out.lang=to;schoolSpeech.refresh(area);return}
 area.querySelector('.resultWrap').hidden=false
 area.querySelector('.postCopy').hidden=true
 const p=earlier[area.dataset.post]
 const lines=text.split('\n\n')
 area.querySelector('.postTitle').textContent=audio?p.title:lines[0]||p.title
 out.lang=to;out.textContent=text;out.dataset.full=text;schoolSpeech.refresh(area)
 area.querySelector('.typeTag').textContent=(audio?t('Audio transcrit','Transcribed audio'):t('Traduction','Translation'))+' · '+visitorLanguages[to]
 if(!audio&&lines.length>1)out.textContent=lines.slice(1).join('\n\n')
 if(!audio&&lines.length===1)out.textContent=''
}
function originalView(area){
 removeCaptions(area);delete area.dataset.media
 const p=earlier[area.dataset.post]
 area.querySelector('.postTitle').textContent=p.title
 area.querySelector('.postCopy').hidden=false
 area.querySelector('.resultWrap').hidden=true
 area.querySelector('.result').textContent=''
 area.querySelector('.voiceStatus').textContent=''
 schoolSpeech.refresh(area);note(area,'')
}
async function workerCall(task,payload){
 if(task.abort.signal.aborted)throw Error()
 const source=URL.createObjectURL(new Blob(['('+languageWorker.toString()+')()'],{type:'text/javascript'}))
 try{
  return await deadline(new Promise((resolve,reject)=>{
   task.stop=()=>reject(Error('cancel'))
   task.w=new Worker(source,{type:'module'})
   task.w.onerror=()=>reject(Error('load'))
   task.w.onmessage=({data})=>{
    if(data.error)reject(Error('model'))
    else if(data.progress)note(task.area,data.progress)
    else resolve(data)
   }
   task.w.postMessage(payload,payload.audio?[payload.audio.buffer]:[])
  }),payload.action==='translate'?120000:600000,task.abort.signal)
 }finally{task.w?.terminate();task.w=null;task.stop=null;URL.revokeObjectURL(source)}
}
function readAloud(area,text,code){
 if(readingTask?.area===area)abortRead()
 return schoolSpeech.play(area,text,code)
}
async function perform(area,action,automatic=false){
 if(automatic&&readingTask)return
 abortRead()
 const row=area.dataset.post,p=row==null?null:earlier[row]
 const to=area.querySelector('.readerLang').value
 const from=sourceCode(area)
 let sound=action==='audio'||(!p&&quickFile&&!$('#quickText').value.trim())
 if(p&&action==='translate'&&!automatic&&!p.body?.trim()&&['image','pdf','audio','video'].includes(schoolMedia.type(p)))action='extract'
 const task=readingTask={area,abort:new AbortController()}
 const valid=()=>readingTask===task&&area.isConnected
 area.setAttribute('aria-busy','true');area.querySelector('[data-quick=translate]').disabled=true
 area.querySelector('.cancelRead').hidden=false
 note(area,t('Préparation…','Preparing…'))
 try{
  if(action==='extract'){
   delete area.dataset.media
   return await translateMedia(task,p,area,to,from,valid)
  }
  if(action==='translate'&&p){removeCaptions(area);delete area.dataset.media}
  if(action==='wav'){
   const text=getResult(area)
   if(!text)throw Error('empty')
   const target=area.querySelector('.resultWrap')?.hidden?sourceCode(area):area.querySelector('.result').lang||to
   const voice=schoolSpeech.selected(target)
   const lines=schoolSpeech.phrases(text,target),pieces=[]
   task.speed=schoolSpeech.rate(target)
   let position=0
   const sampleRate=voice.startsWith('kokoro:')?24000:22050
   for(const [i,sentence] of lines.entries()){
    if(!valid())return
    note(area,t('Préparation de la voix…','Preparing voice…')+' '+(i+1)+' / '+lines.length)
    const clip=await schoolSpeech.generate(task,voice,sentence)
    const data=clip.samples||await mono(clip.blob,sampleRate)
    pieces.push({start:position,data});position+=data.length/sampleRate+.16
   }
   if(valid()){download('EMPD-'+target+'.wav',wav(pieces,sampleRate));note(area,'')}
   return
  }
  if(p&&!sound&&action==='translate'&&to!=='fr'){
   const fast=window.publishedText(p,to)
   if(fast){showResult(area,fast,to);note(area,'');return}
  }
  const key=action!=='original'&&p?'gswg-msg-2-'+p.id+'-'+p.updated_at+'-'+to+'-'+!!sound:null
  if(key){let cached;try{cached=sessionStorage.getItem(key)}catch{}if(cached){showResult(area,cached,to,sound);note(area,'');return}}
  if(p&&!sound&&to===from&&action==='translate'){originalView(area);return}
  let texts=p?[p.title,postBody(p)].map(s=>s?.trim()).filter(Boolean):[$('#quickText').value.trim()]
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
  if(!translatedLines)throw Error('service')
  const result=translatedLines.join('\n\n')
  if(key&&result.length<100000)try{sessionStorage.setItem(key,result)}catch{}
  showResult(area,result,to,sound);note(area,'')
 }catch(err){
  if(valid())note(area,err.message==='extraction'?t('Lecture du fichier impossible. Essayez le texte joint ou une transcription.','Unable to read this file. Try the accompanying text or a transcript.'):err.message==='local'?t('Cliquez sur Traduire pour activer cette langue sur cet appareil.','Select Translate to activate this language on this device.'):err.message==='service'?t('Traduction en ligne indisponible. Réessayez ou utilisez le mode local du studio.','Online translation unavailable. Retry or use on-device mode in the studio.'):err.message==='empty'?t('Ajoutez du texte ou un audio.','Add some text or audio.'):t('Opération impossible. Vérifiez le format, la connexion et la mémoire disponible.','Unable to complete. Check the format, connection and available memory.'))
 }finally{
  if(valid()){readingTask=null;if(!automatic&&action!=='wav'&&action!=='original'&&getResult(area))schoolSpeech.prepare(area)
   area.querySelector('.cancelRead').hidden=true;area.removeAttribute('aria-busy');area.querySelector('[data-quick=translate]').disabled=false}
 }
}
document.addEventListener('change',e=>{
 if(!e.target.matches('.readerLang'))return
 clearSound();abortRead()
 const area=e.target.closest('[data-reader]')
 if(area.dataset.post!=null){
  area.dataset.chosen='1'
  const media=!!area.dataset.media
  originalView(area)
  if(media)perform(area,'extract')
  else if(e.target.value!==sourceCode(area))perform(area,'translate')
 }
 else {quick.to=e.target.value;area.querySelector('.result').lang=e.target.value;area.querySelector('.result').value='';note(area,'')}
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-quick]');if(!b)return
 const key=b.dataset.quick,area=b.closest('[data-reader]')
 if(key==='advanced'){resetReader();studioOpen();return}
 if(key==='simple'){project=null;studioLeave();quickScreen();return}
 if(key==='cancel'){abortRead();return}
 if(key==='refreshPosts'){
  if(location.hash==='#publications')render(false)
  else location.hash='publications'
  return
 }
 if(key==='more'){loadPosts(readerGeneration);return}
 if(key==='clearFile'){abortRead();quickFile=null;$('#quickText').value='';$('.result').value='';quick.text='';$('#quickFile').value='';$('#selectedFile').innerHTML='';return}
 if(!area)return
 if(key!=='listen')clearSound()
 if(key==='source'){area.dataset.chosen='1';abortRead();originalView(area);return}
 if(['translate','audio','wav','original','extract'].includes(key)){
  area.dataset.chosen='1'
  return perform(area,key)
 }
 if(key==='listen'&&readingTask?.area===area)abortRead()
 const text=getResult(area)
 if(!text)return note(area,t('Ajoutez du texte ou un audio.','Add some text or audio.'))
 const code=area.querySelector('.resultWrap')?.hidden?sourceCode(area):area.querySelector('.result').lang||area.querySelector('.readerLang').value
 if(key==='copy'){
  try{await navigator.clipboard.writeText(text);note(area,t('Texte copié','Text copied'))}catch{download('EMPD-'+code+'.txt',text)}
 }
 if(key==='text')download('EMPD-'+code+'.txt',text)
 if(key==='listen'){
  const btn=area.querySelector('.readerLang')
  if(area.querySelector('.resultWrap')?.hidden && lang!==sourceCode(area) && btn.value!==sourceCode(area) && !area.dataset.chosen){
   await perform(area,'translate')
   if(!area.isConnected||area.querySelector('.resultWrap').hidden)return
   return readAloud(area,getResult(area),area.querySelector('.result').lang)
  }
  readAloud(area,text,code)
 }
})
