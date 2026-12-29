'use strict';

(() => {
  const { $, icon, page, services, load, save, previous } = arenaUI;
  const { byId, catalog, image, link, recommended, validIds, onStarsChange,
    clean, matches, savedStars, updateStars, starButton, face, card, attachMedia } = arenaProviders;
  const library = catalog.filter(p=>p.lobby===page);
  const gallery=$('gallery'), search=$('provider-search'), order=$('provider-order'), modal=$('preview');
  const sections = [
    ['all','grid','전체 제공사'],
    ['favorites','star','즐겨찾기'],
    ['recent','history',page==='casino'?'최근 본 카지노':'최근 본 슬롯']
  ];
  let favorites = savedStars();
  let recent = validIds(load('provider-recent',[]));
  let section = sections.some(([id])=>id===previous?.section) ? previous.section : 'all';
  let visible = [], sequence = [], selected;
  if (previous) {
    search.value=previous.search || '';
    if (['name','recent'].includes(previous.order)) order.value=previous.order;
  }
  const recentIndex = p => recent.includes(p.id) ? recent.indexOf(p.id) : Infinity;
  const star = p => starButton(p,favorites);

  function directory() {
    $('collections').innerHTML=sections.map(([id,mark,label])=>{
      const count=library.filter(p=>id==='all' || (id==='recent' ? recent.includes(p.id) : favorites.has(p.id))).length;
      return `<button class="nav-line" data-section="${id}" aria-pressed="${section===id}">${icon(mark)}${label}<span>${count}</span></button>`;
    }).join('');
    $('directory-list').innerHTML=library.map(p=>`<div class="shortcut-row">
      <button data-open="${p.id}" aria-haspopup="dialog">${image(p.logo,'mini-mark')}${p.name}</button>${star(p)}</div>`).join('');
  }
  const fixtures = new Map(overseasSchedule.fixtures.concat(domesticSchedule.fixtures).map(f=>[f.id,f]));
  const sideRow = (p,history=false) => `<div class="shortcut-row">${link(p,history)}${star(p)}</div>`;
  function sportsLink() {
    const domestic=services.sports[1]==='sports-domestic.html';
    const state=load(domestic?'view-domestic':'view-sports',null);
    const last=state && (domestic || state.day===overseasSchedule.fixtures[0].stamp.slice(0,10)) &&
      fixtures.get(state.match);
    const entries=load('slip',load('kept-slip',null,true))?.entries;
    const count=Array.isArray(entries) ? entries.filter(p=>{
      const f=typeof p?.id==='string' && fixtures.get(p.id.split(':')[0]);
      return f && f.stamp===p.stamp;
    }).length : 0;
    const teams=last ? `<span class="resume-match">
      <time>${last.stamp.slice(5,10).replace('-','.')}<strong>${last.stamp.slice(-5)}</strong></time>
      <span class="teams">${[last.home,last.away].map(t=>`<span>${image('sports/'+t.image+'.png','club')}${t.name}</span>`).join('')}</span>
    </span>` : '';
    return `<a class="panel back-sports" href="${services.sports[1]}">
      <span class="return-heading">${icon('ticket')}${last?'스포츠 이어보기':'스포츠로 이동'}
        ${count?`<span>모의 슬립 <b>${count}</b></span>`:''}${icon('next')}</span>${teams}</a>`;
  }
  function sideRail() {
    const history=recent.slice(0,3);
    const visits=history.map(id=>sideRow(byId.get(id),true)).join('');
    const other=page==='casino'?'slots':'casino';
    const offers=[...recommended,...catalog.filter(p=>p.lobby===other && !recommended.includes(p))]
      .filter(p=>!history.includes(p.id)).slice(0,8);
    document.querySelector('.lobby-rail').innerHTML=`
      ${visits ? `<section class="panel history-list">
        <h2 class="rail-heading">${icon('history')}최근 본 제공사</h2>
        ${visits}
      </section>` : ''}
      <section class="panel recommendations">
        <h2 class="rail-heading">${icon(other==='slots'?'reels':'cards')}${services[other][0]} 추천
          <a href="${services[other][1]}?view=all">전체보기${icon('next')}</a></h2>
        <div class="scroll">${offers.map(p=>sideRow(p)).join('')}</div>
      </section>
      ${sportsLink()}`;
  }
  function render(reset=true) {
    if (!modal.open) stopVideo();
    const query=clean(search.value);
    visible=library.filter(p=>{
      if (section==='favorites' && !favorites.has(p.id) || section==='recent' && !recent.includes(p.id)) return false;
      return matches(p,query);
    });
    if (order.value==='name') visible.sort((a,b)=>a.name.localeCompare(b.name,'ko'));
    else if (order.value==='recent' || section==='recent') visible.sort((a,b)=>recentIndex(a)-recentIndex(b));
    const standard=section==='all' && order.value==='default' && !query;
    $('provider-count').textContent=visible.length;
    gallery.classList.toggle('showcase',standard);
    gallery.classList.toggle('no-results',!visible.length);
    if (visible.length) gallery.innerHTML=visible.map(p=>card(p,favorites)).join('');
    else {
      const label=query?'검색 결과가 없습니다':section==='favorites'?'즐겨찾기한 제공사가 없습니다':'최근 본 제공사가 없습니다';
      gallery.innerHTML=`<div class="empty">${icon(query?'search':section==='favorites'?'star':'history')}
        <b>${label}</b><button data-all>전체 제공사 보기</button></div>`;
    }
    if (reset) gallery.scrollTop=0;
  }
  function filter(id) {
    section=id;
    search.value='';
    order.value='default';
    for (const b of $('collections').children) b.setAttribute('aria-pressed',b.dataset.section===id);
    render();
  }
  function setBookmark() {
    const on=favorites.has(selected.id);
    $('bookmark').setAttribute('aria-pressed',on);
    $('bookmark').innerHTML=icon('star')+(on?'즐겨찾기 해제':'즐겨찾기');
  }
  function toggleStar(id) {
    favorites=updateStars(id,favorites);
    syncStars(id);
  }
  function syncStars(id) {
    for (const b of document.querySelectorAll('[data-save]')) b.setAttribute('aria-pressed',favorites.has(b.dataset.save));
    document.querySelector('[data-section="favorites"] span').textContent=library.filter(p=>favorites.has(p.id)).length;
    if (modal.open) setBookmark();
    else if (section==='favorites' && (!id || byId.get(id).lobby===page)) {
      const removed=document.activeElement.closest('article');
      const index=removed && [...gallery.children].indexOf(removed);
      render(false);
      if (removed) {
        const target=gallery.children[Math.max(0,Math.min(index,visible.length-1))];
        target?.querySelector('[data-save], [data-all]')?.focus({preventScroll:true});
      }
    }
  }

  const { motion, stopVideo, play, playControl }=attachMedia(gallery,modal);

  function preview(p) {
    stopVideo();
    selected=p;
    $('preview-title').textContent=p.name+' · 미리보기';
    $('viewer').innerHTML=face(p,true);
    const multiple=sequence.length>1;
    $('prev').hidden=$('next').hidden=$('position').hidden=!multiple;
    $('position').textContent=(sequence.indexOf(p)+1)+' / '+sequence.length;
    recent=[p.id,...recent.filter(key=>key!==p.id)].slice(0,catalog.length);
    save('provider-recent',recent);
    setBookmark();
    $('motion').hidden=false;
    playControl(false);
    if (!modal.open) modal.showModal();
    if (motion.matches) play($('viewer').firstElementChild);
  }
  function open(p) {
    sequence=visible.includes(p)?visible:library;
    preview(p);
  }
  function step(delta) {
    if (sequence.length>1) preview(sequence[(sequence.indexOf(selected)+delta+sequence.length)%sequence.length]);
  }
  $('next').onclick=()=>step(1);
  $('prev').onclick=()=>step(-1);
  $('preview-close').onclick=()=>modal.close();
  $('bookmark').onclick=()=>toggleStar(selected.id);
  modal.onkeydown=e=>{
    if (e.key==='ArrowLeft') step(-1);
    if (e.key==='ArrowRight') step(1);
  };
  modal.onclose=()=>{
    stopVideo();
    $('viewer').replaceChildren();
    const active=document.activeElement;
    const previousFocus=active.closest('[data-provider],[data-open]');
    const parent=previousFocus?.closest('#directory-list, .lobby-rail, #gallery');
    const name=previousFocus?.dataset.open || previousFocus?.dataset.provider;
    if (section!=='all' || order.value==='recent') render(false);
    const y=$('directory-list').scrollTop;
    directory();
    $('directory-list').scrollTop=y;
    sideRail();
    if (parent && !previousFocus.isConnected) {
      const target=parent.querySelector('[data-open="'+name+'"],[data-provider="'+name+'"],[data-all]') || $('provider-search');
      target.focus({preventScroll:true});
    }
  };
  document.addEventListener('click',event=>{
    const el=event.target.closest('button,a[data-provider]');
    if (!el || modal.open) return;
    if (el.dataset.save) return toggleStar(el.dataset.save);
    if (el.dataset.section) return filter(el.dataset.section);
    if (el.hasAttribute('data-all')) { filter('all'); search.focus(); return; }
    const p=byId.get(el.dataset.open || el.dataset.provider);
    if (!p || p.lobby!==page || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    open(p);
  });
  search.oninput=()=>render();
  order.onchange=()=>render();
  window.addEventListener('pagehide',()=>{
    save('view-'+page,{section,search:search.value,order:order.value,scroll:gallery.scrollTop,directory:$('directory-list').scrollTop});
  });
  onStarsChange(()=>{
    favorites=savedStars();
    syncStars();
  });
  window.addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    recent=validIds(load('provider-recent',[]));
    favorites=savedStars();
    directory(); sideRail(); render(false);
    if (modal.open) setBookmark();
  });

  directory(); sideRail(); render();
  gallery.scrollTop=previous?.scroll || 0;
  $('directory-list').scrollTop=previous?.directory || 0;
  const target=byId.get(new URLSearchParams(location.search).get('provider'));
  if (target?.lobby===page) {
    gallery.querySelector('[data-open="'+target.id+'"]')?.focus({preventScroll:!!previous});
    open(target);
    history.replaceState(null,'',location.pathname);
  }
})();
