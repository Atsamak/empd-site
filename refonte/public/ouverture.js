'use strict'
// The public site mounts this dialog once. Internal navigation uses the existing router.
;(()=>{
 const main=document.getElementById('main')
 const L=window.schoolLocale
 if(!main||!L||!window.HTMLDialogElement?.prototype.showModal)return

 const dialog=document.createElement('dialog')
 dialog.id='ouverture'
 dialog.setAttribute('aria-label','EMPD · GSWG')
 const symbol=d=>`<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${d}"/></svg>`
 const pause=symbol('M8 5v14M16 5v14'),play=symbol('M7 4l12 8-12 8Z')
 dialog.innerHTML=`<div class="filmStage">
   <div class="filmScenery" aria-hidden="true"></div>
   <div class="filmHalo" aria-hidden="true"></div>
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
  dialog.dataset.frame=i
  caption()
  if(!reduced.matches&&copy.animate){
   copy.animate([{opacity:0,transform:'translateY(.65rem)'},{opacity:1,transform:'none'}],{duration:980,easing:'ease-out'})
  }
  if(navigator.connection?.saveData)return
  const image=new Image(),file=photos[i]
  const width=innerWidth<=650?720:innerWidth<=1300?1080:['horizon','partage'].includes(file)?0:1440
  image.alt=''
  image.decoding='async'
  image.onload=()=>{
   if(current!==i||closed)return
   const prev=scene.lastElementChild
   scene.append(image)
   if(prev){prev.classList.add('out');setTimeout(()=>prev.remove(),1550)}
  }
  image.src='/media/'+file+(width?'-'+width:'')+'.webp'
 }
 function elapsed(){return held+(paused?0:performance.now()-start)}
 function tick(){
  const ms=elapsed()
  if(ms>=duration)return finish()
  draw(Math.floor(ms/interval))
  const time='00:'+String(Math.floor(ms/1000)).padStart(2,'0')
  if(clock.textContent!==time)clock.textContent=time
  track.style.transform='scaleX('+ms/duration+')'
  if(ms>=duration-620&&!paused)dialog.classList.add('leaving')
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
  main.focus({preventScroll:true})
  window.dispatchEvent(new Event('gswg:enter'))
 }
 control.onclick=()=>{
  if(paused){start=performance.now();paused=false}
  else{held=elapsed();paused=true;dialog.classList.remove('leaving')}
  dialog.classList.toggle('still',paused)
  if(copy.getAnimations)for(const a of copy.getAnimations())paused?a.pause():a.play()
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
 document.documentElement.classList.add('presenting')
 start=performance.now()
 timer=setInterval(tick,100)
 window.addEventListener('hashchange',finish)
 window.addEventListener('school:locale',caption)
 document.addEventListener('visibilitychange',tick)
})()
