import { build } from 'rolldown'
import { copyFileSync, cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The Piper browser package imports ONNX by package name, which a bare worker cannot resolve.
export async function buildVoices(out){
 const dest=resolve(out,'speech')
 const root=resolve('node_modules')
 mkdirSync(dest,{recursive:true})
 const me=resolve(root,'mespeak')
 for(const sub of ['src','voices','README.md','package.json'])cpSync(resolve(me,sub),resolve(dest,'mespeak',sub),{recursive:true})
 copyFileSync(resolve('licenses/mespeak-GPL.txt'),resolve(dest,'mespeak/COPYING'))
 const ort=resolve(root,'onnxruntime-web')
 for(const name of readdirSync(resolve(ort,'dist'))){
  if(/^ort-wasm.*\.wasm$/.test(name)&&!name.includes('jsep'))copyFileSync(resolve(ort,'dist',name),resolve(dest,name))
 }
 writeFileSync(resolve(dest,'THIRD-PARTY.txt'),`meSpeak © Norbert Landsteiner, GPL. Source and license included in ./mespeak/.
Piper TTS Web © Mintplex Labs. https://github.com/Mintplex-Labs/piper-tts-web
ONNX Runtime © Microsoft Corporation. https://github.com/microsoft/onnxruntime

MIT License (Piper TTS Web and ONNX Runtime)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`)
 await build({
  input:resolve(root,'@mintplex-labs/piper-tts-web/dist/piper-tts-web.js'),
  platform:'browser',preserveEntrySignatures:'strict',external:['fs','path'],
  output:{format:'es',file:resolve(dest,'piper.js'),codeSplitting:false,minify:true}
 })
}
