import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
let assets={}
for(let [path,type] of [...Array.from({length:5},(_,i)=>['sector'+i+'.webp','image/webp']),['althaf.webp','image/webp'],['jinna.webp','image/webp'],['style.css','text/css'],['logo.svg','image/svg+xml'],['dawn.webp','image/webp'],['icon.svg','image/svg+xml']]){
let data=path==='icon.svg'?Buffer.from(read('assets/logo.svg').replace('0 0 2168 725','50 66 615 615').replace('2168','615').replace('725','615')):fs.readFileSync((path==='style.css'?'':'assets/')+path)
assets['/'+path]=[type,data.toString('base64')]}
fs.mkdirSync('worker',{recursive:true})
fs.writeFileSync('worker/index.js',read('motion.js')+'\n'+read('data.js')+'\nconst assets='+JSON.stringify(assets)+';\n'+read('app.js'))
