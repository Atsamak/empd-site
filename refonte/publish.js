import {supabase as db} from '../supabaseClient.js'
const M=window.schoolMedia
const T=(fr,en)=>window.schoolLocale.translate(fr,en)
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=k=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[k]||''}</svg>`
const formats={
 image:{jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'},
 pdf:{pdf:'application/pdf'},
 audio:{mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav',mpeg:'audio/mpeg'},
 video:{mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime'}
}
const MAX=50*1024*1024
function fileInfo(file,kind){
 const ext=file.name.split('.').pop().toLowerCase()
 const type=Object.hasOwn(formats[kind],ext)&&formats[kind][ext]
 if(!type||!file.size||file.size>MAX||file.type&&file.type!=='application/octet-stream'&&!file.type.startsWith(type.split('/')[0]+'/')&&!(ext==='ogg'&&file.type==='application/ogg'))throw Error(T('Fichier incompatible ou trop volumineux.','Unsupported or oversized file.'))
 return {type,ext}
}
export function typeButtons(prop='data-post-type'){
 return `<div class="formatGrid">${M.types.map(k=>`<button type="button" ${prop}="${k}">${icon(M.icons[k])}<span>${M.label(k)}</span></button>`).join('')}</div>`
}
function failure(e){
 const reason=String(e?.message||'')
 if(['42501','PGRST301','PGRST303'].includes(e?.code)||/policy|permission|token|access denied|unauthorized|forbidden|403/i.test(reason))return T('Session expirée ou droits insuffisants. Reconnectez-vous avec un compte administrateur.','Sign in again with an administrator account.')
 if(/Failed to fetch|network|offline|timeout|aborted|load failed/i.test(reason)||e?.name==='TimeoutError')return T('Connexion interrompue. Vérifiez le réseau puis réessayez.','Connection interrupted. Check the network and retry.')
 if(e?.code==='23505')return T('Cette publication existe déjà. Actualisez la liste.','This post already exists. Refresh the list.')
 if(e?.code||e?.statusCode||e?.originalResponse)return T('Échec de l’enregistrement.','Could not save.')+' '+String(e.code||e.statusCode||e.originalResponse?.getStatus?.()||'')
 return reason||T('Enregistrement impossible.','Could not save.')
}
async function sendFile(file,info,path,session,progress,cancel){
 const bucket=db.storage.from('empd-media')
 const api=new URL(import.meta.env.VITE_SUPABASE_URL)
 if(file.size>6*1024*1024&&/^[a-z0-9-]+\.supabase\.co$/.test(api.hostname)){
  const {Upload}=await import('tus-js-client')
  if(cancel.aborted)throw Error('cancel')
  await new Promise((resolve,reject)=>{
   const upload=new Upload(file,{
    endpoint:'https://'+api.hostname.replace('.supabase.co','.storage.supabase.co')+'/storage/v1/upload/resumable',
    headers:{authorization:'Bearer '+session.access_token},
    chunkSize:6*1024*1024,uploadDataDuringCreation:true,retryDelays:[0,1000,2500,5000],
    storeFingerprintForResuming:false,metadata:{bucketName:'empd-media',objectName:path,contentType:info.type,cacheControl:'3600'},
    onProgress:(n,total)=>progress(Math.floor(100*n/total)),
    onSuccess:()=>finish(),onError:e=>finish(e)
   })
   function finish(err){clearTimeout(timer);cancel.removeEventListener('abort',stop);err?reject(err):resolve()}
   const stop=()=>{upload.abort().catch(()=>{});finish(Error(cancel.aborted?'cancel':'timeout'))}
   const timer=setTimeout(stop,20*60000)
   cancel.addEventListener('abort',stop,{once:true})
   upload.start()
  })
 }else{
  await new Promise((resolve,reject)=>{
   const request=new XMLHttpRequest()
   request.open('POST',api.origin+'/storage/v1/object/empd-media/'+path)
   request.setRequestHeader('apikey',import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
   request.setRequestHeader('Authorization','Bearer '+session.access_token)
   request.setRequestHeader('Content-Type',info.type)
   request.timeout=180000
   request.upload.onprogress=e=>{if(e.lengthComputable)progress(Math.floor(e.loaded*100/e.total))}
   request.onerror=()=>reject(Error('network'))
   request.ontimeout=()=>reject(Error('timeout'))
   request.onabort=()=>reject(Error('cancel'))
   request.onload=()=>{
    if(request.status>=200&&request.status<300)return resolve()
    let reason
    try{reason=JSON.parse(request.responseText).message}catch{}
    reject({message:reason||String(request.status),statusCode:request.status})
   }
   if(cancel.aborted)return reject(Error('cancel'))
   cancel.addEventListener('abort',()=>request.abort(),{once:true})
   request.send(file)
  })
 }
 return bucket.getPublicUrl(path).data.publicUrl
}
export function editor({post,dialog,user,initial,onSaved,lock}){
 const id=post?.id||crypto.randomUUID()
 const original=M.type(post),isFile=()=>Object.hasOwn(formats,kind)
 let kind=initial||original,selected=null,previewURL,stored,operation,writing=false,retryId=false
 const oldYT=window.schoolVideo(post?.attachment_url)
 const defaultSection=post?M.destination(post):M.home[kind]
 const origin=M.origin(post)
 dialog.classList.add('composer')
 dialog.innerHTML=`<div class="publishTop"><div><small>EMPD / GSWG</small>
 <h2 id="mgmtTitle">${post?T('Modifier la publication','Edit post'):T('Nouvelle publication','New post')}</h2></div>
 <button class="round" type="button" data-do="close" aria-label="${T('Fermer','Close')}">${icon('X')}</button></div>
 <form class="postForm">
 <fieldset>
 ${typeButtons()}
 <div class="postSettings">
 <label>${T('Rubrique','Section')}<select name="section">${M.sections.map(k=>`<option value="${k}" ${defaultSection===k?'selected':''}>${M.section(k)}</option>`).join('')}</select></label>
 <label>${T('Langue d’origine','Original language')}<select name="language">${Object.entries(window.schoolLocale.languages).map(([code,name])=>`<option value="${code}" ${code===origin?'selected':''}>${name}</option>`).join('')}</select></label></div>
 <small id="where"></small>
 <div id="filePanel"><label class="dropHere">${icon('Upload')}<span id="pick"></span><input type="file" name="upload"></label><div id="previewFile"></div>
 <small>${T('Les fichiers sont accessibles par lien même en brouillon. Déposez uniquement les médias autorisés.','Files are public by URL even in drafts. Only upload authorised media.')}</small></div>
 <div id="youtubePanel"><label>YouTube<input name="link" type="url" placeholder="https://youtu.be/…" value="${safe(oldYT?.url)}"></label>
 <select name="display" aria-label="YouTube"><option value="embed">${T('Lire sur le site','Play on the site')}</option><option value="link" ${post?.attachment_mime_type==='video/youtube-link'?'selected':''}>${T('Ouvrir sur YouTube','Open YouTube')}</option></select></div>
 <label>${T('Titre','Title')}<input type="text" name="headline" maxlength="200" value="${safe(post?.title)}" placeholder="${T('Facultatif, généré si vide','Optional, generated if blank')}"></label>
 <label><span id="bodyLabel"></span><textarea name="body" rows="4" maxlength="80000" dir="auto">${safe(post?.body)}</textarea></label>
 <div class="prepTools"><button type="button" id="extract">${icon('Captions')}${T('Extraire le texte','Extract text')}</button>
 <label class="importTxt">${icon('FileText')}TXT / SRT / VTT<input type="file" name="subtitles" accept=".txt,.srt,.vtt"></label></div>
 <small id="extractHelp"></small>
 </fieldset>
 <div class="publishFinish">
 <div role="alert" id="publishError"></div><div role="status" id="publishStatus"></div><progress max="100" hidden></progress>
 <div class="buttonRow"><button class="btn light" type="button" id="halt" hidden>${T('Annuler','Cancel')}</button>
 <button class="btn light" type="submit" value="draft">${post?.status==='published'?T('Remettre en brouillon','Move to drafts'):T('Enregistrer le brouillon','Save draft')}</button>
 <button class="btn green" type="submit" value="published">${icon('Check')}${post?.status==='published'?T('Mettre à jour','Update post'):T('Publier','Publish')}</button></div>
 </div></form>`
 const q=s=>dialog.querySelector(s),form=q('form'),fields=form.elements
 const file=fields.upload,title=fields.headline,body=fields.body,section=fields.section
 const error=q('#publishError'),status=q('#publishStatus'),bar=q('progress')
 const current=()=>kind===original&&post&&M.source(post)
 function revoke(){if(previewURL)URL.revokeObjectURL(previewURL);previewURL=null}
 function showFile(){
  revoke()
  const url=selected?(previewURL=URL.createObjectURL(selected)):current()
  const view=q('#previewFile')
  view.replaceChildren()
  if(!url||!isFile())return
  const name=document.createElement('strong')
  name.textContent=selected?selected.name+' · '+(selected.size/1048576).toFixed(2)+' Mo':post.attachment_name||post.title
  view.append(name)
  if(kind!=='pdf'&&/^(https:|blob:)/.test(url)){
   const el=document.createElement(kind==='image'?'img':kind)
   el.controls=true;el.preload='metadata';el.src=url;view.append(el)
  }
 }
 function where(){
  q('#where').textContent=T('Visible dans','Shown in')+' '+T('Publications','Posts')+' + '+M.section(section.value)
 }
 function change(k,first=false){
  if(!first&&kind===k)return
  kind=k;error.textContent='';selected=null;stored=null;file.value=''
  if(!first)section.value=post&&k===original?M.destination(post):M.home[k]
  dialog.querySelectorAll('[data-post-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.postType===k)))
  q('#filePanel').hidden=!isFile();file.disabled=!isFile()
  q('#youtubePanel').hidden=k!=='youtube';fields.link.disabled=k!=='youtube'
  if(isFile()){
   const ext=Object.keys(formats[k])
   file.accept=ext.map(v=>'.'+v).join(',')
   q('#pick').textContent=T('Choisir un fichier','Choose file')+' · '+ext.join(', ').toUpperCase()+' · 50 Mo max.'
  }
  q('#extract').hidden=!isFile();q('.prepTools').hidden=k==='message'
  q('#bodyLabel').textContent=k==='message'?T('Message','Message'):T('Légende ou transcription','Caption or transcript')
  q('#extractHelp').textContent=k==='youtube'?T('Pour traduire la vidéo YouTube, ajoutez sa transcription ou ses sous-titres.','To translate YouTube speech, add a transcript or subtitles.'):isFile()?T('Le texte extrait peut être relu et traduit sans retraiter le fichier.','Review the extracted text and translate it without processing the file again.'):''
  showFile();where()
 }
 section.onchange=where
 q('.formatGrid').onclick=e=>{const b=e.target.closest('[data-post-type]');if(b)change(b.dataset.postType)}
 file.onchange=()=>{
  if(!file.files[0])return
  stored=null;selected=null;error.textContent=''
  try{fileInfo(file.files[0],kind);selected=file.files[0]}
  catch(e){error.textContent=failure(e);file.value=''}
  showFile()
 }
 function toggle(v,stop=true){
  lock(v);q('fieldset').disabled=v
  dialog.querySelectorAll('button[type=submit],[data-do=close]').forEach(b=>b.disabled=v)
  q('#halt').hidden=!v||!stop
  if(!v){status.textContent='';bar.hidden=true;writing=false;operation=null}
 }
 q('#halt').onclick=()=>operation?.abort()
 function progress(value){
  if(!operation)return
  bar.hidden=false
  if(typeof value==='number')bar.value=value;else bar.removeAttribute('value')
  status.textContent=typeof value==='number'?T('Envoi du fichier','Uploading file')+' · '+value+' %':value
 }
 async function prepare(input){
  if(operation||!input)return
  if(body.value.trim()&&!confirm(T('Remplacer le texte saisi ?','Replace the current text?')))return
  operation=new AbortController();error.textContent='';toggle(true)
  progress(T('Extraction du texte…','Extracting text…'))
  try{
   const {extract,readCaptions}=await import('./extract.js')
   const result=input instanceof File&&input===fields.subtitles.files[0]?await readCaptions(input):await extract(input,kind,fields.language.value,operation.signal,progress)
   if(!operation.signal.aborted){body.value=result.text;body.focus()}
  }catch(e){if(!operation.signal.aborted)error.textContent=T('Extraction impossible. Ajoutez une transcription ou publiez le fichier seul.','Extraction failed. Add a transcript or publish the file alone.')}
  finally{toggle(false);fields.subtitles.value=''}
 }
 fields.subtitles.onchange=()=>prepare(fields.subtitles.files[0])
 q('#extract').onclick=()=>{
  if(!selected&&!current()){error.textContent=T('Choisissez un fichier.','Please choose a file.');return}
  prepare(selected||current())
 }
 form.onsubmit=async event=>{
  event.preventDefault();if(operation||writing)return
  error.textContent=''
  const state=event.submitter?.value==='published'?'published':'draft'
  const message=body.value.trim(),youtube=kind==='youtube'?window.schoolVideo(fields.link.value.trim()):null
  const fail=msg=>{error.textContent=msg;error.scrollIntoView({block:'nearest'})}
  if(kind==='message'&&!message)return fail(T('Écrivez votre message.','Write your message.'))
  if(kind==='youtube'&&!youtube?.id&&!youtube?.url)return fail(T('Vérifiez le lien YouTube.','Check the YouTube URL.'))
  if(isFile()&&!selected&&!current())return fail(T('Choisissez un fichier.','Please choose a file.'))
  if(message.length>80000)return fail(T('Texte trop long. Limite de 80 000 caractères.','Text too long. Limit 80,000 characters.'))
  const lead=message.split(/\r?\n/)[0]
  const caption=title.value.trim()||(kind==='message'?(lead.length<=92?lead:''):selected?.name.replace(/\.[^.]+$/,'').slice(0,150))||M.label(kind)
  const payload={title:caption,body:message,category:M.category(section.value,fields.language.value),status:state}
  const now=new Date().toISOString()
  payload.updated_at=now;payload.published_at=state==='published'?post?.published_at||now:null
  if(!post){payload.id=id;payload.created_by=user.id}
  const reset={attachment_url:null,attachment_name:null,attachment_size:null,attachment_mime_type:null}
  if(post&&kind!==original)Object.assign(payload,reset,{image_url:null})
  if(youtube)Object.assign(payload,{...reset,attachment_name:'YouTube',attachment_url:youtube.url,attachment_mime_type:youtube.id&&fields.display.value==='embed'?'video/youtube':'video/youtube-link'})
  operation=new AbortController();writing=true;toggle(true)
  progress(T('Vérification de la session…','Checking session…'))
  try{
   const {data:{session},error:authError}=await db.auth.getSession()
   if(authError||!session||session.user.id!==user.id)throw Error('Unauthorized')
   if(selected){
    const data=fileInfo(selected,kind)
    if(!stored){
     const path='publications/'+crypto.randomUUID()+'.'+data.ext
     progress(T('Envoi du fichier','Uploading file'))
     const url=await sendFile(selected,data,path,session,progress,operation.signal)
     stored={url,path}
    }
    if(kind==='image')Object.assign(payload,{image_url:stored.url,...reset})
    else Object.assign(payload,{attachment_name:selected.name,attachment_size:selected.size,attachment_mime_type:data.type,attachment_url:stored.url})
   }
   if(operation.signal.aborted)return
   toggle(true,false);progress(T('Enregistrement…','Saving…'))
   const from=db.from('publications')
   let update=!!post
   if(!post&&retryId){
    const prior=await db.from('publications').select('id,created_by').eq('id',id).abortSignal(AbortSignal.timeout(15000)).maybeSingle()
    if(prior.error)throw prior.error
    update=prior.data?.created_by===user.id
   }
   retryId=true
   const {data,error:saveError}=await (update?from.update(payload).eq('id',id):from.insert(payload)).select('id,status').abortSignal(AbortSignal.timeout(25000)).single()
   if(saveError)throw saveError
   if(!data||data.status!==state)throw Error(T('Enregistrement impossible.','Could not save.'))
   dialog.close()
   onSaved(data)
  }catch(e){if(!operation.signal.aborted)fail(failure(e))}
  finally{toggle(false)}
 }
 dialog.addEventListener('close',()=>{revoke();dialog.classList.remove('composer')},{once:true})
 change(kind,true);dialog.showModal()
}
