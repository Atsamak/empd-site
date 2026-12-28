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
  campus:[720,1080,1440,1680],cours:[720,1080],horizon:[720,1080],amis:[720,1080],'mendo-paulin':[320,520,800],
  embleme:[96,160,256,384,512],bible:[420],etude:[420],louange:[420],studio:[420]
 })){
  const image=sharp(resolve('refonte/public/media',name+'.webp'))
  await Promise.all(widths.map(width=>image.clone().resize({width,withoutEnlargement:true})
   .webp({quality:name==='embleme'?96:90,smartSubsample:name==='embleme',effort:5}).toFile(resolve(media,name+'-'+width+'.webp'))))
 }
 // Le duo original contient 1400 px de détails au lieu des 1168 px de la bannière.
 // Pour les écrans denses, on ne redimensionne que le fond sur la gauche.
 const source=resolve('refonte/public/media')
 const duo=await sharp(resolve(source,'ecole.webp')).png().toBuffer()
 await sharp(resolve(source,'campus.webp')).resize(2424,933,{fit:'fill'})
  .composite([{input:duo,top:0,left:1024}])
  .webp({quality:94,smartSubsample:true,effort:5}).toFile(resolve(media,'campus-2424.webp'))
}
