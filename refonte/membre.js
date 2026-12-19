import {previewPlace} from './place-editor.js'
import {supabase as client,supabaseConfigured} from '../supabaseClient.js'

import './activite.js'
import {mountAdmin} from './admin.js'
const locale=window.schoolLocale
const el=s=>document.querySelector(s)
const root=el('#member-root')
let lang=locale.active
const T=(fr,en)=>locale.translate(fr,en,lang)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const memberPath='/espace-membre.html'
const callback=location.origin+memberPath
const taskAnchor=['#publier','#localisation'].includes(location.hash)?location.hash:''
const destination=memberPath+taskAnchor
const search=new URLSearchParams(location.search)
const fragment=new URLSearchParams(location.hash.slice(1))
const expired=search.has('error')||fragment.has('error')
let recovery=['invite','recovery'].includes(fragment.get('type')||search.get('type'))||search.get('mode')==='reset'
let active=search.get('mode')==='signup'?'signup':'login'
const isMemberPage=location.pathname.includes('espace-membre')
let savedMail='',savedName='',signedIn=false,availableProviders=[]
const labels=()=>({
 login:T('Connexion','Sign in'),signup:T('Créer un compte','Sign up'),magic:T('Lien e-mail','Email link'),
 reset:T('Mot de passe oublié','Forgot password'),password:T('Choisir un mot de passe','Choose a password')
})
function localize(){
 document.documentElement.lang=lang
 document.title=T('Espace membre','Member area')+' · EMPD / GSWG'
 el('#toggleLanguage').innerHTML=Object.entries(locale.languages).map(([k,v])=>`<option value="${k}" ${k===lang?'selected':''}>${v}</option>`).join('')+'<option value="auto">'+T('Automatique','Automatic')+'</option><option value="position">'+T('Ma position','My location')+'</option>'
 el('#toggleLanguage').setAttribute('aria-label',T('Langue du site','Site language'))
 el('.backHome').textContent=T('Accueil','Home')
 el('#intro').textContent=T('Communauté EMPD','GSWG community')
 el('.portalPhoto h2').textContent=T('École Mondiale de la Parole de Dieu','Global School of the Word of God')
 el('.portalPhoto p').lang=T('en','fr')
 el('.portalPhoto p').textContent=T('Global School of the Word of God','École Mondiale de la Parole de Dieu')
 el('.logo').outerHTML=window.schoolBrand(lang,'/')
}
localize()
function changeLocale(code){
 lang=code
 localize()
 if(signedIn&&recovery)return changePassword()
 if(signedIn||!supabaseConfigured)return start()
 retainForm()
 form(active)
}
el('#toggleLanguage').onchange=e=>{
 if(e.target.value==='position'){e.target.value=lang;window.locateVisitor(true);return}
 changeLocale(locale.select(e.target.value))
}
let booted=false
window.addEventListener('school:locale',({detail})=>{
 if(!booted||lang===detail)return
 // Never recreate an active form when a delayed permission response arrives.
 if(el('dialog[open]')||recovery||el('form:focus-within')||[...root.querySelectorAll('input')].some(f=>f.value!==f.defaultValue)){
  lang=detail
  localize()
  return
 }
 changeLocale(detail)
})
function say(message,err=false){
 const line=el('#feedback')
 if(line){line.textContent=message;line.classList.toggle('issue',err)}
}
function fail(error){
 const code=error?.code
 const text={
  invalid_credentials:T('Adresse e-mail ou mot de passe incorrect.','Incorrect email or password.'),
  weak_password:T('Choisissez un mot de passe plus robuste.','Choose a stronger password.'),
  email_not_confirmed:T('Confirmez votre adresse depuis votre messagerie avant de vous connecter.','Confirm your email before signing in.'),
  user_already_exists:T('Essayez de vous connecter ou de réinitialiser votre mot de passe.','Try signing in or resetting your password.'),
  same_password:T('Choisissez un mot de passe différent du précédent.','Choose a different password.'),
  over_email_send_rate_limit:T('Patientez avant de demander un nouvel e-mail.','Wait before requesting another email.'),
  otp_expired:T('Ce lien a expiré. Demandez un nouveau lien.','This link has expired. Request a new one.')
 }
 say(text[code]||T('La demande a échoué. Vérifiez votre connexion et réessayez.','Request failed. Check your connection and try again.'),true)
}
const feedback='<div role="status" aria-live="polite" id="feedback"></div>'
const input=(label,name,type,attrs='')=>`<label>${label}<input required name="${name}" type="${type}" ${attrs}></label>`
const password=(newPass,confirm=false)=>input(confirm?T('Confirmer le mot de passe','Confirm password'):newPass?T('Nouveau mot de passe','New password'):T('Mot de passe','Password'),confirm?'check':'password','password',newPass?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"')
const labelName=()=>T('Nom complet','Full name')
const consent=()=>T('Je souhaite recevoir les actualités de l’école par e-mail.','Send me school news by email.')
const button=txt=>`<button type="submit" class="btn green">${txt}</button>`
function retainForm(){
 const f=el('#accessForm')
 if(f){savedMail=f.elements.email?.value||'';savedName=f.elements.full_name?.value||savedName}
}
function form(mode){
 active=mode
 const signup=mode==='signup',link=mode==='magic',reset=mode==='reset'
 root.innerHTML=`
 <div class="eyebrow">${T('Espace membre','Member area')}</div>
 <h1>${signup?T('Rejoindre l’école','Join the school'):link?T('Connexion par e-mail','Sign in by email'):reset?labels().reset:T('Heureux de vous revoir','Welcome back')}</h1>
 ${reset?'':`<div class="loginTabs">${['login','signup','magic'].map(k=>`<button type="button" data-mode="${k}" aria-pressed="${mode===k}">${labels()[k]}</button>`).join('')}</div>`}
 ${reset||link?`<p>${reset?T('Indiquez votre adresse pour recevoir un lien de réinitialisation.','Enter your email to receive a password reset link.'):T('Recevez un lien de connexion à usage unique dans votre messagerie.','Receive a one-time sign-in link in your inbox.')}</p>`:''}
 <form id="accessForm">
 ${signup?input(labelName(),'full_name','text','maxlength="100" autocomplete="name" value="'+esc(savedName)+'"'):''}
 ${input(T('Adresse e-mail','Email address'),'email','email','autocomplete="email" maxlength="254" value="'+esc(savedMail)+'"')}
 ${link||reset?'':password(signup)}
 ${signup?`<small>${T('Au moins huit caractères.','At least eight characters.')}</small><label class="consent"><input type="checkbox" name="newsletter"><span>${consent()}</span></label>`:''}
 ${mode==='login'?`<button type="button" class="minor" data-mode="reset">${labels().reset} ?</button>`:''}
 ${button(signup?T('Créer mon compte','Create account'):link||reset?T('Envoyer le lien','Send link'):T('Se connecter','Sign in'))}
 </form>${feedback}
 ${reset?`<button data-mode="login" class="minor">${T('Retour à la connexion','Return to sign in')}</button>`:''}
 ${!reset&&!link?'<div id="providers"></div>':''}
 <div class="help">${T('Besoin d’aide ?','Need help?')} <a href="/#contact">${T('Contacter l’école','Contact the school')}</a></div>`
 renderProviders()
 el('#accessForm').onsubmit=async e=>{
  e.preventDefault()
  const f=e.currentTarget,d=new FormData(f),email=String(d.get('email')).trim()
  const pass=String(d.get('password')||''),full_name=String(d.get('full_name')||'').trim()
  if(signup&&!full_name){say(T('Renseignez votre nom.','Enter your name.'),true);return}
  const buttons=root.querySelectorAll('button')
  buttons.forEach(b=>b.disabled=true)
  say(T('Un instant…','One moment…'))
  try{
   let result
   if(reset)result=await client.auth.resetPasswordForEmail(email,{redirectTo:callback+'?mode=reset'})
   else if(link)result=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:callback}})
   else if(signup)result=await client.auth.signUp({email,password:pass,options:{emailRedirectTo:callback,data:{full_name,newsletter_subscribed:d.has('newsletter')}}})
   else result=await client.auth.signInWithPassword({email,password:pass})
   if(result.error)throw result.error
   if(result.data?.session){location.replace(destination);return}
   if(signup)say(T('Consultez votre messagerie pour confirmer votre compte. Si vous êtes déjà membre, choisissez Connexion.','Check your inbox to confirm your account. Existing members can sign in.'))
   else say(T('Si cette adresse correspond à un compte, vous recevrez un lien par e-mail.','If this address matches an account, you will receive a link by email.'))
  }catch(error){fail(error)}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
}
function renderProviders(){
 const container=el('#providers')
 if(!container||!availableProviders.length)return
 container.innerHTML=availableProviders.map(p=>`<button data-provider="${p}" class="btn light">${T('Continuer avec','Continue with')} ${p==='google'?'Google':'Facebook'}</button>`).join('')
}
async function listProviders(){
 try{
  const response=await fetch(import.meta.env.VITE_SUPABASE_URL+'/auth/v1/settings',{headers:{apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}})
  if(!response.ok)return
  const {external}=await response.json()
  availableProviders=['google','facebook'].filter(p=>external?.[p]===true)
  renderProviders()
 }catch{}
}
root.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.mode){retainForm();form(b.dataset.mode)}
 if(b.dataset.provider&&availableProviders.includes(b.dataset.provider)){
  b.disabled=true
  try{
   const {error}=await client.auth.signInWithOAuth({provider:b.dataset.provider,options:{redirectTo:callback}})
   if(error)throw error
  }catch(error){fail(error);b.disabled=false}
 }
 if(b.id==='signout'){
  b.disabled=true
  try{
   const {error}=await client.auth.signOut({scope:'local'})
   if(error)throw error
   location.replace('/connexion.html')
  }catch(error){fail(error);b.disabled=false}
 }
 if(b.id==='repeat')location.reload()
 if(b.id==='editPass'){recovery=true;changePassword()}
 if(b.id==='returnProfile'){recovery=false;history.replaceState(null,'',memberPath);start()}
})
function changePassword(){
 root.innerHTML=`<h1>${labels().password}</h1><form id="changePass">${password(true)}<small>${T('Au moins huit caractères.','At least eight characters.')}</small>${password(true,true)}${button(T('Enregistrer le mot de passe','Save password'))}</form>${feedback}
 <button class="minor" id="returnProfile">${T('Retour au profil','Back to profile')}</button>`
 el('#changePass').onsubmit=async e=>{
  e.preventDefault()
  const f=e.currentTarget,data=new FormData(f)
  if(data.get('password')!==data.get('check'))return say(T('Les mots de passe sont différents.','Passwords do not match.'),true)
  const submit=f.querySelector('button')
  submit.disabled=true
  try{
   const {error}=await client.auth.updateUser({password:data.get('password')})
   if(error)throw error
   history.replaceState(null,'',memberPath)
   recovery=false
   f.remove()
   say(T('Votre mot de passe a été mis à jour.','Your password was updated.'))
  }catch(err){fail(err)}finally{submit.disabled=false}
 }
}
async function profile(user){
 const [pr,rr]=await Promise.all([
  client.from('profiles').select('full_name,newsletter_subscribed').eq('id',user.id).maybeSingle(),
  client.from('user_roles').select('role').eq('user_id',user.id).maybeSingle()
 ])
 const profile=pr.data,admin=rr.data?.role==='admin'
 const name=profile?.full_name||user.user_metadata?.full_name||''
 root.innerHTML=`<div class="eyebrow">${admin?T('Administrateur','Administrator'):T('Mon espace','My account')}</div>
 <h1>${T('Bienvenue','Welcome')}${name?' '+esc(name.split(' ')[0]):''}</h1>
 <p class="mail">${esc(user.email)}</p>
 ${profile?`<form id="profileForm">
 ${input(labelName(),'full_name','text','autocomplete="name" maxlength="100" value="'+esc(name)+'"')}
 <label class="consent"><input type="checkbox" name="newsletter" ${profile.newsletter_subscribed?'checked':''}><span>${consent()}</span></label>
 ${button(T('Enregistrer mes préférences','Save preferences'))}</form>`:
 `<p>${T('Votre profil ne peut pas être chargé.','Your profile could not be loaded.')}</p><button class="minor" id="repeat">${T('Réessayer','Retry')}</button>`}
 ${feedback}
 <div class="quick">${admin?`<a id="postShortcut" class="btn green" href="#publier">${T('Publier','Publish')}</a><a class="manageLink" href="#gestion">${T('Gérer les membres','Manage members')}</a>`:''}<a href="/#rencontres">${T('Rencontres','Gatherings')}</a><a href="/#publications">${T('Publications','Posts')}</a><a href="/#ressources">${T('Ressources','Resources')}</a></div>
 <div class="accountActions"><button class="minor" id="editPass">${T('Changer le mot de passe','Change password')}</button>
 <button class="btn light" id="signout">${T('Déconnexion','Sign out')}</button></div>`
 el('#gestion')?.remove()
 if(admin){
  mountAdmin(user,el('.portal'))
  el('#postShortcut').onclick=e=>{e.preventDefault();history.replaceState(null,'','#publier');el('#gestion')?.openPosts()}
 }
 if(rr.error)say(T('Droits indisponibles. Rechargez la page pour vérifier votre accès.','Unable to check permissions. Refresh to retry.'),true)
 if(!profile)return
 el('#profileForm').onsubmit=async e=>{
  e.preventDefault()
  const f=e.currentTarget,d=new FormData(f),full_name=String(d.get('full_name')).trim()
  if(!full_name)return say(T('Renseignez votre nom.','Enter your name.'),true)
  const submit=f.querySelector('button')
  submit.disabled=true
  try{
   const {data,error}=await client.from('profiles').update({full_name,newsletter_subscribed:d.has('newsletter'),updated_at:new Date().toISOString()}).eq('id',user.id).select('id').single()
   if(error||!data)throw error
   root.querySelector('h1').textContent=T('Bienvenue ','Welcome ')+full_name.split(' ')[0]
   say(T('Vos préférences sont enregistrées.','Your preferences are saved.'))
  }catch(error){fail(error)}finally{submit.disabled=false}
 }
}
async function start(){
 if(!supabaseConfigured){
  root.innerHTML=`<h1>${T('Espace membre','Member area')}</h1><p>${T('La connexion est momentanément indisponible. Contactez l’école pour obtenir de l’aide.','Sign-in is currently unavailable. Please contact the school for support.')}</p><a href="/#contact" class="btn green">Contact</a>`
  return
 }
 try{
  const {data,error}=await client.auth.getSession()
  if(error)throw error
  if(!data.session){
   if(isMemberPage&&!expired){location.replace('/connexion.html'+taskAnchor);return}
   form(active);listProviders()
   if(!expired&&taskAnchor==='#localisation')previewPlace()
   if(expired){history.replaceState(null,'','/connexion.html');fail({code:'otp_expired'})}
   return
  }
  if(!isMemberPage){location.replace(destination);return}
  const result=await client.auth.getUser()
  if(result.error||!result.data?.user)throw result.error
  signedIn=true
  if(recovery)return changePassword()
  await profile(result.data.user)
 }catch{
  root.innerHTML=`<h1>${T('Connexion interrompue','Connection interrupted')}</h1><p>${T('La session n’a pas pu être vérifiée.','We could not verify your session.')}</p>${feedback}<div class="accountActions"><button class="btn green" id="repeat">${T('Réessayer','Try again')}</button><button id="signout" class="minor">${T('Déconnexion','Sign out')}</button></div>`
 }
}
if(client)client.auth.onAuthStateChange(event=>{
 if(event==='PASSWORD_RECOVERY')recovery=true
 if(event==='SIGNED_OUT'&&signedIn){el('#gestion')?.remove();root.textContent='';location.replace('/connexion.html')}
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
locale.ready.then(()=>{lang=locale.active;localize();booted=true;return start()})
