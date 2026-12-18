'use strict'
function schoolVision(){
 return `<section class="vision" id="vision"><div class="wrap visionLayout">
 <div><div class="eyebrow">${t('Notre vision','Our vision')}</div><h2>${t('Faire rayonner la connaissance de la Parole, ici et partout dans le monde.','Spread the knowledge of the Word, here and throughout the world.')}</h2>
 <p>${t('De Happi, Odza, vers l’Afrique et toutes les nations.','From Happi, Odza, to Africa and all nations.')} ${t('Notre fondement est l’annonce de la Bonne Nouvelle du Royaume à toutes les nations, conformément à la parole de Jésus.','Our foundation is proclaiming the Good News of the Kingdom to all nations, according to the words of Jesus.')}</p></div>
 <blockquote><div>${ico('BookOpen',25)}</div><p>${t('Cette bonne nouvelle du royaume sera prêchée dans le monde entier, pour servir de témoignage à toutes les nations. Alors viendra la fin.','And this gospel of the kingdom shall be preached in all the world for a witness unto all nations; and then shall the end come.')}</p><cite>${t('Matthieu 24:14 — Louis Segond 1910','Matthew 24:14 — KJV')}</cite></blockquote>
 </div></section>`
}
function answers(){
 return `<section class="soft"><div class="wrap block faq"><div class="eyebrow">${t('Réponses rapides','Quick answers')}</div>${detail([
 [label('rencontres'),t('Jeudi et vendredi, de 17 h à 18 h','Thursdays and Fridays, 5 to 6 pm')+' · Happi, Odza, Yaoundé. '+ext(maps,t('Itinéraire','Directions'))],
 [memberLabel(),'<a href="/connexion.html?mode=signup">'+t('Créer un compte','Create account')+'</a> · <a href="/connexion.html">'+t('Se connecter','Sign in')+'</a>'],
 [label('studio'),t('Choisissez un audio ou collez un texte. Écoutez la traduction dans votre langue.','Choose audio or paste text and listen to the translation in your language.')+' <a href="#studio">'+t('Traduire maintenant','Translate now')+'</a>'],
 [label('contact'),ext(whLink(),'WhatsApp · +237 675 85 06 99')+' · '+ext(fb,'Facebook')]
 ])}</div></section>`
}
function videoMarkup(p){
 const src=safeURL(p.attachment_url),yt=window.schoolVideo(src)
 if(yt){
  const link=ext(yt.url,t('Voir sur YouTube','Watch on YouTube'),'btn light','CirclePlay')
  if(!yt.id||p.attachment_mime_type==='video/youtube-link')return link
  return `<div class="videoBox"><button class="videoStart" data-watch="${yt.id}" aria-label="${esc(p.title)} · YouTube">${ico('CirclePlay',54)}<span>${t('Lire ici','Play here')} · YouTube</span></button>${link}</div>`
 }
 if(src&&(/^video\/(mp4|webm|quicktime)$/i.test(p.attachment_mime_type)||/\.(mp4|webm|mov)([?#]|$)/i.test(src)))return `<video class="localVideo" preload="metadata" src="${esc(src)}" controls playsinline></video>`
 return ''
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-watch]')
 if(!button)return
 const frame=document.createElement('iframe')
 frame.src='https://www.youtube-nocookie.com/embed/'+button.dataset.watch+'?autoplay=1'
 frame.title=button.getAttribute('aria-label');frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
 frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin'
 button.replaceWith(frame)
})
async function showVideos(){
 const head=main.querySelector('.pageHead')
 if(!head)return
 const {posts,videos,channel,error}=await window.schoolCatalogue()
 if(!head.isConnected)return
 const media=posts.filter(videoMarkup).concat(videos.map(v=>({...v,attachment_url:v.video_url,attachment_mime_type:v.video_mime_type,body:v.description,legacy:true})))
 const yt=window.schoolVideo(channel)
 if(!media.length&&!yt&&!error)return
 head.insertAdjacentHTML('afterend',`<section class="wrap block videoShelf"><div class="sectionTitle"><h2>${label('tv')}</h2>${yt?ext(yt.url,'YouTube','btn light','CirclePlay'):''}</div>${error?'<p>'+t('Publications indisponibles.','Posts unavailable.')+'</p>':''}<div class="videoGrid">${media.map(p=>`<article id="v-${esc(p.id)}"><h3>${esc(p.title)}</h3>${videoMarkup(p)||ext(safeURL(p.attachment_url),'Video','btn light','CirclePlay')}${p.legacy?'':`<a href="#publications?post=${encodeURIComponent(p.id)}">${label('publications')} ${ico('ChevronRight',16)}</a>`}</article>`).join('')}</div></section>`)
 const id=new URLSearchParams(location.hash.split('?')[1]).get('video')
 if(id)document.getElementById('v-'+id)?.scrollIntoView()
}
const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z0-9\p{L}]+/gu,' ').trim()
function localIndex(){
 const plain=markup=>{const node=document.createElement('template');node.innerHTML=markup;return node.content.textContent.replace(/\s+/g,' ').trim()}
 const pagesText={accueil:slides().map(v=>v.slice(1,5).join(' ')).join(' ')+' EMPD GSWG wswg.cm',ecole:plain(info('ecole')),enseignements:plain(info('enseignements')),galerie:plain(gallery()),contact:plain(contact()+answers())+' 675850699',rencontres:plain(schedule('rencontres')),studio:'studio traduction translation traduire texte audio voix doublage WAV MP3 '+t('Traduction rapide','Quick translation'),publications:'messages prédications textes audio video',tv:'YouTube vidéos videos'}
 const result=Object.keys(routeNames).filter(k=>k!=='medias').map(k=>({
  title:label(k),body:(pagesText[k]||'')+' '+(services[k]?plain(resources(k)):'')+' '+routeNames[k].join(' '),url:'#'+k,icon:pages[k]?.[1]||'Globe'
 }))
 result.push({title:t('Notre vision','Our vision')+' · '+t('Matthieu 24:14','Matthew 24:14'),body:plain(schoolVision())+' Matthieu Mathieu 24 14 Jésus Bible',url:'#ecole?vision',icon:'BookOpen'},
 {title:memberLabel(),body:'membre profil connexion administration compte member login '+t('Se connecter','Sign in'),url:'/connexion.html',icon:'Users'})
 return result
}
function catalogueEntries(data){
 const posts=data.posts.map(p=>{
  const translated=window.publishedText?.(p,lang)||''
  const video=!!videoMarkup(p),audio=p.attachment_mime_type?.startsWith('audio/')
  return {title:translated.split('\n')[0]||p.title,body:[p.title,p.body,translated,p.category,p.attachment_name,video?'vidéo video YouTube':audio?'audio':''].join(' '),url:'#publications?post='+encodeURIComponent(p.id),icon:video?'MonitorPlay':audio?'AudioLines':'Newspaper',type:label('publications')}
 })
 const legacy=data.videos.map(v=>({title:v.title,body:v.description+' vidéo YouTube',url:'#tv?video='+encodeURIComponent(v.id),icon:'MonitorPlay',type:label('tv')}))
 const files=[...data.resources,...data.gallery].map(x=>({title:x.title,body:[x.description,x.alt_text,x.category].join(' '),url:safeURL(x.file_url||x.external_url||x.image_url),icon:x.image_url?'Images':'FileText',type:label(x.image_url?'galerie':'ressources')})).filter(x=>x.url)
 return [...posts,...legacy,...files]
}
function siteSearch(){
 const title=t('Rechercher','Search')
 modal(`<div class="finderField">${ico('Search',23)}<input type="search" id="siteSearchInput" autocomplete="off" maxlength="140" aria-label="${title}" placeholder="${t('Rechercher sur le site…','Search the site…')}" autofocus></div>
 <div class="finderBody"><div role="status" id="findStatus"></div><div id="siteSearchResults"></div></div>`,'finder')
 box.setAttribute('aria-label',title)
 const input=$('#siteSearchInput'),results=$('#siteSearchResults'),status=$('#findStatus')
 let entries=localIndex(),pending=true,failed=false,limit=12
 const top=['#publications','#ecole?vision','#studio','#rencontres']
 function draw(){
  if(!input.isConnected||!box.open)return
  const q=fold(input.value),terms=q.split(' ').filter(Boolean)
  let found=[]
  if(!q)found=top.map(url=>entries.find(x=>x.url===url))
  else for(const x of entries){
   x.key??=fold(x.title);x.search??=x.key+' '+fold(x.body)
   if(terms.every(part=>x.search.includes(part))){
    x.score=x.key===q?5:x.key.startsWith(q)?4:x.key.includes(q)?3:x.type?2:1
    found.push(x)
   }
  }
  if(q)found.sort((a,b)=>b.score-a.score)
  status.textContent=!q?t('Accès rapide','Quick links'):!found.length?(pending?t('Chargement…','Loading…'):t('Aucun résultat','No results')):title+' · '+found.length
  results.innerHTML=found.slice(0,limit).map(x=>{
   const match=q&&!fold(x.title).includes(q)&&x.type&&x.body.replace(/\s+/g,' ').trim()
   const start=match?Math.max(0,fold(match).indexOf(terms[0])-25):0
   return `<a class="findRow" href="${esc(x.url)}" ${x.url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>
   <i>${ico(x.icon,19)}</i><span>${esc(x.title)}${x.type?`<small>${esc(x.type)}${match?' · '+(start?'…':'')+esc(match.slice(start,start+110)):''}</small>`:''}</span>${ico('ChevronRight',17)}</a>`
  }).join('')+(found.length>limit?`<button class="moreFind">${t('Voir plus','Show more')}</button>`:'')+(failed&&q?`<small>${t('Publications indisponibles.','Posts unavailable.')}</small>`:'')
 }
 input.oninput=()=>{limit=12;draw();results.parentElement.scrollTop=0}
 results.onclick=e=>{
  if(e.target.closest('a'))box.close()
  if(e.target.closest('.moreFind')){limit+=12;draw();results.querySelectorAll('a')[limit-12]?.focus()}
 }
 const keys=e=>{
  if(e.isComposing)return
  const links=Array.from(results.querySelectorAll('a')),index=links.indexOf(e.target)
  if(e.key==='Enter'&&e.target===input){e.preventDefault();links[0]?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   const n=index+(e.key==='ArrowDown'?1:-1)
   if(n<0)input.focus();else links[Math.min(n,links.length-1)]?.focus()
  }
 }
 input.onkeydown=results.onkeydown=keys
 draw();input.focus()
 window.schoolCatalogue().then(data=>{
  if(!input.isConnected)return
  pending=false;failed=data.error;entries.push(...catalogueEntries(data))
  if(!results.contains(document.activeElement))draw()
 }).catch(()=>{pending=false;failed=true;draw()})
}
document.addEventListener('keydown',e=>{
 if(!box.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();closeMenus();siteSearch()}
})

