import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=f=>fs.readFileSync(f,'utf8')
const catalog=JSON.parse(read('content/catalog.json')),resources={}
const digest=s=>createHash('sha256').update(s).digest('hex')
function add(path,body,type,asset=false,binary=false){
 resources[path]={body,type,static:asset,binary,etag:'"'+digest(body)+'"'}
 return path
}
const json='application/json; charset=utf-8'
add('catalog.json',JSON.stringify(catalog),json)
const summaries=catalog.map(({id,title,version,alternateOf,category},i)=>{
 if(id!==i||![title,version].every(x=>typeof x==='string'&&x.length<100&&!/[<>&"']/.test(x))||!title||alternateOf!=null&&(!Number.isInteger(alternateOf)||alternateOf<3||alternateOf>=id))throw Error('Invalid entry '+i)
 const text=read('content/'+i+'.txt').replaceAll('\r',''),lines=text.split('\n')
 if(lines.length<2||i>=3&&title!==lines[0])throw Error('Invalid article '+i)
 const rev=digest(text)
 add('articles/'+i+'-'+rev+'.json',JSON.stringify({id,title,version,rev,paragraphs:lines}),json)
 return {id,title,version,alternateOf,category,rev,length:lines.length,words:lines.slice(i<3?0:1).join('').replace(/[\s*#]/g,'' ).length,chapters:lines.filter(x=>x.startsWith('#')).length,excerpt:lines.slice(i===4?2:1).find(x=>x.trim())?.slice(0,110)||''}
})
let html=read('page.html').replace('style="display:block"','').replace('style="font-size:42px"','class="character-title"')
function asset(ext,s,type,binary=false){return add('./assets/'+digest(s).slice(0,24)+'.'+ext,s,type,true,binary)}
html=html.replace(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/,(_,b)=>asset('jpg',b,'image/jpeg',true))
.replace(/<style>([\s\S]*?)<\/style>/,(_,css)=>'<link rel="stylesheet" href="'+asset('css',css+'.character-title{font-size:42px}', 'text/css; charset=utf-8')+'">')
.replace(/<script>([\s\S]*?)<\/script>/,(_,js)=>{
 js=js.replace('__PAYLOAD__',()=>JSON.stringify({catalog:summaries,docs:catalog.map(()=>null)}))
 new Function(js)
 return '<script defer src="'+asset('js',js,'text/javascript; charset=utf-8')+'"></script>'
})
if(/__PAYLOAD__|<script>|<style>|data:image|\son\w+=["']/.test(html))throw Error('Unexpected inline content')
html=html.replace('<meta charset="utf-8">',`<meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">`)
add('index.html',html,'text/html; charset=utf-8')

import path from 'node:path'
for(const [file,item] of Object.entries(resources)){
 const dest=path.join('docs',file)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,item.body,item.binary?'base64':'utf8')
}
fs.writeFileSync('docs/.nojekyll','')
