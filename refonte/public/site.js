'use strict'
const $ = selector=>document.querySelector(selector)
const $$ = selector=>Array.from(document.querySelectorAll(selector))
const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ico=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`
const box=$('#dialog')
const main=$('#main')
let toastTimer
function toast(copy){$('#toast').textContent=copy;$('#toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),4700)}
function modal(html,cls=''){
 box.removeAttribute('aria-label');box.className=cls
 box.innerHTML=`<button type="button" class="round close" aria-label="${t('Fermer','Close')}" data-action="close">${ico('X')}</button>${html}`
 if(!box.open)box.showModal()
}
function download(name,content,type='text/plain;charset=utf-8'){
 const a=document.createElement('a')
 const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}))
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function getPref(k,d){try{return localStorage.getItem('empd-'+k)||d}catch(e){return d}}
function setPref(k,v){try{localStorage.setItem('empd-'+k,v);return true}catch(e){return false}}
let lang=window.schoolLocale.active
const t=(fr,en)=>window.schoolLocale.translate(fr,en,lang)
const placeLink=(directions,txt,cls='',ic='')=>ext(campus.link(campus.pin,directions),txt,cls,ic).replace('<a ',directions?'<a data-school-place="route" ':'<a data-school-place="map" ')
const wa='https://wa.me/237675850699?text='
const fb='https://www.facebook.com/profile.php?id=61596600937529'
const routeNames={
 accueil:['Accueil','Home'],ecole:['Notre école','Our school'],enseignements:['Enseignements','Teaching'],
 medias:['Médias','Media'],louange:['Louange et adoration','Praise and worship'],tv:['EMPD TV','GSWG TV'],
 galerie:['Galerie','Gallery'],ressources:['Ressources','Resources'],rencontres:['Rencontres','Gatherings'],contact:['Contact','Contact'],
 studio:['Traduction','Translate'],publications:['Publications','Posts']
}
const label=k=>t(...routeNames[k])
const pages={
 ecole:['classe','Users'],enseignements:['bible','BookOpen'],louange:['louange','Music'],tv:['tv','MonitorPlay'],galerie:['horizon','Images'],ressources:['bible','LibraryBig'],rencontres:['partage','CalendarDays'],contact:['aube','MapPin'],studio:['studio','Languages'],publications:['aube','Newspaper']
}
const siteName=()=>t('École Mondiale de la Parole de Dieu','Global School of the Word of God')
const otherName=()=>t('Global School of the Word of God','École Mondiale de la Parole de Dieu')
const brandTitle=()=>siteName()+t(' (EMPD) · ',' (GSWG) · ')+otherName()+t(' (GSWG)',' (EMPD)')
const logo=()=>window.schoolBrand(lang,'#accueil')
const memberLabel=()=>t('Espace membre','Member area')
const personIcon='<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>'
const memberLink=()=>`<a href="/connexion.html" class="btn green memberLink" aria-label="${memberLabel()}">${personIcon}<span>${memberLabel()}</span></a>`
const ext=(url,txt,cls='',ic='')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${ic?ico(ic):''}${txt}</a>`
const whLink=()=>wa+encodeURIComponent(t('Bonjour EMPD, je souhaite avoir des informations sur les rencontres de l’école.','Hello GSWG, I would like to learn more about your gatherings.'))
const button=(k,txt=label(k),ic='',cls='green')=>`<a href="#${k}" class="btn ${cls}">${ic?ico(ic):''}${txt}</a>`
const motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let paused=!!motionPreference?.matches||!!navigator.connection?.saveData
const playLabel=()=>paused?t('Faire défiler les images','Play slideshow'):t('Suspendre le défilement','Pause slideshow')
let carousel,revealObserver
const carouselDelay=10000
let photoRequest=0,warmup
function prepareScene(photo){
 const img=photo.querySelector('img')
 if(img.dataset.src){
  img.srcset=img.dataset.srcset
  img.src=img.dataset.src
  delete img.dataset.src
  delete img.dataset.srcset
 }
 return img
}
function armCarousel(){
 clearTimeout(carousel)
 clearTimeout(warmup)
 const heroEl=$('#hero')
 if(!heroEl)return
 const ctl=heroEl.querySelector('.autoToggle')
 ctl.setAttribute('aria-label',playLabel());ctl.title=playLabel()
 ctl.innerHTML=ico(paused?'Play':'Pause',17)
 const halted=paused||document.hidden||!!document.getElementById('ouverture')
 heroEl.classList.toggle('halted',halted)
 if(halted)return
 const scenes=heroEl.querySelectorAll('.wall')
 const next=(slide+1)%scenes.length
 const visible=()=>heroEl.isConnected&&route==='accueil'&&!document.hidden&&!paused&&heroEl.getBoundingClientRect().bottom>50
 if(!navigator.connection?.saveData){
  warmup=setTimeout(()=>{if(visible())prepareScene(scenes[next])},carouselDelay/2)
 }
 carousel=setTimeout(function advance(){
  if(!heroEl.isConnected||route!=='accueil'||document.hidden||paused)return
  if(!visible()||heroEl.querySelector('.sceneChoice:focus-visible')||box.open||$('#nav.open')||$('#header [aria-expanded=true]')){
   carousel=setTimeout(advance,1200);return
  }
  changeSlide(next)
 },carouselDelay)
}
async function changeSlide(n){
 const heroEl=$('#hero')
 if(!heroEl)return
 const scenes=heroEl.querySelectorAll('.wall')
 const ticket=++photoRequest
 if(!scenes[n]||n===slide){armCarousel();return}
 clearTimeout(carousel);clearTimeout(warmup)
 const img=prepareScene(scenes[n])
 // Garder le plan actuel visible jusqu’au décodage du suivant, même en cas de clics rapides.
 try{await img.decode()}catch{
  if(!img.naturalWidth){
   if(!heroEl.isConnected||ticket!==photoRequest)return
   if(!img.dataset.fallback){
    img.dataset.fallback='true'
    img.removeAttribute('srcset')
    img.src=heroEl.querySelectorAll('.sceneChoice img')[n].src
    return changeSlide(n)
   }
   armCarousel();return
  }
 }
 if(!heroEl.isConnected||ticket!==photoRequest)return
 slide=n
 scenes.forEach((photo,i)=>photo.classList.toggle('visible',i===n))
 heroEl.querySelectorAll('.sceneChoice').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)))
 armCarousel()
}

