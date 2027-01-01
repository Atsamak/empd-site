'use strict'
// Natural Earth country outlines, public domain. The browser performs the lookup locally.
;(()=>{
 const prefs=window.schoolLocale,T=prefs.translate
 let revision=0,started=false,outline,timeout
 const sessionKey='gswg-position-declined'
 function declined(){try{return sessionStorage.getItem(sessionKey)==='1'}catch{return false}}
 function remember(no){try{if(no)sessionStorage.setItem(sessionKey,'1');else sessionStorage.removeItem(sessionKey)}catch{}}
 function hide(){clearTimeout(timeout);document.querySelector('.geoAsk')?.remove()}
 function stop(){revision++;hide()}
 function inside(x,y,ring){
  let inn=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inn=!inn
  }
  return inn
 }
 function hint(retry=false){
  hide()
  const row=document.createElement('aside')
  row.className='geoAsk'
  row.setAttribute('role','status')
  const copy=document.createElement('span')
  copy.textContent=retry?T('Adapter la langue à votre position ?','Use your location for language?'):T('Position indisponible. Vous pouvez choisir votre langue.','Location unavailable. You can choose your language.')
  row.append(copy)
  if(retry){
   const allow=document.createElement('button')
   allow.type='button';allow.textContent=T('Ma position','My location')
   allow.onclick=()=>locate(true)
   row.append(allow)
  }
  const close=document.createElement('button')
  close.type='button';close.textContent=T('Fermer','Close');close.onclick=()=>{remember(true);stop()}
  row.append(close)
  document.body.append(row)
  if(!retry)timeout=setTimeout(hide,6400)
 }
 async function locate(requested=true,restart=false){
  if(!requested&&!prefs.auto)return
  stop()
  const id=revision
  if(restart)remember(false)
  if(!navigator.geolocation||!window.isSecureContext){if(requested)hint();return}
  let permission
  try{permission=await navigator.permissions?.query({name:'geolocation'})}catch{}
  if(id!==revision)return
  if(permission?.state==='denied'){if(requested||restart)hint();return}
  if(!restart&&!requested&&declined()&&permission?.state!=='granted')return
  try{
   const {coords}=await new Promise((yes,no)=>navigator.geolocation.getCurrentPosition(yes,no,{enableHighAccuracy:false,timeout:8500,maximumAge:300000}))
   if(id!==revision)return
   outline??=fetch('/regions.json',{signal:AbortSignal.timeout(6000)}).then(r=>{
    if(!r.ok)throw Error()
    return r.json()
   }).catch(err=>{outline=null;throw err})
   const countries=await outline
   if(id!==revision)return
   const ring=r=>inside(coords.longitude,coords.latitude,r)
   const code=countries.find(([,rings])=>ring(rings[0])&&!rings.slice(1).some(ring))?.[0]
   if(!code)throw Error()
   remember(false);hide()
   prefs.position(code,requested)
   if(requested)window.toast?.(prefs.languages[code])
  }catch(error){
   if(id!==revision)return
   remember(true)
   if(requested||restart)hint()
   else if(error?.code===1&&permission?.state==='prompt'&&/gesture|activation|interaction/i.test(error.message||''))hint(true)
  }
 }
 window.locateVisitor=locate
 window.askRegion=()=>{
  if(started||!prefs.auto)return
  if(document.visibilityState==='hidden'){
   document.addEventListener('visibilitychange',window.askRegion,{once:true})
   return
  }
  started=true
  locate(false)
 }
 window.addEventListener('click',e=>{if(e.target.closest('[data-action=lang],.langItem,.langFoot button,.langToggle'))stop()},true)
 window.addEventListener('change',e=>{if(e.target.id==='toggleLanguage')stop()},true)
 // On the pin editor, the dedicated button requests a single high-accuracy reading.
 if(document.querySelector('#ouverture'))window.addEventListener('gswg:enter',window.askRegion,{once:true})
 else if(location.hash!=='#localisation')window.askRegion()
})()
