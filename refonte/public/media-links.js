'use strict'
window.schoolVideo = value=>{
 try{
  const u=new URL(value)
  const host=u.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/,'')
  if(u.protocol!=='https:'||u.username||u.password||u.port||!['youtube.com','youtu.be','youtube-nocookie.com'].includes(host))return null
  const path=u.pathname.split('/').filter(Boolean)
  const id=host==='youtu.be'?path[0]:path[0]==='watch'?u.searchParams.get('v'):['shorts','embed','live'].includes(path[0])?path[1]:''
  if(/^[\w-]{11}$/.test(id||''))return {id,url:'https://www.youtube.com/watch?v='+id}
  if(host==='youtube.com'&&(/^\/@[^/]+\/?$/.test(u.pathname)||/^\/(channel|c|user)\/[^/]+\/?$/.test(u.pathname)))return {url:'https://www.youtube.com'+u.pathname}
 }catch{}
 return null
}
