import {supabase as db} from '../supabaseClient.js'
// The profile timestamp is a coarse sign of recent use, not a session count.
let timer,hidden=false
async function active(){
 if(!db||hidden||document.visibilityState!=='visible'||!navigator.onLine)return
 try{
  const {data:{session}}=await db.auth.getSession()
  if(!session?.user?.id)return
  const key='empd-active-'+session.user.id
  let previous=0
  try{previous=Number(localStorage.getItem(key))}catch{}
  if(Date.now()-previous<42000)return
  const {error}=await db.from('profiles').update({updated_at:new Date().toISOString()}).eq('id',session.user.id)
  if(!error)try{localStorage.setItem(key,String(Date.now()))}catch{}
 }catch{}
}
function schedule(){
 clearInterval(timer)
 if(hidden||document.hidden||!db)return
 active();timer=setInterval(active,60000)
}
document.addEventListener('visibilitychange',schedule)
window.addEventListener('pageshow',()=>{hidden=false;schedule()})
window.addEventListener('pagehide',()=>{hidden=true;clearInterval(timer)})
if(db)db.auth.onAuthStateChange(()=>setTimeout(schedule,100))
schedule()
