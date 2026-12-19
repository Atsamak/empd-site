import { buildVoices } from './build-voices.js'
import { defineConfig } from "vite"
import { resolve } from "node:path"
import { copyFileSync } from "node:fs"

const directory = resolve(process.cwd(), 'dist')
const aliases = ['notre-ecole','enseignements','louange','empd-tv','galerie','ressources','publications','contact','rencontres','studio']
export default defineConfig({
  root:resolve(process.cwd(),'refonte'),
  envDir:process.cwd(),
  publicDir:'public',
  build:{outDir:directory,emptyOutDir:true,rollupOptions:{input:Object.fromEntries(['index','connexion','espace-membre'].map(page=>[page,resolve(process.cwd(),'refonte',page+'.html')]))}},
  plugins:[{
    name:'empd-pages-publiques',
    async configureServer(server){
      const dir=resolve(process.cwd(),'node_modules/.gswg')
      await buildVoices(dir)
      server.middlewares.use('/speech',async(req,res,next)=>{
        const {readFile}=await import('node:fs/promises')
        const {extname,sep}=await import('node:path')
        const base=resolve(dir,'speech')
        const file=resolve(base,'.'+req.url.split('?')[0])
        if(!file.startsWith(base+sep))return next()
        try{
          const data=await readFile(file)
          res.setHeader('Content-Type',({'.wasm':'application/wasm','.js':'text/javascript','.json':'application/json'})[extname(file)]||'text/plain')
          res.end(data)
        }catch{next()}
      })
    },
    async writeBundle(){
      await buildVoices(directory)
      for(const page of aliases)copyFileSync(resolve(directory,'index.html'),resolve(directory,page+'.html'))
    }
  }]
})
