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
 ecole:['aube','Users'],enseignements:['bible','BookOpen'],louange:['louange','Music'],tv:['studio','MonitorPlay'],galerie:['aube','Images'],ressources:['bible','LibraryBig'],rencontres:['mendo-paulin','CalendarDays'],contact:['aube','MapPin'],studio:['studio','Languages'],publications:['aube','Newspaper']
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
function armCarousel(){
 clearTimeout(carousel)
 const heroEl=$('#hero')
 if(!heroEl)return
 const ctl=heroEl.querySelector('.autoToggle')
 ctl.setAttribute('aria-label',playLabel());ctl.innerHTML=ico(paused?'Play':'Pause',17)
 heroEl.classList.toggle('halted',paused)
 if(paused||document.hidden)return
 carousel=setTimeout(function advance(){
  if(!heroEl.isConnected||route!=='accueil'||document.hidden||paused)return
  if(heroEl.matches(':focus-within')||heroEl.getBoundingClientRect().bottom<50||box.open||$('#nav.open')||$('#header [aria-expanded=true]')){
   carousel=setTimeout(advance,1200);return
  }
  changeSlide((slide+1)%3)
 },14000)
}
function changeSlide(n,button){
 const heroEl=$('#hero')
 if(!heroEl)return
 const focus=button&&button.matches(':focus-visible')
 const oldPhoto=heroEl.querySelector('.wall')
 slide=n;heroEl.innerHTML=hero()
 if(oldPhoto&&!motionPreference?.matches){
  oldPhoto.classList.add('leaving')
  heroEl.append(oldPhoto)
  setTimeout(()=>oldPhoto.remove(),880)
 }
 armCarousel()
 if(focus)heroEl.querySelector('.points button[aria-pressed=true]')?.focus({preventScroll:true})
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
 <div class="group language"><button type="button" aria-label="${t('Langue du site','Site language')}" class="dropbtn" data-action="menu" aria-expanded="false">${ico('Globe',18)} ${lang.toUpperCase()}${ico('ChevronDown',14)}</button><div class="drop" hidden>
 ${Object.entries(window.schoolLocale.languages).map(([id,name])=>`<button data-action="lang" lang="${id}" data-id="${id}">${name}${id===lang?ico('Check',17):''}</button>`).join('')}<button class="geoMode" data-action="lang" data-id="auto">${t('Automatique','Automatic')}${window.schoolLocale.auto?ico('Check',17):''}</button><button data-action="geo">${t('Ma position','My location')}${ico('MapPin',16)}</button></div></div>
 ${memberLink()}
 <button class="mobileOnly round burger" data-action="mobile" aria-expanded="false" aria-controls="nav" aria-label="Menu">${ico('Menu',25)}</button></div></div>`
 const col=(title,keys)=>`<div><strong>${title}</strong>${keys.map(link).join('')}</div>`
 $('#footer').innerHTML=`<div class="wrap"><div class="footrow"><div>${logo()}<a class="domain" href="https://www.wswg.cm/">wswg.cm</a></div>
 ${col(t('L’école','School'),['ecole','rencontres','publications','contact'])}
 ${col(t('Découvrir','Explore'),['enseignements','tv','louange','galerie'])}
 <div><strong>${label('ressources')}</strong><a href="/connexion.html">${memberLabel()}</a>${link('ressources')}${link('studio')}${ext(whLink(),'WhatsApp')}${ext(fb,'Facebook')}</div></div>
 <div class="bottomline"><span>© ${new Date().getFullYear()} EMPD · GSWG</span><button data-action="about">${t('Mentions et confidentialité','Information and privacy')}</button></div></div>`
}

window.schoolLocale.add(`
Founder of GSWG|Fundador de la GSWG|Gründer der GSWG|GSWG’nin kurucusu|GSWG 创办人|Fundador da GSWG|Основатель GSWG
Enlarge the portrait|Ampliar el retrato|Porträt vergrößern|Portreyi büyüt|放大肖像|Ampliar o retrato|Увеличить портрет
`)

window.schoolLocale.add(`
Sunrise|Amanecer|Sonnenaufgang|Gün doğumu|日出|Nascer do sol|Восход солнца
Portrait on the terrace|Retrato en la terraza|Porträt auf der Terrasse|Terasta portre|露台人像|Retrato no terraço|Портрет на террасе
Portrait in a black suit|Retrato con traje negro|Porträt im schwarzen Anzug|Siyah takım elbiseli portre|黑色西装人像|Retrato de terno preto|Портрет в чёрном костюме
The school provided the three portraits, including that of its founder, Mendo Paulin. Other scenes are illustrations.|La escuela facilitó los tres retratos, incluido el de su fundador, Mendo Paulin. Las demás escenas son ilustraciones.|Die Schule hat die drei Porträts bereitgestellt, darunter das ihres Gründers Mendo Paulin. Die übrigen Szenen sind Illustrationen.|Üç portreyi, kurucusu Mendo Paulin’inki de dahil olmak üzere, okul sağladı. Diğer sahneler temsili görsellerdir.|三张肖像均由学校提供，其中包括创办人 Mendo Paulin 的肖像。其余场景为示意图。|A escola forneceu os três retratos, inclusive o do seu fundador, Mendo Paulin. As outras cenas são ilustrativas.|Школа предоставила три портрета, включая портрет своего основателя Мендо Полена. Остальные сцены являются иллюстрациями.
`)
function portraitNote(){return t('L’école a fourni les trois portraits, dont celui de son fondateur, M. Mendo Paulin. Les autres scènes sont des illustrations.','The school provided the three portraits, including that of its founder, Mendo Paulin. Other scenes are illustrations.')}
function communityPair(){return '<div class="schoolPair"><img src="/media/portrait-terrasse.webp" srcset="/media/portrait-terrasse-320.webp 320w, /media/portrait-terrasse-520.webp 520w, /media/portrait-terrasse-800.webp 800w, /media/portrait-terrasse.webp 1122w" sizes="(max-width: 780px) min(40vw, 195px), 18vw" alt="" width="1122" height="1402" fetchpriority="high" decoding="async"><img src="/media/portrait-costume.webp" srcset="/media/portrait-costume-320.webp 320w, /media/portrait-costume-520.webp 520w, /media/portrait-costume-800.webp 800w, /media/portrait-costume.webp 1086w" sizes="(max-width: 780px) min(40vw, 195px), 18vw" alt="" width="1086" height="1448" fetchpriority="high" decoding="async"></div>'}

const founderName=()=>lang==='fr'?'M. MENDO PAULIN':'MENDO PAULIN'
const founderRole=()=>t('Fondateur de l’EMPD','Founder of GSWG')
const founderTitle=()=>founderName()+' · '+founderRole()
function founderImage(sizes,lazy=false,alt=''){
 return `<img class="founderImage" src="/media/mendo-paulin.webp" srcset="/media/mendo-paulin-320.webp 320w, /media/mendo-paulin-520.webp 520w, /media/mendo-paulin-800.webp 800w, /media/mendo-paulin.webp 1199w" sizes="${sizes}" alt="${esc(alt)}" decoding="async" width="1199" height="1312"${lazy?' loading="lazy"':''}>`
}
function founderCard(profile=false){
 const tag=profile?'button':'a'
 const attrs=profile?`type="button" data-action="portrait" aria-label="${t('Agrandir le portrait','Enlarge the portrait')} · ${founderTitle()}"`:'href="#ecole?fondateur"'
 return `<${tag} ${attrs} class="founderCard${profile?' profilePortrait':''}">
  ${founderImage(profile?'(max-width: 780px) 88vw, (min-width: 1640px) 28vw, 440px':'(max-width: 780px) 44vw, 29vw')}
  <span class="founderCaption"><span>${founderRole()}</span><strong>${founderName()}</strong></span>
  <span class="portraitIcon">${ico(profile?'Maximize2':'ChevronRight',18)}</span>
 </${tag}>`
}
function openFounder(){
 modal(`${founderImage('min(94vw, 68vh)',false,founderTitle())}<div class="portraitLegend">${founderTitle()}</div>`,'photo founderModal')
 box.setAttribute('aria-label',founderTitle())
}


const slides=()=>[
 ['community',t('Apprendre · Comprendre · Transmettre','Learn · Understand · Share'),t('École Mondiale de la','Global School of the'),t('Parole de Dieu','Word of God'),t('Approfondir les Écritures, grandir dans la foi et partager la Parole de Dieu, depuis Yaoundé jusqu’aux nations.','Study the Scriptures, grow in faith and share the Word of God from Yaoundé to the nations.'),'ecole',t('Découvrir l’école','Discover the school'),'BookOpen'],
 ['mendo-paulin',t('À Happi, Odza · Yaoundé','Happi, Odza · Yaoundé'),t('Étudier la Bible','Study the Bible'),t('ensemble','together'),t('Le jeudi et le vendredi, de 17 h à 18 h, retrouvons-nous au centre EMPD pour approfondir les Écritures.','Join us at the GSWG centre on Thursdays and Fridays from 5 to 6 pm for a closer look at Scripture.'),'contact',t('Préparer ma visite','Plan my visit'),'MapPin'],
 ['horizon',t('Bibliothèque biblique','Bible library'),t('La Parole au','The Word in'),t('quotidien','daily life'),t('Lire un passage, le comparer dans plusieurs langues et préparer ses questions pour la prochaine rencontre.','Read a passage, compare it across languages and prepare your questions for our next gathering.'),'ressources',t('Voir les ressources','Explore resources'),'LibraryBig']
]
function hero(){
 const [img,tag,l1,l2,desc,key,cta,ic]=slides()[slide]
 return `${img==="community"?'<div class="wall wall0"></div>':img==="mendo-paulin"?'<div class="wall wall1 founderWall"></div>':window.bannerPhoto(img,slide)}
 <div class="wrap heroInner${img==='mendo-paulin'?' founderSlide':img==='community'?' pairSlide':''}">${img==='mendo-paulin'?founderCard():img==='community'?communityPair():''}<div class="heroCopy" aria-live="polite"><div class="eyebrow">${tag}</div>
 <h1>${l1} <br><em>${l2}</em></h1><p>${desc}</p>
 <div class="actions">${button(key,cta,ic,'gold')}${button('rencontres',t('Nos rencontres','Our gatherings'),'CalendarDays','outline')}</div></div>
 <div class="heroControls"><div class="points"><span aria-hidden="true">0${slide+1}</span>${slides().map((s,i)=>`<button data-action="slide" data-id="${i}" aria-label="${s[2]} ${s[3]}" aria-pressed="${slide===i}"></button>`).join('')}<span aria-hidden="true">03</span></div>
 <div class="pair"><button type="button" class="round autoToggle" data-action="motion" aria-label="${playLabel()}">${ico(paused?'Play':'Pause',17)}</button>${[-1,1].map(i=>`<button class="round" data-action="slide" data-id="${(slide+i+3)%3}" aria-label="${i===1?t('Image suivante','Next slide'):t('Image précédente','Previous slide')}">${ico(i===1?'ChevronRight':'ChevronLeft',22)}</button>`).join('')}</div></div></div>`
}
function tile(k){
 const [image,ic]=pages[k]
 const teaching=k==='enseignements'
 const photo=teaching?founderImage('(max-width:370px) 75vw, (max-width:1040px) 34vw, 17vw',true,founderTitle()):`<img src="media/${image}.webp" srcset="media/${image}-420.webp 420w, media/${image}.webp ${['bible','studio'].includes(image)?801:764}w" sizes="(max-width:370px) 90vw, (max-width:1040px) 44vw, 22vw" alt="" decoding="async" loading="lazy">`
 return `<a class="tile${teaching?' teacherTile':''}" href="#${k}">${photo}<span class="tileArrow">${ico('ChevronRight',20)}</span><div><span class="tileIcon">${ico(ic,23)}</span><h3>${k==='louange'?t('Louange & adoration','Praise & worship'):label(k)}</h3></div></a>`
}
function lifePortraits(){
 const photos=pictures()
 return `<div class="lifePortraits">${['portrait-costume','mendo-paulin','portrait-terrasse'].map(key=>{
  const id=photos.findIndex(([slug])=>slug===key)
  const name=photos[id][1]
  const image=key==='mendo-paulin'?founderImage('(max-width: 780px) 36vw, 16vw',true):
   `<img src="/media/${key}-520.webp" srcset="/media/${key}-320.webp 320w, /media/${key}-520.webp 520w, /media/${key}-800.webp 800w" sizes="(max-width: 780px) 24vw, 11vw" width="${key==='portrait-costume'?1086:1122}" height="${key==='portrait-costume'?1448:1402}" loading="lazy" decoding="async" alt="">`
  return `<button type="button" data-action="photo" data-id="${id}" aria-label="${esc(t('Agrandir le portrait','Enlarge the portrait')+' · '+name)}">${image}<span>${ico('Maximize2',16)}</span></button>`
 }).join('')}</div>`
}
function home(){
 return `<section id="hero" class="hero" aria-label="${siteName()}">${hero()}</section>
 ${gatheringStrip()}
 <section class="wrap discover"><div class="sectionTitle"><h2>${t('Explorer l’EMPD','Explore GSWG')}</h2><span></span></div>
 <div class="tiles">${['enseignements','louange','tv','ressources'].map(tile).join('')}</div></section>
 <section class="wrap homeRead"><div class="readMark">${ico('AudioLines',29)}</div><div><h3>${t('Publications en plusieurs langues','Multilingual posts')}</h3><p>${t('Lisez les messages de l’école ou écoutez-les dans votre langue.','Read school messages or listen in your language.')}</p></div><div class="deskButtons">${button('publications',t('Voir les publications','View posts'),'BookOpen','light')}${button('studio',t('Traduction rapide','Quick translation'),'Languages','green')}</div></section>
 ${schoolVision()}
 <section class="soft" id="vie-ecole"><div class="wrap split">${lifePortraits()}<div>
 <div class="eyebrow">${t('La vie de l’école','School life')}</div>
 <h2>${t('Une école à Yaoundé, ouverte au monde','A school in Yaoundé, open to the world')}</h2>
 <p>${t('À Happi, dans le quartier d’Odza, nous nous retrouvons chaque semaine pour étudier la Bible. Chacun peut venir avec ses questions et prendre part aux échanges.','In Happi, in the Odza neighbourhood, we meet every week to study the Bible. Bring your questions and take part in the conversation.')}</p>
 ${button('ecole',t('Connaître notre mission','Our mission'),'BookOpen')}</div></div></section>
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
const dateName=(date,full=true)=>new Intl.DateTimeFormat(lang,{weekday:'long',day:'numeric',month:'long',...(full?{year:'numeric'}:{}),timeZone:'Africa/Douala'}).format(date)
const hours=()=>t('17 h – 18 h','5 pm – 6 pm')
function localHours(m){
 const local=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const day=new Intl.DateTimeFormat(lang,{weekday:'short',day:'numeric',month:'short'})
 const shifted=new Intl.DateTimeFormat(lang,{timeZone:'Africa/Douala',weekday:'short',day:'numeric',month:'short'}).format(m.start)!==day.format(m.start)
 if(m.start.getTimezoneOffset()===-60&&!shifted)return ''
 const range=local.format(m.start)+' – '+local.format(m.end)
 const value=shifted?day.format(m.start)+' · '+range:range
 return `<small class="localTime">${t('Chez vous','Your time')} · ${esc(value)}</small>`
}
function gatheringStrip(){
 const m=nextMeeting()
 const day=String(m.start.getUTCDate()).padStart(2,'0')
 const month=new Intl.DateTimeFormat(lang,{month:'short',timeZone:'Africa/Douala'}).format(m.start).replace(/\.$/,'')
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
 if(['rencontres','tv','ecole','contact'].includes(k))return `<section class="pageHead hostedHead"><div class="wrap"><div><div class="crumb"><a href="#accueil">${label('accueil')}</a>${ico('ChevronRight',16)} ${label(k)}</div><h1>${title}</h1><p>${desc}</p></div>${k==='ecole'||k==='contact'?communityPair():founderCard()}</div></section>`
 return `<section class="pageHead"><img src="media/${pages[k][0]}.webp" alt=""><div class="wrap"><div class="crumb"><a href="#accueil">${label('accueil')}</a>${ico('ChevronRight',16)} ${label(k)}</div><h1>${title}</h1><p>${desc}</p></div></section>`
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
 ${founderCard(true)}</section>`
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
 ['portrait-terrasse',t('Portrait sur la terrasse','Portrait on the terrace')],['mendo-paulin',founderTitle()],['portrait-costume',t('Portrait en costume noir','Portrait in a black suit')],['louange',label('louange')],['bible',t('Les Écritures','Scripture')],['aube',t('Lever du soleil','Sunrise')]
]}
function gallery(){
 return pageHead('galerie',portraitNote())+`<section class="wrap block gallery">${pictures().map(([key,name],i)=>`<button data-action="photo" data-id="${i}">${key==='mendo-paulin'?founderImage('(max-width: 540px) 89vw, 35vw',true):`<img loading="lazy" class="${key.startsWith('portrait-')?'communityImage':''}" src="media/${key}${key.startsWith('portrait-')?'-520':''}.webp" alt="">`}<span>${name}</span></button>`).join('')}</section>`
}
function photo(i){
 const pics=pictures(),[key,name]=pics[i]
 modal(`<img src="media/${key}.webp" alt="${name}"><div class="photofoot"><button data-action="photo" data-id="${(i+pics.length-1)%pics.length}" class="round" aria-label="${t('Précédente','Previous')}">${ico('ChevronLeft')}</button><b>${name}</b><button data-action="photo" class="round" aria-label="${t('Suivante','Next')}" data-id="${(i+1)%pics.length}">${ico('ChevronRight')}</button></div>`,'photo')
}
function about(){
 modal(`<h2>${t('À propos du site','About this website')}</h2>
 <p>${siteName()} · Happi, Odza, Yaoundé.</p><p>${portraitNote()}</p>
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
 if(location.hash==='#accueil?portraits')$('#vie-ecole')?.scrollIntoView({block:'center'})
 if(location.hash==='#ecole?fondateur')$('#fondateur')?.scrollIntoView({block:'center'})
 if(location.hash.includes('?vision'))$('#vision')?.scrollIntoView()
 refreshMotion()
}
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
  if(same.hash==='#accueil?portraits')$('#vie-ecole')?.scrollIntoView({block:'center'})
  else if(same.hash==='#ecole?fondateur')$('#fondateur')?.scrollIntoView({block:'center'})
  else if(same.hash.includes('?vision'))$('#vision')?.scrollIntoView()
  else window.scrollTo({top:0,behavior:'smooth'})
 }
 if(!act)return
 if(act==='lang'){window.explicitTranslation=route==='publications'&&id!=='auto';lang=window.schoolLocale.select(id);render(false)}
 if(act==='slide'){paused=true;changeSlide(+id,el)}
 if(act==='motion'){paused=!paused;el.blur();armCarousel()}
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
let originX
document.addEventListener('touchstart',e=>{originX=e.target.closest('#hero')?e.changedTouches[0].clientX:null},{passive:true})
document.addEventListener('touchend',e=>{if(originX==null||!$('#hero'))return
 const dx=e.changedTouches[0].clientX-originX
 if(Math.abs(dx)>80)$$('#hero .pair [data-action=slide]')[dx>0?0:1].click();originX=null},{passive:true})
window.addEventListener('hashchange',()=>render())
let mounted=false
window.addEventListener('school:locale',({detail})=>{
 if(!mounted||detail===lang)return
 const hasContent=[...main.querySelectorAll('form input,form textarea')].some(input=>input.value)
 const inUse=readingTask||$('.postCard[data-chosen]')||$('#quickText')?.value||$('.translateBox .result')?.value||route==='studio'&&(quickFile||project)
 if(hasContent||inUse||box.open||Array.from(document.querySelectorAll('main audio,main video')).some(el=>!el.paused)){
  lang=detail;head();paintCounter();return
 }
 lang=detail;render(false)
})
window.addEventListener('DOMContentLoaded',()=>{lang=window.schoolLocale.active;mounted=true;render()})
