import sharp from 'sharp'
import { resolve } from 'node:path'
import { copyFileSync, mkdirSync } from 'node:fs'

// Responsive derivatives for the original site imagery. Never enlarge a source.
export async function buildMedia(out){
 const media=resolve(out,'media')
 mkdirSync(media,{recursive:true})
 for(const family of ['manrope','source-serif-4']){
  copyFileSync(resolve('node_modules/@fontsource-variable',family,'LICENSE'),resolve(media,family+'-OFL.txt'))
 }
 for(const [name,widths] of Object.entries({
  'portrait-terrasse':[320,520,800],'portrait-costume':[320,520,800],'mendo-paulin':[320,520,800],horizon:[720,1080],
  embleme:[96,160,256,384,512],bible:[420],studio:[420],louange:[420]
 })){
  const image=sharp(resolve('refonte/public/media',name+'.webp'))
  await Promise.all(widths.map(width=>image.clone().resize({width,withoutEnlargement:true})
   .webp({quality:name==='embleme'?96:(name==='mendo-paulin'||name.startsWith('portrait-'))?92:86,smartSubsample:name==='embleme',effort:5}).toFile(resolve(media,name+'-'+width+'.webp'))))
 }
}
