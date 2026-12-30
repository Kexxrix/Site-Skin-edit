'use strict';
function savedPosts(){
 try {
  const posts=JSON.parse(localStorage.getItem('wog-graphite-posts')||'[]');
  if(Array.isArray(posts))return posts.filter(p=>p && ['title','body','date'].every(k=>typeof p[k]==='string'));
 } catch {}
 return [];
}
function writePost(onSave){
 message('글쓰기','이 브라우저에 저장됩니다.',box=>{
   const form=document.createElement('form'),subject=document.createElement('input'),content=document.createElement('textarea'),submit=document.createElement('button');
   for(const [name,input,limit] of [['제목',subject,100],['내용',content,5000]]){const label=document.createElement('label');label.textContent=name;input.required=true;input.maxLength=limit;label.append(input);form.append(label)}
   content.rows=5;submit.textContent='저장';form.append(submit);box.append(form);
   form.onsubmit=e=>{e.preventDefault();if(!subject.value.trim()||!content.value.trim())return;const post={title:subject.value.trim(),body:content.value.trim(),date:new Date().toLocaleDateString('sv-SE')};
     try{localStorage.setItem('wog-graphite-posts',JSON.stringify([...savedPosts(),post]))}catch{message('저장 실패','브라우저 저장 공간을 사용할 수 없습니다.');return}
     onSave(post);dialog.close()};
 });
}
function setupLists(directory,initial){
const board=page==='board',list=first(board?'SCROLL · 게시글 목록':'SCROLL · 경기결과 목록');
const sourceRows=[...list.children].filter(el=>el.dataset.name);
if(servicePage){
 setupServices(servicePage,initial);
}else if(primarySkin){
 setupDirectory(board,sourceRows,directory);
}else{
const pageBar=first('페이지 1–10'),pageButtons=pageBar?[...pageBar.children].filter(el=>el.dataset.name):[];
const params=new URLSearchParams(location.search);
const boardCount=board&&graphiteLayout?first('검색 및 게시글 수').querySelector(':scope > div:last-child p'):null;
const boardTotal=boardCount?.textContent;
let number=1,kind='승무패',titleQuery='';
function titleOf(row){return row.dataset.subject||nameOf(row).replace(/^고정 공지 · /,'')}
function drawList(){
 let top=0,count=0;
 for(const row of [...list.children].filter(el=>el.dataset.name)){
  const match=board?(!params.has('notices')||nameOf(row).startsWith('고정 공지'))&&titleOf(row).toLowerCase().includes(titleQuery.toLowerCase()):kind==='승무패';
  if(match)count++;
  const fits=number===1&&match;
  row.hidden=!fits;if(fits)top+=row.offsetHeight
 }
 if(boardCount)boardCount.textContent=titleQuery?'검색 결과 '+count+'건':params.has('notices')?'공지사항 '+count+'건':boardTotal;
 empty(list,!top?(titleQuery?'검색 결과가 없습니다.':'이 페이지에 표시할 '+(board?'게시글':'경기결과')+'가 없습니다.'):'');list.scrollTop=0;
 for(const btn of pageButtons){if(/^\d/.test(nameOf(btn))){btn.classList.toggle('page-on',parseInt(nameOf(btn))===number);btn.setAttribute('aria-current',parseInt(nameOf(btn))===number?'page':'false')}}
}
for(const btn of pageButtons)control(btn,()=>{
 const n=nameOf(btn);number=/^\d/.test(n)?parseInt(n):Math.min(10,Math.max(1,number+(n==='다음'?1:-1)));drawList()
},nameOf(btn));
function openPost(row,body){
 const meta=paragraphs(row);message(titleOf(row),[meta.slice(-2).join(' · '),body||'이 게시글은 목록 정보만 제공됩니다.'].join('\n\n'));
}
if(board){
 for(const row of sourceRows){const parts=paragraphs(row);row.dataset.subject=nameOf(row).startsWith('고정 공지')?nameOf(row).replace(/^고정 공지 · /,''):parts[1];control(row,()=>openPost(row),titleOf(row))}
 const search=inputFor(first('제목 검색'),'게시글 제목 검색','제목 검색');search.type='search';search.addEventListener('input',()=>{titleQuery=search.value.trim();number=1;drawList()});
 const sample=sourceRows.find(el=>nameOf(el).startsWith('게시글 ·'));
 const posts=savedPosts();
 function insertPost(post){
  const row=sample.cloneNode(true);row.classList.remove('wog-control');row.hidden=false;row.dataset.name='로컬 게시글';row.dataset.subject=post.title;
  all('[data-node-id]',row).forEach(n=>n.removeAttribute('data-node-id'));row.removeAttribute('data-node-id');
  const text=all('p',row);text[0].textContent='로컬';text[1].textContent=post.title;text.at(-2).textContent='내 글';text.at(-1).textContent=post.date;
  for(const badge of all('[data-name$="배지"]',row))badge.hidden=true;
  const firstPost=[...list.children].find(el=>/^(게시글 ·|로컬 게시글)/.test(nameOf(el)));list.insertBefore(row,firstPost||null);control(row,()=>openPost(row,post.body),post.title);
 }
 posts.forEach(insertPost);
 control(first('글쓰기 버튼'),()=>writePost(post=>{
     insertPost(post);search.value=titleQuery='';number=1;params.delete('notices');drawList();
 }));
}else{
 const tabs=[...first('경기결과 유형').children].filter(el=>el.dataset.name);
 tabs.forEach(tab=>control(tab,()=>{active(tabs,tab);kind=nameOf(tab).split(' · ')[0];number=1;drawList()}));
 sourceRows.forEach(row=>control(row,()=>message(nameOf(row),paragraphs(row).join(' · ')),nameOf(row)+' 경기결과'));
}
drawList();
}
syncSlip();
}
if(!primarySkin)setupLists();
