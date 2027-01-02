'use strict'
// Open on each full load. Internal navigation does not restart the introduction.
;(()=>{
 const main=document.getElementById('main')
 const L=window.schoolLocale
 if(!main||!L||!window.HTMLDialogElement?.prototype.showModal)return

 // Nine fine lines echo the open book on the school seal.
 const leaves=Array.from({length:9},(_,i)=>{
  const height=22+i*8
  return `<path opacity="${.92-i*.088}" pathLength="1" d="M0 ${height} C220 ${height-12} 360 ${150+i*10} 640 145 C920 ${150+i*10} 1060 ${height-12} 1280 ${height}"/>`
 }).join('')
 const book=`<svg class="filmPages" viewBox="0 0 1280 260" aria-hidden="true" preserveAspectRatio="none">
   <defs><linearGradient id="leafInk">
    <stop stop-color="#e9bcff" stop-opacity=".22"/><stop offset=".24" stop-color="#ffe1b6"/>
    <stop offset=".5" stop-color="#ffd2e2"/><stop offset=".76" stop-color="#ffe1b6"/>
    <stop offset="1" stop-color="#e9bcff" stop-opacity=".22"/>
   </linearGradient></defs>
   <g stroke="url(#leafInk)" fill="none">${leaves}</g>
  </svg>`
 let active=false
 function present(caller){
  if(active)return
  const dialog=document.createElement('dialog')
  dialog.id='ouverture'
  dialog.setAttribute('aria-label','EMPD · GSWG')
  const symbol=d=>`<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${d}"/></svg>`
  const pause=symbol('M8 5v14M16 5v14'),play=symbol('M7 4l12 8-12 8Z')
  dialog.innerHTML=`<div class="filmStage">
    <div class="filmScenery" aria-hidden="true"></div>
    <div class="filmHalo" aria-hidden="true"></div>
    <div class="filmLight" aria-hidden="true">${book}</div>
    <div class="filmTop"><span dir="ltr">EMPD <i aria-hidden="true"></i> GSWG</span>
     <button type="button" class="filmSkip" autofocus><span></span>${symbol('M5 12h14m-6-6 6 6-6 6')}</button></div>
    <div class="filmCentre">
     <div class="crest"><div class="orbit" aria-hidden="true"></div>
      <img src="/media/embleme-512.webp?v=enfr2" width="512" height="512" alt="EMPD · GSWG" fetchpriority="high">
     </div>
     <div class="filmCopy"><span></span><h2><b></b> <em></em></h2><p></p></div>
    </div>
    <div class="filmBase" dir="ltr"><button type="button" class="filmPause"></button>
     <time>00:00</time><div class="filmTime" aria-hidden="true"><div></div></div><time>00:50</time>
    </div></div>`
  const get=s=>dialog.querySelector(s)
  const copy=get('.filmCopy'),scene=get('.filmScenery'),skip=get('.filmSkip')
  const control=get('.filmPause'),clock=get('time'),track=get('.filmTime div')
  const photos=['parole','classe','horizon','partage','parole']
  const duration=50000,interval=duration/photos.length
  const crest=get('.crest')
  const reduced=window.matchMedia('(prefers-reduced-motion:reduce)')
  const t=(fr,en)=>L.translate(fr,en)
  let held=0,paused=false,closed=false,current=-1,timer,start

  function label(){
   const value=paused?t('Reprendre la présentation','Play slideshow'):t('Mettre en pause','Pause slideshow')
   control.setAttribute('aria-label',value)
   control.title=value
   control.innerHTML=paused?play:pause
  }
  function caption(){
   const motto=t('Apprendre · Comprendre · Transmettre','Learn · Understand · Share')
   const name=window.lexicon.heading(L.active,t)
   const place='Happi, Odza · Yaoundé'
   const lines=[
    [motto,...name,'Yaoundé · '+t('Cameroun','Cameroon')],
    [t('Notre école','Our school'),t('Étudier la Bible','Study the Bible'),t('ensemble','together'),place],
    [t('Notre vision','Our vision'),t('De Yaoundé','From Yaoundé'),t('à toutes les nations','to all nations'),t('Matthieu 24:14','Matthew 24:14')],
    [t('Communauté EMPD','GSWG community'),t('Nos rencontres','Our gatherings'),place,t('Jeudi et vendredi, de 17 h à 18 h','Thursdays and Fridays, 5 to 6 pm')],
    [motto,...name,name[0].startsWith('École')?'Global School of the Word of God':'École Mondiale de la Parole de Dieu']
   ]
   const skipWords={fr:'Passer',en:'Skip',es:'Saltar',de:'Überspringen',ru:'Пропустить',zh:'跳过',pt:'Pular',tr:'Atla',ar:'تخطّ',sw:'Ruka',ha:'Tsallake',wes:'Skip'}
   get('.filmSkip span').textContent=skipWords[L.active]||'Passer'
   for(const [k,tag] of ['span','b','em','p'].entries())copy.querySelector(tag).textContent=lines[current][k]
   label()
  }
  function draw(i){
   if(i===current)return
   current=i
   // Animate the seal between the two layouts without stretching it.
   const oldSeal=dialog.open&&!reduced.matches?crest.getBoundingClientRect():null
   dialog.dataset.frame=i
   dialog.classList.toggle('feature',i===1||i===3)
   dialog.classList.remove('nextScene')
   caption()
   if(!reduced.matches&&copy.animate){
    copy.animate([{opacity:0,transform:'translateY(.9rem)'},{opacity:1,transform:'none'}],{duration:1200,easing:'cubic-bezier(.19,.65,.24,1)'})
    if(oldSeal){
     const rect=crest.getBoundingClientRect()
     const dx=oldSeal.x-rect.x,dy=oldSeal.y-rect.y
     if(rect.width>0)crest.animate([
       {transform:`translate(${dx}px,${dy}px) scale(${oldSeal.width/rect.width})`},
       {transform:'none'}
     ],{duration:1250,easing:'cubic-bezier(.2,.7,.23,1)'})
    }
   }
   if(navigator.connection?.saveData)return
   const image=new Image(),file=photos[i]
   const compact=file==='horizon'||file==='partage'
   const width=innerWidth<=650?720:innerWidth<=1300?1080:(compact||innerWidth>1800)?0:1440
   image.alt=''
   image.className='scene-'+file
   image.decoding='async'
   image.onload=()=>{
    if(current!==i||closed)return
    const prev=scene.lastElementChild
    scene.append(image)
    if(prev){prev.classList.add('out');setTimeout(()=>prev.remove(),1550)}
   }
   // Match the responsive source selected by the homepage preload.
   if(file==='parole'){
    image.sizes='(max-width: 780px) max(144vw, 566px), (max-width: 1220px) 1330px, 108vw'
    image.srcset=[720,1080,1440,1680,1942].map(w=>'/media/parole'+(w===1942?'':'-'+w)+'.webp '+w+'w').join(', ')
   }
   image.src='/media/'+file+(width?'-'+width:'')+'.webp'
  }
  function elapsed(){return held+(paused?0:performance.now()-start)}
  function tick(){
   const ms=elapsed()
   if(ms>=duration)return finish()
   draw(Math.floor(ms/interval))
   dialog.classList.toggle('nextScene',!reduced.matches&&current<photos.length-1&&ms%interval>=interval-480&&!paused)
   const time='00:'+String(Math.floor(ms/1000)).padStart(2,'0')
   if(clock.textContent!==time)clock.textContent=time
   track.style.transform='scaleX('+ms/duration+')'
   if(!reduced.matches&&ms>=duration-620&&!paused)dialog.classList.add('leaving')
  }
  function finish(){
   if(closed)return
   closed=true
   clearInterval(timer)
   window.removeEventListener('hashchange',finish)
   window.removeEventListener('school:locale',caption)
   document.removeEventListener('visibilitychange',tick)
   dialog.close()
   dialog.remove()
   document.documentElement.classList.remove('presenting')
   active=false
   const returnTo=caller?.isConnected?caller:main
   returnTo.focus({preventScroll:true})
   window.dispatchEvent(new Event('gswg:enter'))
  }
  control.onclick=()=>{
   if(paused){start=performance.now();paused=false}
   else{held=elapsed();paused=true;dialog.classList.remove('leaving')}
   dialog.classList.toggle('still',paused)
   for(const item of [crest,copy]){
    for(const animation of item.getAnimations?.()||[])paused?animation.pause():animation.play()
   }
   label()
   tick()
  }
  skip.onclick=finish
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish()})
  dialog.onkeydown=event=>event.stopPropagation()
  // Prepare the labels before showing the modal so controls are immediately accessible.
  draw(0)
  document.body.append(dialog)
  dialog.showModal()
  active=true
  document.documentElement.classList.add('presenting')
  start=performance.now()
  timer=setInterval(tick,100)
  window.addEventListener('hashchange',finish)
  window.addEventListener('school:locale',caption)
  document.addEventListener('visibilitychange',tick)
 }
 window.playSchoolIntro=present
 present()
})()
