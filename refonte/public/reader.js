'use strict'
const visitorLanguages=window.schoolLocale.languages
const availableText=code=>!lexicon.catalogue[code]||lexicon.automatic.has(code)
const chooseLang=(selected,all=false)=>options(Object.fromEntries(Object.entries(all?{...visitorLanguages,it:'Italiano'}:visitorLanguages).filter(([k])=>availableText(k))),selected)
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
 $$('[data-quick="listen"]').forEach(b=>{if(b.dataset.reading){b.innerHTML=ico('Headphones',17)+t('Écouter','Listen');delete b.dataset.reading}})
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
  translationDesk.revoke()
  quick.text=$('#quickText').value;quick.from=$('#fromQuick').value
  quick.to=$('#toQuick').value;quick.result=$('.translateBox .result').value
 }
}
function note(area,txt){area.querySelector('.note').textContent=txt}
function progressLine(){return `<div class="progressLine"><small class="note" role="status"></small><button class="cancelRead" type="button" data-quick="cancel" hidden>${t('Annuler','Cancel')}</button></div>`}
function controls(){return `<div class="buttonRow">${quickButton('listen',t('Écouter','Listen'),'Headphones','green')}${quickButton('copy',t('Copier','Copy'),'Copy')}${quickButton('text',t('Texte','Text'),'Download')}${quickButton('wav',t('Voix WAV','WAV voice'),'AudioLines')}</div>${schoolSpeech.controls()}`}
const warning=()=>t('Les modèles de traduction et de voix se téléchargent sur cet appareil au premier usage et peuvent nécessiter plusieurs centaines de Mo.','Translation and speech models download to this device on first use and may need several hundred MB.')
function quickScreen(){translationDesk.render()}
const fileTexts=new Map()
// Public posts only. Studio files, private transcripts and their URLs never enter this store.
function rememberedPost(key){
 if(fileTexts.has(key))return fileTexts.get(key)
 try{
  const value=JSON.parse(sessionStorage.getItem('gswg-file-1-'+key))
  if(!value||typeof value.text!=='string'||!value.text.trim())return
  if(value.chunks&&(!Array.isArray(value.chunks)||!value.chunks.every(c=>typeof c.text==='string'&&Number.isFinite(c.start)&&Number.isFinite(c.end))))return
  return {text:value.text,chunks:value.chunks}
 }catch{}
}
function rememberPost(key,value){
 if(fileTexts.size>=10)fileTexts.delete(fileTexts.keys().next().value)
 fileTexts.set(key,value)
 try{
  const data=JSON.stringify({text:value.text,chunks:value.chunks})
  if(data.length>210000)return
  const old=Object.keys(sessionStorage).filter(k=>k.startsWith('gswg-file-1-'))
  if(old.length>=6)sessionStorage.removeItem(old[0])
  sessionStorage.setItem('gswg-file-1-'+key,data)
 }catch{}
}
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
    if(!availableText(lang)||lang===schoolMedia.origin(earlier[i]))continue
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
 <label class="targetLabel">${ico('Languages',18)}${t('Traduire en','Translate to')}<select aria-label="${t('Traduire en','Translate to')}" class="readerLang">${chooseLang(source===lang||!availableText(lang)?(source==='fr'?'en':'fr'):lang)}</select></label></div>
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
// Keep each cue's boundaries. Split long sentences into readable screens within that interval.
function captionBlocks(part,line){
 const words=line.trim().replace(/\s+/g,' ').match(/[\u3400-\u9fff]|[^\s\u3400-\u9fff]+\s*/gu)||[]
 if(!words.length||line.length<=80||part.end-part.start<3)return [{...part,text:line}]
 const total=words.join('').length,n=Math.min(Math.ceil(total/74),Math.floor((part.end-part.start)/1.45))
 const blocks=[]
 let start=part.start,text='',used=0
 for(const word of words){
  const size=(total-used)/(n-blocks.length)
  if(text&&blocks.length<n-1&&text.length+word.length/2>size){
   used+=text.length
   const end=part.start+(part.end-part.start)*used/total
   blocks.push({text:text.trim(),start,end})
   text='';start=end
  }
  text+=word
 }
 blocks.push({text:text.trim(),start,end:part.end})
 return blocks
}
function captions(area,parts,lines,code){
 removeCaptions(area)
 if(!parts?.length||lines.length!==parts.length)return
 const time=seconds=>{
  const ms=Math.max(0,Math.round(seconds*1000))
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0')
 }
 const vtt='WEBVTT\n\n'+parts.flatMap((p,i)=>captionBlocks(p,lines[i])).map(p=>time(p.start)+' --> '+time(Math.max(p.start+.1,p.end))+'\n'+p.text.replace(/\s+/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join('\n\n')+'\n'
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
 area.querySelector('.postTools,.captionTools').append(link)
}
async function translateMedia(task,p,area,to,from,valid){
 const own=!p,state=own?translationDesk.source():null
 const type=own?state.type:schoolMedia.type(p)
 const key=own?null:[p.id,p.updated_at,schoolMedia.source(p),from].join(':')
 const signal=task.abort.signal
 const local=area.querySelector('#privateMode')?.checked??(getPref('translate-mode','')==='local')
 const current=()=>valid()&&!signal.aborted
 const display=(texts,code,parts,complete=true)=>{
  if(!current())return
  if(!own||code===to){
   const value=texts.join('\n')
   if(own)quick.result=value
   showResult(area,value,code,true)
   if(!own)area.querySelector('.typeTag').textContent=schoolMedia.label(type)+' · '+(visitorLanguages[code]||code)
  }
  if(complete)captions(area,parts,texts,code)
 }
 function original(value){
  if(!own||!current())return
  $('#quickText').value=value;quick.text=value
 }
 let source=own?state.extracted:rememberedPost(key)
 let partialWork=Promise.resolve(),failed=false
 const cues=[],translatedCues=[]
 function partial(chunk){
  if(!current())return
  cues.push(...chunk)
  const all=cues.map(c=>c.text)
  original(all.join('\n'))
  if(!translatedCues.length)display(all,from,null,false)
  if(local||from===to)return
  partialWork=partialWork.then(async()=>{
   if(!current()||failed)return
   const lines=await translated(task,chunk.map(c=>c.text),from,to,false)
   if(!current())return
   translatedCues.push(...lines)
   display(translatedCues,to,null,false)
  }).catch(()=>{failed=true})
 }
 if(!source){
  note(area,t('Extraction du texte…','Extracting text…'))
  const media=own?state.file:safeURL(schoolMedia.source(p))
  if(!media)throw Error('file')
  source=await window.extractPublication(media,type,from,signal,txt=>{if(current())note(area,txt)},partial)
  if(!current())return
  if(own)translationDesk.remember(source)
  else rememberPost(key,source)
 }
 if(!own)area.dataset.media='1'
 original(source.text)
 const parts=source.chunks
 const inputs=parts?.length?parts.map(v=>v.text):[source.text]
 if(from===to){
  display(inputs,from,parts)
 }else{
  if(!translatedCues.length)display(inputs,from,parts)
  note(area,t('Traduction','Translation')+'…')
  await partialWork
  if(!current())return
  const cacheKey=from+'-'+to+(local?'-local':'')
  source.translations??={}
  const rendered=translatedCues.length===inputs.length&&!failed?translatedCues:source.translations[cacheKey]
  if(failed){if(own)captions(area,parts,inputs,from);throw Error('service')}
  const result=rendered||await translated(task,inputs,from,to,false)
  if(!current())return
  source.translations[cacheKey]=result
  display(result,to,parts)
 }
 if(own)translationDesk.complete()
 note(area,t('Terminé','Done')+' · '+(visitorLanguages[to]||to.toUpperCase()))
}
function translationError(error){
 const diagnostic={
  file:['Impossible d’ouvrir le fichier. Téléchargez l’original puis importez-le dans le studio.','Cannot open the file. Download the original and import it in the studio.'],
  size:['Fichier trop volumineux. Choisissez un extrait plus court.','File too large. Choose a shorter excerpt.'],
  duration:['Choisissez un extrait de moins de 90 minutes.','Choose an excerpt under 90 minutes.'],
  track:['Aucune piste sonore audible. Ajoutez une transcription TXT ou des sous-titres.','No audible track. Add a TXT transcript or subtitles.'],
  codec:['Format audio non lisible. Essayez un MP3 ou ajoutez un fichier SRT.','Cannot decode audio. Try MP3 or add an SRT file.'],
  model:['Le moteur vocal n’a pas pu se charger. Vérifiez la connexion ou ajoutez des sous-titres.','Speech engine could not load. Check your connection or add subtitles.'],
  speech:['Aucune parole reconnue. Vérifiez la langue de départ ou ajoutez une transcription.','No speech recognised. Check the source language or add a transcript.'],
  image:['Image illisible. Choisissez un fichier JPG ou PNG.','Cannot open this image. Choose JPG or PNG.'],
  noText:['Aucun texte lisible. Essayez une photo plus nette ou un cadrage plus serré.','No readable text. Try a sharper image or a closer crop.'],
  ocr:['Impossible de lire le texte. Vérifiez la langue et réessayez.','Cannot recognise text. Check the language and retry.'],
  local:['Cliquez sur Traduire pour activer cette langue sur cet appareil.','Select Translate to activate this language on this device.'],
  service:['Traduction en ligne indisponible. Réessayez ou utilisez le mode local du studio.','Online translation unavailable. Retry or use on-device mode in the studio.'],
  empty:['Ajoutez un texte ou un fichier.','Add text or a file.'],
  fallback:['Opération impossible. Vérifiez le format, la connexion et la mémoire disponible.','Unable to complete. Check the format, connection and available memory.']
 }
 return t(...(Object.hasOwn(diagnostic,error.message)?diagnostic[error.message]:diagnostic.fallback))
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
 return schoolSpeech.play(area,text,code)
}
async function perform(area,action,automatic=false){
 if(automatic&&readingTask)return
 abortRead()
 const row=area.dataset.post,p=row==null?null:earlier[row]
 const to=area.querySelector('.readerLang').value
 const from=sourceCode(area)
 const state=p?null:translationDesk.source()
 if(action==='translate'&&!availableText(from)){note(area,t('La traduction automatique de cette langue est indisponible.','Automatic translation is unavailable for this language.'));return}
 if(!p&&action==='translate'&&state.type!=='text'&&!state.file){$('#quickFile').click();return}
 if(!p&&action==='translate'&&state.file&&!state.edited)action='extract'
 if(p&&action==='translate'&&!automatic&&!p.body?.trim()&&['image','pdf','audio','video'].includes(schoolMedia.type(p)))action='extract'
 const task=readingTask={area,abort:new AbortController()}
 const valid=()=>readingTask===task&&area.isConnected
 area.setAttribute('aria-busy','true');area.querySelector('[data-quick=translate]').disabled=true
 area.querySelector('.cancelRead').hidden=false
 note(area,t('Préparation…','Preparing…'))
 try{
  if(action==='extract'){
   removeCaptions(area);if(p)area.dataset.media='1'
   return await translateMedia(task,p,area,to,from,valid)
  }
  if(action==='translate'&&p){removeCaptions(area);delete area.dataset.media}
  if(action==='wav'){
   const text=getResult(area)
   if(!text)throw Error('empty')
   const target=area.querySelector('.resultWrap')?.hidden?sourceCode(area):area.querySelector('.result').lang||to
   const voice=schoolSpeech.selected(target)
   if(!voice){note(area,t('Export vocal indisponible pour cette langue.','Voice export unavailable for this language.'));return}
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
  if(p&&action==='translate'&&to!=='fr'){
   const fast=window.publishedText(p,to)
   if(fast){showResult(area,fast,to);note(area,'');return}
  }
  const key=action!=='original'&&p?'gswg-msg-3-'+p.id+'-'+p.updated_at+'-'+to:null
  if(key){let cached;try{cached=sessionStorage.getItem(key)}catch{}if(cached){showResult(area,cached,to);note(area,'');return}}
  if(p&&to===from&&action==='translate'){originalView(area);return}
  const texts=p?[p.title,postBody(p)].map(s=>s?.trim()).filter(Boolean):[$('#quickText').value.trim()]
  if(action==='original'&&p){
   const resp=await fetch(safeURL(p.attachment_url),{signal:task.abort.signal})
   if(!resp.ok)throw Error('file')
   const file=await resp.blob()
   if(valid()){download(p.attachment_name||'GSWG',file);note(area,'')}
   return
  }
  if(!texts[0])throw Error('empty')
  const translatedLines=await translated(task,texts,from,to,automatic)
  if(!valid())return
  if(!translatedLines)throw Error('service')
  const result=translatedLines.join('\n\n')
  if(key&&result.length<100000)try{sessionStorage.setItem(key,result)}catch{}
  showResult(area,result,to);note(area,'')
  if(!p){quick.result=result;translationDesk.complete()}
 }catch(err){
  if(valid()){
   task.abort.abort()
   note(area,translationError(err))
  }
 }finally{
  if(valid()){readingTask=null;if(!task.abort.signal.aborted&&!automatic&&action!=='wav'&&action!=='original'&&getResult(area))schoolSpeech.prepare(area)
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
 else translationDesk.target(area,e.target.value)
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
 if(key==='clearFile'){translationDesk.clear();return}
 if(!area)return
 if(key!=='listen')clearSound()
 if(key==='source'){area.dataset.chosen='1';abortRead();originalView(area);return}
 if(['translate','audio','wav','original','extract'].includes(key)){
  area.dataset.chosen='1'
  return perform(area,key)
 }
 const text=getResult(area)
 if(!text)return readingTask?.area===area?undefined:note(area,t('Ajoutez un texte ou un fichier.','Add text or a file.'))
 const code=area.querySelector('.resultWrap')?.hidden?sourceCode(area):area.querySelector('.result').lang||area.querySelector('.readerLang').value
 if(key==='copy'){
  try{await navigator.clipboard.writeText(text);note(area,t('Texte copié','Text copied'))}catch{download('EMPD-'+code+'.txt',text)}
 }
 if(key==='text')download('EMPD-'+code+'.txt',text)
 if(key==='listen'){
  const btn=area.querySelector('.readerLang')
  if(area.querySelector('.resultWrap')?.hidden && availableText(lang) && lang!==sourceCode(area) && btn.value!==sourceCode(area) && !area.dataset.chosen){
   await perform(area,'translate')
   if(!area.isConnected||area.querySelector('.resultWrap').hidden)return
   return readAloud(area,getResult(area),area.querySelector('.result').lang)
  }
  readAloud(area,text,code)
 }
})
