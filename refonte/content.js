import {supabase} from '../supabaseClient.js'
import './activite.js'
window.schoolPosts=async(offset=0)=>{
 if(!supabase)throw Error('unavailable')
 const {data,error}=await supabase.from('publications')
  .select('id,title,body,attachment_url,attachment_name,attachment_mime_type,image_url,published_at,created_at,updated_at')
  .eq('status','published').order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).range(offset,offset+8)
 if(error)throw error
 return data
}
