// Skin 1 keeps one document. The seven static entry pages also supply the center
// templates, so opening a deep link or a new tab needs no server-side routing.
const body = first('app-body');
const frame = body.parentElement;
const pageKeys = ['home','domestic','european','casino','slots','board','results'];
const pages = new Map(pageKeys.map(key => [routes[key].split('?')[0],key]));
const templateCache = new Map();
const scripts = new Map([...document.scripts].filter(s=>s.src).map(s=>[s.src,Promise.resolve()]));
const styles = new Map(all('link[rel=stylesheet]').filter(l=>!l.media).map(l=>[l.href,l]));
const graphite = document.querySelector('link[href^="graphite.css"]');
const layoutOf = el=>({className:el.className,style:el.getAttribute('style')||''});
templateCache.set(page,{title:entryCenter.title, html:entryCenter.html, sheets:[...styles.values()],
  frame:layoutOf(frame),body:layoutOf(body)});
const searches = named('search-row').map(row => {
  const input = row.querySelector('input');
  return { input, label:words(first('input',row)), button:row.querySelector('.wog-control') };
});

function route(url) {
  if (url.origin!==location.origin || new URL('.',url).href!==new URL('.',location.href).href) return;
  if (url.searchParams.has('skin') && url.searchParams.get('skin')!=='1') return;
  const name = url.pathname.split('/').pop() || 'index';
  return pages.get(name.endsWith('.html') ? name : name+'.html');
}

function loadAsset(node, before=null) {
  return new Promise((resolve,reject)=>{
    node.onload = () => resolve();
    node.onerror = () => {
      node.remove();
      reject(new Error('화면 구성 파일을 읽지 못했습니다.'));
    };
    document.head.insertBefore(node,before);
  });
}

