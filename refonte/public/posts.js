'use strict'
window.schoolMedia=(()=>{
 const text=(fr,en)=>window.schoolLocale.translate(fr,en)
 const names={message:['Message','Message'],image:['Image','Image'],audio:['Audio','Audio'],video:['Vidéo','Video'],pdf:['PDF','PDF'],youtube:['YouTube','YouTube']}
 const sections={enseignements:['Enseignements','Teaching'],galerie:['Galerie','Gallery'],ressources:['Ressources','Resources'],tv:['EMPD TV','GSWG TV'],louange:['Louange et adoration','Praise and worship'],rencontres:['Rencontres','Gatherings'],accueil:['Accueil','Home']}
 const home={message:'enseignements',image:'galerie',audio:'enseignements',video:'tv',pdf:'ressources',youtube:'tv'}
 const icons={message:'PenLine',image:'Images',audio:'AudioLines',video:'MonitorPlay',pdf:'FileText',youtube:'CirclePlay'}
 function type(p){
  const url=p?.attachment_url||'',mime=p?.attachment_mime_type||''
  if(window.schoolVideo(url))return 'youtube'
  if(mime.startsWith('video/')||/\.(mp4|webm|mov)($|[?#])/i.test(url))return 'video'
  if(mime.startsWith('audio/')||/\.(mp3|wav|ogg|m4a|mpeg)($|[?#])/i.test(url))return 'audio'
  if(mime==='application/pdf'||/\.pdf($|[?#])/i.test(url))return 'pdf'
  if(p?.image_url||mime.startsWith('image/'))return 'image'
  if(url&&p?.category==='Ressources')return 'document'
  return 'message'
 }
 function destination(p){
  const cat=(p?.category||'').toLowerCase().split(' · ')[0]
  return Object.keys(sections).find(k=>sections[k][0].toLowerCase()===cat)||(/louange|adoration/.test(cat)?'louange':home[type(p)])
 }
 const origin=p=>{
  const code=p?.category?.split(' · ')[1]?.toLowerCase()
  return Object.hasOwn(window.schoolLocale.languages,code)?code:'fr'
 }
 const source=p=>type(p)==='image'?p.image_url||p.attachment_url:p.attachment_url
 const category=(k,lang)=>sections[k][0]+(lang==='fr'?'':' · '+lang.toUpperCase())
 const label=k=>k==='document'?text('Document','Document'):text(...names[k])
 const section=k=>text(...sections[k])
 return {type,types:Object.keys(names),icons,home,sections:Object.keys(sections),label,section,origin,destination,source,category}
})()
