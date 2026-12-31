import w from './worker/index.js'
import assert from 'node:assert/strict'
let origin='https://example.com',saved=[]
const env={DB:{prepare:()=>({run(){},bind(...v){saved.push(v);return this}})}}
for(let p of ['/','/businesses','/contact','/about','/leadership','/enquiry']){
let r=await w.fetch(new Request(origin+p),env);let html=await r.text();assert.equal(r.status,200);console.log(p,html.length)
for(let [,a] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)){let x=await w.fetch(new Request(origin+a),env);assert.equal(x.status,200,a);if(a.includes('#'))assert((await x.text()).includes('id="'+a.split('#')[1]+'"'))}
}
for(let message of ['bad','A sample for testing']){
const body=new URLSearchParams({message,name:'QA',email:'qa@example.com',area:'General Trading'})
let r=await w.fetch(new Request(origin+'/submit',{method:'POST',body,headers:{origin}}),env);assert.equal(r.status,message==='bad'?400:200)}
assert.equal(saved.length,1)
let sent=[]
const mailed=await w.fetch(new Request(origin+'/submit',{method:'POST',body:new URLSearchParams({message:'A sample for testing',name:'QA',email:'qa@example.com',area:'Travel'}),headers:{origin}}),{sendEnquiry:async(...x)=>sent.push(x)})
assert.equal(mailed.status,200)
assert.deepEqual(sent,[['sales@alfajrglobal.com',['QA','','qa@example.com','','Travel','A sample for testing']]])
const businesses=await (await w.fetch(new Request(origin+'/businesses'),env)).text()
const enquiry=await (await w.fetch(new Request(origin+'/enquiry'),env)).text()
const destinations=[...businesses.matchAll(/href="\/enquiry\?area=([^"]+)"/g)]
assert.equal(destinations.length,5)
for(const [,q] of destinations)assert(enquiry.includes('<option>'+decodeURIComponent(q)+'</option>'))
for(const asset of ['althaf.webp','jinna.webp',...Array.from({length:5},(_,i)=>'sector'+i+'.webp')]){
const r=await w.fetch(new Request(origin+'/'+asset),env)
assert(r.headers.get('Content-Type').startsWith('image/'))
assert((await r.arrayBuffer()).byteLength>10000)}
import fs from 'node:fs'
const leadership=await (await w.fetch(new Request(origin+'/leadership'),env)).text()
for(const [name,file] of [['Althaf Basha','althaf.webp'],['AJ Mohamed Jinna','jinna.webp']]){
const profile=leadership.split('class="two bio"').find(p=>p.includes('<h2>'+name+'</h2>'))
assert(profile.includes('src="/'+file+'" alt="'+name+'"'))
const img=await w.fetch(new Request(origin+'/'+file),env)
assert.deepEqual(Buffer.from(await img.arrayBuffer()),fs.readFileSync('assets/'+file))
}
assert(!leadership.includes('althaf.jpg'))
import vm from 'node:vm'
const home=await (await w.fetch(new Request(origin+'/'),env)).text()
const animation=home.match(/<script>(.*?)<\/script>/s)[1]
for(const matches of [false,true]){
let cb,count=0,events={}
const ctx=new Proxy({createLinearGradient(){return {addColorStop(){}}},clearRect(){count++}},{get:(o,k)=>o[k]??(()=>{})})
const item={clientWidth:390,clientHeight:765,width:1560,height:679,style:{},querySelector:()=>item,getContext:()=>ctx,addEventListener:(k,v)=>events[k]=v,setAttribute:(k,v)=>item[k]=v,getAttribute:k=>item[k]}
class Observer{observe(){}}
vm.runInNewContext(animation,{document:item,Path2D:class{},matchMedia:()=>({...item,matches}),ResizeObserver:Observer,IntersectionObserver:Observer,requestAnimationFrame:f=>{cb=f;return 1},cancelAnimationFrame:()=>{cb=null}})
assert.equal(Boolean(cb),!matches)
if(matches)item.onclick()
for(let i=1;i<=1700;i++)cb(40*i)
assert.equal(count,1700)
item.onclick();assert(!cb);assert.equal(item['aria-label'],'Play banner animation')
item.onclick();assert(cb);item.hidden=true;events.visibilitychange();assert(!cb)
}
const titles=['Trade Equipment and Medical Devices','E-Commerce, IT Services & Fintech','Innovation & AI Research','General Trading','Travel']
assert.deepEqual(destinations.map(([,q])=>decodeURIComponent(q)),titles)
for(const html of [home,businesses,enquiry]){
const footer=html.split('<footer>')[1]
assert.deepEqual([...footer.matchAll(/href="\/businesses#[^"]+">([^<]+)/g)].map(m=>m[1]),titles)
assert(!/six (sectors|lines)|Project Management Services/i.test(html))
}
assert.deepEqual([...home.matchAll(/class="tile">.*?<h3>(.*?)<\/h3>/g)].map(m=>m[1]),titles)
assert.deepEqual([...enquiry.matchAll(/<option>(.*?)<\/option>/g)].map(m=>m[1]),[...titles,'General enquiry'])
for(const html of [home,businesses])assert.deepEqual([...html.matchAll(/src="\/sector(\d).webp"/g)].map(m=>Number(m[1])),[1,3,4,0,2])
