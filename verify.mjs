import assert from 'node:assert/strict'
import fs from 'node:fs'
function get(path){
 const u=new URL(path,'https://example.org/mojian/')
 assert(u.pathname.startsWith('/mojian/'))
 return new Response(fs.readFileSync('docs/'+u.pathname.slice(8)))
}
const html=await get('./index.html').text()
let script=''
for(const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(!path.startsWith("./assets/"))continue;const r=get(path);if(path.endsWith('.js'))script=await r.text()
}
assert(script.length)
const catalog=await get('./catalog.json').json()
for(const c of catalog){
 const {paragraphs}=JSON.parse(fs.readFileSync('docs/articles/'+c.id+'-'+(await import('node:crypto')).createHash('sha256').update(fs.readFileSync('content/'+c.id+'.txt','utf8').replaceAll('\r','')).digest('hex')+'.json'))
 assert.equal(paragraphs.join('\n'),fs.readFileSync('content/'+c.id+'.txt','utf8').replaceAll('\r',''))
 assert(!script.includes(paragraphs.join('\n').slice(150,250)))
}
const nodes={},document={querySelector(k){return nodes[k]??={dataset:{},classList:{add(){}},addEventListener(){},clientWidth:360,setAttribute(){},style:{setProperty(){}},innerHTML:'',textContent:'',focus(){},getBoundingClientRect(){return {top:0}}}},querySelectorAll(){return []},addEventListener(){},documentElement:{dataset:{},style:{setProperty(){}}}}
const run=new Function('document','fetch','window','history','location','addEventListener','scrollY','innerHeight','scrollTo',script.replace(/draw\(false\)\s*$/,'')+`
return (async()=>{
let seen=new Set(),todo=['home','files','search','settings','saved','home']
while(todo.length){
let t=todo.pop();if(seen.has(t))continue
seen.add(t);location.hash='#'+t;await draw(false)
if(!view.innerHTML.includes('<h1>')||view.innerHTML.includes('undefined'))throw Error(t)
if(t==='updates'&&((view.innerHTML.match(/class="release"/g)||[]).length!==releases.length||view.innerHTML.includes('href="#read/')))throw Error('updates')
if(t==='home'&&docs.some(Boolean))throw Error('eager load')
if(t.startsWith('read/')){
 const n=Number(t.split('/')[1]), html=view.innerHTML
 if(!html.includes(n<3?'reader reference':'reader fiction')||html.includes('class="topicIndex"')!==(n<3))throw Error('reader mode '+t)
 const ids=Array.from(html.matchAll(/id="part([0-9]+)"/g),m=>Number(m[1]))
 if(new Set(ids).size!==ids.length||ids.length!==docs[n].length-(n>2?1:0))throw Error('lost paragraphs '+t)
 if(n<2&&(!profiles[n].flat().every((id,j)=>ids[j+3]===id)||chapters(n).join()!==profiles[n].map(g=>g[0]).join()))throw Error('profile order')
 if(t.split('/').length===3&&!ids.includes(Number(t.split('/')[2])))throw Error('missing anchor')
}
if(['people','orca'].includes(t)&&(/身高|体重|class="facts"/.test(view.innerHTML)||!view.innerHTML.includes('portrait-note')))throw Error('profile summary')
if(t==='world'){
 const rendered=view.innerHTML
 if((rendered.match(/class="event"/g)||[]).length!==6)throw Error('chronology count')
 if(rendered.split('<h2>近一两年</h2>').length!==2)throw Error('chronology grouping')
 if(/记忆生物|海洋馆/.test(rendered)||rendered.includes('<h2>未来</h2>'))throw Error('world rules leaked into chronology')
 if(!rendered.includes('href="#read/4"')||!rendered.includes('href="#read/1/44"'))throw Error('recent event links')
}
if(t==='read/2'&&!view.innerHTML.includes('深海记忆海洋馆'))throw Error('world reference missing')

for(let link of (view.innerHTML+$('nav').innerHTML).matchAll(/href="#([^"]+)"/g))todo.push(link[1])
}
query='墨鱼';await results();if(!$('#hits').innerHTML.includes('read/5/'))throw Error('search')
console.log('routes',seen.size)
})()`)
await run(document,path=>get(path),{},{},{},()=>{},0,800,()=>{})
console.log('OK',catalog.length)

const editions=[...fs.readFileSync('page.html','utf8').split('const releases=[')[1].split('function notice')[0].trim().split('\n').filter(s=>s.startsWith('['))].reverse()
let last
for(const row of editions){
 const v=row.split("'")[1]
 assert.match(v,/^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)$/)
 if(last){
  const [a,b,c]=last
  assert([[a+1,0,0],[a,b+1,0],[a,b,c+1]].some(t=>t.join('.')===v))
 }else assert.equal(v,'1.0.0')
 last=v.split('.').map(Number)
}
assert(last)
console.log('Public version', last.join('.'))
