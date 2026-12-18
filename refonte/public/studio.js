'use strict'
const langs={
 ru:['Russe','Russian','ru_RU-dmitri-medium'],
 fr:['Français','French','fr_FR-tom-medium'], en:['Anglais','English','en_US-joe-medium'],
 es:['Espagnol','Spanish','es_ES-davefx-medium'], pt:['Portugais','Portuguese','pt_BR-faber-medium'],
 de:['Allemand','German','de_DE-thorsten-medium'], it:['Italien','Italian','it_IT-paola-medium'],
 tr:['Turc','Turkish','tr_TR-fahrettin-medium'],zh:['Chinois','Chinese','zh_CN-huayan-medium'],
 sw:['Swahili','Swahili','sw_CD-lanfrica-medium'],ar:['Arabe','Arabic','ar_JO-kareem-medium']
}
function language(code){return t(langs[code][0],langs[code][1])}
function statuses(){return [t('À traduire','To translate'),t('Traduit','Translated'),t('Enregistré','Recorded'),t('Mixé','Mixed'),t('Validé','Approved')]}
function options(list,value){return Object.entries(list).map(([key,name])=>`<option value="${esc(key)}" ${String(value)===key?'selected':''}>${esc(name)}</option>`).join('')}
function langOptions(code){return options(Object.fromEntries(Object.keys(langs).map(key=>[key,language(key)])),code)}
const uid=()=>crypto.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now()
const segment=(source='',start=0,end=0)=>({id:uid(),start,end,source,target:'',status:0,notes:'',pause:'',tone:'',rhythm:'',emotion:'',takes:[],log:[]})
let stored=[]
try{stored=JSON.parse(getPref('projects','[]'))}catch{}
let projects=Array.isArray(stored)?stored:[],project=null,pos=0,tabName='edit',filterBy='all'
const current=()=>project?.segments[pos]
function saveProjects(){
 if(!setPref('projects',JSON.stringify(projects)))toast(t('Stockage indisponible. Exportez le texte avant de fermer.','Storage unavailable. Export text before leaving.'))
}
const ctl=(act,text,icon,cls='light',other='')=>`<button type="button" class="btn ${cls}" data-studio="${act}" ${other}>${icon?ico(icon,18):''}${text}</button>`
const showTime=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
function studioLeave(){stopAudio();cancelJob();if(recording)stopRecording();if(project)saveProjects()}
function studioOpen(){
 if(!project){
  main.innerHTML=pageHead('studio',t('Importez un texte ou une prise de voix. Travaillez dans la langue de votre choix, de la première phrase au doublage final.','Start with a text or a voice recording. Work in your chosen language from the first sentence to the final voice-over.'))+
  `<section class="wrap block"><div class="studioTop"><h2>${t('Mes projets','My projects')}</h2><button class="btn light" data-quick="simple">${t('Traduction rapide','Quick translation')}</button>${ctl('new',t('Nouveau projet','New project'),'Plus','green')}</div>
  <p class="intro">${t('Vos projets restent dans ce navigateur sur cet appareil.','Your projects are stored in this browser on this device.')}</p>
  ${projects.length?projects.map((p,i)=>`<div class="projectRow"><button data-studio="open" data-n="${i}">${ico('FolderOpen',24)}<span>${esc(p.name)}<small>${language(p.from)} · ${language(p.to)} · ${p.segments.length} segments</small></span></button>${ctl('delete','','Trash2','light',`aria-label="${t('Supprimer','Delete')}" data-n="${i}"`)}</div>`).join(''):
  `<button class="empty" data-studio="new">${ico('AudioLines',42)}<b>${t('Commencer une traduction','Start translating')}</b><span>${t('Ajoutez un audio, un fichier texte ou un passage à traduire.','Add audio, a text file or a passage to translate.')}</span></button>`}
  <div class="tech">${t('La traduction, la transcription et la voix de synthèse sont facultatives. Au premier usage, elles nécessitent Internet pour télécharger les modèles sur cet appareil. Prévoyez plusieurs centaines de Mo et utilisez de préférence un ordinateur.','Translation, transcription and speech generation are optional. On first use they need internet access to download models to this device. Allow several hundred MB and use a desktop computer if possible.')}</div></section>`
  return
 }
 editor()
}
function newProject(){
 modal(`<h2>${t('Nouveau projet','New project')}</h2><form id="newProject" class="stack">
 <label>${t('Nom du projet','Project name')}<input name="title" required maxlength="110" autofocus></label>
 <div class="cols"><label>${t('Langue d’origine','Original language')}<select name="from">${langOptions(lang)}</select></label><label>${t('Traduire en','Translate to')}<select name="to">${langOptions(lang==='fr'?'en':'fr')}</select></label></div>
 <label>${t('Audio original ou texte (.txt)','Original audio or text (.txt)')}<input type="file" id="inputFile" name="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.txt,.mpeg"></label>
 <label>${t('Texte source, un segment par ligne','Source text, one segment per line')}<textarea name="text" rows="4" dir="auto"></textarea></label>
 <small>${t('Avec un audio seul, vous pourrez lancer la transcription ou saisir le texte manuellement.','With audio alone, you can run transcription or enter your text manually.')}</small>
 <div id="err" role="alert"></div><button class="btn green">${t('Créer le projet','Create project')}</button></form>`)
 const form=$('#newProject')
 $('#inputFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  if(!form.elements.title.value)form.elements.title.value=f.name.replace(/\.[^.]*$/,'')
  if(/\.txt$/i.test(f.name))form.elements.text.value=await f.text()
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const f=new FormData(form),from=f.get('from'),to=f.get('to'),file=f.get('file'),name=f.get('title').trim()
  const sound=file?.size&&!/\.txt$/i.test(file.name)
  const lines=f.get('text').split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
  const error=$('#err')
  if(!name||from===to){error.textContent=t('Donnez un nom au projet et choisissez deux langues différentes.','Enter a name and choose different languages.');return}
  const p={id:uid(),name,from,to,segments:lines.length?lines.map(x=>segment(x)):[segment()],audio:sound?file.name:'',settings:{rate:.93,pitch:1.07,profile:'',sample:'44100',bitrate:'96',tools:''}}
  form.querySelector('button').disabled=true
  if(sound)try{await audioStore('put',p.id,file)}catch{error.textContent=t('Impossible de sauvegarder cet audio. Vérifiez la place disponible ou créez un projet texte.','Audio storage failed. Check available space or create a text project.');form.querySelector('button').disabled=false;return}
  projects.unshift(p);saveProjects();box.close();selectProject(0)
 }
}
function selectProject(i){project=projects[i];pos=0;filterBy='all';tabName='edit';studioOpen();window.scrollTo(0,0)}
function stats(){
 const n=project.segments.filter(s=>s.status===4).length
 return `<span>${n} / ${project.segments.length} ${t('validés','approved')}</span><progress value="${n}" max="${project.segments.length}"></progress>`
}
const field=(key,title,placeholder='')=>`<label>${title}<input data-s="${key}" value="${esc(current()[key])}" placeholder="${esc(placeholder)}"></label>`
function editor(){
 stopAudio()
 const p=project
 const tabs=[['edit','AlignLeft',t('Segments','Segments')],['tracking','ListChecks',t('Suivi de la voix','Voice tracking')],['settings','SlidersHorizontal',t('Réglages','Settings')]]
 main.innerHTML=`<div class="desk"><div class="wrap">
 <div class="studioTop"><button class="back" data-studio="projects">${ico('FolderOpen',18)} ${t('Mes projets','My projects')}</button><div class="controls">${ctl('export',t('Exporter','Export'),'Download','green')}</div></div>
 <div class="studioTop"><div><h1>${esc(p.name)}</h1><span>${language(p.from)} · ${language(p.to)}</span></div>
 <div id="stats">${stats()}</div></div>
 <div class="tabs">${tabs.map(([id,ic,title])=>`<button class="${tabName===id?'selected':''}" data-studio="tab" data-id="${id}">${ico(ic,18)} ${title}</button>`).join('')}</div>
 <div id="workspace">${tabName==='edit'?editView():tabName==='settings'?settings():tracking()}</div>
 <div class="tech">${t('Enregistrement local dans ce navigateur. Exportez votre travail avant d’effacer ses données.','Saved in this browser. Export your work before clearing browser data.')}</div>
 </div></div>`
 if(tabName==='edit'){loadPlayer();const chosen=$('.seglist .chosen');if(chosen)chosen.parentElement.scrollTop=chosen.offsetTop-12}
}
function segList(){
 return project.segments.map((s,i)=>(filterBy==='all'||s.status===Number(filterBy))?`<button class="${pos===i?'chosen':''}" data-studio="segment" data-n="${i}"><b>${i+1}. ${esc(s.source.slice(0,55)||t('Nouveau segment','New segment'))}</b><small>${s.end?showTime(s.start)+' · ':''}${statuses()[s.status]}</small></button>`:'').join('')||`<p>${t('Aucun segment','No segments')}</p>`
}
function editView(){
 const p=project,s=current()
 return `<div class="workgrid"><aside class="side">
 <select aria-label="${t('Filtrer par état','Filter by status')}" id="filter"><option value="all">${t('Tous les états','All statuses')}</option>${options(statuses(),filterBy)}</select>
 <div class="seglist">${segList()}</div>${ctl('add',t('Ajouter','Add segment'),'Plus')}</aside>
 <section class="sheet stack">
 <div class="studioTop"><b>Segment ${pos+1} / ${p.segments.length}</b><select data-s="status" aria-label="${t('État','Status')}">${options(statuses(),s.status)}</select></div>
 ${p.audio?`<div class="sourcePlayer"><span>${ico('Headphones')} ${esc(p.audio)}</span><audio id="original" controls preload="metadata"></audio>
 <div class="controls">${ctl('transcribe',t('Transcrire l’audio','Transcribe audio'),'AudioLines')}${ctl('clip',t('Écouter ce passage','Play segment'),'Play')}</div>
 <div class="cols bounds">${['start','end'].map((key,i)=>`<label>${i?t('Fin (s)','End (s)'):t('Début (s)','Start (s)')}<input data-s="${key}" min="0" type="number" step=".01" value="${s[key]}"></label>`).join('')}</div></div>`:''}
 <div class="cols"><label>${language(p.from)}<textarea data-s="source" dir="auto" lang="${p.from}" rows="6">${esc(s.source)}</textarea></label>
 <label>${language(p.to)}<textarea data-s="target" dir="auto" lang="${p.to}" rows="6">${esc(s.target)}</textarea></label></div>
 <div class="controls">${ctl('translate',t('Traduire','Translate'),'Languages','green')}${ctl('translateAll',t('Traduire les textes manquants','Translate missing text'),'ListChecks')}${ctl('speak',t('Écouter','Listen'),'Volume2')}</div>
 <details class="notes"><summary>${t('Indications de voix et ajustements','Voice cues and adjustments')}${ico('Plus')}</summary>
 <div class="cols">${field('pause',t('Pauses','Pauses'),t('Après la question','After the question'))}${field('tone',t('Intonation','Intonation'),t('Douce, légèrement plus haute','Soft, slightly higher'))}${field('rhythm',t('Rythme','Pace'),t('Calme et régulier','Calm and steady'))}${field('emotion',t('Émotion','Emotion'),t('Chaleur','Warmth'))}</div>
 <label>${t('Notes de diction','Delivery notes')}<textarea rows="3" data-s="notes">${esc(s.notes)}</textarea></label></details>
 <section class="takes"><h3>${t('Doublage','Voice-over')}</h3><div class="controls">${ctl('mic',t('Enregistrer ma voix','Record voice'),'Mic','green','id="mic"')}${ctl('generate',t('Générer une voix','Generate speech'),'AudioLines')}${ctl('take',t('Importer une prise','Import a take'),'Upload')}<input id="takefile" hidden type="file" accept="audio/*"></div>
 <div id="takes">${s.takes.map((v,i)=>`<div class="take"><span>${esc(v.name)}</span><audio controls preload="metadata" data-audio="${v.id}"></audio>${ctl('saveTake','','Download','light',`data-n="${i}" aria-label="${t('Télécharger','Download')}"`)}</div>`).join('')}</div></section>
 <div class="studioTop">${ctl('prev',t('Précédent','Previous'),'ChevronLeft','light',pos===0?'disabled':'')}${ctl('next',t('Suivant','Next'),'ChevronRight','light',pos===p.segments.length-1?'disabled':'')}</div>
 </section></div>`
}
function settings(){
 const v=project.settings
 return `<section class="sheet stack"><h2>${t('Voix de lecture','Preview voice')}</h2><div class="cols">
 ${[['rate',t('Vitesse','Speed')],['pitch',t('Hauteur','Pitch')]].map(([id,k])=>`<label>${k}<input type="number" data-pref="${id}" value="${v[id]}" step=".01" min=".5" max="1.5"></label>`).join('')}</div><small>${t('Pour la lecture du navigateur, 1 correspond à la voix normale. Une hauteur supérieure à 1 donne une voix moins grave.','For browser playback, 1 is the default. Higher pitch makes the voice less deep.')}</small>
 <label>${t('Consigne générale','Voice direction')}<textarea data-pref="profile" placeholder="${t('Diction calme, naturelle et moins grave','Calm, natural and less deep')}">${esc(v.profile)}</textarea></label>
 <h2>Linux Mint · Audacity</h2>
 <div class="cols"><label>${t('Fréquence du projet','Sample rate')}<select data-pref="sample">${options({44100:'44 100 Hz',48000:'48 000 Hz'},v.sample)}</select></label>
 <label>${t('Débit MP3 à retenir','MP3 bitrate note')}<select data-pref="bitrate">${options(Object.fromEntries([64,96,128,192,256,320].map(b=>[b,b+' kb/s'])),v.bitrate)}</select></label></div>
 <label>${t('Micro, niveau et effets','Microphone, levels and effects')}<textarea rows="4" data-pref="tools">${esc(v.tools)}</textarea></label>
 <small>${t('Ces valeurs servent de fiche de réglages à reproduire dans Audacity. Le mix du studio est exporté en WAV mono à la fréquence indiquée.','Use these notes to reproduce your settings in Audacity. The studio exports mono WAV at the selected sample rate.')}</small></section>`
}
function tracking(){
 return `<div class="sheet stack"><h2>${t('Carnet de voix','Voice journal')}</h2>
 <p>${t('Comparez la dernière prise à l’original, puis notez votre appréciation de 1 à 5.','Compare the latest take with the original, then rate it from 1 to 5.')}</p>
 <div class="cols"><label>Segment<select id="tracked">${options(project.segments.map((s,i)=>(i+1)+'. '+s.source.slice(0,55)),pos)}</select></label><label>${t('Ressemblance','Similarity')}<select id="similar">${options([1,2,3,4,5].reduce((o,v)=>({...o,[v]:v+' / 5'}),{}),3)}</select></label></div>
 <label>${t('Ajustement à essayer','Next adjustment')}<textarea id="adjust" rows="2" placeholder="${t('Ex. ralentir, alléger les graves et respirer après la question.','Try slowing down, lifting the pitch and pausing after the question.')}"></textarea></label>
 ${ctl('log',t('Ajouter au suivi','Add review'),'Plus','green')}
 <div>${project.segments.flatMap((s,i)=>s.log.map(log=>({...log,i}))).sort((a,b)=>b.at-a.at).map(l=>`<div class="log"><small>Segment ${l.i+1} · ${new Date(l.at).toLocaleString(lang)} · ${esc(l.take)}</small><b>${l.score} / 5</b> · ${esc(l.note)}</div>`).join('')}</div></div>`
}
function exportDialog(){
 modal(`<h2>${t('Exporter le projet','Export project')}</h2><div class="stack">
 ${ctl('bilingual',t('Script bilingue (.txt)','Bilingual script (.txt)'),'FileText')}
 ${ctl('labels',t('Repères Audacity (.txt)','Audacity labels (.txt)'),'ListMusic','light',project.segments.some(s=>s.end>s.start)?'':'disabled')}
 ${ctl('report',t('Suivi et réglages (.json)','Tracking and settings (.json)'),'FileDown')}
 ${ctl('mix',t('Doublage assemblé (.wav)','Combined voice-over (.wav)'),'AudioLines','green',project.segments.every(s=>s.takes.length)?'':'disabled')}
 <p>${t('Pour le WAV, ajoutez au moins une prise par segment. La dernière prise de chaque segment est utilisée. Un passage trop long décale le suivant pour préserver les mots. Les repères nécessitent une fin supérieure au début.','For WAV, add at least one take per segment. The latest take is used. Long takes delay the following segment to avoid cutting words. Labels require an end time after the start.')}</p></div>`)
}
document.addEventListener('input',e=>{
 if(!project||route!=='studio')return
 const el=e.target,{s,pref}=el.dataset
 if(s){
  current()[s]=['status','start','end'].includes(s)?Math.max(0,Number(el.value)):el.value
  if(['source','status'].includes(s)){$('.seglist').innerHTML=segList();$('#stats').innerHTML=stats()}
  saveProjects()
 }
 if(pref){
  project.settings[pref]=['rate','pitch'].includes(pref)?Math.max(.5,Math.min(1.5,Number(el.value)||1)):el.value;saveProjects()
 }
})
document.addEventListener('change',e=>{
 if(route!=='studio')return
 if(e.target.id==='filter'){filterBy=e.target.value;$('.seglist').innerHTML=segList()}
 if(e.target.id==='takefile'&&e.target.files[0])addTake(e.target.files[0],e.target.files[0].name)
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-studio]')
 if(!b)return
 const a=b.dataset.studio,i=+b.dataset.n
 if(recording&&a!=='mic')return toast(t('Terminez votre prise avant de continuer.','Stop recording to continue.'))
 if(a==='new')return newProject()
 if(a==='open')return selectProject(i)
 if(a==='delete'){
  if(!confirm(t('Supprimer ce projet et ses prises ?','Delete this project and its takes?')))return
  const p=projects.splice(i,1)[0];saveProjects();studioOpen()
  for(const key of [p.id,...p.segments.flatMap(s=>s.takes.map(v=>v.id))])audioStore('delete',key).catch(()=>{})
  return
 }
 const p=project,s=current()
 if(!p)return
 switch(a){
  case 'projects':studioLeave();project=null;studioOpen();break
  case 'tab':tabName=b.dataset.id;editor();break
  case 'add':p.segments.push(segment('',p.segments.at(-1).end));pos=p.segments.length-1;filterBy='all';saveProjects();editor();break
  case 'segment':pos=i;editor();break
  case 'next':pos++;editor();break
  case 'prev':pos--;editor();break
  case 'log':{
   const entry=p.segments[+$('#tracked').value]
   entry.log.push({score:+$('#similar').value,at:Date.now(),note:$('#adjust').value,take:entry.takes.at(-1)?.name||''})
   pos=+$('#tracked').value;saveProjects();editor();break
  }
  case 'export':return exportDialog()
  case 'report':return download(p.name+'.json',JSON.stringify(p,null,2),'application/json')
  case 'bilingual':return download(p.name+'.txt',p.segments.map((row,n)=>[n+1+' · '+statuses()[row.status],row.source,row.target,row.pause,row.tone,row.rhythm,row.emotion,row.notes].filter(Boolean).join('\n')).join('\n\n'))
  case 'labels':return download('Audacity.txt',p.segments.map((row,n)=>row.end>row.start?[row.start,row.end,(n+1)+' '+row.source.replace(/\s+/g,' ').slice(0,55)].join('\t'):'').filter(Boolean).join('\n'))
  case 'take':return $('#takefile').click()
  case 'cancel':return box.close()
  default:await audioAction(a,i)
 }
})
