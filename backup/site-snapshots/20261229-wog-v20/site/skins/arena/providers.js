'use strict';

// Use the existing WOG artwork and WebM layers. Keys stay distinct for providers in both lobbies.
const arenaProviders = (() => {
  const { $, icon, services, load } = arenaUI;
  const page=document.querySelector('.home-directory')?'home':arenaUI.page==='domestic'?'sports':arenaUI.page;
  const catalog = [];
  function add(lobby, id, name, english, clip, logo, background, figure, featured=false) {
    catalog.push({lobby,id,name,english,clip,logo,background,figure,featured});
  }

  add('casino','evolution','에볼루션','Evolution','evolution','logo-png-a86a9f7c0d61e4.png','bg-webp-2e09f6bce4f627.webp','character-png-c3a9f0e1ea143b.png',true);
  add('casino','pragmatic-live','프라그마틱 플레이','Pragmatic Live','pragmatic','logo-png1-f610351f84a0c1.png','bg-webp1-d769d5b0782045.webp','character-png1-7b692b3955a878.png',true);
  add('casino','tg-speed','TG 스피드','TG Speed','TG-Speed_pop','tg20-speed-png-e18c2a451ca67b.png','casino-bg01-asia-gaming-png-992f7bf1291581.jpg','tg-speed-png-98ec93994c50fc.png');
  add('casino','cock-fight','닭싸움','Cock Fight','Cock-Fight_pop','cock20-fight-png-9042abb1d1f18c.png','bg-webp1-d769d5b0782045.webp','cock-fight-png-08ae939d42cea1.png');
  add('casino','dowinn','두윈','Dowinn','Dowinn_final_pop','dowinn-png1-1dcddfc8fe6745.png','casino-bg03-cci-png-4fb254b45e58d7.jpg','dowinn-png-6188c60f8dd9c6.png');
  add('casino','dreamgame','드림게임','DreamGame','DreamGame_pop','dream-game-png1-888c7752ed103e.png','casino-bg04-sa-gaming-png-8722b014ca853f.jpg','dream-game-png-3629e874705d69.png');
  add('casino','royal-casino','로얄 카지노','Royal Casino','Royal-Casino_pop','royal20-casino-png-e694587e1d75a2.png','casino-bg05-pragmatic-play-png-02c7cf659faae6.jpg','royal-casino-png-d6f3bffd66df76.png');
  add('casino','microgaming-live','마이크로게이밍 카지노','Microgaming Live','Microgaming-Live_pop','microgaming20-live-png-f5b0957d11e0fc.png','bg-webp-2e09f6bce4f627.webp','microgaming-live-png-4a683d57207722.png');
  add('casino','betgamestv','벳 게임즈 TV','Betgames.tv','Betgames.tv_pop','betgames-tv-png1-1ea55019964254.png','bg-webp1-d769d5b0782045.webp','betgames-tv-png-b2dc15b230022c.png');
  add('casino','biggaming','빅게이밍','BigGaming','BigGaming_pop','big-gaming-png1-5d9da2de274703.png','casino-bg01-asia-gaming-png-992f7bf1291581.jpg','big-gaming-png-b3eef6af6699b5.png');
  add('casino','sa-gaming','사게이밍','SA Gaming','SA-Gaming_pop','sa20-gaming-png-c25c47f94662c9.png','casino-bg09-microgaming-png-f627f6c6b5345d.jpg','sa-gaming-png-1f8860252f048e.png');
  add('casino','sexy-casino','섹시카지노','Sexy Casino','Sexy-Casino_pop','sexy20-casino-png-ecd21260e1c759.png','casino-bg01-asia-gaming-png-992f7bf1291581.jpg','sexy-casino-png-cc131da83e471e.png');
  add('casino','skywind','스카이윈드','Skywind','Skywind_pop','skywind-png1-b7112918c91b86.png','bg-webp1-d769d5b0782045.webp','skywind-png-6dc00406ed5869.png');
  add('casino','xpg','엑스피지','XPG','XPG_pop','xpg-png1-97d2315065207e.png','casino-bg03-cci-png-4fb254b45e58d7.jpg','xpg-png-802d61f40344f0.png');
  add('casino','oriental-gaming','오리엔탈 게이밍','Oriental Gaming','Oriental-Gaming_pop','oriental20-gaming-png1-585b74cfe7a620.png','casino-bg04-sa-gaming-png-8722b014ca853f.jpg','oriental20-gaming-png-104b378ab9d320.png');
  add('casino','allbet-live','올벳 라이브','Allbet Live','Allbet Live_pop','allbet20-live-png1-fcbf24a3006720.png','casino-bg05-pragmatic-play-png-02c7cf659faae6.jpg','allbet20-live-png-afbdbe3e9c38a9.png');
  add('casino','winfinity','윈퍼니티','Winfinity','Winfinity_pop','winfinity-png1-5c0c66709dd808.png','bg-webp1-d769d5b0782045.webp','winfinity-png-58fb0f5153c5f5.png');
  add('casino','ezugi','이주기','Ezugi','Ezugi_pop','ezugi-png1-5f2981ae6c9b24.png','bg-webp1-d769d5b0782045.webp','ezugi-png-e6155294eb7b2e.png');
  add('casino','pretty-gaming','프리티 게이밍','Pretty Gaming','Pretty-Gaming_pop','pretty20-gaming-png-a6fb6bde2c6046.png','casino-bg09-microgaming-png-f627f6c6b5345d.jpg','pretty-gaming-png-a7707d6f136192.png');
  add('casino','playtech-live','플레이텍 카지노','Playtech Live','Playtech-Live_pop','playtech20-live-png-8f1addca376d2c.png','casino-bg03-cci-png-4fb254b45e58d7.jpg','playtech-live-png-a4cb548fabec78.png');
  add('casino','hot-road','핫로드','Hot Road','Hot-Road_pop','hot20-road-png-36f81fa90f08f0.png','casino-bg01-asia-gaming-png-992f7bf1291581.jpg','hot-road-png-746d56c4bba64d.png');
  add('casino','hogaming','호게이밍','HoGaming','HoGaming_pop','ho-gaming-png1-4a4588bf0e8240.png','bg-webp1-d769d5b0782045.webp','ho-gaming-png-183998c24ee279.png');

  add('slots','pragmatic-play','프라그마틱 플레이','Pragmatic Play','pragmatic','logo-png-750eadd681ea38.png','bg-png-b913eb4f8cd7c8.png','character-png-3b15b76df56e08.png',true);
  add('slots','lgd-gaming','LGD 게이밍','LGD Gaming','LGD Gaming','lgd20-gaming-png-7e7027bb4f22ed.png','lgd20-gaming-bg-png-0613b093a7ecbc.png');
  add('slots','nolimit-city','노리밋 시티','Nolimit City','Nolimit City','nolimit20-city-png-329f57f89d56b9.png','nolimit20-city-bg-png-d0619f2e775dfa.png');
  add('slots','pg-soft','PG소프트','PG Soft','pgsoft','logo-png1-d21f38ec362350.png','bg-png1-470c86792292f6.png','character-png1-06464a55a4058d.png',true);
  add('slots','booongo','부운고','Booongo','Booongo','booongo-png-b33a4cf13aa255.png','booongo-bg-png-f5c5dea669d2f8.png');
  add('slots','simpleplay','심플 플레이','SimplePlay','SimplePlay','simple-play-png-24501b31277dff.png','simple-play-bg-png-77e0194ea31ee5.png');
  add('slots','avatar-ux','아바타 UX','Avatar UX','Avatar UX','avatar20-ux-png-1d73d750d3b5c6.png','avatar20-ux-bg-png-998b58d8d9aa1a.png');
  add('slots','fast-spin','패스트 스핀','Fast Spin','Fast Spin','fast20-spin-png-2bc7e66a5f9b74.png','fast20-spin-bg-png-c4d9499d230287.png');
  add('slots','playstar','플레이스타','PlayStar','PlayStar','play-star-png-3d2191a760d4f7.png','play-star-bg-png-111c3cd1cc7792.png');
  add('slots','playn-go','플레이앤고','Play\'n Go','Play\'n Go','playn20-go-png-51bbd7bac919de.png','playn20-go-bg-png-06ead5c67b8ed5.png');

  const byId = new Map(catalog.map(item=>[item.id,item]));
  const validIds = ids => Array.isArray(ids) ? ids.filter(id=>byId.has(id)) : [];
  const onStarsChange = refresh => window.addEventListener('storage',e=>{
    if (e.key==='wog-arena-provider-stars' || e.key===null) refresh();
  });
  const image = (src,cls) => `<img alt="" draggable="false" class="${cls}" src="../../assets/${src}">`;
  const url = p => services[p.lobby][1]+'?provider='+p.id;
  const featured = {
    home:['royal-casino','avatar-ux','betgamestv','playstar','sa-gaming','simpleplay'],
    sports:['evolution','pragmatic-play','microgaming-live','pg-soft'],
    casino:['pragmatic-play','pg-soft','nolimit-city','lgd-gaming','playstar'],
    slots:['evolution','pragmatic-live','microgaming-live','dreamgame','royal-casino']
  };
  function link(p, history=false, hint='') {
    const thumb = p.figure || p.background;
    const thumbClass = p.lobby+(p.featured?' lead':'');
    const small = page==='sports' || page==='home' || history ? services[p.lobby][0] : p.english;
    return `<a class="provider-link" href="${url(p)}" data-provider="${p.id}">
      <span class="thumbnail ${thumbClass}">${image(thumb,'photo')}</span>
      <span class="provider-title">${p.name}<small>${small}${hint?' · '+hint:''}</small></span>${icon('next')}</a>`;
  }
  const clean = value => value.normalize('NFKC').toLowerCase().replace(/[\s.'·_-]/g,'');
  const alias = {
    'evolution':'에볼루션 게이밍|Evolution Gaming','pragmatic-live':'프라그마틱 라이브|Pragmatic Play',
    'microgaming-live':'마이크로게이밍 라이브|Microgaming Casino','pg-soft':'PG 소프트|Pocket Games Soft',
    'cock-fight':'SV388','tg-speed':'TG Tiger'
  };
  const savedStars = (fallback=[]) => new Set(validIds(load('provider-stars',fallback,true)));
  const matches = (p,query) => [p.name,p.english,p.id,alias[p.id]||''].some(s=>clean(s).includes(query));
  const starButton = (p,favorites) => `<button class="save-provider square" aria-label="${p.name} 즐겨찾기" data-save="${p.id}" aria-pressed="${favorites.has(p.id)}">${icon('star')}</button>`;
  function updateStars(id,current) {
    const favorites=savedStars([...current]);
    if (current.has(id)) favorites.delete(id);
    else favorites.add(id);
    arenaUI.save('provider-stars',[...favorites],true);
    if ($('suggestions')) showSuggestions();
    return favorites;
  }
  function face(p,large=false) {
    const style = [p.lobby,p.featured?'lead':'regular'].join(' ');
    return `<span class="cover ${style}" data-art="${p.id}">
        ${large && p.lobby==='slots' && !p.featured ? image(p.background,'ambient') : ''}
        ${image(p.background,'backdrop')}${p.figure ? image(p.figure,'figure') : ''}
        ${image(p.logo,'logo')}
      </span>`;
  }
  function card(p,favorites) {
    const content=face(p)+'<span class="caption">'+p.name+'</span>';
    const open=page==='home'
      ? `<a class="open-provider" data-provider="${p.id}" href="${url(p)}" aria-label="${services[p.lobby][0]} · ${p.name} 미리보기">${content}</a>`
      : `<button class="open-provider" data-open="${p.id}" aria-label="${p.name} 미리보기" aria-haspopup="dialog">${content}</button>`;
    return `<article class="provider${p.featured?' featured':''}" data-id="${p.id}">${open}${starButton(p,favorites)}</article>`;
  }
  function attachMedia(gallery,modal) {
    // A single muted clip serves the hovered tile or the open preview. No video downloads on initial render.
    const motion=matchMedia('(prefers-reduced-motion:no-preference)');
    let playing=null, hoverTimer;
    function stopVideo() {
      clearTimeout(hoverTimer);
      if (!playing) return;
      const video=playing;
      playing=null;
      video.pause();
      video.parentElement?.classList.remove('playing');
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
    function playControl(running) {
      $('motion').innerHTML=icon(running?'pause':'play');
      $('motion').title=running?'영상 일시정지':'영상 재생';
      $('motion').setAttribute('aria-label',$('motion').title);
    }
    function play(cover) {
      stopVideo();
      const p=byId.get(cover.dataset.art);
      const video=document.createElement('video');
      video.muted=true; video.loop=true; video.playsInline=true;
      video.setAttribute('aria-hidden','true');
      video.onplaying=()=>{
        if (playing!==video) return;
        cover.classList.add('playing');
        if (modal?.open) playControl(true);
      };
      video.onerror=()=>{
        if (playing!==video) return;
        stopVideo();
        if (modal?.open) $('motion').hidden=true;
      };
      playing=video;
      cover.append(video);
      video.src='../../assets/card-hover/'+p.lobby+'/'+encodeURIComponent(p.clip)+'.webm';
      video.play().catch(()=>{
        if (playing!==video) return;
        if (modal?.open) playControl(false);
        else stopVideo();
      });
    }
    function hover(event) {
      const el=event.target.closest('.open-provider');
      if (!el || document.querySelector('dialog[open]') || !motion.matches || el.contains(event.relatedTarget) || event.pointerType==='touch') return;
      if (event.type==='focusin' && !el.matches(':focus-visible')) return;
      if (event.type==='pointerout' || event.type==='focusout') { stopVideo(); return; }
      if (playing && el.contains(playing)) return;
      clearTimeout(hoverTimer);
      hoverTimer=setTimeout(()=>{
        if (el.isConnected && !document.querySelector('dialog[open]') && !document.hidden && motion.matches) play(el.querySelector('.cover'));
      },130);
    }
    for (const name of ['pointerover','pointerout','focusin','focusout']) gallery.addEventListener(name,hover);
    function suspend() {
      if (modal?.open) {
        playing?.pause();
        playControl(false);
      } else stopVideo();
    }
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) suspend(); });
    motion.addEventListener('change',()=>{ if (!motion.matches) suspend(); });
    if (modal) $('motion').onclick=()=>{
      if (!playing) play($('viewer').firstElementChild);
      else if (playing.paused) playing.play().catch(()=>playControl(false));
      else suspend();
    };
    window.addEventListener('pagehide',suspend);
    return { motion, stopVideo, suspend, play, playControl };
  }

  const recommended = featured[page].map(key=>byId.get(key));
  // Keep one route to each lobby even when the expanded slip leaves room for only two links.
  function showSuggestions() {
    const recent=validIds(load('provider-recent',[]));
    const starred=validIds(load('provider-stars',[],true)).reverse();
    const links=[];
    for (const lobby of ['casino','slots']) {
      const inLobby=id=>byId.get(id).lobby===lobby;
      const last=recent.find(inLobby);
      const choices=[...new Set([last,...starred,...featured[page]])].filter(id=>id && inLobby(id));
      choices.slice(0,page==='home' ? 3 : 2).forEach((id,i)=>{
        const hint=id===last?'최근 본 제공사':starred.includes(id)?'즐겨찾기':'';
        links[2*i+(lobby==='slots'?1:0)]=link(byId.get(id),false,hint);
      });
    }
    $('suggestions').innerHTML=links.join('');
  }
  if ($('suggestions')) {
    showSuggestions();
    onStarsChange(showSuggestions);
    window.addEventListener('pageshow',e=>{ if (e.persisted) showSuggestions(); });
  }
  return { catalog, byId, image, url, link, recommended, validIds, onStarsChange,
    clean, matches, savedStars, updateStars, starButton, face, card, attachMedia };
})();