function refreshMotion(){
 revealObserver?.disconnect()
 if(!navigator.connection?.saveData&&!motionPreference?.matches&&'IntersectionObserver' in window){
  revealObserver=new IntersectionObserver(entries=>{
   entries.filter(e=>e.isIntersecting).forEach(e=>{
    e.target.classList.add('inSight');revealObserver.unobserve(e.target)
   })
  },{rootMargin:'0px 0px -4% 0px'})
  $$('.tile,.feature,.split>div,.meeting,.gallery button,.resource,.joinStrip').forEach(el=>{
   el.classList.add('reveal');revealObserver.observe(el)
  })
 }
 armCarousel()
}
document.addEventListener('visibilitychange',armCarousel)
motionPreference?.addEventListener?.('change',e=>{if(e.matches){paused=true;armCarousel()}})
let route='accueil',slide=0,meetTimer
function head(){
 const tools=`<button type="button" class="navTool" data-action="search" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" aria-label="${t('Rechercher','Search')}" title="${t('Rechercher','Search')}">${ico('Search',21)}</button>
 <button type="button" class="navTool" data-action="bell" aria-haspopup="dialog" aria-label="${t('Notifications','Notifications')}" title="${t('Notifications','Notifications')}">${ico('Bell',20)}<span class="newsCount" hidden></span></button>`
 const link=k=>`<a href="#${k}" ${route===k?'aria-current="page"':''}>${label(k)}</a>`
 const group=(k,keys)=>`<div class="group"><button type="button" class="dropbtn ${keys.includes(route)?'current':''}" data-action="menu" aria-expanded="false">${label(k)} ${ico('ChevronDown',15)}</button><div class="drop" hidden>${keys.map(id=>`<a href="#${id}">${ico(pages[id][1],18)}${label(id)}</a>`).join('')}</div></div>`
 $('#header').innerHTML=`<div class="wrap bar">${logo()}
 <nav id="nav" aria-label="${t('Navigation principale','Main menu')}">
 ${link('accueil')}${link('ecole')}${link('publications')}
 ${group('medias',['tv','louange','galerie','enseignements'])}
 ${group('ressources',['ressources','rencontres','studio'])}
 ${link('contact')}
 <div class="menuExtras">
 <button data-action="search">${ico('Search',20)}${t('Rechercher','Search')}</button>
 <button data-action="bell">${ico('Bell',20)}${t('Notifications','Notifications')}<span class="newsCount" hidden></span></button>
 <a href="/connexion.html">${personIcon}${memberLabel()}</a></div>
 </nav>
 <div class="utilities">
 ${tools}
 <div class="language"><button type="button" aria-label="${t('Langue du site','Site language')} · ${window.schoolLocale.languages[lang]}" class="dropbtn langToggle" data-action="languages" aria-haspopup="dialog">${ico('Globe',18)} ${lang.toUpperCase()}${ico('ChevronDown',14)}</button></div>
 ${memberLink()}
 <button class="mobileOnly round burger" data-action="mobile" aria-expanded="false" aria-controls="nav" aria-label="Menu">${ico('Menu',25)}</button></div></div>`
 $('#footer').innerHTML=footerContent()
}
function footerContent(){
 // Pictogrammes de marques issus de Simple Icons v13, inclus localement.
 const social={
  whatsapp:['WhatsApp',whLink(),'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'],
  facebook:['Facebook',fb,'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z']
 }
 // Custom two-tone marks on a common 24-unit grid.
 const symbols={
  ecole:['M2 9 12 3l10 6v1H2Z','M3 10h18M5 10v9m4.5-9v9m5-9v9m4.5-9v9M2 21h20M12 7h.1'],
  rencontres:['M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z','M7 2v5m10-5v5M5 4.5h14a2 2 0 0 1 2 2V9H3V6.5a2 2 0 0 1 2-2ZM9 15l2.1 2.2L16 12'],
  publications:['M4 3h13v18H5a1 1 0 0 1-1-1Z','M17 8h4v11a2 2 0 0 1-2 2h-2M7.5 7h6m-6 4h6m-6 4h3'],
  contact:['M3 5Q3 3 5 3h11q2 0 2 2v7q0 2-2 2H9l-5 4v-4q-1 0-1-2Z','M7 7h7m-7 3h4m10-1v8a1 1 0 0 1-1 1h-1v3l-5-3h-3'],
  enseignements:['M12 6Q8 3 2 4v15q6-1 10 2Z','M12 6q4-3 10-2v15q-6-1-10 2M5 9l4 .7M5 13l4 .7m6-4 4-.7m-4 4.7 4-.7'],
  tv:['M10 7.5v8l6-4Z','M5 4h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm4 18h6'],
  louange:['M8.5 5 21 2v4L8.5 9Z','M8.5 9v8.5a3.4 2.8 0 1 1-3.4-2.8h3.4M21 6v9a3.4 2.8 0 1 1-3.4-2.8H21'],
  galerie:['M2.5 17 8 11l4 4 2.8-3 6.7 6.5V20H3Z','M2.5 17V5a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v13.5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0'],
  member:['M16.3 7a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 1 1 8.6 0','M3.5 21v-1.3A5.7 5.7 0 0 1 9.2 14h5.6a5.7 5.7 0 0 1 5.7 5.7V21Z'],
  ressources:['M3 4h5v17H3Z','M8 6h5v15H8m5-15 4.8-1.4L22 19.5 17.2 21ZM3 8h5m0 9h5'],
  studio:['M2 5h13V2H2Z','M4 8c1.8 3.1 4 5.1 7.3 6.6M12 6c-1.3 4.2-4.6 8-9 10.5M12 21l4.9-12 5 12M14 17h6']
 }
 function shortcut(key){
  const brand=social[key]
  const name=esc(brand?brand[0]:key==='member'?memberLabel():label(key))
  const url=brand?brand[1]:key==='member'?'/connexion.html':'#'+key
  const mark=brand?`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${brand[2]}"/></svg>`:
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path fill="currentColor" fill-opacity=".21" d="${symbols[key][0]}"/><path d="${symbols[key][1]}"/></svg>`
  return `<a href="${esc(url)}" class="footIcon fi-${key}"${brand?' target="_blank" rel="noopener noreferrer"':''}${route===key?' aria-current="page"':''}>${mark}<span>${name}</span></a>`
 }
 const family=(title,keys)=>`<div class="footFamily" role="group" aria-label="${esc(title)}"><strong>${esc(title)}</strong><div class="footIcons">${keys.map(shortcut).join('')}</div></div>`
 return `<div class="wrap">
  <div class="footrow">
   <div class="footBrand">${logo()}
   <div class="footSocial">${shortcut('whatsapp')}${shortcut('facebook')}</div></div>
   ${family(t('L’école','School'),['ecole','rencontres','publications','contact'])}
   ${family(t('Découvrir','Explore'),['enseignements','tv','louange','galerie'])}
   ${family(label('ressources'),['member','ressources','studio'])}
  </div>
  <div class="bottomline"><span>© ${new Date().getFullYear()} EMPD · GSWG</span><a class="domain" href="https://www.wswg.cm/">wswg.cm</a><button data-action="about">${t('Mentions et confidentialité','Information and privacy')}</button></div>
 </div>`
}
window.schoolLocale.add(`
From Yaoundé|Desde Yaundé|Von Yaoundé|Yaoundé’den|从雅温得|De Yaoundé|Из Яунде
to all nations|a todas las naciones|zu allen Völkern|tüm uluslara|到万国|a todas as nações|ко всем народам
Founder of GSWG|Fundador de la GSWG|Gründer der GSWG|GSWG’nin kurucusu|GSWG 创办人|Fundador da GSWG|Основатель GSWG
Enlarge the portrait|Ampliar el retrato|Porträt vergrößern|Portreyi büyüt|放大肖像|Ampliar o retrato|Увеличить портрет
`)

const founderName=()=>lang==='fr'?'M. MENDO PAULIN':'MENDO PAULIN'
const founderRole=()=>t('Fondateur de l’EMPD','Founder of GSWG')
const founderTitle=()=>founderName()+' · '+founderRole()
function founderImage(sizes,lazy=false,alt=''){
 return `<img class="founderImage" src="/media/mendo-paulin.webp" srcset="/media/mendo-paulin-320.webp 320w, /media/mendo-paulin-520.webp 520w, /media/mendo-paulin-800.webp 800w, /media/mendo-paulin.webp 1199w" sizes="${sizes}" alt="${esc(alt)}" decoding="async" width="1199" height="1312"${lazy?' loading="lazy"':''}>`
}
function founderCard(){
 return `<button type="button" data-action="portrait" class="founderCard profilePortrait" aria-label="${t('Agrandir le portrait','Enlarge the portrait')} · ${founderTitle()}">
  ${founderImage('(max-width: 780px) 88vw, (min-width: 1640px) 28vw, 440px',true)}
  <span class="founderCaption"><span>${founderRole()}</span><strong>${founderName()}</strong></span>
  <span class="portraitIcon">${ico('Maximize2',18)}</span>
 </button>`
}
function openFounder(){
 modal(`${founderImage('min(94vw, 68vh)',false,founderTitle())}<div class="portraitLegend">${founderTitle()}</div>`,'photo founderModal')
 box.setAttribute('aria-label',founderTitle())
}


// L’identité et les liens de l’école restent fixes pendant le diaporama.
const slides=()=>[
 ['parole',(lexicon.terms[lang]&&lexicon.terms[lang][8]?t('Parole de Dieu','Word of God'):t('Apprendre · Comprendre · Transmettre','Learn · Understand · Share')),...lexicon.heading(lang,t),t('Approfondir les Écritures, grandir dans la foi et partager la Parole de Dieu, depuis Yaoundé jusqu’aux nations.','Study the Scriptures, grow in faith and share the Word of God from Yaoundé to the nations.')],
 ['classe',t('Étudier la Bible','Study the Bible')+' '+t('ensemble','together'),t('Le jeudi et le vendredi, de 17 h à 18 h, retrouvons-nous au centre EMPD pour approfondir les Écritures.','Join us at the GSWG centre on Thursdays and Fridays from 5 to 6 pm for a closer look at Scripture.')],
 ['etude',label('enseignements'),founderName()],
 ['horizon',t('Notre vision','Our vision'),t('De Happi, Odza, vers l’Afrique et toutes les nations.','From Happi, Odza, to Africa and all nations.')]
]
function hero(){
 const scenes=slides()
 const [,tag,l1,l2,desc]=scenes[0]
 const photos=scenes.map(([name],i)=>window.bannerPhoto(name,i,i===slide)).join('')
 const choices=scenes.map(([name,title],i)=>{
  const caption=i===0?t('La Bible et le monde','The Bible and the world'):title
  return `<button type="button" class="sceneChoice" data-action="slide" data-id="${i}" aria-label="${i+1} / ${scenes.length} · ${esc(caption)}" title="${esc(caption)}" aria-pressed="${slide===i}"><img src="/media/${name}-240.webp" decoding="async" alt="" fetchpriority="low"></button>`
 }).join('')
 return `${photos}
 <div class="wrap heroInner"><div class="heroCopy"><div class="eyebrow">${tag}</div>
 <h1>${l1} <br><em>${l2}</em></h1><p>${desc}</p>
 <div class="actions">${button('ecole',t('Découvrir l’école','Discover the school'),'BookOpen','gold')}${button('rencontres',t('Nos rencontres','Our gatherings'),'CalendarDays','outline')}</div></div>
 <div class="heroControls" role="group" aria-label="${label('galerie')}">
 <button type="button" class="round autoToggle" data-action="motion" aria-label="${playLabel()}">${ico(paused?'Play':'Pause',17)}</button>
 ${choices}</div></div>`
}

function tile(k){
 const [cover,ic]=pages[k]
 const image=k==='enseignements'?'etude':cover
 return `<a class="tile" href="#${k}"><img src="media/${image}.webp?v=tenue1" srcset="media/${image}-420.webp?v=tenue1 420w, media/${image}.webp?v=tenue1 ${image==='etude'?1320:['louange','tv'].includes(image)?764:801}w" sizes="(max-width:370px) 90vw, (max-width:1040px) 44vw, 22vw" alt="" decoding="async" loading="lazy"><span class="tileArrow">${ico('ChevronRight',20)}</span><div><span class="tileIcon">${ico(ic,23)}</span><h3>${k==='louange'?t('Louange & adoration','Praise & worship'):label(k)}</h3></div></a>`
}
function home(){
 return `<section id="hero" class="hero" aria-label="${siteName()}">${hero()}</section>
 ${gatheringStrip()}
 ${schoolVision()}
 <section class="wrap discover"><div class="sectionTitle"><h2>${t('Explorer l’EMPD','Explore GSWG')}</h2><span></span></div>
 <div class="tiles">${['enseignements','louange','tv','ressources'].map(tile).join('')}</div></section>
 <section class="wrap homeRead"><div class="readMark">${ico('AudioLines',29)}</div><div><h3>${t('Publications en plusieurs langues','Multilingual posts')}</h3><p>${t('Lisez les messages de l’école ou écoutez-les dans votre langue.','Read school messages or listen in your language.')}</p></div><div class="deskButtons">${button('publications',t('Voir les publications','View posts'),'BookOpen','light')}${button('studio',t('Traduction rapide','Quick translation'),'Languages','green')}</div></section>
 <section class="soft"><div class="wrap split"><img class="feature" src="media/partage.webp?v=tenue1" srcset="media/partage-720.webp?v=tenue1 720w, media/partage-1080.webp?v=tenue1 1080w, media/partage.webp?v=tenue1 1536w" sizes="(max-width: 780px) 90vw, 44vw" alt="${t('Étude en groupe','Group study')}" loading="lazy"><div>
 <div class="eyebrow">${t('La vie de l’école','School life')}</div>
 <h2>${t('Une école à Yaoundé, ouverte au monde','A school in Yaoundé, open to the world')}</h2>
 <p>${t('À Happi, dans le quartier d’Odza, nous nous retrouvons chaque semaine pour étudier la Bible. Chacun peut venir avec ses questions et prendre part aux échanges.','In Happi, in the Odza neighbourhood, we meet every week to study the Bible. Bring your questions and take part in the conversation.')}</p>
 <div class="actions">${button('ecole',t('Connaître notre mission','Our mission'),'BookOpen')}<a href="#galerie">${ico('Images',18)}${label('galerie')}${ico('ChevronRight',17)}</a></div></div></div></section>
 <section class="community"><div class="wrap joinStrip">
 <div><div class="eyebrow">${t('Communauté EMPD','GSWG community')}</div>
 <h2>${t('Votre espace membre','Your member area')}</h2>
 <p>${t('Retrouvez vos rendez-vous, mettez à jour votre profil et choisissez les nouvelles que vous souhaitez recevoir.','Find upcoming gatherings, update your profile and manage email updates.')}</p></div>
 <div class="actions"><a href="/connexion.html" class="btn green">${personIcon}${t('Se connecter','Sign in')}</a>
 <a href="/connexion.html?mode=signup" class="btn light">${t('Créer un compte','Create account')}</a></div>
 </div></section>`
}
function nextMeeting(now=new Date()){
 const d=new Date(now.getTime()+3600000)
 for(let i=0;i<8;i++){
  const start=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+i,16))
  if(![4,5].includes(start.getUTCDay())) continue
  const end=new Date(+start+3600000)
  if(now<end)return {start,end,active:now>=start}
 }
}
const dateLocale=()=>Intl.DateTimeFormat.supportedLocalesOf([lang])[0]||'fr'
const dateName=(date,full=true)=>new Intl.DateTimeFormat(dateLocale(),{weekday:'long',day:'numeric',month:'long',...(full?{year:'numeric'}:{}),timeZone:'Africa/Douala'}).format(date)
const hours=()=>t('17 h – 18 h','5 pm – 6 pm')
function localHours(m){
 const local=new Intl.DateTimeFormat(dateLocale(),{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const day=new Intl.DateTimeFormat(dateLocale(),{weekday:'short',day:'numeric',month:'short'})
 const shifted=new Intl.DateTimeFormat(dateLocale(),{timeZone:'Africa/Douala',weekday:'short',day:'numeric',month:'short'}).format(m.start)!==day.format(m.start)
 if(m.start.getTimezoneOffset()===-60&&!shifted)return ''
 const range=local.format(m.start)+' – '+local.format(m.end)
 const value=shifted?day.format(m.start)+' · '+range:range
 return `<small class="localTime">${t('Chez vous','Your time')} · ${esc(value)}</small>`
}
function gatheringStrip(){
 const m=nextMeeting()
 const day=String(m.start.getUTCDate()).padStart(2,'0')
 const month=new Intl.DateTimeFormat(dateLocale(),{month:'short',timeZone:'Africa/Douala'}).format(m.start).replace(/\.$/,'')
 return `<section class="nextGathering"><div class="wrap nextGrid">
 <a class="nextDate" href="#rencontres"><span class="paperDate" aria-hidden="true"><b>${day}</b><span>${month}</span></span>
 <div><small class="subLabel ${m.active?'isNow':''}">${m.active?t('Rencontre en cours','Happening now'):t('Prochaine rencontre','Next gathering')}</small><h2><time datetime="${m.start.toISOString()}">${dateName(m.start,false)}</time></h2></div></a>
 <div class="nextTime">${ico('Clock3',22)}<div><b>${hours()}</b><small>${t('Heure du Cameroun','Cameroon time')}</small>${localHours(m)}</div></div>
 <a class="nextPlace" target="_blank" rel="noopener noreferrer" data-school-place="route" href="${campus.link(campus.pin,true)}">${ico('MapPin',22)}<div><b>Happi, Odza</b><small>Yaoundé · ${t('Cameroun','Cameroon')}</small></div></a>
 <button type="button" class="btn addMeeting" data-action="calendar">${ico('CalendarDays',19)}${t('Ajouter au calendrier','Add to calendar')}</button>
 </div></section>`
}
function meetingPanel(){
 const m=nextMeeting()
 return `<div class="meeting"><div class="meetText"><div class="eyebrow">${m.active?t('Rencontre en cours','Happening now'):t('Prochaine rencontre','Next gathering')}</div>
 <h2>${dateName(m.start,false)}</h2><p>${ico('Clock3',18)}${hours()} · ${t('Heure du Cameroun','Cameroon time')}</p>${localHours(m)}<p>${ico('MapPin',18)}${t('Centre EMPD, Happi, Odza, Yaoundé','GSWG Centre, Happi, Odza, Yaoundé')}</p></div>
 <div class="actions">${route==='rencontres'?`<button data-action="calendar" class="btn gold">${ico('CalendarDays')}${t('Ajouter au calendrier','Add to calendar')}</button>`:button('rencontres',t('Voir le programme','View schedule'),'CalendarDays','gold')}
 ${placeLink(true,t('Itinéraire','Directions'),'btn outline','MapPin')}</div></div>`
}
function calendar(i=0){
 const m=upcoming()[i]
 const iso=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 download('EMPD-'+iso(m.start).slice(0,8)+'.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EMPD//Rencontres//FR','BEGIN:VEVENT','UID:'+iso(m.start)+'-rencontre@wswg.cm','DTSTAMP:'+iso(new Date()),'DTSTART:'+iso(m.start),'DTEND:'+iso(m.end),'SUMMARY:'+t('Rencontre biblique EMPD','GSWG Bible gathering'),'LOCATION:Centre EMPD - Happi - Odza - Yaoundé',...(campus.pin?['GEO:'+campus.pin.latitude+';'+campus.pin.longitude]:[]),'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8')
}
function upcoming(){
 let list=[nextMeeting()]
 for(let i=1;i<5;i++)list.push(nextMeeting(list.at(-1).end))
 return list
}
function pageHead(k,desc,title=label(k)){
 const cover=k==='enseignements'?'parole':pages[k][0]
 const widths={classe:1938,partage:1536,parole:1942,horizon:1402}
 const sources=widths[cover]?`srcset="media/${cover}-720.webp 720w, media/${cover}-1080.webp 1080w, media/${cover}.webp?v=tenue1 ${widths[cover]}w" sizes="(max-width:780px) 100vw, 68vw"`:''
 return `<section class="pageHead" data-cover="${cover}"><img src="media/${cover}.webp?v=tenue1" ${sources} alt=""><div class="wrap"><div class="crumb"><a href="#accueil">${label('accueil')}</a>${ico('ChevronRight',16)} ${label(k)}</div><h1>${title}</h1><p>${desc}</p></div></section>`
}
function detail(items){return `<div class="details">${items.map(([k,p])=>`<details><summary>${k}${ico('Plus')}</summary><p>${p}</p></details>`).join('')}</div>`}
function info(k){
 const school=k==='ecole'
 return pageHead(k,school?t('L’École Mondiale de la Parole de Dieu (EMPD), ou Global School of the Word of God (GSWG), a été fondée à Yaoundé par Mendo Paulin, qui en est le responsable.','Mendo Paulin founded the Global School of the Word of God (GSWG), or École Mondiale de la Parole de Dieu (EMPD), in Yaoundé and leads the school.'):t('Des études bibliques et des rencontres pour apprendre à lire les Écritures et les mettre en pratique.','Bible studies and gatherings to explore the Scriptures and put them into practice.'))+
 `<section class="wrap split founderSection"${school?' id="fondateur"':''}><div><div class="eyebrow">${school?t('Notre mission','Our mission'):t('Se former','Study with us')}</div><h2>${school?t('Transmettre la Parole de Dieu','Sharing the Word of God'):t('Comment se déroule une étude ?','What happens at a Bible study?')}</h2>
 <p>${school?t('Depuis Yaoundé, l’EMPD accompagne celles et ceux qui veulent comprendre la Bible et en parler autour d’eux. L’étude en groupe se prolonge par la lecture personnelle, dans sa propre langue.','Based in Yaoundé, GSWG helps people understand the Bible and share it with others. Group study continues through personal reading in your own language.'):t('Avant la rencontre, choisissez un passage et notez vos questions. Au centre, nous le relisons ensemble en prenant le temps de situer les mots dans leur contexte.','Choose a passage and write down your questions before the gathering. At the centre, we read it together and consider the words in context.')}</p>
 ${detail(school?[
 [t('Une première visite','Your first visit'),t('Retrouvez-nous le jeudi ou le vendredi, de 17 h à 18 h à Happi, Odza. Vous pouvez contacter le centre pour préciser votre itinéraire.','Meet us on Thursday or Friday, from 5 to 6 pm in Happi, Odza. Contact the centre if you need directions.')]]:[
 [t('Lire dans son contexte','Read in context'),t('Repérez qui parle, à qui le texte s’adresse et ce qui précède le passage. Comparez deux traductions du même chapitre.','Identify the speaker, audience and preceding events. Compare two translations of the same chapter.')],
 [t('Préparer ses questions','Prepare questions'),t('Notez un mot difficile et une idée à éclaircir. Apportez les références exactes pour les retrouver pendant la rencontre.','Write down a difficult word or an idea to clarify. Bring the references so you can find them during the gathering.')],
 [t('Poursuivre chez soi','Continue at home'),t('Reprenez vos notes après la rencontre. Choisissez une application concrète à essayer dans la semaine.','Review your notes after the gathering. Choose one practical step for the week ahead.')]])}
 <div class="actions">${button('rencontres',t('Nos rencontres','Our gatherings'),'CalendarDays')}${button(school?'contact':'ressources',school?t('Nous écrire','Contact us'):label('ressources'),'','light')}</div></div>
 ${school?founderCard():`<img loading="lazy" src="media/etude.webp?v=tenue1" class="feature tall" alt="${founderName()}">`}</section>`
}
const services={
 tv:[['EMCI TV','https://emcitv.com/','Français'],['GOD TV','https://www.god.tv/','English'],['TBN','https://www.tbn.org/','English'],['Daystar','https://daystar.com/live','English']],
 louange:[['Bethel Music','https://www.youtube.com/@BethelMusic','YouTube'],['Hillsong Worship','https://www.youtube.com/@hillsongworship','YouTube'],['Elevation Worship','https://www.youtube.com/@elevationworship','YouTube'],['Maverick City Music','https://www.youtube.com/@MaverickCityMusic','YouTube']],
 ressources:[['Bible.com','https://www.bible.com/','Bible'],['Bible Gateway','https://www.biblegateway.com/','Bible'],['Bible Hub','https://biblehub.com/','English'],['TopBible','https://topbible.topchretien.com/','Français']]
}
function resources(k){
 let [desc,ttl,sub]={
  tv:[t('Des chaînes chrétiennes à regarder depuis le Cameroun et à l’étranger.','Christian channels to watch from Cameroon and around the world.'),t('Chaînes à découvrir','Explore channels'),t('Les programmes s’ouvrent sur les sites de leurs diffuseurs.','Watch programmes directly on each broadcaster’s website.')],
  louange:[t('Des moments de prière et de louange, à vivre ensemble et à poursuivre chez soi.','Times of worship and prayer to share together and continue at home.'),t('Sélection de chaînes','Selected channels'),t('Retrouvez ces groupes sur leurs chaînes YouTube.','Explore these groups on their YouTube channels.')],
  ressources:[t('Étudier les Écritures dans plusieurs langues et préparer une rencontre biblique.','Study Scripture in several languages and prepare for a Bible gathering.'),t('Bibles et outils d’étude','Bibles and study tools'),t('Consultez les textes, comparez les versions et approfondissez le sens des mots sur ces sites externes.','Read passages, compare versions and look up words on these external websites.')]
 }[k]
 return pageHead(k,desc)+`<section class="wrap block"><h2>${ttl}</h2><p>${sub}</p>
 <div class="links">${services[k].map(([name,url,note])=>ext(url,`<span>${name}<small>${note}</small></span>${ico('ChevronRight')}`,'resource',pages[k][1])).join('')}</div></section>`+
 (k==='ressources'?`<section class="soft"><div class="wrap split"><img class="feature" src="media/studio.webp" alt=""><div><div class="eyebrow">${t('Outil facultatif','Optional tool')}</div><h2>${label('studio')}</h2><p>${t('Lisez une image, écoutez une traduction ou sous-titrez une vidéo.','Read text in images, listen to a translation or subtitle a video.')}</p>${button('studio',t('Traduire maintenant','Translate now'),'Languages')}</div></div></section>`:`<section class="wrap block noTop">${meetingPanel()}</section>`)
}
function schedule(k){
 const calendarTitle=t('Jeudis et vendredis','Thursdays and Fridays')
 return pageHead(k,t('Chaque jeudi et chaque vendredi, de 17 h à 18 h au centre EMPD de Happi, à Odza.','Every Thursday and Friday from 5 to 6 pm at the GSWG centre in Happi, Odza.'),k==='rencontres'?t('Nos rencontres','Our gatherings'):t('La vie de l’école','School news'))+
 `<section class="wrap block">${meetingPanel()}<div class="dates"><h2>${calendarTitle}</h2><p>${t('Les heures indiquées sont celles de Yaoundé (UTC+1).','All times are local to Yaoundé (UTC+1).')}</p>
 ${upcoming().map((m,i)=>`<div class="dateRow"><b>${dateName(m.start)}</b><span>${hours()}${localHours(m)}</span><button class="btn light" data-action="calendar" data-id="${i}">${ico('CalendarDays',19)}${t('Ajouter au calendrier','Add to calendar')}</button></div>`).join('')}</div>
 <div class="actions">${ext(fb,t('Les nouvelles sur Facebook','News on Facebook'),'btn green','Newspaper')}${button('contact',t('Contacter le centre','Contact the centre'),'MessageCircle','light')}</div>
 </section>`
}
function contact(){
 return pageHead('contact',t('Une question sur les rencontres ou un itinéraire à préciser ? Le centre EMPD vous accueille à Happi, dans le quartier d’Odza à Yaoundé.','Have a question about a gathering or need directions? Visit us in Happi, in the Odza neighbourhood of Yaoundé.'),t('Nous contacter','Contact us'))+
 `<section class="wrap split contact"><div><div class="eyebrow">Yaoundé · ${t('Cameroun','Cameroon')}</div><h2>${t('Venir au centre','Visit the centre')}</h2>
 <p>${ico('MapPin')}Happi, Odza, Yaoundé</p><p>${ico('Clock3')}${t('Jeudi et vendredi, de 17 h à 18 h','Thursdays and Fridays, 5 to 6 pm')}</p>
 <p>${ico('Phone')}<a href="tel:+237675850699">+237 675 85 06 99</a></p>
 <div class="actions">${placeLink(true,t('Itinéraire','Directions'),'btn green','MapPin')}${placeLink(false,t('Voir sur la carte','Open map'),'btn light')}${ext(fb,'Facebook','btn light')}${ext(whLink(),'WhatsApp','btn green','MessageCircle')}</div>
 <div id="campusMap" hidden><iframe loading="lazy" referrerpolicy="no-referrer" title="${t('Position de l’école','School location')}"></iframe>
 <div><output></output><button type="button" data-action="copy-school">${ico('Copy',16)} ${t('Copier les coordonnées','Copy coordinates')}</button></div></div></div>
 <form class="panel" id="contactForm"><h2>${t('Écrire sur WhatsApp','Message on WhatsApp')}</h2>
 <label>${t('Votre nom','Your name')}<input name="name" maxlength="70" autocomplete="name" required></label>
 <label>${t('Votre message','Your message')}<textarea name="message" maxlength="1400" rows="4" required>${esc(t('Bonjour, je souhaite participer à une rencontre de l’EMPD.','Hello, I would like to attend a GSWG gathering.'))}</textarea></label>
 <button type="submit" class="btn green">${ico('MessageCircle')}${t('Ouvrir WhatsApp','Open WhatsApp')}</button><small>${t('Relisez et envoyez votre message dans WhatsApp.','Review and send your message in WhatsApp.')}</small></form></section>`
}
function pictures(){return [
 ['parole',t('La Bible et le monde','The Bible and the world')],
 ['classe',t('Étudier la Bible','Study the Bible')+' '+t('ensemble','together')],
 ['etude',label('enseignements')],['ecole',t('Lire ensemble','Reading together')],['partage',t('Étude en groupe','Group study')],
 ['priere',t('Un temps de prière','A moment of prayer')],['louange',label('louange')],['amis',t('La communauté','Community')],
 ['bible',t('Les Écritures','Scripture')],['tv',label('tv')],['aube',t('Notre vision','Our vision')]
]}
function gallery(){
 const intro=t('Des illustrations créées pour évoquer les temps forts de la vie de l’école. Elles ne représentent pas des événements réels de l’EMPD.','Illustrations created to evoke the life of the school. These are not photographs of actual GSWG events.')
 const cards=pictures().map(([key,name],i)=>{
  const widths={parole:1942,classe:1938,partage:1536,etude:1320,amis:1536,ecole:1400}
  const srcset=widths[key]?`srcset="media/${key}-720.webp 720w, media/${key}-1080.webp 1080w, media/${key}.webp?v=tenue1 ${widths[key]}w" sizes="(max-width: 600px) 92vw, (max-width: 980px) 49vw, ${i<2?'44vw':'30vw'}"`:''
  return `<button type="button" data-action="photo" data-id="${i}" data-picture="${key}"><img src="media/${key}.webp?v=tenue1" ${srcset} alt="" decoding="async" loading="${i<2?'eager':'lazy'}"><span>${name}${ico('Maximize2',18)}</span></button>`
 }).join('')
 return pageHead('galerie',intro)+`<section class="wrap block gallery schoolAlbum">${cards}</section>`
}
function photo(i){
 const pics=pictures(),[key,name]=pics[i]
 modal(`<img src="media/${key}.webp?v=tenue1" alt="${esc(name)}"><div class="photofoot"><button data-action="photo" data-id="${(i+pics.length-1)%pics.length}" class="round" aria-label="${t('Précédente','Previous')}">${ico('ChevronLeft')}</button><b>${name}</b><button data-action="photo" class="round" aria-label="${t('Suivante','Next')}" data-id="${(i+1)%pics.length}">${ico('ChevronRight')}</button></div>`,'photo schoolLightbox')
}
function about(){
 modal(`<h2>${t('À propos du site','About this website')}</h2>
 <p>${siteName()} · Happi, Odza, Yaoundé.</p><p>${t('Des illustrations créées pour évoquer les temps forts de la vie de l’école. Elles ne représentent pas des événements réels de l’EMPD.','Illustrations created to evoke the life of the school. These are not photographs of actual GSWG events.')}</p>
 <p>${t('Votre position sert à choisir la langue. Vos coordonnées restent sur votre appareil. Vous pouvez refuser ou choisir votre langue à tout moment.','Your location helps us choose the language. Coordinates stay on your device. You can decline or select a language at any time.')}</p>
 <p>${t('Le site sélectionne la langue selon le pays estimé par l’hébergeur ou les préférences du navigateur. Vous pouvez modifier ce choix. Lorsque votre session est ouverte, les administrateurs voient votre dernière connexion et une estimation de votre activité récente. L’espace membre utilise Supabase pour la connexion, le profil et vos préférences d’abonnement. La consultation du site est libre.','The default language follows the country estimated by the host or browser preferences. You can change it. When signed in, administrators see your last sign-in and estimated recent activity. The member area uses Supabase for sign-in, profiles and subscriptions. The website is open to all.')}</p>
 <p>${t('Le navigateur conserve votre choix de langue et vos projets de traduction sur cet appareil. Les outils automatiques téléchargent leurs modèles à la demande. La voix de lecture dépend du navigateur.','Your browser keeps your language and translation projects on this device. Automatic tools download their models on demand. Preview voices depend on your browser.')}</p>
 <p>${t('Les liens externes ouvrent des services indépendants. Un message WhatsApp ne part qu’après votre envoi dans l’application.','External sites operate independently. WhatsApp messages are only sent when you send them in WhatsApp.')}</p>
 <small>© EMPD · GSWG · <a href="media/licence-lucide.txt">Lucide</a></small>`)
}
function closeMenus(keep=null,nav=false){
 $$('.group').forEach(g=>{if(g!==keep){g.querySelector('.dropbtn').setAttribute('aria-expanded','false');g.querySelector('.drop').hidden=true}})
 if(!nav){$('#nav').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}
}
function switchLanguage(id){
 const draft=Array.from(document.querySelectorAll('#contactForm input,#contactForm textarea'),f=>[f.name,f.value])
 window.explicitTranslation=route==='publications'&&id!=='auto'
 lang=window.schoolLocale.select(id)
 render(false)
 for(const [name,val] of draft){const field=$('#contactForm')?.elements.namedItem(name);if(field)field.value=val}
}
function render(scroll=true){
 clearInterval(meetTimer)
 if(typeof resetReader==='function')resetReader()
 if(route==='studio')studioLeave()
 if(box.open)box.close()
 const requested=location.hash.slice(1).split('?')[0]||({ 'notre-ecole':'ecole','empd-tv':'tv',index:'accueil'}[location.pathname.split('/').pop().split('.')[0]]||location.pathname.split('/').pop().split('.')[0])
 route=Object.hasOwn(pages,requested)?requested:'accueil'
 if(route!=='accueil')slide=0
 document.documentElement.lang=lang
 document.title=route==='accueil'?brandTitle():label(route)+' · EMPD / GSWG'
 head()
 $('#footer').hidden=route==='studio'
 if(route==='studio'){quickScreen()}
 else if(route==='publications'){postScreen()}
 else{
  main.innerHTML=route==='accueil'?home():route==='contact'?contact():route==='galerie'?gallery():['ecole','enseignements'].includes(route)?info(route):services[route]?resources(route):schedule(route)
  if(route==='ecole')main.insertAdjacentHTML('beforeend',schoolVision())
  if(schoolMedia.sections.includes(route))showSectionPosts(route)
  if(route==='contact')main.insertAdjacentHTML('beforeend',answers())
  if($('.meeting,.nextGathering')){const initial=nextMeeting();meetTimer=setInterval(()=>{const m=nextMeeting();if(+m.start!==+initial.start||m.active!==initial.active)render(false)},20000)}
 }
 campus.refresh()
 refreshTools()
 if(scroll)window.scrollTo(0,0)
 if(location.hash==='#ecole?fondateur')$('#fondateur')?.scrollIntoView({block:'center'})
 if(location.hash.includes('?vision'))$('#vision')?.scrollIntoView()
 refreshMotion()
 window.localizePage?.()
}
window.addEventListener('gswg:enter',()=>{armCarousel();window.localizePage?.()})
document.addEventListener('submit',e=>{
 if(e.target.id!=='contactForm')return
 e.preventDefault()
 const f=new FormData(e.target)
 if(!f.get('name').trim()||!f.get('message').trim())return toast(t('Renseignez le nom et le message.','Enter a name and a message.'))
 window.open(wa+encodeURIComponent(f.get('message').trim()+'\n'+f.get('name').trim()),'_blank','noopener,noreferrer')
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]'),act=el?.dataset.action,id=el?.dataset.id
 if(act==='menu'){
  const g=el.closest('.group'),opened=el.getAttribute('aria-expanded')==='true'
  closeMenus(g,!!g.closest('#nav'))
  el.setAttribute('aria-expanded',String(!opened));g.querySelector('.drop').hidden=opened;return
 }
 if(act==='mobile'){
  closeMenus(null,true)
  el.setAttribute('aria-expanded',String($('#nav').classList.toggle('open')));return
 }
 closeMenus()
 if(e.target===box&&e.clientX>=0){const b=box.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)box.close()}
 const same=e.target.closest('a[href^="#"]')
 if(same?.hash==='#accueil'&&route==='accueil'&&slide!==0)changeSlide(0)
 if(same&&same.hash===location.hash){
  if(same.hash==='#ecole?fondateur')$('#fondateur')?.scrollIntoView({block:'center'})
  else if(same.hash.includes('?vision'))$('#vision')?.scrollIntoView()
  else window.scrollTo({top:0,behavior:'smooth'})
 }
 if(!act)return
 if(act==='languages')return window.openSchoolLanguages(el,id=>switchLanguage(id))
 if(act==='lang'){window.explicitTranslation=route==='publications'&&id!=='auto';lang=window.schoolLocale.select(id);render(false)}
 if(act==='slide'){paused=true;changeSlide(+id)}
 if(act==='motion'){photoRequest++;paused=!paused;armCarousel()}
 if(act==='close')box.close()
 if(act==='portrait')openFounder()
 if(act==='photo')photo(+id)
 if(act==='calendar')calendar(+(id||0))
 if(act==='about')about()
 if(act==='search')siteSearch()
 if(act==='bell')noticeCenter()
 if(act==='geo')locateVisitor(true)
 if(act==='copy-school'&&campus.pin){
  const point=campus.text(campus.pin)
  const manual=()=>window.prompt(t('Copier les coordonnées','Copy coordinates'),point)
  if(!navigator.clipboard?.writeText)return manual()
  navigator.clipboard.writeText(point).then(()=>toast(t('Texte copié','Text copied'))).catch(manual)
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeMenus()
 if(box.open&&box.classList.contains('photo')&&['ArrowRight','ArrowLeft'].includes(e.key))$$('.photofoot button')[e.key==='ArrowRight'?1:0].click()
})
let touchOrigin
document.addEventListener('touchstart',e=>{
 const point=e.touches[0]
 touchOrigin=e.target.closest('#hero')&&e.touches.length===1?[point.clientX,point.clientY]:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!touchOrigin||!$('#hero'))return
 const point=e.changedTouches[0],dx=point.clientX-touchOrigin[0],dy=point.clientY-touchOrigin[1]
 touchOrigin=null
 if(Math.abs(dx)>60&&Math.abs(dx)>1.6*Math.abs(dy)){
  const count=$$('#hero .sceneChoice').length
  paused=true
  changeSlide((slide+(dx>0?-1:1)+count)%count)
 }
},{passive:true})
document.addEventListener('keydown',e=>{
 if(!e.target.closest('.heroControls')||!['ArrowRight','ArrowLeft'].includes(e.key))return
 e.preventDefault()
 const keys=$$('#hero .sceneChoice'),i=keys.indexOf(e.target)
 const next=keys[((i<0?slide:i)+(e.key==='ArrowRight'?1:-1)+keys.length)%keys.length]
 next.focus({preventScroll:true});next.click()
})

window.addEventListener('hashchange',()=>render())
let mounted=false
window.addEventListener('school:locale',({detail})=>{
 if(!mounted||detail===lang&&!lexicon.approved[lang])return
 const hasContent=[...main.querySelectorAll('form input,form textarea')].some(input=>input.value)
 const inUse=readingTask||$('.postCard[data-chosen]')||$('#quickText')?.value||$('.translateBox .result')?.value||route==='studio'&&(quickFile||project)
 if(hasContent||inUse||box.open||Array.from(document.querySelectorAll('main audio,main video')).some(el=>!el.paused)){
  lang=detail;head();paintCounter();return
 }
 lang=detail;render(false)
})
window.addEventListener('DOMContentLoaded',()=>{lang=window.schoolLocale.active;mounted=true;render()})
