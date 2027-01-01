'use strict'
// Views share the same extraction, translation, captions and playback pipeline.
const translationDesk=(()=>{
 let mode='text',fileURL=null,extracted=null,corrected=false,finished=false
 const all=['text','image','audio','video','pdf','captions']
 const iconsByType={text:'PenLine',image:'Images',audio:'AudioLines',video:'MonitorPlay',pdf:'FileText',captions:'Captions'}
 const accept={
  image:'image/jpeg,image/png,image/webp,image/bmp,image/gif,image/avif',
  audio:'audio/*,.mp3,.wav,.ogg,.opus,.aac,.m4a,.flac,.weba',
  video:'video/*,.mp4,.mov,.webm,.mkv,.m4v,.avi',
  pdf:'application/pdf,.pdf',
  captions:'.txt,.srt,.vtt,text/plain,text/vtt'
 }
 const label=k=>k==='image'&&lang==='ru'?'Фото':k==='text'?t('Texte','Text'):k==='captions'?t('Sous-titres','Subtitles'):schoolMedia.label(k)
 const hint=k=>({image:'JPG, PNG, WebP, AVIF',audio:'MP3, M4A, WAV, OGG, OPUS, FLAC',video:'MP4, WebM, MOV, MKV, AVI',pdf:'PDF',captions:'SRT, VTT, TXT'})[k]
 const title=k=>({text:t('Traduire','Translate'),image:t('Traduire l’image','Translate image'),video:t('Traduire la vidéo','Translate video'),audio:t('Traduire l’audio','Translate audio'),pdf:t('Traduire le PDF','Translate PDF'),captions:t('Traduire','Translate')})[k]
 function kind(file){
  const mime=file.type,ext=file.name?.split('.').pop()?.toLowerCase()||''
  if(['srt','vtt','txt'].includes(ext)||['text/vtt','text/plain'].includes(mime))return 'captions'
  if(mime==='application/pdf'||ext==='pdf')return 'pdf'
  if(/^image\/(jpeg|png|webp|bmp|gif|avif)$/.test(mime)||/^(png|jpg|jpeg|webp|gif|bmp|avif)$/.test(ext))return 'image'
  if(/^audio\//.test(mime)||/^(mp3|m4a|ogg|opus|aac|wav|weba|flac|mpeg)$/.test(ext))return 'audio'
  if(/^video\//.test(mime)||/^(mp4|webm|mov|mkv|avi|m4v)$/.test(ext))return 'video'
  return null
 }
 function revoke(){
  if(fileURL)URL.revokeObjectURL(fileURL)
  fileURL=null
  const box=$('.multilingual')
  if(box)removeCaptions(box)
 }
 function message(s){const box=$('.multilingual');if(box)note(box,s)}
 function clearResults(){
  const box=$('.multilingual')
  if(!box)return
  finished=false;quick.result='';box.querySelector('.result').value=''
  removeCaptions(box);message('')
  box.querySelector('.voiceStatus').textContent=''
 }
 function discard(){
  clearSound();abortRead();revoke()
  quickFile=null;extracted=null;corrected=false;quick.text='';$('#quickText').value=''
  $('#quickFile').value='';clearResults()
 }
 function highlight(){
  const box=$('.multilingual')
  box.querySelectorAll('[data-method]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.method)))
  const text=mode==='text'
  box.dataset.kind=mode
  $('#quickFile').accept=text?Object.values(accept).join(','):accept[mode]
  $('#dropFile').hidden=text||!!quickFile
  $('#quickText').hidden=!text&&!quickFile
  $('#quickText').placeholder=text?t('Écrivez ou collez votre texte…','Type or paste text…'):t('Le texte extrait apparaîtra ici. Vous pourrez le corriger.','Extracted text will appear here for review.')
  $('#dropFile strong').textContent=t('Choisir un fichier','Choose file')
  $('#dropFile small').textContent=(hint(mode)||'')+' · '+(mode==='captions'?'1.5':'150')+' MB'
  $('#fileExtra').hidden=!quickFile||!['audio','video'].includes(mode)
  $('#deskTranslate').innerHTML=ico('Languages',19)+title(mode)
  $('#selectedFile').replaceChildren()
  if(!quickFile)return
  const meta=document.createElement('div')
  meta.className='fileName'
  meta.innerHTML=`<span></span><button type="button" data-quick="clearFile" aria-label="${t('Retirer','Remove')}">${ico('X',18)}</button>`
  meta.querySelector('span').textContent=quickFile.name+' · '+(quickFile.size/1048576).toFixed(2)+' MB'
  const holder=$('#selectedFile')
  holder.append(meta)
  if(['video','audio','image'].includes(mode)){
   const preview=document.createElement(mode==='image'?'img':mode)
   fileURL=URL.createObjectURL(quickFile)
   if(mode==='image'){preview.alt=quickFile.name}
   else{preview.controls=true;preview.preload='metadata';preview.playsInline=true}
   preview.src=fileURL;holder.append(preview)
  }
 }
 function attach(file){
  if(!file)return
  const method=kind(file)
  if(!method||!file.size||file.size>(method==='captions'?1500000:157286400))return message(t('Fichier incompatible ou trop volumineux.','Unsupported or oversized file.'))
  if((!quickFile||corrected)&&$('#quickText').value.trim()&&!confirm(t('Remplacer le texte saisi ?','Replace the current text?')))return
  discard();mode=method;quickFile=file;highlight()
  if(method!=='captions')window.prepareExtractor?.(method==='image'?quick.from:null)
  if(method==='captions')loadCues(file)
 }
 async function loadCues(f){
  const current=quickFile
  if(!f)return
  clearSound();abortRead();clearResults()
  try{
   const data=await window.readTranscript(f)
   if(quickFile!==current||!$('#quickText'))return
   extracted={...data,imported:true};corrected=false;quick.text=data.text;$('#quickText').value=data.text
   captions($('.multilingual'),data.chunks,data.chunks?.map(c=>c.text)||[],$('#fromQuick').value)
   message(t('Transcription prête','Transcript ready'))
  }catch{message(t('Sous-titres illisibles. Utilisez TXT, SRT ou VTT.','Cannot read subtitles. Use TXT, SRT or VTT.'))}
 }
 function clear(){
  discard();highlight()
  if(mode==='text')$('#quickText').focus()
 }
 function render(){
  clearSound();revoke()
  if(quick.siteLang!==lang){quick.to=null;quick.result='';finished=false}
  quick.siteLang=lang
  const dest=quick.to||(!availableText(lang)||lang===quick.from?(quick.from==='fr'?'en':'fr'):lang)
  main.innerHTML=`<section class="readerTop studioHero"><div class="wrap">
  <div class="eyebrow">${t('Studio de traduction','Translation studio')}</div>
  <h1>${t('Traduction rapide','Quick translation')}</h1>
  <p>${t('Lisez une image, écoutez une traduction ou sous-titrez une vidéo.','Read text in images, listen to a translation or subtitle a video.')}</p></div></section>
  <section class="wrap block readerMain quickWrap">
  <article data-reader class="translateBox multilingual">
  <div class="modeBar" role="group" aria-label="${t('Type de contenu','Content type')}">${all.map(k=>`<button type="button" data-method="${k}">${ico(iconsByType[k],20)}<span>${label(k)}</span></button>`).join('')}</div>
  <div class="translateCols">
  <div class="fromPane">
   <label>${t('Texte original','Source text')}<select id="fromQuick">${chooseLang(quick.from,true)}</select></label>
   <input hidden id="quickFile" type="file">
   <button type="button" id="dropFile" hidden>${ico('Upload',27)}<strong></strong><small></small></button>
   <div id="selectedFile"></div>
   <textarea dir="auto" id="quickText" aria-label="${t('Texte original','Source text')}" rows="7">${esc(quick.text)}</textarea>
   <div class="inputActions">
    <label id="fileExtra" class="filePick" hidden>${ico('Captions',17)}TXT / SRT / VTT<input id="vttIn" type="file" accept=".srt,.vtt,.txt"></label>
    <button type="button" id="deskClear" aria-label="${t('Effacer','Clear')}" title="${t('Effacer','Clear')}">${ico('X',17)}${t('Effacer','Clear')}</button>
    <button type="button" class="btn green" id="deskTranslate" data-quick="translate" aria-describedby="privacyNote"></button>
   </div>
  </div>
  <div class="toPane">
   <label>${t('Traduction','Translation')}<select class="readerLang" id="toQuick">${chooseLang(dest,true)}</select></label>
   <textarea dir="auto" rows="7" aria-label="${t('Traduction','Translation')}" class="result" placeholder="${t('Votre traduction apparaîtra ici.','Your translation will appear here.')}"></textarea>
   <div class="captionTools"></div>${controls()}
  </div></div>
  ${progressLine()}
  <div class="privacyLine"><label><input id="privateMode" type="checkbox" ${getPref('translate-mode','')==='local'?'checked':''}> ${t('Mode local','On device')}</label><small id="privacyNote"></small></div>
  </article><div class="readerFoot">${button('publications',t('Voir les publications','View posts'),'BookOpen','light')}${quickButton('advanced',t('Studio avancé','Advanced studio'),'SlidersHorizontal')}</div></section>`
  const box=$('.multilingual'),src=$('#quickText'),out=box.querySelector('.result'),file=$('#quickFile')
  out.value=quick.result||'';out.lang=dest
  highlight()
  if(extracted?.chunks&&(!corrected||timedEdit())){
   const lines=out.value?out.value.split('\n'):(timedEdit()||extracted).chunks.map(c=>c.text)
   captions(box,extracted.chunks,lines,out.value?dest:quick.from)
  }
  schoolSpeech.refresh(box);schoolSpeech.prime(dest)
  const local=$('#privateMode')
  function explain(){
   $('#privacyNote').textContent=local.checked?warning():t('Les fichiers restent sur l’appareil. Le texte à traduire peut être envoyé à MyMemory. Le premier traitement audio nécessite un téléchargement.','Files stay on this device. Text may go to MyMemory for translation. Speech tools download on first use.')
  }
  local.onchange=()=>{abortRead();setPref('translate-mode',local.checked?'local':'fast');explain()}
  explain()
  box.querySelector('.modeBar').onclick=e=>{
   const k=e.target.closest('[data-method]')?.dataset.method
   if(!k||k===mode)return
   if(quickFile||src.value.trim()){
    if((!quickFile||corrected)&&!confirm(t('Remplacer le texte saisi ?','Replace the current text?')))return
    discard()
   }
   mode=k;highlight()
   if(k==='image')window.prepareExtractor?.(quick.from)
   if(k==='text')src.focus()
   else $('#dropFile').focus({preventScroll:true})
  }
  $('#dropFile').onclick=()=>file.click()
  $('#deskClear').onclick=clear
  file.onchange=()=>attach(file.files[0])
  $('#vttIn').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)loadCues(f)}
  box.ondragover=e=>{e.preventDefault();box.classList.add('overFile')}
  box.ondragleave=e=>{if(!box.contains(e.relatedTarget))box.classList.remove('overFile')}
  box.ondrop=e=>{e.preventDefault();box.classList.remove('overFile');attach(e.dataTransfer.files[0])}
  box.onpaste=e=>{if(e.clipboardData?.files?.length){e.preventDefault();attach(e.clipboardData.files[0])}}
  src.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('#deskTranslate').click()}}
  src.oninput=()=>{
   schoolSpeech.cancelPreparation();clearSound();abortRead();clearResults()
   quick.text=src.value;corrected=!!quickFile&&!!src.value.trim()
   if(!corrected&&quickFile&&mode!=='captions'){extracted=null}
  }
  out.oninput=()=>{
   abortRead();clearSound();message('');quick.result=out.value
   captions(box,corrected&&!timedEdit()?null:extracted?.chunks,out.value.split('\n'),$('#toQuick').value)
  }
  $('#fromQuick').onchange=e=>{
   const prev=quick.from
   clearSound();abortRead();clearResults()
   quick.from=e.target.value
   if(quickFile&&!corrected&&mode!=='captions'&&!extracted?.imported){
    quick.text='';src.value='';extracted=null
   }
   if($('#toQuick').value===quick.from){$('#toQuick').value=prev;quick.to=prev;out.lang=prev;schoolSpeech.refresh(box)}
  }
 }
 function target(area,code){
  const again=finished
  clearResults()
  quick.to=code;area.querySelector('.result').lang=code
  schoolSpeech.refresh(area)
  if(again&&(quickFile||$('#quickText').value.trim()))perform(area,'translate')
 }
 function timedEdit(){
  if(!corrected||!extracted?.chunks)return null
  const lines=$('#quickText').value.trim().split('\n').map(line=>line.trim())
  if(lines.length!==extracted.chunks.length||lines.some(line=>!line))return null
  return {text:lines.join('\n'),chunks:extracted.chunks.map((c,i)=>({...c,text:lines[i]}))}
 }
 function source(){
  const timed=timedEdit()
  return {file:quickFile,type:mode,extracted:timed||extracted,edited:!timed&&corrected&&$('#quickText').value.trim()}
 }
 function remember(data){extracted=data}
 function complete(){
  finished=true
  const pane=$('.multilingual .toPane')
  if(pane&&innerWidth<801&&pane.getBoundingClientRect().top>innerHeight*.72&&$('.multilingual').getBoundingClientRect().bottom>0&&$('#deskTranslate').getBoundingClientRect().top>=0){
   pane.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  }
 }
 return {render,revoke,clear,target,source,remember,complete}
})()
