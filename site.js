const $ = s => document.querySelector(s)
const $$ = s => Array.from(document.querySelectorAll(s))
const nodes = $$('[data-zh]').map(e=>[e,e.innerHTML])
let cn=false
function language(zh){
  cn=zh
  document.documentElement.lang=zh?'zh-CN':'en'
  for(const [el,english] of nodes){
    if(zh) el.textContent=el.dataset.zh
    else el.innerHTML=english
  }
  $('#language span').textContent=zh?'English':'中文'
  $('#menu').setAttribute('aria-label',zh?'菜单':'Menu')
  $('#navigation').setAttribute('aria-label',zh?'主导航':'Main')
  const txt=zh?'搜索论文':'Search publications'
  $('#query').placeholder=txt
  $('#query').setAttribute('aria-label',txt)
  $('#copyEmail').title=zh?'复制邮箱地址':'Copy email address'
  $('#copyEmail').setAttribute('aria-label',$('#copyEmail').title)
  filter()
  highlight()
}
function menu(open){
  $('#navigation').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>menu($('#menu').getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#menu').getAttribute('aria-expanded')==='true')$('#menu').focus();menu(false)}})
$('#language').onclick=()=>{language(!cn);try{localStorage.setItem('language',cn?'zh':'en')}catch{}}
const anchors=$$('nav a')
function highlight(){
 const i=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<150).pop()||anchors[0]
 for(const a of anchors){a.classList.toggle('active',i===a);if(i===a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
window.addEventListener('scroll',highlight,{passive:true})
window.addEventListener('resize',highlight)
const pubs=$$('#publications article')
const titles=pubs.map(a=>(a.querySelector('h3').textContent+' '+a.querySelector('p').textContent+' '+a.querySelector('.venue').textContent+' '+a.querySelector('.expanded').textContent+' '+a.querySelector('.expanded').dataset.zh+' 贾思睿').toLowerCase())
function filter(){
 const terms=$('#query').value.trim().toLowerCase().split(/\s+/)
 pubs.forEach((el,i)=>el.hidden=!terms.every(word=>titles[i].includes(word)))
 $('#empty').hidden=pubs.some(p=>!p.hidden)
}
$('#query').addEventListener('input',filter)
function resetSearch(){if(pubs.some(a=>'#'+a.id===location.hash)){$('#query').value='';filter();$(location.hash).scrollIntoView()}}
window.addEventListener('hashchange',resetSearch)
$$('.timeline a').forEach(a=>a.addEventListener('click',()=>{$('#query').value='';filter()}))
$$('.links button').forEach(btn=>btn.onclick=()=>{
 const box=document.getElementById(btn.getAttribute('aria-controls'))
 box.hidden=!box.hidden
 btn.setAttribute('aria-expanded',String(!box.hidden))
})
async function copy(str,status){
 let ok=false
 try{await navigator.clipboard.writeText(str);ok=true}catch{
 const t=document.createElement('textarea');t.value=str;t.style.position='fixed';t.style.left='-1000px';document.body.append(t);t.select()
 try{ok=document.execCommand('copy')}catch{}t.remove()
 }
 status.textContent=ok?(cn?'已复制':'Copied'):(cn?'请手动复制':'Select text to copy')
 clearTimeout(status.timer);status.timer=setTimeout(()=>status.textContent='',2200)
}
$('#copyEmail').onclick=()=>copy('jiasr2024@lzu.edu.cn',$('#message'))
$('#copyBib').onclick=()=>copy($('#bib pre').textContent,$('#bib span'))
let saved=false
try{saved=localStorage.getItem('language')==='zh'}catch{}
language(saved)