async function template(key) {
  // Do not attach the fetched document, execute its scripts, or start its rail media.
  const url = new URL(routes[key].split('?')[0],document.baseURI);
  const response = await fetch(url,{signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error('화면을 불러오지 못했습니다.');
  const source = document.createElement('template');
  source.innerHTML = await response.text();
  const root = source.content;
  const center = root.querySelector(centerSelector);
  if (!center) throw new Error('화면 구성을 확인할 수 없습니다.');
  const assets = [];
  const sheets = [];
  for (const item of root.querySelectorAll('link[rel=stylesheet],script[defer][src]')) {
    const href = new URL(item.getAttribute('href')||item.getAttribute('src'),url);
    if (href.origin!==location.origin) continue;
    if (item.tagName==='SCRIPT') {
      if (!scripts.has(href.href)) {
        const script = document.createElement('script');
        script.async = false;
        script.src = href.href;
        scripts.set(script.src,loadAsset(script).catch(error=>{scripts.delete(script.src);throw error;}));
      }
      assets.push(scripts.get(href.href));
    } else {
      if (!styles.has(href.href)) {
        const sheet = document.createElement('link');
        sheet.rel = 'stylesheet';
        sheet.media = 'not all';
        sheet.href = href.href;
        styles.set(sheet.href,sheet);
        const before = sheets.includes(graphite) ? null : graphite;
        sheet.ready = loadAsset(sheet,before).catch(error=>{styles.delete(sheet.href);throw error;});
      }
      const sheet = styles.get(href.href);
      sheets.push(sheet);
      if (sheet.ready) assets.push(sheet.ready);
    }
  }
  await Promise.all(assets);
  return {title:root.querySelector('title').textContent, sheets,
    body:layoutOf(center.parentElement), frame:layoutOf(center.parentElement.parentElement), html:center.outerHTML};
}

function getTemplate(key) {
  if (!templateCache.has(key)) templateCache.set(key,template(key).catch(error=>{
    templateCache.delete(key);
    throw error;
  }));
  return templateCache.get(key);
}

function selectMenu() {
  const current = servicePage || sportsPage || page;
  const params = new URLSearchParams(location.search);
  function mark(el,active) {
    if (active) el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  }
  for (const link of all('a.route-link')) {
    const href = link.getAttribute('href');
    const active = href===routes[current] ||
      (href===routes.home+'#events' && page==='home' && location.hash==='#events') ||
      (href===routes.board+'?notices=1' && page==='board' && params.has('notices'));
    mark(link,active);
    link.closest('.nav-zone')?.classList.toggle('nav-current',active);
  }
  for (const button of all('.g-actions button')) mark(button,labels[nameOf(button)]===current);
  for (const link of all('.g-league,a.g-popular-match:not([data-highlight])')) {
    const target = new URL(link.href).searchParams;
    mark(link,page==='domestic' && target.get('league')===params.get('league') &&
      (!target.has('match') || target.get('match')===params.get('match')));
  }
}

function syncSearch() {
  for (const {input,label,button} of searches) {
    const domestic = label.includes('국내');
    input.placeholder = domestic || !sportsPage ? label :
      sportsPage==='esports' ? 'E스포츠 검색 (게임/리그/팀명)' : '인플레이 검색 (종목/리그/팀명)';
    input.setAttribute('aria-label',label);
    button?.setAttribute('aria-label',input.placeholder+' 실행');
    if (page===(domestic?'domestic':'european')) input.value = new URLSearchParams(location.search).get('q')||'';
  }
}

// History owns only the state of the changing view. Never rewind the slip,
// member details, video clocks or either of the independent rail scroll areas.
const views = new Map();
let visit = 0;
const newEntry = () => performance.timeOrigin+'-'+(++visit);
let entry = history.state?.wogView || newEntry();
history.scrollRestoration = 'manual';
history.replaceState({...history.state,wogView:entry},'');
function remember() {
  const center = document.querySelector(centerSelector);
  const list = center.querySelector('#domestic-games,.gd-rows,.svc-scroll');
  views.set(entry,{
    y:scrollY, top:center.scrollTop, list:list?.scrollTop,
    gamesLeft:center.querySelector('.shortcuts')?.scrollLeft,
    directory:center.querySelector('.gd-tabs') && {
      tab:center.querySelector('.gd-tabs [aria-pressed=true]')?.dataset.tab,
      number:Number(center.querySelector('.gd-footer [aria-current]')?.textContent) || 1,
      term:center.querySelector('.gd-search input').value
    },
    sport:center.querySelector('.g-sport[aria-pressed=true]')?.dataset.name,
    sports:overseasBoard?.captureView(), detail:!!center.querySelector('.desk-detail')
  });
  if (views.size>80) views.delete(views.keys().next().value);
}

function restore(center,view,url,homeLink=false) {
  const hash = url.hash.slice(1);
  const target = hash && document.getElementById(hash);
  if (view?.sport && page==='domestic') {
    const tab = first(view.sport,center);
    if (tab && tab.getAttribute('aria-pressed')!=='true') tab.click();
  }
  if (view?.detail && center.querySelector('.desk-back')) center.querySelector('.wog-center').classList.add('desk-detail');
  if (view?.list) {
    const list = center.querySelector('#domestic-games,.gd-rows,.svc-scroll');
    if (list) list.scrollTop = view.list;
  }
  if (view?.gamesLeft) center.querySelector('.shortcuts')?.scrollTo({left:view.gamesLeft,behavior:'instant'});
  center.scrollTop = view?.top || 0;
  if (!view && target && center.contains(target)) {
    const tabs = homeLink && center.querySelector('.phone-sections');
    if (!tabs?.scrollToSection?.(target)) target.scrollIntoView({behavior:'instant'});
  } else window.scrollTo({top:view?.y || 0,behavior:'instant'});
}

function mount(key,layout,view,url,loaded) {
  const old = document.querySelector(centerSelector);
  const fragment = document.createElement('template');
  fragment.innerHTML = layout.html;
  const center = fragment.content.firstElementChild;
  const rails = [...body.children].filter(el=>el!==old && !el.matches('.g-page-loader'));
  const positions = rails.map(rail=>[rail,rail.scrollTop]);
  const slipTop = document.querySelector('.slip-list')?.clientHeight ? graphiteSlip.scrollTop : null;
  if (dialog.open) dialog.close();
  viewController.abort();
  viewController = new AbortController();
  overseasBoard = undefined;
  oddsControls.length = 0;

  for (const sheet of styles.values()) {
    const media = layout.sheets.includes(sheet) ? '' : 'not all';
    if (sheet.media!==media) sheet.media=media;
  }
  document.body.dataset.page = key;
  document.title = layout.title;
  readRoute();
  for (const [el,props] of [[frame,layout.frame],[body,layout.body]]) {
    el.className = props.className;
    el.style.cssText = props.style;
  }
  old.replaceWith(center);
  loaded?.(center);
  syncSearch();
  graphiteSlip.prepareContent(page);
  setupHeight();
  setupProviders();
  named('뒤로',center).forEach(el=>link(el,routes.home,'홈으로'));
  setupCenter(view || null);
  selectMenu();
  restore(center,view,url);
  for (const [rail,top] of positions) rail.scrollTop=top;
  if (slipTop!=null) graphiteSlip.scrollTop=slipTop;
}

async function navigate(url,state,replace=false) {
  const key = route(url);
  if (!key) return location.assign(url);
  const back = !!state;
  const anchor = key==='home' && page==='home' && (back || url.hash);
  const privatePage = key==='board' && Object.hasOwn(services,url.searchParams.get('section'));
  if (!back && privatePage && !signedIn) {
    return withMember(()=>navigate(url,null,replace));
  }
  const request = beginNavigation();
  const loaded = !back && !anchor ? showPageLoader(key,url.searchParams,true) : null;
  try {
    const layout = anchor ? null : await getTemplate(key);
    if (request!==navigationId) return;
    remember();
    const next = state?.wogView || newEntry();
    const view = back && views.get(next);
    if (!back) {
      const nextState = {wogView:next,wogBack:true};
      if (replace || url.href===location.href) history.replaceState({...history.state,wogView:next},'',url);
      else history.pushState(nextState,'',url);
    }
    entry=next;
    for (const rail of all('.g-left:popover-open,.g-rail:popover-open')) rail.hidePopover();
    if (anchor) {
      selectMenu();
      restore(document.querySelector(centerSelector),view,url,!back);
    } else mount(key,layout,view,url,loaded);
  } catch (error) {
    if (request!==navigationId) return;
    finishLoader?.();
    console.error(error);
    message('화면을 불러오지 못했습니다','잠시 후 다시 시도해 주세요.',(_,actions)=>{
      const retry = document.createElement('button');
      retry.textContent='다시 시도';
      retry.onclick=()=>{ dialog.close(); navigate(url,state,replace); };
      actions.append(retry);
    });
  }
}

goToPage = (href,replace) => navigate(new URL(href,document.baseURI),null,replace);
document.addEventListener('click',event=>{
  if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target!=='_self')) return;
  const url = new URL(link.href);
  if (!route(url)) return;
  event.preventDefault();
  navigate(url);
});
window.addEventListener('popstate',event=>{
  if (event.state?.wogView) navigate(new URL(location.href),event.state);
});
selectMenu();