let updates=[],latestReady=false,fetchingNews=false,unavailable=false
function unread(item){return Date.parse(item.published_at||item.created_at)>Number(getPref('news-read','0'))}
function markNews(){
 setPref('news-read',String(Math.max(0,...updates.map(p=>Date.parse(p.published_at||p.created_at)))))
 paintCounter()
}
function paintCounter(){
 const counter=$('.newsCount')
 if(!counter)return
 const count=updates.filter(unread).length
 counter.hidden=!count
 counter.textContent=count>9?'9+':String(count)
 counter.parentElement.setAttribute('aria-label',t('Notifications','Notifications')+(count?' · '+count:''))
}
function newsList(){
 const list=$('#notices')
 if(!list)return
 list.innerHTML=updates.map(p=>`<a href="#publications?post=${encodeURIComponent(p.id)}" class="findRow ${unread(p)?'unread':''}"><i>${ico(p.attachment_mime_type?.startsWith('video/')?'MonitorPlay':'Newspaper',18)}</i><span>${esc(p.title)}<small>${dateName(new Date(p.published_at||p.created_at))}</small></span>${ico('ChevronRight',17)}</a>`).join('')||`<small>${unavailable?t('Publications indisponibles.','Posts unavailable.'):latestReady?t('Aucun message pour le moment','No messages yet'):t('Chargement…','Loading…')}</small>`
 list.onclick=e=>{if(e.target.closest('a')){markNews();box.close()}}
}
function noticeCenter(){
 const title=t('Notifications','Notifications')
 modal(`<div class="finderField">${ico('Bell',21)}<strong>${title}</strong></div><div class="finderBody"><button class="moreFind" id="allRead">${t('Tout marquer comme lu','Mark all as read')}</button><div id="notices"></div></div>`,'finder')
 box.setAttribute('aria-label',title)
 $('#allRead').onclick=()=>{markNews();newsList()}
 newsList();pollNews()
}
async function pollNews(){
 if(fetchingNews||document.hidden||!window.schoolLatest)return
 fetchingNews=true
 try{
  const next=await window.schoolLatest(),first=next[0]
  const fresh=latestReady&&first&&!updates.some(p=>p.id===first.id&&p.published_at===first.published_at)&&unread(first)
  if(!latestReady&&!getPref('news-read','')&&next.length){updates=next;markNews()}
  updates=next;latestReady=true;unavailable=false;paintCounter()
  if(fresh){
   window.schoolCatalogue(true).catch(()=>{})
   toast('')
   $('#toast').innerHTML=`<a href="#publications?post=${encodeURIComponent(first.id)}">${ico('Bell',16)} ${esc(first.title)}</a>`
  }
 }catch{unavailable=true}
 finally{fetchingNews=false;newsList()}
}
function refreshTools(){paintCounter();window.askRegion?.();if(!latestReady)pollNews()}
setInterval(pollNews,40000)
document.addEventListener('visibilitychange',pollNews)
window.addEventListener('storage',e=>{if(e.key==='empd-news-read'){paintCounter();newsList()}})
