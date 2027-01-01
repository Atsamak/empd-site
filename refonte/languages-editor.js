// Only accessible from the existing administrator dashboard. The site_settings
// table uses the school's administrator write policy and public page: reads.
export async function editLanguages(dialog,db,user){
 const X=window.lexicon
 dialog.innerHTML=`<h2 id="mgmtTitle">Langues du site</h2>
  <div class="languageEdit"><p>Faites relire chaque texte par un locuteur avant publication. Les champs vides gardent la version existante ou le français.</p>
  <label>Langue<select id="editCode"></select></label>
  <label>Rechercher un texte<input type="search"></label><small role="status">Ouverture du dictionnaire…</small>
  <div class="lexFields"></div><p role="alert"></p>
  <div class="buttonRow"><button type="button" class="btn light" data-do="close">Fermer</button>
  <button type="button" class="btn green" disabled data-publish>Publier les traductions</button></div></div>`
 dialog.showModal()
 const host=dialog.querySelector('.languageEdit'),q=s=>host.querySelector(s)
 const code=q('select'),find=q('input'),list=q('.lexFields'),status=q('[role=status]'),err=q('[role=alert]'),save=q('[data-publish]')
 let fields,stamp=null,dirty=false,writing=false,revision=0,last
 const changed=e=>{if(writing||dirty&&!confirm('Quitter sans enregistrer les modifications ?'))e.preventDefault()}
 dialog.addEventListener('cancel',changed)
 const block=e=>{if(e.target.closest('[data-do=close]')){changed(e);if(e.defaultPrevented)e.stopPropagation()}}
 dialog.addEventListener('click',block)
 dialog.addEventListener('close',()=>{dialog.removeEventListener('cancel',changed);dialog.removeEventListener('click',block)},{once:true})
 for(const [id,item] of Object.entries(X.catalogue).sort((a,b)=>a[1].name.localeCompare(b[1].name,'fr')))code.add(new Option(item.name+' · '+id,id))
 code.value=X.catalogue[window.schoolLocale.active]?window.schoolLocale.active:'ewo'
 function filter(){
  const term=find.value.toLocaleLowerCase()
  for(const l of list.children)l.hidden=!(l.textContent+' '+l.lastChild.value).toLocaleLowerCase().includes(term)
 }
 find.oninput=filter
 async function read(){
  const id=code.value,rev=++revision
  last=id;stamp=null;dirty=false;save.disabled=true
  status.textContent='Lecture de la version publiée…';err.textContent='';find.value='';list.replaceChildren()
  try{
   const {data,error}=await db.from('site_settings').select('setting_value,updated_at').eq('setting_key','page:lang-'+id).limit(1).abortSignal(AbortSignal.timeout(10000))
   if(error)throw error
   if(!host.isConnected||revision!==rev)return
   const current=data[0]?.setting_value?.labels||{}
   stamp=data[0]?.updated_at||null
   for(const [key,fr] of Object.entries(fields)){
    const label=document.createElement('label'),input=document.createElement('textarea')
    label.textContent=fr
    input.lang=id;input.dir='auto';input.rows=fr.length>90?3:1;input.maxLength=1700
    input.dataset.entry=key
    input.value=current[key]||''
    input.placeholder=X.packs[id]?.[key]||'Votre traduction'
    input.oninput=()=>{dirty=true;save.disabled=false}
    label.append(input);list.append(label)
   }
   status.textContent=Object.keys(current).length+' textes relus sur '+list.children.length+'. Les propositions en gris restent à vérifier.'
  }catch{if(revision===rev)err.textContent='Lecture impossible. Vérifiez la connexion et choisissez à nouveau la langue.'}
 }
 code.onchange=()=>{
  if(dirty&&!confirm('Changer de langue sans enregistrer les modifications ?')){code.value=last;return}
  read()
 }
 save.onclick=async()=>{
  if(!dirty||writing)return
  const labels={}
  for(const f of list.querySelectorAll('textarea')){
   const v=f.value.trim().replace(/\s+/g,' ').replaceAll("'",'’').replaceAll('"','”')
   if(/[<>&\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(v)){
    find.value='';filter();f.focus();err.textContent='Utilisez du texte simple, sans balises ni esperluette.';return
   }
   if(v)labels[f.dataset.entry]=v
  }
  if(!X.packs[last]&&(!labels.Home||!labels['Our school']||!labels.Posts||!labels['Word of God'])){
   err.textContent='Pour ouvrir une nouvelle langue, traduisez au minimum Accueil, Notre école, Publications et Parole de Dieu.';return
  }
  if(!confirm('Publier cette version en '+X.catalogue[last].name+' sur tout le site ?'))return
  const key='page:lang-'+last,now=new Date().toISOString()
  const row={setting_value:{labels},updated_by:user.id,updated_at:now}
  writing=true;save.disabled=true;code.disabled=true;list.inert=true;err.textContent=''
  try{
   const table=db.from('site_settings')
   const query=stamp?table.update(row).eq('setting_key',key).eq('updated_at',stamp):table.insert({...row,setting_key:key})
   const {data,error}=await query.select('updated_at').abortSignal(AbortSignal.timeout(12000)).single()
   if(error||!data)throw Error()
   X.apply(last,labels);dirty=false;stamp=data.updated_at
   status.textContent='Traductions publiées. Rechargez le site pour les voir.'
  }catch{err.textContent='Publication non confirmée. Vérifiez votre accès et la dernière version enregistrée avant de réessayer.'}
  finally{writing=false;code.disabled=false;list.inert=false;save.disabled=!dirty}
 }
 code.disabled=true
 try{
  const res=await fetch('/dictionnaire.json?v=1',{signal:AbortSignal.timeout(9000)})
  if(!res.ok)throw Error()
  fields=await res.json()
  code.disabled=false
  await read()
 }catch{err.textContent='Dictionnaire indisponible. Réessayez après avoir actualisé la page.'}
}
