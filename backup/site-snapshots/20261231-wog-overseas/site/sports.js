'use strict';
let query;
const leagueSport=league=>{
  if(/KBL|NBA|NBB|Superleague Women/i.test(league))return '농구';
  if(/KBO|MLB|LVBP|LMP/i.test(league))return '야구';
  if(/V리그/.test(league))return '배구';
  if(/MHL|VHL|AHL|NHL|Ice Hockey/i.test(league))return '아이스하키';
  return '축구';
};
function domestic(){
 const list=first('리그별 경기 목록 · 전체'),groups=[...list.children],fixtures=new Map();
 for(const group of groups){
   const headings=paragraphs(first('리그 구분',group));
   for(const card of [...group.children].filter(el=>nameOf(el).includes(' vs '))){
     const league=words(all(':scope > div > p',card)[1]);
     fixtures.set(card.dataset.nodeId,{name:nameOf(card),league,group:headings.find(h=>h.includes(league))||league});
   }
 }
 const tabs=[...first('종목 필터').children].filter(el=>/^(전체 · 선택|축구|농구|야구|배구|아이스하키)$/.test(nameOf(el)));
 const search=query.get('q')?.trim().toLocaleLowerCase()||'';
 function filter(sport,league='',match=''){
   const grouped=sport==='전체'&&!search&&!league;
   list.classList.toggle('fixture-results',!grouped);
   let total=0;
   for(const group of groups){
     let count=0;
     for(const card of group.children){
       const fixture=fixtures.get(card.dataset.nodeId);
       if(!fixture)continue;
       const matchesSport=sport==='전체'||leagueSport(fixture.league)===sport;
       const matchesSearch=!search||(fixture.name+' '+fixture.group).toLocaleLowerCase().includes(search);
       const matchesLeague=!league||fixture.league===league;
       card.hidden=!(matchesSport&&matchesSearch&&matchesLeague&&(!match||card.dataset.nodeId===match));
       if(!card.hidden)count++;
     }
     group.hidden=!count;
     first('리그 구분',group).hidden=!grouped;
     total+=count;
   }
   const scroller=list.parentElement;
   scroller.scrollTop=0;
   empty(scroller,total?'':'조건에 맞는 경기가 없습니다.');
   document.fonts.ready.then(fitTeamNames);
 }
 for(const group of groups){
   for(const card of [...group.children].filter(c=>fixtures.has(c.dataset.nodeId))){
     for(const el of [...card.children].filter(e=>/ · [\d.]+$/.test(nameOf(e)))){
       const [label,value]=nameOf(el).split(' · '),market=el.offsetTop;
       bindOdds(el,()=>({match:nameOf(card),label,odd:Number(value),group:nameOf(card)+'|'+market,key:ticketNodeId(card)+'|'+ticketNodeId(el)}));
     }
   }
 }
 const league=graphiteLayout&&query.get('league');
 const choose=(tab,league='',match='')=>{active(tabs,tab);filter(nameOf(tab).split(' · ')[0],league,match)};
 for(const tab of tabs)control(tab,()=>{
   if(league&&query.has('league')){
     query.delete('league');query.delete('match');
     history.replaceState(history.state,'',location.pathname+(query.size?'?'+query:'')+location.hash);
     all('.g-league[aria-current],.g-popular-match[aria-current]').forEach(el=>el.removeAttribute('aria-current'));
   }
   choose(tab);
 });
 if(league)choose(tabs.find(t=>nameOf(t)===leagueSport(league))||tabs[0],league,query.get('match'));
 else if(query.has('sport'))choose(tabs.find(t=>nameOf(t)===query.get('sport'))||tabs[0]);else if(search)filter('전체');
}
function european(){
 const leagueList=first('SCROLL · leagueList'),sections=named('leagueSection',leagueList),events=named('eventCard',leagueList),detail=first('detailPanel'),head=first('headerTop');
 const tabs=named('sportTab'),markets=named('marketGroup',detail),marketList=first('SCROLL · marketList'),detailTabs=named('detailTab',detail);
 const selectedTitle=first('title',head),initialTitle=selectedTitle.innerHTML,initialDate=words(first('startTime',head));
 const mainTeams=e=>named('teamName',e).map(words).join(' vs ');
 const titleFor=btn=>words(first('oddsLabel',btn)),priceFor=btn=>Number(words(first('oddsValue',btn))),groupFor=btn=>nameOf(btn.closest('[data-name="marketGroup"]'))?words(first('marketGroupHeader',btn.closest('[data-name="marketGroup"]'))):words(first('marketTitle',btn.closest('[data-name="marketRow"]'))) || '승무패';
 let selected=events[0],marketType='전체';
 function typeOf(title){return /핸디캡/.test(title)?'핸디캡':/언더|오버/.test(title)?'언더/오버':/승무패/.test(title)?'승무패':'기타'}
 function refreshMarkets(){
  let top=10,n=0;for(const group of markets){const type=typeOf(words(first('marketGroupHeader',group)));group.hidden=selected!==events[0]||(marketType!=='전체'&&type!==marketType);if(group.hidden)continue;group.style.top=top+'px';top+=group.offsetHeight+8;n++}
  const custom=marketList.querySelector('.match-markets');if(custom){for(const row of custom.children){const type=row.dataset.type;row.hidden=marketType!=='전체'&&type!==marketType;if(!row.hidden)n++}}
  empty(marketList,!n?'이 유형의 배당이 없습니다.':'');marketList.scrollTop=0;
 }
 function openMatch(event){
  selected=event;marketList.querySelector('.match-markets')?.remove();const match=mainTeams(event);
  if(event===events[0])selectedTitle.innerHTML=initialTitle;
  else{const title=document.createElement('p');title.className='updated-title';title.textContent=match;selectedTitle.replaceChildren(title);selectedTitle.style.width='465px'}
  first('startTime',head).querySelector('p').textContent=words(first('startTime',event))||initialDate;
  if(event!==events[0]){const content=document.createElement('div');content.className='match-markets';
   named('marketRow',event).forEach((row,i)=>{const part=document.createElement('section'),h=document.createElement('h3'),kind=['승무패','핸디캡','언더/오버'][i]||'기타';
    h.textContent=words(first('marketTitle',row))||kind;part.dataset.type=kind;part.append(h);
    for(const source of named('oddsButton',row)){const b=document.createElement('button');b.textContent=titleFor(source)+'  '+priceFor(source).toFixed(2);b.onclick=()=>{source.click();b.setAttribute('aria-pressed',source.dataset.picked)};part.append(b)}
    content.append(part)});marketList.append(content)}
  refreshMarkets();syncSlip();
 }
 for(const e of events){for(const el of named('oddsButton',e))bindOdds(el,()=>({match:mainTeams(e),label:titleFor(el),odd:priceFor(el),key:ticketNodeId(el),group:mainTeams(e)+'|'+ticketNodeId(el.closest('[data-name="marketRow"]'))}));control(first('marketOpenButton',e),()=>openMatch(e),mainTeams(e)+' 상세');control(first('scoreRow',e),()=>openMatch(e),mainTeams(e)+' 상세')}
 for(const group of markets){const header=first('marketGroupHeader',group),rows=first('marketRows',group);
   if(rows){const h=group.offsetHeight;control(header,()=>{rows.hidden=!rows.hidden;group.style.height=rows.hidden?'36px':h+'px';header.setAttribute('aria-expanded',String(!rows.hidden));refreshMarkets()},words(header));header.setAttribute('aria-expanded','true')}
   for(const el of named('oddsButton',group))bindOdds(el,()=>({match:mainTeams(events[0]),label:titleFor(el),odd:priceFor(el),key:ticketNodeId(el),group:mainTeams(events[0])+'|'+groupFor(el)+'|'+ticketNodeId(el.closest('[data-name="marketRow"]'))}));
 }
 for(const tab of detailTabs)control(tab,()=>{active(detailTabs,tab);marketType=words(tab);first('Selected tab underline',detail)?.setAttribute('hidden','');refreshMarkets()});
 function filter(sport){
  document.fonts.ready.then(fitTeamNames);
  const term=query.get('q')?.toLowerCase()||'';let top=10;
  for(const section of sections){section.hidden=(sport!=='전체'&&sport!=='아이스하키')||(term&&!words(section).toLowerCase().includes(term));if(!section.hidden){section.style.top=top+'px';top+=section.offsetHeight}}
  empty(leagueList,top===10?'조건에 맞는 해외형 경기가 없습니다.':'');leagueList.scrollTop=0;
  const panel=detail.parentElement;panel.classList.toggle('no-match',top===10);empty(panel,top===10?'표시할 경기가 없습니다.':'');
  if(top>10&&selected.closest('[data-name="leagueSection"]').hidden)openMatch(first('eventCard',sections.find(x=>!x.hidden)));
 }
 for(const tab of tabs)control(tab,()=>{active(tabs,tab);filter(words(first('sportTabLabel',tab)))});
 if(query.has('q'))filter('전체');
}
// Measure after the Korean and Latin fonts load, before wrapping long team names.
function fitTeamNames(){
 const labels=all('[data-name*=" vs "] p.text-ellipsis, [data-name=teamName] p, [data-name=oddsLabel] p');
 const long=labels.filter(p=>p.clientWidth && p.scrollWidth>p.clientWidth && !p.parentElement.classList.contains('team-wrap'));
 for(const p of long)p.parentElement.classList.add('team-wrap');
 const crowded=long.filter(p=>p.scrollHeight>34||p.scrollWidth>p.clientWidth);
 for(const p of crowded)p.parentElement.classList.add('compact-team');
}
function setupSports(){
 query=new URLSearchParams(location.search);
 document.fonts.ready.then(fitTeamNames);
 if(page==='domestic')domestic();else european();syncSlip();
}
if(!primarySkin)setupSports();

