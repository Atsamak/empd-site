'use strict'
// Country outlines from Natural Earth 1:110m, public domain. Coordinates stay in this browser.
;(()=>{
 const prefs=window.schoolLocale
 let revision=0
 function dismissed(){try{return !!localStorage.getItem('empd-geo-prompt')}catch{return false}}
 function dismiss(){revision++;try{localStorage.setItem('empd-geo-prompt','done')}catch{}document.querySelector('.geoAsk')?.remove()}
 function inside(x,y,ring){
  let inn=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inn=!inn
  }
  return inn
 }
 window.locateVisitor=async()=>{
  const id=++revision
  const prompt=document.querySelector('.geoAsk')
  if(prompt)prompt.setAttribute('aria-busy','true')
  const T=prefs.translate
  const notify=window.toast||((msg)=>{const n=document.createElement('small');n.textContent=msg;document.querySelector('#header').after(n)})
  try{
   const {coords:c}=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:8000,maximumAge:300000}))
   const countries=await fetch('/regions.json',{signal:AbortSignal.timeout(6000)}).then(r=>r.json())
   const ring=r=>inside(c.longitude,c.latitude,r)
   const locale=countries.find(([,rings])=>ring(rings[0])&&!rings.slice(1).some(ring))?.[0]
   if(!locale)throw Error()
   if(id!==revision)return
   dismiss()
   if(document.querySelector('#toggleLanguage')){
    const select=document.querySelector('#toggleLanguage')
    select.value=locale;select.dispatchEvent(new Event('change'))
   }else{
    const btn=document.querySelector('[data-action=lang][data-id="'+locale+'"]')
    btn?.click()
   }
   notify(prefs.languages[locale])
  }catch{
   if(id===revision){dismiss();notify(T('Position indisponible. Vous pouvez choisir votre langue.','Location unavailable. You can choose your language.'))}
  }
 }
 window.askRegion=()=>{
  if(!prefs.auto||dismissed()||!navigator.geolocation||document.querySelector('.geoAsk'))return
  const host=document.querySelector('#hero')||document.querySelector('.account #header')
  if(!host)return
  const T=prefs.translate
  const row=document.createElement('aside')
  row.className='geoAsk'
  row.innerHTML=`<span>${T('Adapter la langue à votre position ?','Use your location for language?')}</span><button type="button">${T('Ma position','My location')}</button><button type="button">${T('Fermer','Close')}</button>`
  row.children[1].onclick=window.locateVisitor
  row.children[2].onclick=dismiss
  host.after(row)
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-action=lang]'))dismiss()})
 document.addEventListener('change',e=>{if(e.target.id==='toggleLanguage')dismiss()})
 window.addEventListener('DOMContentLoaded',async()=>{await prefs.ready;window.askRegion()})
})()
