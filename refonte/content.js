import {supabase as db} from '../supabaseClient.js'
import './activite.js'
window.lexicon?.connect(db)

const columns='id,title,body,category,attachment_url,attachment_name,attachment_mime_type,image_url,published_at,created_at,updated_at'
function published(table,select){
 if(!db)throw Error('unavailable')
 return db.from(table).select(select).eq('status','published')
}
function bounded(query,ms){
  if(typeof AbortSignal.timeout==='function')return query.abortSignal(AbortSignal.timeout(ms))
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),ms)
  return Promise.resolve(query.abortSignal(ctrl.signal)).finally(()=>clearTimeout(timer))
}
async function rows(query){
 const {data,error}=await bounded(query,12000)
 if(error)throw error
 return data
}
const posts=()=>published('publications',columns).order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).order('id')
window.schoolLatest=()=>rows(published('publications','id,title,published_at,created_at,attachment_mime_type').order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).limit(20))
async function collect(build){
 const results=[]
 for(;;){
  const page=await rows(build().range(results.length,results.length+99))
  results.push(...page)
  if(page.length<100)return results
 }
}
let index,until=0,pending,revision=0
window.schoolCatalogue=(force=false)=>{
 if(!db)return Promise.resolve({error:true,feed:[],posts:[],gallery:[],videos:[],resources:[]})
 if(pending&&pending.revision===revision)return pending.promise
 if(!force&&index&&until>Date.now())return index
 const version=revision
 const promise=Promise.allSettled([
  collect(posts),
  collect(()=>published('media_videos','id,title,description,video_url,video_mime_type,created_at').order('created_at',{ascending:false}).order('id')),
  collect(()=>published('resources','id,title,description,category,file_url,external_url,file_mime_type,file_name,created_at').order('id')),
  collect(()=>published('gallery_items','id,title,description,category,alt_text,image_url,media_type,media_mime_type,created_at').order('id')),
  rows(db.from('site_settings').select('setting_value').eq('setting_key','page:youtube').limit(1))
 ]).then(([p,v,r,g,y])=>{
  if(version===revision)until=[p,v,r,g,y].every(x=>x.status==='fulfilled')?Date.now()+60000:0
  const content={posts:p.value||[],error:!p.value,videos:v.value||[],resources:r.value||[],gallery:g.value||[],channel:y.value?.[0]?.setting_value?.url}
  content.feed=combine(content)
  return content
 }).finally(()=>{if(pending?.promise===promise)pending=null})
 pending={revision:version,promise}
 index=promise
 return index
}
function combine(c){
 const items=c.posts.slice()
 const urls=new Set(items.flatMap(x=>[x.attachment_url,x.image_url]).filter(Boolean))
 function append(source,p,url,mime,section,image=false){
  if(!url||urls.has(url)||!/^https:\/\//i.test(url))return
  urls.add(url)
  items.push({id:source+'-'+p.id,title:p.title,category:section,body:p.description||p.alt_text||'',
   image_url:image?url:null,attachment_url:image?null:url,attachment_name:p.file_name||p.title,attachment_mime_type:mime,created_at:p.created_at,updated_at:p.created_at})
 }
 for(const p of c.videos)append('video',p,p.video_url,p.video_mime_type||'video/mp4','EMPD TV')
 for(const p of c.gallery)append('gallery',p,p.image_url,p.media_mime_type,'Galerie',p.media_type!=='video')
 for(const p of c.resources)append('resource',p,p.file_url||p.external_url,p.file_mime_type,'Ressources')
 return items.sort((a,b)=>Date.parse(b.published_at||b.created_at)-Date.parse(a.published_at||a.created_at))
}
window.schoolPosts=async(offset=0,kind='all')=>{
 const result=await window.schoolCatalogue(!offset)
 if(result.error)throw Error('unavailable')
 const feed=kind==='all'?result.feed:result.feed.filter(p=>{
  const type=window.schoolMedia.type(p)
  return type===kind||kind==='video'&&type==='youtube'
 })
 return feed.slice(offset,offset+9)
}
window.schoolPost=async id=>{
 if(/^(gallery|video|resource)-/.test(id))return (await window.schoolCatalogue(true)).feed.filter(x=>x.id===id)
 return rows(posts().eq('id',id).limit(1))
}
window.extractPublication=async(...args)=>(await import('./extract.js')).extract(...args)
window.addEventListener('storage',e=>{if(e.key==='gswg-publication'){revision++;until=0}})

let locationVersion=0,checkedAt=0
async function readCampus(force=false){
 if(!force&&Date.now()-checkedAt<30000)return
 if(!db)return
 checkedAt=Date.now()
 const version=++locationVersion
 try{
  const {data,error}=await bounded(db.from('site_settings').select('setting_value').eq('setting_key',window.campus.key).limit(1),9000)
  if(error)throw error
  if(version===locationVersion&&!error)window.campus.set(data?.[0]?.setting_value)
 }catch{if(version===locationVersion)checkedAt=0}
}
readCampus()
window.addEventListener('storage',e=>{if(e.key==='gswg-campus-updated')readCampus(true)})
window.addEventListener('pageshow',e=>{if(e.persisted)readCampus()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)readCampus()})
window.addEventListener('hashchange',()=>{if(['#accueil','#contact','#rencontres'].includes(location.hash))readCampus()})

window.prepareExtractor=code=>import('./extract.js').then(mod=>{if(code)mod.prepareOCR(code)}).catch(()=>null)
window.readTranscript=async file=>(await import('./extract.js')).readCaptions(file)
