const {docs,catalog}={"catalog":[{"id":0,"title":"墨何","version":"","category":"people","rev":"65683404fb5f7853b8c243c68c57a8be222900abb0a69aeed191d751abcdc33d","length":62,"words":3609,"chapters":13,"excerpt":"**龙 · 约两千岁 · 地理生物学者 · 妖灵会馆执行者**"},{"id":1,"title":"墨鱼","version":"","category":"people","rev":"80cf06ca541935a8227f7e84e804e064368af026393d9a5101300d5b08ad9407","length":66,"words":3576,"chapters":13,"excerpt":"**虎鲸画生灵 · 约四百五十岁 · 墨何的同住家人 · 协会编外帮手**"},{"id":2,"title":"世界观与共同年表","version":"","category":"world","rev":"740ce2ca8c3bbe6d37a1bf770c76bef7540d6622e4112bde43d53d54de8c3f65","length":29,"words":1911,"chapters":6,"excerpt":"本篇采用《罗小黑战记》同人世界观。灵质、灵质空间、六大能力体系和妖灵会馆沿用原作框架。"},{"id":3,"title":"同路","version":"修订稿","category":"stories","rev":"2cba58349a8300c2a4aee3d835c9e4261f0c2cf2f4f259e8854771d60a5e8155","length":63,"words":2984,"chapters":0,"excerpt":"他第一次见到人，是在山里。"},{"id":4,"title":"瓶中山","version":"修订稿","category":"stories","rev":"6bac4e6cee41e8afd30a3e99c97a94cee67b139e076a15aa0ce70a9d4ae21a14","length":207,"words":5576,"chapters":0,"excerpt":"五月的风是软的。风从芦苇那头过来，掠过水面，带着泥腥味和一点被太阳晒热的水汽，吹到脸上像有人拿温毛巾抹了一把。"},{"id":5,"title":"同路","version":"重写稿","alternateOf":3,"rev":"a11108e8925c328a7737823b75acd4db6e70f81bc0df26e330bbe44d37b7eb48","length":180,"words":6059,"chapters":0,"excerpt":"墨何第一次见到人的时候，着实是被吓了一跳。"},{"id":6,"title":"半尺","version":"正文","category":"stories","rev":"4533b928fc51775ee1e71a85db04ba527e518fd598d1eda65b66868f25fdb90c","length":111,"words":4415,"chapters":0,"excerpt":"墨何把墨鱼的胳膊从自己肩上搬下来，放回原处，又往他身边挪了挪。过了片刻，嫌脖子底下空落落的，摸索着把那条胳膊捞了回来。"}],"docs":[null,null,null,null,null,null,null]},art='./assets/c8411b1d5cf5d850fa540354.jpg';
const $=s=>document.querySelector(s),view=$('#view'),titles=catalog.map(x=>x.title),keys=catalog.map((x,i)=>['INKWU','INKORCA','CHRONOLOGY'][i]||'STORY / '+String(i).padStart(2,'0')),nav=[['home','首页','HOME'],['people','人物','PEOPLE'],['stories','故事','STORIES'],['world','年表','TIMELINE'],['files','档案','FILES']]
function pref(k,v){try{if(v==null)return localStorage.getItem('ink.'+k);localStorage.setItem('ink.'+k,v)}catch{}}
let fs=Math.min(26,Math.max(15,Number(pref('size'))||18)),mode=pref('theme')==='light'?'light':'dark',last='',pending,active='',previous='',positions={}
const tri='<div class="tri"><i></i><i></i><i></i></div>'
function apply(){
 document.documentElement.dataset.theme=mode;document.documentElement.style.setProperty('--fs',fs+'px')
 $('#theme').textContent=mode==='dark'?'浅色':'深色'
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 document.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.size)===fs))
 document.querySelectorAll('.sizeval').forEach(b=>b.textContent=fs+' px')
 document.querySelectorAll('[data-delta]').forEach(b=>b.disabled=(fs===15&&b.dataset.delta==='-1')||(fs===26&&b.dataset.delta==='1'))
 progress()
}
function theme(t){if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches){document.startViewTransition(()=>{mode=t;pref("theme",t);apply()});return}mode=t;pref('theme',t);apply()}
$('#theme').onclick=()=>theme(mode==='dark'?'light':'dark')
function size(n){let anchor=[...document.querySelectorAll("article p,article h2")].find(p=>p.getBoundingClientRect().bottom>165),before=anchor?.getBoundingClientRect().top;fs=Math.max(15,Math.min(26,n));pref('size',fs);apply();if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-before)}
const btn=(path,label,cl='')=>'<a class="btn '+cl+'" href="#'+path+'">'+label+'</a>'
const heading=(en,cn,meta='')=>'<div class="line title"><div><span class="en">// '+en+'</span><h1>'+cn+'</h1></div>'+meta+'</div>'
const row=(path,i,txt,meta='')=>'<a class="row" href="#'+path+'"><span class="no">No.'+String(i).padStart(2,'0')+'</span><span>'+txt+'</span><small>'+meta+'</small><b>↗</b></a>'
const count=n=>catalog[n].words.toLocaleString("zh-CN")+" 字"
// Paragraph IDs remain in source order, independent of the reading sequence.
const profiles=[
 [[3,4,5,6,7],[13,14,15,16,17,18,19],[20,21,24],[25,26,27,28],[59,60,61],[51,22,52,53,54,55],[47,23,48,49,50],[56,57,58],[8,9,10,11,12],[29,30,31,32,33],[34,35,36],[42,43,44,45,46],[37,38,39,40,41]],
 [[3,4,5,6],[7,8,9,10,11],[17,18,19,20,21],[12,13,14,15,16],[58,59,60],[53,54,55,56,57],[22,23,24,25,26],[64,65],[27,28,29,30,31,61],[32,33,62,34,35,36,63],[37,38,39,40,41,42,43],[44,45,46,47],[48,49,50,51,52]]
]
function readingIds(n){
 const ids=docs[n].map((_,i)=>i)
 if(!profiles[n])return ids
 const order=[0,1,2,...profiles[n].flat()]
 return order.length===ids.length&&order.every(i=>docs[n][i]!==undefined)&&new Set(order).size===ids.length?order:ids
}
const chapters=n=>readingIds(n).filter(i=>docs[n][i].startsWith('#'))
function topicIndex(n){
 if(n>2)return ''
 return '<details class="topicIndex"><summary>章节索引 · '+chapters(n).length+' 节</summary><div>'+chapters(n).map((i,k)=>'<a href="#read/'+n+'/'+i+'"><span>'+String(k+1).padStart(2,'0')+'</span>'+safe(chapterName(docs[n][i]))+'</a>').join('')+'</div></details>'
}
const chapterName=x=>x.replace(/^#+\s*/,'').replace(/^[一二三四五六七八九十]+　/,'')
function board(en,cn,html){return '<div class="board"><span class="en">// '+en+'</span><h2>'+cn+'</h2>'+html+'</div>'}
function list(a){return a.map(i=>row('read/'+i,i+1,nameOf(i),count(i))).join('')}
const version=n=>catalog[n].version,allStories=catalog.slice(3).map(c=>c.id),primaryStories=allStories.filter(i=>catalog[i].alternateOf==null).reverse(),ordered=[0,1,2,...primaryStories.flatMap(i=>[i,...allStories.filter(n=>catalog[n].alternateOf===i)])],nextDoc=n=>ordered[(ordered.indexOf(n)+1)%ordered.length]
const nameOf=n=>titles[n]+(n>2?' / '+version(n):'')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const plain=x=>x.replace(/^#+ */,'').replaceAll('**','').trim()
const cleanPath=(n,i)=>'read/'+n+'/'+i
function loadData(k,def){
 try{const arr=JSON.parse(pref(k));return arr.filter(m=>m&&Number.isInteger(m.n)&&Number.isInteger(m.i)&&m.i>=0&&catalog[m.n]?.length>m.i&&(k!=='recent'||Number.isInteger(m.p)&&m.p>=0&&m.p<=100)).slice(0,2000)}catch{return def}
}
const inflight=new Map()
async function loadDoc(n){
 if(docs[n])return
 if(!inflight.has(n))inflight.set(n,(async()=>{
 const r=await fetch('./articles/'+n+'-'+catalog[n].rev+'.json',{credentials:'same-origin',signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error('load')
 const a=await r.json()
 if(a.id!==n||a.rev!==catalog[n].rev||!Array.isArray(a.paragraphs)||!a.paragraphs.every(x=>typeof x==='string'))throw Error('version')
 docs[n]=a.paragraphs
 })().finally(()=>inflight.delete(n)))
 return inflight.get(n)
}
let requestSeq=0,searchSeq=0
let marks=loadData('marks',[]),recent=loadData('recent',[]),query='',toastTimer,rememberTimer
function toast(text){clearTimeout(toastTimer);$('#msg').textContent=text;toastTimer=setTimeout(()=>$('#msg').textContent='',1800)}
function section(en,title,link=''){return '<div class="line section"><div><span class="en">// '+en+'</span><h2>'+title+'</h2></div>'+link+'</div>'}
function resume(id){
const r=id===undefined?recent[0]:recent.find(r=>r.n===id)
if(!r||r.i>=catalog[r.n].length)return ''
return '<div class="line resume"><div><small>上次读到　/　'+r.p+'%</small><strong>'+nameOf(r.n)+'</strong></div>'+btn(cleanPath(r.n,r.i),'继续阅读　→')+'</div>'
}
function stories(){return '<div class="shelf">'+primaryStories.map((n,k)=>'<div class="book"><div class="line"><span class="en">// STORY '+String(primaryStories.length-k).padStart(2,'0')+'</span><small>'+count(n)+'　│　约 '+Math.ceil(catalog[n].words/450)+' 分钟</small></div><h2>'+titles[n]+'</h2><p>'+safe(catalog[n].excerpt)+'</p><div class="actions">'+btn('read/'+n,'阅读'+version(n)+'　↗','primary')+allStories.filter(i=>catalog[i].alternateOf===n).map(i=>btn('read/'+i,'阅读'+version(i))).join('')+'</div></div>').join('')+'</div>'}
// Chronology is curated separately from the world reference. Story IDs and paragraph anchors remain stable.
const chronology=[
 {when:'约两千年前',event:'墨何诞生于两汉时期。走遍山海寻找同类，渐渐爱上自然，也在与人类的相处中认识死亡。后来以尾蘸墨作画，取名墨何。'},
 {when:'漫长的旅途',event:'他在长安教老人养白山茶，在汴京救少年的锦鲤，在元代的天山为牧羊人指路，也曾在明代东南渔村救助海鸟。',links:[['read/3','同路']]},
 {when:'明朝中晚期 · 约四百五十年前',event:'墨何醉后画出一头圆滚滚的虎鲸；次日，墨鱼已站在鱼池边。墨何给他取名墨鱼。',links:[['read/1/22','墨鱼的来历']]},
 {when:'诞生数十年后',event:'两人第一次谈心。墨鱼复述墨何当年落笔时说的话，墨何终于承认自己的孤独。'},
 {when:'近现代',event:'墨何与博物学生小顾共同创立中国环境与生物协会，同行四十七年；墨何守到小顾临终。建国后协会逐渐纳入正式科研体系，墨何卸任会长，保留特邀委员身份。'},
 {when:'近一两年',event:'墨何第一次幼年化，整整持续一天，次日在墨鱼怀里恢复成年形态，却不记得前一天的事。墨鱼和会馆商议后暂时隐瞒真相。此后不久，墨何与小陈相约钓鱼。随着健忘加重，墨鱼持续照料他，并协助缓解记忆衰退。',links:[['read/1/44','第一次幼年化'],['read/4','瓶中山']]}
]
function timeline(){return heading('Chronology','共同年表',btn('read/2','完整世界观　↗'))+
'<p class="sub">收录有明确时间或先后关系的共同经历；世界规则详见完整世界观。</p><div class="rail2">'+chronology.map(({when,event,links=[]})=>
'<div class="event"><h2>'+safe(when)+'</h2><p>'+safe(event)+'</p>'+links.map(([route,label])=>btn(route,label+'　↗')).join('')+'</div>').join('')+'</div>'+btn('toc/2','世界观目录')}
function searchPage(){return heading('Search','全文搜索')+'<form id="findForm" class="searchbox"><input id="searchInput" type="search" autocomplete="off" maxlength="80" aria-label="搜索人物、设定、故事" placeholder="搜索人物、设定、故事" value="'+safe(query)+'"><button class="btn primary">搜索</button></form><div class="tabs">'+['小顾','青瓷瓶','墨鱼','灵质空间'].map(s=>'<button class="choice" data-term="'+s+'">'+s+'</button>').join('')+'</div><div id="hits"></div>'}
async function results(){
let seq=++searchSeq
if(query.trim()&&docs.some(x=>!x)){
 $('#hits').textContent='正在载入全文…'
 try{await Promise.all(catalog.map(c=>loadDoc(c.id)))}catch{if(seq===searchSeq&&$('#hits'))$('#hits').textContent='载入失败，请稍后刷新重试。';return}
 if(seq!==searchSeq||!$('#hits'))return
}
let q=query.trim(),html='',num=0
if(q)docs.forEach((lines,n)=>lines.forEach((x,i)=>{
let t=plain(x),at=t.toLowerCase().indexOf(q.toLowerCase())
if(at<0)return
num++
let a=Math.max(0,at-28),b=Math.min(t.length,at+q.length+48)
html+='<a class="row hit" href="#'+cleanPath(n,n>2&&!i?1:i)+'"><span>'+nameOf(n)+'　/　第 '+(n<2?readingIds(n).indexOf(i)+1:i+1)+' 段</span><p>'+(a?'…':'')+safe(t.slice(a,at))+'<mark>'+safe(t.slice(at,at+q.length))+'</mark>'+safe(t.slice(at+q.length,b))+(b<t.length?'…':'')+'</p></a>'
}))
$('#hits').innerHTML='<div class="result sub" role="status">'+(q?(num?'找到 '+num+' 段相关内容':'没有匹配的段落，试试更短的关键词。'):'输入关键词，或选择上方词条。')+'</div>'+html
}
function currentPart(){
let n=+active.split('/')[1],i=n>2?1:0
for(let el of document.querySelectorAll('article [id^="part"]')){
 if(el.getBoundingClientRect().bottom>164){i=+el.id.slice(4);break}
 i=+el.id.slice(4)
}
return {n,i}
}
function remember(){
if(!active.startsWith('read/'))return
let {n,i}=currentPart(),p=parseInt($('output[aria-label]').textContent)||0
recent=[{n,i,p},...recent.filter(x=>x.n!==n)].slice(0,6)
pref('recent',JSON.stringify(recent))
}
function savedState(){
if(!active.startsWith('read/'))return
let {n,i}=currentPart(),on=marks.some(m=>m.n===n&&m.i===i)
let b=$('#save');b.textContent=on?'已标记':'书签';b.setAttribute('aria-pressed',String(on));b.title=on?'移除本段书签':'标记当前段落'
}
function toggleMark(n,i){
let at=marks.findIndex(m=>m.n===n&&m.i===i)
if(at<0)marks.unshift({n,i});else marks.splice(at,1)
pref('marks',JSON.stringify(marks));toast(pref('marks')!==JSON.stringify(marks)?'浏览器未允许保存，书签仅在本次打开时有效':at<0?'已添加段落书签':'已移除书签')
if(active==='saved')$('#marked').innerHTML=marked();else savedState()
}
function marked(){return marks.length?marks.map(({n,i})=>'<div class="saved"><a class="row hit" href="#'+cleanPath(n,i)+'"><span>'+nameOf(n)+'　/　第 '+(n<2?readingIds(n).indexOf(i)+1:i+1)+' 段</span><p>'+safe(plain(docs[n][i]).slice(0,75))+'</p></a><button class="btn" data-remove="'+n+'/'+i+'">移除</button></div>').join(''):'<p class="notice">阅读时点击「书签」，就能在这里找到标记的段落。</p>'}
function library(){return heading('Reading list','我的书架')+section('Bookmarks','书签')+'<div id="marked">'+marked()+'</div>'+section('History','最近阅读')+(recent.length?recent.map(r=>resume(r.n)).join(''):'<p class="notice">读过的故事和档案会出现在这里。</p>')+'<p class="sub">书签、阅读进度与偏好仅保存在当前浏览器中。</p>'}
function bottom(){return '<footer class="endnav"><span class="en">INK ARCHIVE　 /　 墨间</span><div class="actions">'+btn('home','首页')+btn('search','全文搜索')+btn('saved','我的书架')+'<button class="btn" data-top="1">回到顶部 ↑</button></div></footer>'}
document.addEventListener('input',e=>{if(e.target.id==='searchInput'){query=e.target.value;results()}})
document.addEventListener('submit',e=>{if(e.target.id==='findForm'){e.preventDefault();query=$('#searchInput').value;results()}})
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.id==='reload')location.reload();if(b.id==='save'){let {n,i}=currentPart();toggleMark(n,i)}
if(b.dataset.remove)toggleMark(...b.dataset.remove.split('/').map(Number))
if(b.dataset.term){query=b.dataset.term;$('#searchInput').value=query;results()}
if(b.dataset.top)scrollTo(0,0)
})
addEventListener('pagehide',remember)

const releases=[
['1.3.2','2026.12.26','墨何体重设定修订','墨何兽人形态体重调整为150公斤，人形调整为110公斤。两种形态的身高保持不变。'],
['1.3.1','2026.12.26','人物概览精简','墨何与墨鱼的概览保留身份和人物介绍。各形态的身高、体重可在完整档案的第二节查阅。'],
['1.3.0','2026.12.26','人物档案重排，阅读分两种模式','人物档案按身份、外形、性情、生活与经历重新编排。查设定时可从章节索引跳转，小说采用更宽松的行距与段首缩进。原有段落链接和书签继续可用。'],
['1.2.2','2026.12.26','年表与移动端阅读修订','共同年表改为独立事件列表，世界规则不再混入历史事件；去除公开档案里的创作过程备注，并改善移动端辅助文字的可读性。'],
['1.2.1','2026.12.26','统一版本编号','首页、分类目录和历次公告统一采用三段式版本号。日常修订递增末位，新增功能递增中间一位。'],
['1.2.0','2026.12.26','更新公告栏上线','首页和分类目录新增公告栏，集中说明墨间的内容更新和阅读功能变化。'],
['1.1.3','2026.12.26','人物与世界设定整理至第 150 问','墨何的档案补充了南方口音、淡红虹膜与黑色横瞳、画室日常和家用开销。墨鱼的档案补充了近身格斗、读心界限和两人的相处习惯。世界观补全了深海记忆海洋馆与记忆生物的规则。'],
['1.1.2','2026.12.26','站点安全与加载优化','加强站点访问防护，改为打开文章时再加载正文，减少首页需要下载的内容。'],
['1.1.1','2026.12.26','短篇《半尺》上线','故事集收录了一篇老宅日常。老墨决定今晚坐远一点，看看小墨会不会主动过来抱他。'],
['1.1.0','2026.12.26','首页改为分类浏览','按人物设定、世界与年表、故事集整理入口，方便从首页查找文章。'],
['1.0.3','2026.12.25','调整庭院地图','固定地图外圈，扩大等高线范围。拖动和缩放时，只有圈内的地形跟着移动。'],
['1.0.2','2026.12.25','调整首页布局','重新安排首页的庭院地图、人物档案和阅读入口。'],
['1.0.1','2026.12.25','整理站内文稿','将人物、年表与故事分篇整理，统一目录和正文的管理方式。'],
['1.0.0','2026.12.25','墨间上线','墨何与墨鱼的线上阅读空间开放。']
]
function notice(){return '<a class="bulletin" href="#updates"><strong>更新记录</strong><span class="num">V'+releases[0][0]+'</span><span>'+safe(releases[0][2])+'</span><small>查看公告 ↗</small></a>'}
function updates(){return heading('Updates','更新记录')+releases.map(([v,date,title,body])=>'<section class="release"><span class="num">V'+v+'</span><time>'+date+'</time><h2>'+safe(title)+'</h2><p>'+safe(body)+'</p></section>').join('')}
function home(){
return '<div class="command"><span class="en">// COURTYARD</span><h1>墨何与墨鱼</h1><div class="hatch"></div>'+btn('files','分类目录　↗')+'</div>'+categories()+notice()+
'<div class="dashboard"><div class="side"><a class="poster" href="#people"><img src="'+art+'" alt="墨何着衣设定图"><span class="en">INKWU</span><strong>墨何　↗</strong></a>'+board('Characters','人物档案',row('people',1,'墨何','INKWU')+row('orca',2,'墨鱼','INKORCA'))+
board('Timeline','共同年表','<div class="summary">约 <strong class="num">2,000</strong> 年</div>'+btn('world','查看年表　→','primary'))+'</div>'+
'<div class="atlas"><div class="dial" tabindex="0" aria-label="庭院地图"><svg class="bezel" viewBox="0 0 700 700" aria-hidden="true"><circle class="ring" cx="350" cy="350" r="328" pathLength="100" stroke-dasharray="19 1 8 1 29 1 12 1 27 1"/><circle class="ring" cx="350" cy="350" r="343" pathLength="360" stroke-dasharray=".22 1.78"/></svg><div class="viewport"><div class="pan">'+$('#map').innerHTML+'<a class="route" href="#read/2/7"><span class="en">Courtyard</span>庭院 ↗</a>'+btn('read/0/34','自然保护区','point north')+btn('read/1/37','记忆深处','point east')+btn('read/1/32','深海','point west')+'</div></div></div><div class="mapbar"><button class="btn" data-zoom="-" aria-label="缩小">−</button><output id="zoomVal">100%</output><button class="btn" data-zoom="+" aria-label="放大">＋</button><button class="btn" data-zoom="0">复位</button></div><small>滚轮或双指缩放，拖动探索周边</small></div>'+
'<div class="side">'+board('World','世界观',row('read/2',1,'世界规则')+row('read/0/8',2,'妖灵会馆')+row('read/1/27',3,'水墨矩阵'))+
board('Memory','记忆主线',row('read/1/44',1,'首次幼年化')+row('read/2/16',2,'近一两年')+row('read/1/48',3,'两人的心意'))+'</div></div>'
}
const sections=[['people','人物设定','CHARACTERS','身份、外貌与能力'],['world','世界与年表','WORLD','世界规则与历史事件'],['stories','故事集','FICTION','往事与日常短篇']]
function groups(key){return catalog.filter(c=>c.alternateOf==null&&(c.category||(c.id<2?'people':c.id===2?'world':'stories'))===key)}
function categories(){return '<div class="categories">'+sections.map(([key,title,en,desc],i)=>'<a class="category btn" href="#'+(key==='stories'?key:'group/'+key)+'"><span class="en">0'+(i+1)+' / '+en+'</span><strong>'+title+' <b>↗</b></strong><span>'+desc+' ｜ '+groups(key).length+(key==='stories'?' 篇':' 份')+'</span></a>').join('')+'</div>'}
function directory(key){
 const [,title,en]=sections.find(x=>x[0]===key)
 return heading(en,title)+groups(key).map((c,i)=>row(c.id===0?'people':c.id===1?'orca':'read/'+c.id,i+1,c.title,catalog[c.id].chapters+' 章')).join('')+(key==='world'?section('Explore','按主题查阅')+row('read/2/0',1,'世界规则')+row('read/2/7',2,'灵质空间')+row('world',3,'共同年表')+row('read/2/16',4,'记忆主线'):'')
}
function people(n){
return heading('Character files','人物档案','<div class="tabs">'+['墨何','墨鱼'].map((s,i)=>'<a class="choice" '+(i===n?'aria-current="page"':'')+' href="#'+(i?'orca':'people')+'">'+s+'</a>').join('')+'</div>')+
'<div class="feature">'+(n?'<div class="verse">纸上千重浪<br>人间一盏茶</div>':'<img class="art" src="'+art+'" alt="墨何的着衣兽人形态">')+
'<div><span class="en">// '+keys[n]+'</span><h2 class="character-title">'+titles[n]+'</h2>'+tri+'<p>'+safe(docs[n][1]).replaceAll('*','').replaceAll(' · ',' / ')+'</p><p class="portrait-note">'+safe(docs[n][2])+'</p><div class="actions">'+btn('read/'+n,'阅读完整档案　↗','primary')+btn('toc/'+n,'章节目录')+'</div></div></div>'
}
function toc(n){return heading(keys[n],titles[n],btn('read/'+n,'从头阅读'))+chapters(n).map((i,k)=>row('read/'+n+'/'+i,k+1,safe(chapterName(docs[n][i])))).join('')}
function reader(n,part){
const back=previous&&previous!==active?previous:n<2?n?'orca':'people':n===2?'world':'stories'
return '<div class="reader '+(n<3?'reference':'fiction')+'"><div class="readbar"><button class="btn" id="back" data-to="'+back+'">← 返回</button><button id="save" class="btn" aria-pressed="false">书签</button>'+ (n<3?btn('toc/'+n,'目录'):'')+'<output aria-label="阅读进度"></output><button class="btn" aria-label="减小字号" data-delta="-1">A−</button><button class="btn" aria-label="增大字号" data-delta="1">A＋</button></div><article><span class="en">// '+keys[n]+'</span><h1>'+titles[n]+'</h1>'+tri+'<small>'+count(n)+(n>2?'　│　'+version(n):'')+'</small>'+([3,5].includes(n)?'<div class="articleNav">'+btn('read/'+(n===3?5:3),'切换至'+version(n===3?5:3)+'　↗')+'</div>':'')+
topicIndex(n)+readingIds(n).map(i=>{const x=docs[n][i];if(n>2&&!i)return '';if(x.startsWith('#'))return '<h2 id="part'+i+'">'+safe(x.replace(/^#+ /,''))+'</h2>';return '<p '+(n===4&&i===1?'class="caption" ':'')+'id="part'+i+'">'+x.replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')+'</p>'}).join('')+'</article><div class="actions">'+btn('read/'+nextDoc(n),'接着读 / '+titles[nextDoc(n)],'primary')+btn('files','全部档案')+'</div></div>'
}
function settings(){return heading('Settings','阅读设置')+
'<div class="settings line"><h2>外观</h2><div class="tabs"><button class="choice" data-mode="light">浅色</button><button class="choice" data-mode="dark">深色</button></div></div>'+
'<div class="settings line"><h2>正文字号</h2><div class="tabs"><button class="btn" data-delta="-1" aria-label="减小字号">A−</button><output class="sizeval"></output><button class="btn" data-delta="1" aria-label="增大字号">A＋</button><button data-size="18" class="choice">默认</button></div></div>'+
'<div class="reader"><p>'+safe(catalog[4].excerpt)+'</p></div><div class="heading"><span class="en">// ABOUT</span><h2>关于墨间</h2></div><p>墨何与墨鱼的《罗小黑战记》同人档案。人物页可用左右方向键切换角色。按 Esc 返回上一级。</p><div class="actions">'+btn('home','返回首页')+btn('files','全部档案')+'</div>'}
function progress(){let o=$('output[aria-label]'),p=o?Math.min(100,Math.max(0,Math.round(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100))):0;$('#meter').style.width=p+'%';if(o)o.textContent=p+'%'}
function valid(s){
 if(/^(home|updates|group\/(people|world)|people|orca|world|stories|files|settings|search|saved|toc\/[012])$/.test(s))return s
 const m=/^read\/(0|[1-9]\d{0,5})(?:\/(0|[1-9]\d{0,6}))?$/.exec(s)
 return m&&catalog[m[1]]&&(m[2]===undefined||+m[2]<catalog[m[1]].length)?s:'home'
}
function wireMap(){
 const d=$('.dial'),layer=$('.pan');if(!d||!layer)return
 const points=new Map();let z=1,x=0,y=0,moved=false,start
 const pos=e=>{let r=d.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function render(){let w=d.clientWidth,low=w*(.96-1.5*z),high=w*(.5*z+.04);x=Math.min(high,Math.max(low,x));y=Math.min(high,Math.max(low,y));layer.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';layer.style.setProperty('--inv',1/z);$('#zoomVal').textContent=Math.round(z*100)+'%'}
 function zoom(f,a=d.clientWidth/2,b=a){let next=Math.min(5,Math.max(1,z*f));x=a-(a-x)*next/z;y=b-(b-y)*next/z;z=next;render()}
 d.onwheel=e=>{if((z===1&&e.deltaY>0)||(z===5&&e.deltaY<0))return;e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode?.04:.0016)),...pos(e))}
 function measure(){let [a,b=a]=points.values();return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
 d.ondragstart=e=>e.preventDefault();d.onpointerdown=e=>{if(e.button!==0)return;if(!points.size){moved=false;start=pos(e)}points.set(e.pointerId,pos(e));if(points.size>1)moved=true;e.target.setPointerCapture(e.pointerId);d.classList.add('drag')}
 d.onpointermove=e=>{if(!points.has(e.pointerId))return;let [a,b,l]=measure(),p=pos(e);if(!moved&&Math.hypot(p[0]-start[0],p[1]-start[1])<5)return;moved=true;points.set(e.pointerId,p);let [c,f,k]=measure();x+=c-a;y+=f-b;zoom(l&&k?k/l:1,c,f)}
 d.onpointerup=d.onpointercancel=d.onlostpointercapture=e=>{points.delete(e.pointerId);if(!points.size)d.classList.remove('drag')}
 d.addEventListener('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopPropagation()}},true)
 d.ondblclick=e=>{if(!e.target.closest('a'))zoom(z>=5?.2:1.5,...pos(e))}
 if(typeof ResizeObserver!=='undefined'){window.inkObserver?.disconnect();window.inkObserver=new ResizeObserver(render);window.inkObserver.observe(d)}const act=v=>{if(v==='0'){x=y=0;z=1;render()}else zoom(v==='+'?1.25:.8)}
 document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>act(b.dataset.zoom))
 d.onkeydown=e=>{if(['+','-','=','0'].includes(e.key))act(e.key==='='?'+':e.key);else if(e.key.startsWith('Arrow')){x+=e.key==='ArrowLeft'?35:e.key==='ArrowRight'?-35:0;y+=e.key==='ArrowUp'?35:e.key==='ArrowDown'?-35:0;render()}else return;e.preventDefault()}
 render()
}
async function draw(restore){
 const seq=++requestSeq,path=valid(location.hash.slice(1)),[screen,index]=path.split('/')
 const ids=['read','toc'].includes(screen)?[+index]:screen==='world'?[2]:screen==='people'?[0]:screen==='orca'?[1]:screen==='saved'?[...new Set(marks.map(m=>m.n))]:[]
 if(ids.some(n=>!docs[n])){
 active='';view.className='';view.textContent='载入中…'
 try{await Promise.all(ids.map(loadDoc))}catch{
 if(seq===requestSeq)view.innerHTML='<p class="notice">内容暂时无法加载，请稍后刷新。</p><button class="btn" id="reload">刷新</button>'+btn('home','首页')
 return}
 if(seq!==requestSeq||path!==valid(location.hash.slice(1)))return
 }
let route=valid(location.hash.slice(1));previous=active;active=route
let [key,id,part]=route.split('/'),n=Number(id),tab=key==='group'?id:key==='orca'?'people':key==='read'||key==='toc'?n<2?'people':n===2?'world':'stories':key
$('nav').innerHTML=nav.map(([k,s,en])=>'<a class="nav" href="#'+k+'" '+(k===tab?'aria-current="page"':'')+'><span class="en">'+en+'</span>'+s+'</a>').join('')
view.dataset.page=key;document.querySelectorAll(".tools a").forEach(a=>{a.classList.toggle("active",a.hash==="#"+key);if(a.hash==="#"+key)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});view.className="";void view.offsetWidth;let text
switch(key){case 'updates':text=updates();break;case 'home':text=home();break;case 'people':case 'orca':text=people(+('orca'===key));break;case 'read':text=reader(n,part);break;case 'toc':text=toc(n);break;case 'world':text=timeline();break;case 'search':text=searchPage();break;case 'saved':text=library();break;case 'group':text=directory(id);break;case 'files':text=heading('Library','分类目录')+categories()+notice()+sections.map(([k,t,en])=>section(en,t)+groups(k).map((c,i)=>row('read/'+c.id,i+1,c.title,count(c.id))+catalog.filter(v=>v.alternateOf===c.id).map(v=>btn('read/'+v.id,v.title+' / '+v.version)).join('')).join('')).join('');break;case 'stories':text=heading('Stories','故事集','<small>'+primaryStories.length+' 篇故事 / '+allStories.length+' 份稿件</small>')+stories()+section('Reading history','继续阅读')+(allStories.map(n=>resume(n)).join('')||'<p class="sub">打开一篇故事，下次可以从上次读到的位置继续。</p>');break;case 'settings':text=settings()}
view.innerHTML=['home','orca','people','read'].includes(key)?text:'<div class="list">'+text+'</div>'
if(key!=='home')window.inkObserver?.disconnect();if(key!=='read')view.innerHTML+=bottom();if(key==='home')wireMap();if(key==='search'){results();if(!restore)$('#searchInput').focus({preventScroll:true})}document.title=(key==='read'?nameOf(n):$('h1').textContent)+' / 墨间';apply();if(key!=='search')view.focus({preventScroll:true});let el=part&&$('#part'+part);scrollTo(0,restore&&positions[route]!=null?positions[route]:el?el.getBoundingClientRect().top+scrollY-166:0);if(el&&previous==='search')el.classList.add('found');progress();if(key==='read'){savedState();remember()}
}
history.scrollRestoration="manual"
let stack=[]
function change(restore=false){
clearTimeout(rememberTimer);remember();positions[active]=scrollY;clearTimeout(pending)
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return draw(restore)
view.classList.add('leave');pending=setTimeout(()=>draw(restore),195)
}
function go(to){
if(view.classList.contains("leave"))return;
if(to===active){scrollTo(0,0);return}
stack.push(active);history.pushState({},'','#'+to);change()
}
function back(){if(view.classList.contains("leave"))return;if(stack.length)history.back();else go($('#back')?.dataset.to||'home')}
addEventListener('popstate',()=>{if(stack.at(-1)===valid(location.hash.slice(1)))stack.pop();change(true)})
document.addEventListener('click',e=>{let el=e.target.closest('button,a');if(!el||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
if(el.tagName==='A'){e.preventDefault();go(valid(el.hash.slice(1)))}else if(el.id==='back')back();else if(el.dataset.mode)theme(el.dataset.mode);else if(el.dataset.delta)size(fs+Number(el.dataset.delta));else if(el.dataset.size)size(Number(el.dataset.size))})
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();go('search');return}if(e.key==='Escape'&&active!=='home')back();else if(['people','orca'].includes(active)&&['ArrowLeft','ArrowRight'].includes(e.key))go(active==='people'?'orca':'people')})
addEventListener('scroll',()=>{progress();if(active.startsWith('read/')){clearTimeout(rememberTimer);rememberTimer=setTimeout(()=>{savedState();remember()},160)}},{passive:true});addEventListener('resize',progress);draw(false)
