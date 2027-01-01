'use strict'
;(()=>{
 const L=window.schoolLocale,X=window.lexicon
 const get=(tag,cl,value)=>{
  const node=document.createElement(tag);node.className=cl
  if(value)node.textContent=value
  return node
 }
 const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[ɛə]/g,'e').replace(/ɔ/g,'o').replace(/ʉ/g,'u').replace(/ŋ/g,'ng').replace(/ɓ/g,'b').replace(/ɗ/g,'d').replace(/[ 'ʼ’–-]/g,'')
 const svg=(d)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="1.8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 const btn=(cls,txt,path,fn)=>{
  const node=get('button',cls)
  node.type='button'
  if(path)node.innerHTML=svg(path)
  if(txt)node.append(get('span','',txt))
  node.onclick=fn
  return node
 }
 const dialog=get('dialog','localeDialog')
 dialog.setAttribute('aria-labelledby','languageTitle')
 document.body.append(dialog)
 let reload,activeCaller
 function show(caller,select){
  activeCaller=caller
  const en=['en','wes'].includes(L.active)
  const t=(fr,eng)=>L.translate(fr,eng)
  const choose=(code)=>{
   dialog.close()
   if(code==='position')window.locateVisitor(true)
   else select(code)
   document.querySelector('.langToggle')?.focus({preventScroll:true})
  }
  dialog.replaceChildren()
  const upper=get('div','langHeader')
  const heading=get('h2','',t('Langue du site','Site language'))
  heading.id='languageTitle'
  const close=btn('langClose','','M5 5l14 14M19 5 5 19',()=>dialog.close())
  close.setAttribute('aria-label',t('Fermer','Close'))
  const find=get('label','langFind')
  find.innerHTML=svg('M17 17l4.5 4.5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0')
  const input=get('input','')
  input.type='search';input.placeholder=en?'Find a language or code':'Langue ou code, ex. wondo'
  input.setAttribute('aria-label',input.placeholder);input.autocomplete='off'
  find.append(input)
  const nav=get('div','langNav'),summary=get('div','langSummary'),rows=get('div','languageRows')
  summary.setAttribute('role','status')
  const categories=[['all',en?'All':'Toutes'],['cm',en?'Cameroon':'Cameroun'],['af',en?'Africa':'Afrique'],['world',en?'International':'International']]
  const tabs=[]
  let tab='all',expand=false
  const label={cm:en?'Cameroon':'Cameroun',central:en?'Central Africa':'Afrique centrale',south:en?'Southern Africa':'Afrique australe',north:en?'North Africa':'Afrique du Nord',east:en?'East Africa and islands':'Afrique de l’Est et îles',west:en?'West Africa':'Afrique de l’Ouest',world:en?'International':'International'}
  const catalog={...Object.fromEntries(Object.entries(X.base).map(([id,name],i)=>[id,{name,alias:['French','Anglais','Allemand German','Espagnol Spanish','Turc Turkish','Chinois Chinese','Portugais Portuguese','Russe Russian'][i],zone:'world'}])),...X.catalogue}
  function paint(){
   const q=fold(input.value)
   const all=Object.entries(catalog).filter(([id,d])=>(tab==='all'||d.zone===tab||tab==='af'&&d.zone!=='world')&&(!q||fold([id,d.name,d.alias,label[d.zone]].join(' ')).includes(q)))
   const live=all.filter(([id])=>L.languages[id]),other=all.filter(([id])=>!L.languages[id])
   rows.replaceChildren()
   summary.textContent=live.length+' '+(en?'available':'disponible'+(live.length!==1?'s':''))+' · '+(en?'Partial translations keep missing text in French.':'Les textes manquants restent en français.')
   for(const z of ['world','cm','central','west','east','south','north']){
    const choices=live.filter(([,d])=>d.zone===z)
    if(!choices.length)continue
    const group=get('div','langChoices')
    rows.append(get('h3','',label[z]),group)
    for(const [id,d] of choices){
     const item=btn('langItem','',null,()=>choose(id))
     const name=get('b','',d.name);name.lang=id;name.dir='auto'
     const text=get('span','langName')
     text.append(name)
     if(X.catalogue[id])text.append(get('small','',(X.terms[id]?(en?'First terms':'Premiers repères'):(en?'Partial':'Traduction partielle'))))
     const code=get('span','code',id.toUpperCase())
     item.dataset.id=id
     item.setAttribute('aria-pressed',String(id===L.active))
     if(id===L.active)code.innerHTML=svg('M4 12l5 5 11-11')
     item.append(text,code);group.append(item)
    }
   }
   if(other.length){
    const details=get('details','prospective')
    details.open=!!q||!live.length||expand
    details.ontoggle=()=>{if(!q&&live.length&&details.isConnected)expand=details.open}
    details.append(get('summary','',(en?'Awaiting translation':'Langues à traduire')+' ('+other.length+')'),
     get('p','',en?'A speaker can help our team prepare this edition.':'Vous parlez une de ces langues ? Contactez l’école pour aider à la traduction.'),
     get('p','names',other.map(([,d])=>d.name).join(' · ')))
    const contact=get('a','',t('Contacter l’école','Contact the school'))
    contact.href='/#contact';contact.onclick=()=>dialog.close();details.append(contact);rows.append(details)
   }
   if(!all.length)rows.append(get('p','langEmpty',en?'No matches. Try a shorter name.':'Aucun résultat. Essayez un nom plus court.'))
   rows.scrollTop=0
  }
  for(const [id,text] of categories){
   const el=btn('',text,null,()=>{
    tab=id
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
    paint()
   })
   el.setAttribute('aria-pressed',String(id===tab));tabs.push(el);nav.append(el)
  }
  input.oninput=()=>{paint()}
  input.onkeydown=e=>{
   if(e.key==='Enter'&&rows.querySelectorAll('.langItem').length===1)rows.querySelector('.langItem').click()
   if(e.key==='ArrowDown'){e.preventDefault();rows.querySelector('button')?.focus()}
  }
  upper.append(heading,close,find,nav,summary)
  const tools=get('div','langFoot')
  const auto=btn('',t('Automatique','Automatic'),'M4 6v5h5M20 18v-5h-5M4.5 10A8 8 0 0 1 19 8M19.5 14A8 8 0 0 1 5 16',()=>choose('auto'))
  auto.setAttribute('aria-pressed',String(L.auto))
  tools.append(auto,btn('',t('Ma position','My location'),'M5 10a7 7 0 1 1 14 0q0 4-7 12-7-8-7-12ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',()=>choose('position')))
  dialog.append(upper,rows,tools)
  dialog.dir='ltr';reload=paint;paint()
  dialog.showModal();close.focus({preventScroll:true})
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
 }
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>{reload=null;activeCaller?.setAttribute('aria-expanded','false')}
 window.addEventListener('gswg:glossary',()=>reload?.())
 window.openSchoolLanguages=show
 // Supplement only previously registered, public interface strings. Never translate account fields,
 // user messages, article text, file contents or the attributed Bible quotation in this pass.
 const cache=new Map(),attempted=new Set()
 let epoch=0,aborter
 const sections='#main :is(h1,h2,h3,h4,p,small,.eyebrow,.btn,summary,.tile,.nextTime,.nextPlace),#footer .footFamily,#header nav'
 window.localizePage=async()=>{
  const pass=++epoch,lang=L.active
  aborter?.abort()
  if(!X.automatic.has(lang)||typeof onlineText!=='function'||localStorageMode()||document.querySelector('#ouverture'))return
  const nodes=new Map()
  for(const el of document.querySelectorAll(sections)){
   if(el.closest('blockquote,form,dialog,[data-reader],.schoolAlbum,.postCard,#gestion,#member-root,.signature,[contenteditable]'))continue
   for(const child of el.childNodes){
    if(child.nodeType!==3)continue
    const original=child.textContent.trim()
    if(!original||!X.missing.has(original)||original.length>470||/https:|@|[<>]/.test(original))continue
    if(!nodes.has(original))nodes.set(original,[])
    nodes.get(original).push(child)
   }
  }
  function draw(source,value){
   if(pass!==epoch||L.active!==lang||!value||typeof value!=='string'||/MYMEMORY|INVALID LANGUAGE|IS NOT SUPPORTED|PLEASE (CONTACT|SELECT)|UNSUPPORTED LANGUAGE|INVALID SOURCE|QUOTA|<[^>]*>|TRANSLATION ERROR/i.test(value))return
   for(const node of nodes.get(source)||[]){
    if(node.isConnected&&node.textContent.trim()===source)node.textContent=node.textContent.replace(source,()=>value)
   }
   cache.set(lang+':'+source,value)
  }
  const input=[]
  for(const src of nodes.keys()){
   const key=lang+':'+src
   if(cache.has(key))draw(src,cache.get(key))
   else if(!attempted.has(key))input.push(src)
  }
  if(!input.length||!navigator.onLine)return
  aborter=new AbortController()
  const signal=aborter.signal
  // Keep requests bounded, even when the external service is unavailable.
  let budget=2600
  while(input.length&&budget>0&&!signal.aborted){
   const chunk=[]
   let size=0
   while(input.length&&chunk.length<8){
    const bytes=new TextEncoder().encode(input[0]).length+1
    if(chunk.length&&bytes+size>475)break
    size+=bytes;chunk.push(input.shift())
   }
   try{
    const result=await onlineText(chunk,'fr',lang,signal,()=>{})
    if(pass!==epoch)return
    chunk.forEach((s,i)=>{attempted.add(lang+':'+s);draw(s,result[i])})
    budget-=size
   }catch{break}
  }
 }
 function localStorageMode(){try{return localStorage.getItem('empd-translate-mode')==='local'}catch{return true}}
})()
