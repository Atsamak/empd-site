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
  partage:[720,1080],ecole:[720,1080],cours:[720,1080],tv:[420],
  parole:[240,720,1080,1440,1680],classe:[240,720,1080,1440,1680],horizon:[240,720,1080],amis:[720,1080],'mendo-paulin':[320,520,800],
  embleme:[96,160,256,384,512],bible:[420],etude:[240,420,720,1080],louange:[420],studio:[420]
 })){
  const image=sharp(resolve('refonte/public/media',name+'.webp'))
  await Promise.all(widths.map(width=>image.clone().resize({width,withoutEnlargement:true})
   .webp({quality:name==='embleme'?96:90,smartSubsample:name==='embleme',effort:5}).toFile(resolve(media,name+'-'+width+'.webp'))))
 }
}
