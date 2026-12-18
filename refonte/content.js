import {supabase as db} from '../supabaseClient.js'
import './activite.js'

const columns='id,title,body,category,attachment_url,attachment_name,attachment_mime_type,image_url,published_at,created_at,updated_at'
function published(table,select){
 if(!db)throw Error('unavailable')
 return db.from(table).select(select).eq('status','published')
}
async function rows(query){
 const {data,error}=await query.abortSignal(AbortSignal.timeout(12000))
 if(error)throw error
 return data
}
const posts=()=>published('publications',columns).order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).order('id')
window.schoolPosts=(offset=0)=>rows(posts().range(offset,offset+8))
window.schoolPost=id=>rows(posts().eq('id',id).limit(1))
window.schoolLatest=()=>rows(published('publications','id,title,published_at,created_at,attachment_mime_type').order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).limit(20))
async function collect(build){
 const results=[]
 for(;;){
  const page=await rows(build().range(results.length,results.length+99))
  results.push(...page)
  if(page.length<100)return results
 }
}
let index,until=0
window.schoolCatalogue=(force=false)=>{
 if(!force&&index&&until>Date.now())return index
 until=Date.now()+60000
 index=Promise.allSettled([
  collect(posts),
  collect(()=>published('media_videos','id,title,description,video_url,video_mime_type,created_at').order('created_at',{ascending:false}).order('id')),
  collect(()=>published('resources','id,title,description,category,file_url,external_url').order('id')),
  collect(()=>published('gallery_items','id,title,description,category,alt_text,image_url').order('id')),
  rows(db.from('site_settings').select('setting_value').eq('setting_key','page:youtube').limit(1))
 ]).then(([p,v,r,g,y])=>{
  if(!p.value)until=0
  return {posts:p.value||[],error:!p.value,videos:v.value||[],resources:r.value||[],gallery:g.value||[],channel:y.value?.[0]?.setting_value?.url}
 })
 return index
}
