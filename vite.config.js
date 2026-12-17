import { defineConfig } from "vite"
import { resolve } from "node:path"
import { copyFileSync } from "node:fs"

const directory = resolve(process.cwd(), 'dist')
const aliases = ['notre-ecole','enseignements','louange','empd-tv','galerie','ressources','publications','contact','rencontres','studio']
export default defineConfig({
  root:resolve(process.cwd(),'refonte'),
  publicDir:'public',
  build:{outDir:directory,emptyOutDir:true},
  plugins:[{
    name:'empd-pages-publiques',
    apply:'build',
    writeBundle(){
      for(const page of aliases)copyFileSync(resolve(directory,'index.html'),resolve(directory,page+'.html'))
    }
  }]
})
