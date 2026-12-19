import {supabase as db} from '../supabaseClient.js'

const T=window.schoolLocale.translate
const C=window.campus

const pendingKey='gswg-pending-school-pin'
export function previewPlace(){
 if(document.querySelector('dialog[open]'))return
 const div=document.createElement('div')
 div.className='mgmt pinHost'
 div.innerHTML='<dialog aria-labelledby="mgmtTitle" id="confirmAdmin"></dialog>'
 document.body.append(div)
 const modal=div.querySelector('dialog')
 modal.addEventListener('close',()=>div.remove(),{once:true})
 modal.onclick=e=>{if(e.target.closest('[data-do=close]'))modal.close()}
 editPlace(modal,()=>{},true)
}
export function editPlace(dialog,lock,previewOnly=false){
 const title=T('Position de l’école','School location')
 dialog.classList.add('placeEditor')
 dialog.innerHTML=`<h2 id="mgmtTitle">${title}</h2>
 <div class="pinCurrent" aria-live="polite"><small>${T('Position publiée','Current school location')}</small><span>${T('Chargement…','Loading…')}</span></div>
 <form id="pinForm">
 <p>${T('Place-toi à l’entrée et vérifie le repère avant de le publier. Tous les visiteurs verront ce point fixe.','Stand at the entrance and check the pin before publishing. Everyone will see this fixed location.')}</p>
 <button type="button" id="findSchool" class="btn green"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>${T('Utiliser ma position actuelle','Use my current location')}</button>
 <label>${T('Latitude, longitude','Latitude, longitude')}<input type="text" name="point" maxlength="2048" autocomplete="off" required spellcheck="false" dir="ltr" placeholder="GPS" aria-describedby="pinHint"></label>
 <small id="pinHint" role="status"></small>
 <a target="_blank" rel="noopener noreferrer" id="previewPin" hidden>${T('Vérifier sur Google Maps','Check on Google Maps')} ↗</a>
 <div role="alert"></div>
 <div class="buttonRow"><button data-do="close" class="btn light" type="button">${T('Annuler','Cancel')}</button>
 <button class="btn gold" type="submit" disabled>${T('Publier la position de l’école','Publish school location')}</button></div>
 </form>`
 const q=sel=>dialog.querySelector(sel)
 const form=q('#pinForm'),input=form.elements.point,find=q('#findSchool'),preview=q('#previewPin')
 const save=q('button[type=submit]'),close=q('[data-do=close]'),note=q('#pinHint'),error=q('[role=alert]')
 const current=q('.pinCurrent span')
 let alive=true,serial=0,writing=false
 dialog.addEventListener('close',()=>{
  alive=false;serial++;dialog.classList.remove('placeEditor')
  if(!previewOnly&&location.hash==='#localisation')history.replaceState(null,'','#gestion')
 },{once:true})
 if(previewOnly){
  save.textContent=T('Se connecter pour publier','Sign in to publish')
  q('#pinForm p').textContent=T('Relève la position à l’entrée de l’école. Elle reste sur cet appareil jusqu’à sa publication par un administrateur.','Capture the school entrance location. It stays on this device until an administrator publishes it.')
 }else if(location.hash==='#localisation'){
  try{
   const last=JSON.parse(sessionStorage.getItem(pendingKey))
   sessionStorage.removeItem(pendingKey)
   const point=C.coordinates(last?.point)
   if(point&&Date.now()-last.at<600000){input.value=C.text(point);note.textContent=last.accuracy||'';review()}
  }catch{}
 }
 dialog.showModal()
 const valid=()=>alive&&dialog.open&&form.isConnected
 function showCurrent(point){
  current.replaceChildren()
  if(!point){current.textContent=T('Seul le quartier est affiché.','Only the neighbourhood is shown.');return}
  const link=document.createElement('a')
  link.href=C.link(point);link.textContent=C.text(point)+' ↗';link.target='_blank';link.rel='noopener noreferrer'
  current.append(link)
 }
 async function read(){
  const {data,error}=await db.from('site_settings').select('setting_value').eq('setting_key',C.key).limit(1).abortSignal(AbortSignal.timeout(8000))
  if(!valid()||writing)return
  if(error)current.textContent=T('Service indisponible ou droits insuffisants.','Service unavailable or insufficient rights.')
  else showCurrent(C.coordinates(data?.[0]?.setting_value)||C.pin)
 }
 read().catch(()=>{if(valid())current.textContent='—'})
 function review(){
  const pin=C.parse(input.value)
  preview.hidden=!pin;save.disabled=!pin||writing
  if(pin)preview.href=C.link(pin)
  else preview.removeAttribute('href')
  error.textContent=pin||!input.value?'':T('Saisis une latitude et une longitude valides.','Enter valid latitude and longitude.')
  return pin
 }
 input.oninput=()=>{serial++;find.disabled=false;note.textContent='';review()}
 find.onclick=()=>{
  const id=++serial
  find.disabled=true;save.disabled=true;preview.hidden=true;error.textContent=''
  note.textContent=T('Localisation en cours…','Locating…')
  const failed=()=>{
   if(!valid()||serial!==id)return
   find.disabled=false;note.textContent=T('Autorise le GPS ou saisis les coordonnées manuellement.','Allow GPS or enter the coordinates manually.')
   review()
  }
  if(!navigator.geolocation||!window.isSecureContext)return failed()
  try{
   navigator.geolocation.getCurrentPosition(({coords})=>{
    if(id!==serial||!valid())return
    const point=C.coordinates(coords)
    if(!point)return failed()
    find.disabled=false
    input.value=C.text(point)
    review()
    const accuracy=Math.ceil(coords.accuracy)
    note.textContent=Number.isFinite(accuracy)?T('Précision estimée','Estimated accuracy')+' · ± '+accuracy+' m':''
    if(!Number.isFinite(accuracy)||accuracy>50){
     note.textContent+=' · '+T('Précision faible. Réessaie à l’extérieur ou saisis les coordonnées de l’entrée.','Low accuracy. Retry outdoors or enter the entrance coordinates.')
     note.classList.add('warn')
    }else note.classList.remove('warn')
   },failed,{enableHighAccuracy:true,maximumAge:0,timeout:18000})
  }catch{failed()}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(writing||find.disabled)return
  const point=review()
  if(!point)return
  if(previewOnly){
   try{sessionStorage.setItem(pendingKey,JSON.stringify({point,at:Date.now(),accuracy:note.textContent}))}catch{}
   dialog.close()
   return
  }
  writing=true;serial++;lock(true)
  save.disabled=true;find.disabled=true;close.disabled=true;input.disabled=true
  note.textContent=T('Enregistrement…','Saving…')
  try{
   const {data,error:problem}=await db.from('site_settings').upsert({
    setting_key:C.key,setting_value:point,updated_at:new Date().toISOString()
   },{onConflict:'setting_key'}).select('setting_value').abortSignal(AbortSignal.timeout(15000)).single()
   const stored=C.coordinates(data?.setting_value)
   if(problem||!stored||C.text(stored)!==C.text(point))throw Error()
   if(!valid())return
   try{localStorage.setItem('gswg-campus-updated',String(Date.now()))}catch{}
   showCurrent(stored)
   form.innerHTML=`<p class="pinOK" role="status">${T('Position de l’école publiée.','School location published.')}</p>
   <div class="buttonRow"><button type="button" class="btn light" data-do="close">${T('Fermer','Close')}</button>
   <a class="btn green" href="/#contact">${T('Venir au centre','Visit the centre')} →</a></div>`
  }catch{
   if(valid()){
    note.textContent=''
    error.textContent=T('Vérifie tes droits et actualise la liste avant de réessayer.','Check your permissions and refresh the list before retrying.')
    save.disabled=false;find.disabled=false;input.disabled=false;close.disabled=false
   }
  }finally{lock(false);writing=false}
 }
}
