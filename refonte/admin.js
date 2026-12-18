import {supabase as db} from '../supabaseClient.js'
const T=(fr,en)=>window.schoolLocale.translate(fr,en)
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(k,txt,c='light',data='')=>`<button type="button" data-do="${k}" class="btn ${c}" ${data}>${txt}</button>`
const date=x=>x?new Date(x).toLocaleString(window.schoolLocale.active,{dateStyle:'medium',timeStyle:'short'}):'—'
const disabled=m=>Date.parse(m.banned_until)>Date.now()
const recent=m=>!disabled(m)&&Date.now()-Date.parse(m.active)<180000&&Date.parse(m.active)<Date.now()+60000
async function invoke(name,body={}){
 const {data,error}=await db.functions.invoke(name,{body})
 if(error||!data?.ok){
  let msg=''
  try{msg=(await error.context.json()).error}catch{}
  throw new Error(msg||T('Service indisponible ou droits insuffisants.','Service unavailable or insufficient rights.'))
 }
 return data
}
async function allProfiles(){
 let rows=[]
 for(let start=0;;start+=500){
  const r=await db.from('profiles').select('id,full_name,email,created_at,updated_at').order('id').range(start,start+499)
  if(r.error)throw r.error
  rows.push(...r.data)
  if(r.data.length<500)return rows
 }
}
export function mountAdmin(user,host){
 const root=document.createElement('section')
 root.className='wrap mgmt';root.id='gestion'
 host.after(root)
 root.innerHTML=`<div class="mgrHead"><div><div class="eyebrow">${T('Administration','Administration')}</div><h2>${T('Tableau de bord','Dashboard')}</h2></div>
 <div class="buttonRow">${btn('refresh',T('Actualiser','Refresh'))}${btn('invite',T('Ajouter un membre','Add member'),'green')}${btn('new',T('Nouvelle publication','New post'),'gold')}</div></div>
 <div id="numbers"></div>
 <div class="mgrNav">${btn('members',T('Membres','Members'))}${btn('connections',T('Connexions','Sign-ins'))}${btn('posts',T('Publications','Posts'))}</div>
 <div class="notice" id="message" role="status"></div>
 <div id="tools"><input type="search" maxlength="160" aria-label="${T('Rechercher','Search')}" placeholder="${T('Nom ou adresse e-mail','Name or email')}">
 <select aria-label="${T('Filtrer','Filter')}"><option value="all">${T('Tous les membres','All members')}</option><option value="recent">${T('Actifs récemment','Recently active')}</option><option value="admin">${T('Administrateurs','Administrators')}</option><option value="seen">${T('Déjà connectés','Signed in before')}</option><option value="never">${T('Jamais connectés','Never signed in')}</option><option value="blocked">${T('Suspendus','Suspended')}</option></select></div>
 <div id="listing"></div><div id="pages"></div><small id="method"></small>
 <dialog id="confirmAdmin" aria-labelledby="mgmtTitle"></dialog>`
 const q=s=>root.querySelector(s),dialog=q('dialog'),list=q('#listing'),notice=q('#message'),field=q('#tools input'),filter=q('#tools select')
 const modeNames=['members','connections','posts']
 let members=[],tab='members',page=0,per=15,historyOK=false,stampOK=false,pending=false,busy=false,posts=[],loadId=0
 const clean=()=>{dialog.close();dialog.innerHTML=''}
 dialog.onclose=()=>{if(!dialog.open)dialog.innerHTML=''}
 dialog.oncancel=e=>{if(busy)e.preventDefault()}
 const show=(msg='',fail=false)=>{notice.textContent=msg;notice.classList.toggle('warn',fail)}
 function popup(title,body,ok,fn,danger=false){
  dialog.innerHTML=`<h2 id="mgmtTitle">${title}</h2><form>${body}<div role="alert"></div><div class="buttonRow">${btn('close',T('Annuler','Cancel'))}<button type="submit" class="btn ${danger?'danger':'green'}">${ok}</button></div></form>`
  dialog.showModal()
  const form=q('dialog form')
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return
   busy=true
   const data=new FormData(form),feedback=form.querySelector('[role=alert]')
   form.querySelectorAll('button').forEach(x=>x.disabled=true)
   feedback.textContent=T('Traitement…','Working…')
   try{const after=await fn(data);clean();if(after)after()}
   catch(err){feedback.textContent=err.message||T('Action impossible.','Action failed.')}
   finally{busy=false;form.querySelectorAll('button').forEach(x=>x.disabled=false)}
  }
 }
 async function getMembers(quiet=false){
  if(pending)return
  pending=true
  if(!quiet)show(T('Chargement des membres…','Loading members…'))
  try{
   const [inv,pr]=await Promise.allSettled([invoke('list-members'),allProfiles()])
   if(!root.isConnected)return
   historyOK=inv.status==='fulfilled'
   stampOK=pr.status==='fulfilled'
   const profiles=new Map((pr.value||[]).map(p=>[p.id,p]))
   let rows
   if(historyOK)rows=inv.value.members
   else{
    if(!stampOK)throw inv.reason
    const roles=await db.from('user_roles').select('user_id,role')
    if(roles.error)throw roles.error
    const map=new Map(roles.data.map(v=>[v.user_id,v.role]))
    rows=pr.value.map(v=>({...v,role:map.get(v.id)||'member'}))
   }
   members=rows.map(m=>({...m,active:profiles.get(m.id)?.updated_at||null}))
   if(tab!=='posts'){
    if(!quiet)show()
    draw()
   }
  }catch{if(tab!=='posts')show(T('Impossible de charger la liste. Vérifiez votre accès administrateur.','Cannot load members. Check your administrator access.'),true)}
  finally{pending=false}
 }
 function draw(){
  if(tab==='posts')return
  q('#numbers').innerHTML=[[T('Membres','Members'),members.length,'all'],[T('Actifs récemment','Recently active'),stampOK?members.filter(recent).length:'—','recent'],[T('Déjà connectés','Signed in before'),historyOK?members.filter(m=>m.last_sign_in_at).length:'—','seen'],[T('Administrateurs','Administrators'),members.filter(m=>m.role==='admin').length,'admin']].map(([k,n,id])=>`<button data-do="filter" data-key="${id}"><strong>${n}</strong>${k}</button>`).join('')
  q('#method').textContent=(historyOK?'':T('Historique des connexions indisponible. ','Sign-in history unavailable. '))+(stampOK?T('Activité estimée sur les 3 dernières minutes, lorsque le site est visible ou que le profil est modifié. Les dates sont affichées dans votre fuseau horaire.','Activity estimated over the last 3 minutes while the site is visible or profiles are edited. Dates use your local time.'):'')
  const keyword=field.value.trim().toLocaleLowerCase()
  const data=members.filter(m=>(m.email+' '+m.full_name).toLocaleLowerCase().includes(keyword)&&({all:true,recent:recent(m),admin:m.role==='admin',seen:historyOK&&!!m.last_sign_in_at,never:historyOK&&!m.last_sign_in_at,blocked:disabled(m)})[filter.value])
  if(tab==='connections')data.sort((a,b)=>(Date.parse(b.last_sign_in_at)||0)-(Date.parse(a.last_sign_in_at)||0))
  page=Math.max(0,Math.min(page,Math.ceil(data.length/per)-1))
  const arr=data.slice(page*per,(page+1)*per)
  list.innerHTML=arr.length?arr.map(m=>{
   const admin=m.role==='admin',own=m.id===user.id
   const action=(a,txt,c)=>btn(a,txt,c,'data-person="'+E(m.id)+'"')
   return `<article class="person">
   <div class="pName"><b>${E(m.full_name||m.email||'—')}${own?' · '+T('Vous','You'):''}</b><small>${E(m.email)}</small>
   <span class="tag">${admin?T('Administrateur','Administrator'):T('Membre','Member')}</span> ${disabled(m)?`<span class="tag red">${T('Suspendu','Suspended')}</span>`:recent(m)?`<span class="tag active">${T('Actif récemment','Recently active')}</span>`:''}</div>
   <div class="pDate"><small>${T('Dernière connexion','Last sign-in')}</small><b>${historyOK?(m.last_sign_in_at?date(m.last_sign_in_at):T('Jamais','Never')):'—'}</b>
   <small>${tab==='connections'?T('Dernière activité','Last activity'):T('Inscription','Joined')}</small>${date(tab==='connections'?m.active:m.created_at)}</div>
   <div class="pActions">${own?'':tab==='members'?action('role',admin?T('Retirer les droits','Remove admin'):T('Nommer administrateur','Make admin'),'light')+(!admin&&historyOK?action(disabled(m)?'reactivate':'deactivate',disabled(m)?T('Réactiver','Reactivate'):T('Suspendre','Suspend'),'light')+action('delete',T('Supprimer','Delete'),'dangerText'):''):''}</div>
   </article>`}).join(''):`<p>${T('Aucun résultat','No results')}</p>`
  q('#pages').innerHTML=(data.length>per?btn('prev',T('Précédent','Previous'),'light',page?'':'disabled')+' '+(page+1)+' / '+Math.ceil(data.length/per)+' '+btn('next',T('Suivant','Next'),'light',(page+1)*per<data.length?'':'disabled'):'')
 }
 field.oninput=filter.onchange=()=>{page=0;draw()}
 function invite(){
  popup(T('Ajouter un membre','Add member'),`<label>${T('Nom complet','Full name')}<input name="name" autocomplete="off" maxlength="100" required></label>
  <label>${T('Adresse e-mail','Email address')}<input name="email" type="email" autocomplete="off" required maxlength="254"></label>
  <p>${T('Un lien privé sera créé. Transmettez-le uniquement à cette personne. Elle pourra ensuite choisir son mot de passe.','A private link will be created. Share it only with this person so they can set their password.')}</p>`,T('Créer l’invitation','Create invitation'),async fd=>{
   const response=await invoke('invite-member',{email:fd.get('email').trim(),full_name:fd.get('name').trim(),role:'member'})
   getMembers()
   return ()=>{
    dialog.innerHTML=`<h2 id="mgmtTitle">${T('Invitation créée','Invitation created')}</h2><p>${T('Lien à transmettre en privé à','Private link for')} ${E(response.email)}.</p><textarea readonly rows="4" aria-label="Invitation"></textarea><div class="buttonRow">${btn('copy',T('Copier le lien','Copy link'),'green')}${btn('close',T('Fermer','Close'))}</div>`
    q('dialog textarea').value=response.invitation_link
    dialog.showModal()
   }
  })
 }
 function manage(m,k){
  if(!m||m.id===user.id)return
  const admin=m.role==='admin'
  const caption={delete:T('Supprimer ce compte','Delete this account'),role:admin?T('Retirer les droits d’administration','Remove administrator rights'):T('Nommer administrateur','Make admin'),deactivate:T('Suspendre ce membre','Suspend this member'),reactivate:T('Réactiver ce membre','Reactivate this member')}[k]
  const msg={delete:T('Cette suppression est définitive. Recopiez l’adresse e-mail du compte pour confirmer.','Deletion is permanent. Enter this account’s email address to confirm.'),role:admin?T('Cette personne redeviendra membre.','This person will return to member status.'):T('Cette personne pourra gérer tous les membres, leurs droits et les publications du site.','This person will be able to manage members, administrator roles and site publications.'),deactivate:T('Cette personne ne pourra plus se connecter.','This person will no longer be able to sign in.'),reactivate:T('La connexion sera de nouveau possible.','This person will be able to sign in again.')}[k]
  if(!caption||admin&&k!=='role')return
  popup(caption,`<p><b>${E(m.full_name)} · ${E(m.email)}</b></p><p>${msg}</p>${k==='delete'?'<input type="email" autocomplete="off" aria-label="Email" required name="verify">':''}`,T('Confirmer','Confirm'),async fd=>{
   if(k==='delete'&&fd.get('verify').trim().toLowerCase()!==m.email.toLowerCase())throw Error(T('Adresse différente.','Email does not match.'))
   if(k==='role')await invoke('set-member-role',{user_id:m.id,role:admin?'member':'admin'})
   else await invoke('manage-member',{user_id:m.id,action:k})
   await getMembers()
  },k==='delete')
 }
 async function postsList(){
  const id=++loadId
  list.innerHTML='';show(T('Chargement…','Loading…'))
  const {data,error}=await db.from('publications').select('id,title,status,body,created_at,attachment_name,attachment_url,attachment_mime_type').order('created_at',{ascending:false}).limit(100)
  if(id!==loadId||tab!=='posts')return
  if(error)return show(T('Publications indisponibles.','Posts unavailable.'),true)
  posts=data;show()
  list.innerHTML=btn("channel",T("Chaîne YouTube","YouTube channel"))+(posts.map(p=>`<article class="postRow"><div><strong>${E(p.title)}</strong><small>${date(p.created_at)} · ${p.status==='published'?T('Publié','Published'):T('Brouillon','Draft')}</small></div>${btn('edit',T('Modifier','Edit'),'light','data-id="'+E(p.id)+'"')}</article>`).join('')||T('Aucune publication','No posts'))
 }
 async function channel(){
  const {data,error}=await db.from('site_settings').select('setting_value').eq('setting_key','page:youtube').limit(1)
  if(error)return show(T('Action impossible.','Action failed.'),true)
  popup(T('Chaîne YouTube','YouTube channel'),`<label>URL<input type="url" name="link" placeholder="https://www.youtube.com/@…" value="${E(data[0]?.setting_value?.url)}"></label>`,T('Enregistrer','Save'),async f=>{
   const value=f.get('link').trim(),link=window.schoolVideo(value)
   if(value&&(!link||link.id))throw Error(T('Vérifiez le lien de la chaîne.','Check the channel URL.'))
   const {error}=await db.from('site_settings').upsert({setting_key:'page:youtube',setting_value:{url:link?.url||''},updated_at:new Date().toISOString(),updated_by:user.id})
   if(error)throw Error(T('Enregistrement impossible.','Could not save.'))
  })
 }
 function editor(post){
  const old=window.schoolVideo(post?.attachment_url)
  const formats='MP3, M4A, WAV, OGG, MP4, WebM · 50 Mo max.'
  const isPublished=post?.status==='published'
  popup(T('Publication en français','Post in French'),`
  <label>${T('Titre','Title')}<input maxlength="200" name="title" required value="${E(post?.title)}"></label>
  <label>${T('Message en français','Message in French')}<textarea name="body" rows="6" maxlength="80000">${E(post?.body)}</textarea></label>
  <label>${T('Audio ou vidéo','Audio or video')}<input name="audio" type="file" accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,video/mp4,video/webm,.m4a,.mp3,.wav,.ogg,.mp4,.webm"></label>
  <small>${formats}</small>
  ${post?.attachment_url&&!old?`<label>${E(post.attachment_name)}<select name="existing"><option value="keep">${T('Conserver','Keep')}</option><option value="remove">${T('Retirer','Remove')}</option></select></label>`:''}
  <label>${T('Ou lien YouTube','Or YouTube URL')}<input name="youtube" type="url" maxlength="500" value="${E(old?.url)}" placeholder="https://youtu.be/…"></label>
  <label id="playback" ${old?'':'hidden'}>YouTube<select name="playback"><option value="embed">${T('Lire sur le site','Play on the site')}</option><option value="link" ${post?.attachment_mime_type==='video/youtube-link'?'selected':''}>${T('Ouvrir sur YouTube','Open YouTube')}</option></select></label>
  <small>${T('Les fichiers sont accessibles par lien même en brouillon. Déposez uniquement les médias autorisés.','Files are public by URL even in drafts. Only upload authorised media.')}</small>
  <label>${T('Visibilité','Visibility')}<select name="status"><option value="draft">${T('Brouillon','Draft')}</option><option value="published" ${isPublished?'selected':''}>${T('Publier sur le site','Publish on website')}</option></select></label>`,T('Enregistrer','Save'),async f=>{
   const title=f.get('title').trim(),body=f.get('body').trim(),file=f.get('audio'),status=f.get('status')
   const url=f.get('youtube').trim(),yt=window.schoolVideo(url),remove=f.get('existing')==='remove'||!!old&&!url
   if(url&&(!yt||file?.size))throw Error(T('Choisissez un lien YouTube valide ou un fichier.','Choose a valid YouTube URL or a file.'))
   if(!title||(!body&&(!post?.attachment_url||remove)&&!file?.size&&!yt))throw Error(T('Ajoutez un message ou un média.','Add text or media.'))
   const payload={title,body,status,updated_at:new Date().toISOString()}
   if(!post){payload.created_by=user.id;payload.category='Message'}
   if(!isPublished&&status==='published')payload.published_at=new Date().toISOString()
   if(status==='draft')payload.published_at=null
   if(remove)Object.assign(payload,{attachment_url:null,attachment_name:null,attachment_size:null,attachment_mime_type:null})
   if(yt)Object.assign(payload,{attachment_name:'YouTube',attachment_url:yt.url,attachment_size:null,attachment_mime_type:yt.id&&f.get('playback')==='embed'?'video/youtube':'video/youtube-link'})
   let path
   const bucket=db.storage.from('empd-media')
   if(file?.size){
    const ext=file.name.split('.').pop().toLowerCase()
    const type=new Map([['mp3','audio/mpeg'],['m4a','audio/mp4'],['wav','audio/wav'],['ogg','audio/ogg'],['mp4','video/mp4'],['webm','video/webm']]).get(ext)
    if(!type||file.size>52428800)throw Error(formats)
    path='publications/'+crypto.randomUUID()+'.'+ext
    const upload=await bucket.upload(path,file,{contentType:type,upsert:false})
    if(upload.error)throw Error(T('Envoi impossible.','Upload failed.'))
    Object.assign(payload,{attachment_name:file.name,attachment_size:file.size,attachment_mime_type:type,attachment_url:bucket.getPublicUrl(path).data.publicUrl})
   }
   const from=db.from('publications')
   const {error}=await (post?from.update(payload).eq('id',post.id):from.insert(payload)).select('id').single()
   if(error){if(path&&error.code)await bucket.remove([path]);throw Error(T('Enregistrement impossible.','Could not save.'))}
   switchTab('posts')
  })
  const url=q('dialog input[name=youtube]')
  url.oninput=()=>q('#playback').hidden=!window.schoolVideo(url.value)?.id
  url.oninput()
 }
 function switchTab(next){
  tab=next;page=0;field.value='';filter.value='all';show()
  root.querySelectorAll('.mgrNav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===tab)))
  for(const id of ['#tools','#method','#numbers','#pages'])q(id).hidden=tab==='posts'
  if(tab==='posts')postsList();else draw()
 }
 root.onclick=async e=>{
  const b=e.target.closest('button[data-do]')
  if(!b||busy)return
  const k=b.dataset.do
  if(modeNames.includes(k))return switchTab(k)
  if(k==='refresh')return tab==='posts'?postsList():getMembers()
  if(k==='invite')return invite()
  if(k==='channel')return channel()
  if(k==='close')return clean()
  if(k==='copy'){
   const a=q('dialog textarea')
   try{await navigator.clipboard.writeText(a.value);b.textContent=T('Lien copié','Link copied')}catch{a.select()}
   return
  }
  if(k==='filter'){switchTab('members');filter.value=b.dataset.key;draw();return}
  if(k==='prev'||k==='next'){page+=k==='next'?1:-1;draw();return}
  if(k==='new'||k==='edit')return editor(posts.find(p=>p.id===b.dataset.id))
  manage(members.find(m=>m.id===b.dataset.person),k)
 }
 switchTab('members');getMembers()
 const timer=setInterval(()=>{
  if(!root.isConnected){clearInterval(timer);return}
  if(document.hidden||tab==='posts'||dialog.open)return
  getMembers(true)
 },60000)
 if(location.hash==='#gestion')root.scrollIntoView()
}
