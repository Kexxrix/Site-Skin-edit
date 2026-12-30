'use strict';

// Offline examples from the saved WOG European view and the three existing NHL cards.
// Each line is [match prices, [home spread, home, away], [total, under, over]].
const overseasExamples = {
  'nhl-0-0': [[1.67, 5.25, 4.75], [-1.5, 2.04, 1.97], [5.5, 2.3, 1.77]],
  'nhl-0-1': [[1.73, 4.51, 4.96], [-1.5, 2.24, 1.81], [4.5, 2.0, 2.0]],
  'nhl-0-2': [[1.33, 7.17, 9.26], [-2.5, 1.94, 2.07], [6.5, 1.79, 2.27]],
  'la-liga-0-0': [[6.65, 5.76, 1.48], [1.5, 1.93, 2.09], [3.5, 2.21, 1.83]],
  'premier-league-0-0': [[1.36, 5.93, 10.2], [-1.5, 1.95, 2.06], [2.5, 2.49, 1.67]],
  'premier-league-0-1': [[1.72, 4.58, 5.03], [-0.5, 1.7, 2.44], [3.5, 1.71, 2.4]],
  'premier-league-0-2': [[1.76, 4.29, 5.02], [-0.5, 1.78, 2.28], [2.5, 2.34, 1.75]],
  'premier-league-0-3': [[4.15, 3.68, 2.06], [0.5, 2.0, 2.0], [2.5, 1.9, 2.1]],
  'premier-league-0-4': [[2.04, 3.89, 3.98], [-0.5, 2.0, 2.0], [2.5, 2.12, 1.89]],
  'premier-league-0-5': [[2.52, 3.91, 2.87], [-0.5, 2.49, 1.67], [3.5, 1.69, 2.45]],
  'premier-league-0-6': [[2.27, 3.76, 3.42], [-0.5, 2.24, 1.81], [2.5, 2.25, 1.81]],
  'premier-league-0-7': [[4.05, 3.77, 2.06], [0.5, 1.97, 2.03], [2.5, 2.11, 1.91]],
  'la-liga-0-1': [[1.46, 5.78, 7.06], [-1.5, 2.06, 1.95], [3.5, 2.11, 1.9]],
  'nba-0-0': [[1.21, 5.74], [-11.5, 1.96, 2.05], [207.5, 1.96, 2.04]],
  'nba-0-1': [[1.2, 6.0], [-11.5, 1.97, 2.03], [221.5, 2.0, 1.99]],
  'nba-0-2': [[4.28, 1.3], [9.5, 1.96, 2.03], [229.5, 1.99, 2.01]],
  'nba-0-3': [[1.94, 2.06], [-1.5, 2.02, 1.97], [217.5, 2.05, 1.96]],
  'nba-0-4': [[3.75, 1.36], [8.5, 1.98, 2.02], [220.5, 2.01, 1.98]],
  'nba-0-5': [[1.19, 6.26], [-13.5, 2.02, 1.97], [215.5, 2.01, 1.98]],
  'nba-0-6': [[1.49, 3.04], [-6.5, 2.02, 1.99], [229.5, 2.0, 1.99]],
  'nba-0-7': [[1.28, 4.54], [-10.5, 2.01, 2.0], [224.5, 2.01, 2.0]],
  'nba-0-8': [[2.77, 1.57], [4.5, 2.06, 1.95], [216.5, 2.02, 1.98]],
  'kbl-0-0': [[2.12, 1.89], [1.5, 2.0, 2.0], [170.5, 2.0, 2.0]],
  'kbl-0-1': [[2.33, 1.75], [2.5, 2.0, 2.0], [166.5, 2.0, 2.0]],
};

// Produce the card and the detail from the same rows. Prices in the local demo are
// deterministic, independent of refresh order, and never fetched from a live book.
function overseasMarkets(fixture) {
  const { id, league } = fixture;
  const sport = league.game ? 'esports' : league.sport;
  const home = fixture.home.name, away = fixture.away.name;
  const offers = [];
  let seed = 17;
  for (const char of id) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const round = n => Math.round(n * 100) / 100;
  const half = n => Math.floor(n) + .5;
  const sign = n => (n > 0 ? '+' : '') + n;
  const between = (a,b) => a + sample() * (b - a);
  const prices = weights => {
    const sum = weights.reduce((a,b) => a + b,0);
    return weights.map(w => round(Math.max(1.02, Math.min(151, .959 * sum / w))));
  };
  const pair = p => prices([p, 1 - p]);
  const recorded = overseasExamples[id];
  const firstNhl = id === 'nhl-0-0';
  // Preserve all period prices exposed in the archived detail panel.
  const periods = firstNhl ? [
    {center:1.5, totals:{0.5:[5.07,1.25],1.5:[2.12,1.89],2.5:[1.41,3.46]},
      result:[2.27,3.03,4.36], handicap:{'-1.5':[4.86,1.26], '-0.5':[2.33,1.75],0.5:[1.32,4.09]}},
    {center:2.5, totals:{1.5:[2.64,1.61],2.5:[1.60,2.66],3.5:[1.24,5.09]}, handicap:{'-1.5':[4.05,1.33]}},
    {center:2.5, totals:{1.5:[2.64,1.61],2.5:[1.61,2.65],3.5:[1.25,4.97]},
      result:[2.08,3.55,4.24], handicap:{'-1.5':[4.01,1.33]}}
  ] : [];
  const timing = ['athletics','skiing','swimming','cycling'].includes(sport);
  const race = timing || ['motorsport','horse-racing'].includes(sport);
  const fight = sport === 'boxing' || sport === 'mma';
  const rounds = sport === 'mma' ? (league.id === 'mma-main' ? 5 : 3) : league.id === 'boxing-light' ? 8 : 12;
  const setGame = ['tennis','table-tennis','badminton','volleyball','esports','billiards','darts'].includes(sport);
  // [typical combined score, variation, point spread range, draw weight]
  const formats = {
    soccer:[2.7,.9,1.45,.25], basketball:[league.id === 'nba' ? 224 : league.id === 'wkbl' ? 132 : 165,10,11,0],
    baseball:[8.6,2,2.1,0], volleyball:[179,11,12,0], 'ice-hockey':[5.8,1.25,2,.21],
    'american-football':[46,6,10,0], handball:[57,6,6,.1], rugby:[49,8,13,.06],
    'australian-football':[167,15,20,.045], kabaddi:[78,7,7,.08], curling:[12,2,2,0],
    tennis:[22,2.5,4,0], 'table-tennis':[78,6,7,0], badminton:[92,7,10,0],
    esports:[league.id === 'lol' ? 72 : league.id === 'cs2' ? 58 : 53,6,8,0],
    darts:[9,1.2,2.4,0], billiards:league.id==='snooker' ? [7.5,1,2,0] : [13,1.7,3,0],
    cricket:league.id==='t20' ? [326,23,19,0] : [536,38,32,0],
    golf:[17,1,2,0], bowling:[423,21,22,0], fencing:league.id==='epee' ? [26,2,3,0] : [79,5,7,0],
    mma:[rounds - .9,.48,3,0], boxing:[rounds - 2.4,1.4,3,.055],
    motorsport:[19,4,4,0], 'horse-racing':[13,2,3,0], weightlifting:[654,45,11,0],
    swimming:[league.id === 'medley' ? 434 : 96,1,1,0], athletics:[league.id==='relay-men' ? 77 : 398,1,1,0],
    cycling:[87,1,1,0], skiing:[204,4,2,0]
  };
  const [mean, jitter, width, draw] = formats[sport];
  const limit = league.id==='epee' ? 15 : league.id==='sabre' ? 45 : null;
  const range = fight ? [.5,rounds-.5] : sport==='golf' ? [10.5,17.5] : sport==='darts' ? [6.5,10.5] :
    sport==='billiards' ? (league.id==='snooker' ? [5.5,8.5]:[9.5,16.5]) : limit ? [limit+.5,limit*2-1.5] : null;
  const baseline = recorded?.[2][0] ?? half(between(mean-jitter,mean+jitter));
  const total = range ? Math.min(range[1],Math.max(range[0],baseline)) : baseline;
  const line = recorded?.[1][0] ?? half(between(-width,width));
  const chance = recorded ? 1 / (1 + recorded[0][0] / recorded[0].at(-1)) : .5 + (race ? .29 : -.29) * line / width;
  const drawChance = recorded?.[0].length===3 ?
    (1/recorded[0][1]) / recorded[0].reduce((sum,value)=>sum+1/value,0) :
    draw * (1 - Math.abs(.5 - chance) * .6);
  const homeWeight = chance * (1 - drawChance), awayWeight = (1 - chance) * (1 - drawChance);
  const tri = (p, d) => prices([p * (1-d), d, (1-p) * (1-d)]);
  const basis = n => 'H ' + sign(n) + (race ? (timing ? '초' : '위') : '');

  function group(type, title, rows, compact = title, market = title.split('(')[0]) {
    const offer = { type, title, rows, compact, market };
    offers.push(offer);
    return offer;
  }
  function row(labels, odds, choices = labels, lineText = '') {
    return { line:lineText, options:labels.map((label, i) => ({label, odd:odds[i], choice:choices[i]})) };
  }
  function result(title, tied, p = chance, custom) {
    const odds = custom || (tied ? tri(p, drawChance || .19) : pair(p));
    const labels = tied ? [home,'무승부',away] : [home,away];
    return group('승무패',title,[row(labels, odds, labels.map(l => l === '무승부' ? l : l + ' 승'))]);
  }
  function outcome(title, labels, odds, choices, type = '기타') {
    group(type,title,[row(labels,odds,choices)]);
  }
  function yesNo(title, p = between(.35,.65)) { outcome(title,['예','아니요'],pair(p)); }
  function parity(title, odds) { outcome(title,['홀','짝'],odds || pair(between(.48,.52))); }

  // Alternate lines share a center price. Higher totals raise the price of over,
  // and a more generous home handicap lowers the price of its home selection.
  function ladder(handicap, title, center, opts = {}) {
    const { radius = 1, step = 1, compact, market, reference, lines, limits, suffix = '' } = opts;
    const base = reference ? reference[2] / (reference[1] + reference[2]) : between(.465,.535);
    const spread = (opts.slope || (width < 2.5 ? .9 : .41)) * (race && handicap ? -1 : 1);
    const levels = lines || Array.from({length:2*radius+1},(_,i) => round(center+(i-radius)*step));
    const valid = levels.filter(n => (handicap || n > 0) && (!limits || (n>=limits[0] && n<=limits[1])));
    const rows = valid.map(n => {
      const odds = opts.fixed?.[n] || (n === center && reference ? reference.slice(1) :
        pair(1 / (1 + (1-base) / base * Math.exp(-(n-center) * spread / step))));
      const labels = handicap ? [home,away] : ['언더','오버'];
      const choices = handicap ? [home + ' ' + sign(n) + suffix, away + ' ' + sign(-n) + suffix] :
        ['언더 ' + n + suffix,'오버 ' + n + suffix];
      const r = row(labels,odds,choices,handicap ? basis(n) : n + suffix);
      r.main = n === center;
      return r;
    });
    if (rows.length) group(handicap ? '핸디캡' : '언더/오버',title,rows,compact,market);
  }
  const handicap = (title,n,opts) => ladder(true,title,n,opts);
  const totals = (title,n,opts) => ladder(false,title,n,opts);
  function scores(title, labels, weights) {
    const odds = prices(weights);
    const rows = [];
    const columns=league.game && labels.length===4?2:3;
    for (let i=0; i<labels.length; i+=columns) rows.push(row(labels.slice(i,i+columns),odds.slice(i,i+columns)));
    group('기타',title,rows).tiles = true;
  }
  function part(name, fraction, tied, count = 1) {
    const p = .5 + (chance-.5)*Math.sqrt(fraction);
    result(name + (tied ? ' 승무패' : ' 승패'),tied,p);
    handicap(name + ' 아시안 핸디캡',half(line*fraction),{radius:count,market:name+' 핸디캡'});
    totals(name + ' 언더/오버',half(total*fraction),{radius:count});
    parity(name + ' 홀/짝');
  }
  function teamTotals(unit = '득점', individual = total) {
    for (const [label,share] of [['홈팀',-line],['원정팀',line]]) {
      const projected = Math.min(limit ? limit-.5 : Infinity,half(Math.max(.5,(individual + share)/2)));
      totals(label + ' ' + unit + ' 언더/오버',projected,{market:label+' '+unit, radius:2,
        limits:limit ? [.5,limit-.5]:null, suffix:sport==='weightlifting'?'kg':''});
      parity('홀/짝 - ' + label,firstNhl ? (label==='홈팀' ? [2.03,1.97] : [1.98,2.02]) : null);
    }
  }
  function doubleChance() {
    outcome('더블 찬스',['1X','X2','12'], firstNhl ? [1.26,2.47,1.24] :
      [1-awayWeight,1-homeWeight,1-drawChance].map(p => round(Math.max(1.02,.965/p))),
      ['홈승 또는 무승부','무승부 또는 원정승','홈승 또는 원정승']);
  }
  function firstTeam(title = '첫 득점팀', none = false) {
    if (!none) return outcome(title,[home,away],pair(.5 + (chance-.5)*.6));
    const noEvent = none === true ? '득점 없음' : none;
    const empty = noEvent==='브레이크 없음' ? .22 : noEvent==='홈런 없음' ? .15 :
      noEvent==='코너킥 없음' ? .008 : sport === 'soccer' ? .09 : .025;
    outcome(title,['홈','원정',noEvent],firstNhl && title==='첫 득점팀' ? [1.68,2.67,34.21] :
      prices([homeWeight,awayWeight,empty]), [home,away,noEvent]);
  }
  function scoreGrid(max) {
    const labels=[],weights=[];
    const poisson = (n,m) => {let p = Math.exp(-m);for(let i=1;i<=n;i++)p*=m/i;return p;};
    for(let i=0;i<=max;i++) for(let j=0;j<=max;j++) {
      labels.push(i + ' : ' + j);
      weights.push(poisson(i,Math.max(.4,(total-line)/2))*poisson(j,Math.max(.4,(total+line)/2)));
    }
    labels.push('그 외');
    weights.push(Math.max(.01,1-weights.reduce((a,b)=>a+b,0)));
    scores('정확한 스코어 (홈 : 원정)',labels,weights);
  }
  function halfFull() {
    const labels = ['홈','무','원정'], weights=[homeWeight,drawChance,awayWeight];
    scores('전반 / 최종 결과',labels.flatMap(a=>labels.map(b=>a+' / '+b)),
      weights.flatMap((a,i)=>weights.map((b,j)=>a*b*(i===j?2.3:1))));
  }

  // Dedicated series have their own map lines rather than a regulation-time spread.
  if (league.game) {
    const {game,best} = league;
    const target = (best+1)/2;
    const counts = Array.from({length:target},(_,i)=>i);
    const handicapLines = best===5 ? [-2.5,-1.5,1.5,2.5] : [-1.5,1.5];
    result('매치 승패',false);
    handicap('맵 핸디캡',chance>.5?-1.5:1.5,{lines:handicapLines,slope:.58});
    totals('총 맵 수 언더/오버',target+.5,{lines:counts.slice(1).map(i=>target+i-.5),compact:'맵 언더/오버'});
    scores('최종 맵 스코어',[...counts.map(n=>target+' : '+n),...counts.map(n=>n+' : '+target)],
      [...counts.map(n=>chance*(1+n*.14)),...counts.map(n=>(1-chance)*(1+n*.14))]);
    for (let i=1;i<=best;i++) {
      const map = i+'맵 ';
      result(map+'승패',false,.5+(chance-.5)*.67);
      if (game==='sc2') {
        totals(map+'경기 시간 언더/오버',14.5,{suffix:'분'});
        yesNo(map+'20분 이상 진행',.28);
      } else {
        const moba=game==='lol' || game==='dota';
        const unit=moba?'킬':'라운드';
        totals(map+unit+' 언더/오버',moba?(game==='lol'?26.5:48.5):22.5);
        handicap(map+unit+' 핸디캡',half(line/2));
        firstTeam(map+(moba?'첫 킬':'첫 피스톨 라운드'));
        if (moba) {
          firstTeam(map+'10킬 선취','선취 없음');
          firstTeam(map+'첫 포탑');
          firstTeam(map+(game==='lol'?'첫 드래곤':'첫 로샨'),'처치 없음');
          totals(map+'경기 시간 언더/오버',game==='lol'?32.5:39.5,{suffix:'분'});
        } else {
          firstTeam(map+'후반 피스톨 라운드');
          firstTeam(map+'5라운드 선취');
          yesNo(map+'연장전 진입',.12);
        }
      }
    }
    return offers;
  }
  const regulation = ['soccer','ice-hockey','handball','rugby','kabaddi','australian-football'].includes(sport);
  const extraTime = ['basketball','baseball','american-football'].includes(sport);
  const note = regulation ? '(연장미포함)' : extraTime ? '(연장포함)' : '';
  const unit = {volleyball:'득점',tennis:'게임', 'table-tennis':'득점', badminton:'득점', esports:league.id==='lol'?'킬':'라운드',
    billiards:league.id==='snooker'?'프레임':'랙', darts:'레그', cricket:'런', bowling:'점수', golf:'홀',
    weightlifting:'중량', boxing:'라운드', mma:'라운드', athletics:'기록', swimming:'기록', skiing:'기록', cycling:'기록',
    'horse-racing':'순위', motorsport:'순위'}[sport];
  const spreadName = fight ? '판정 점수' : sport==='golf' ? '홀' : unit;
  const suffix = timing ? '초' : sport === 'weightlifting' ? 'kg' : '';
  const handicapTitle = spreadName ? spreadName + ' 핸디캡' : '아시안 핸디캡' + note;
  const totalTitle = (unit ? (race ? '합산 ' : '') + unit + ' ' : '') + '언더/오버' + note;
  const resultTitle = race ? '상대 순위 승패' : draw ? '승무패' : '승패' + note;
  result(resultTitle,!!draw,chance,recorded?.[0]);
  handicap(handicapTitle,line,{radius:2,reference:recorded?.[1],market:spreadName ? handicapTitle : '핸디캡',
    suffix:race && !timing ? '위' : suffix,
    fixed:firstNhl ? {'-2.5':[2.76,1.57], '-0.5':[1.62,2.6]} : null});
  totals(totalTitle,total,{radius:2,reference:recorded?.[2],limits:range,suffix,
    fixed:firstNhl ? {4.5:[3.36,1.42],6.5:[1.71,2.42]} : null});
  if (!timing && !fight) parity('홀/짝',firstNhl ? [2.06,1.95] : null);
  if (draw) doubleChance();
  if (sport === 'soccer' || sport === 'ice-hockey') {
    firstTeam('첫 득점팀',true);
    firstTeam('마지막 득점팀',true);
    result('무승부 제외 승패',false);
    const homeShutout = Math.exp(-Math.max(.4,(total+line)/2));
    const awayShutout = Math.exp(-Math.max(.4,(total-line)/2));
    const both = (1-homeShutout)*(1-awayShutout);
    yesNo('양 팀 모두 득점',both);
    yesNo('홈팀 무실점',homeShutout);
    yesNo('원정팀 무실점',awayShutout);
    scores('최종 승리 점수 차',['홈 1점','홈 2점','홈 3점 이상','무승부','원정 1점','원정 2점','원정 3점 이상'],
      [homeWeight*.52,homeWeight*.31,homeWeight*.17,drawChance,awayWeight*.52,awayWeight*.31,awayWeight*.17]);
    const margin = sport==='soccer' ? 2.5 : 5.5;
    for (const [title,p,yes,no] of [['양 팀 득점',both,'예','아니요'],[margin+' 기준',total > margin ? .61 : .49,'오버','언더']]) {
      scores('승무패 + '+title,['홈','무','원정'].flatMap(side=>[side+' / '+yes,side+' / '+no]),
        [homeWeight,drawChance,awayWeight].flatMap(weight=>[weight*p,weight*(1-p)]));
    }
    if (sport === 'soccer') {
      part('전반',.45,true);
      part('후반',.55,true);
      outcome('득점이 많은 시간대',['전반','동일','후반'],prices([.32,.26,.42]));
      halfFull();
      yesNo('전반 양 팀 모두 득점',.24);
      yesNo('후반 양 팀 모두 득점',.31);
      for (const [side,p] of [['홈팀',chance],['원정팀',1-chance]]) {
        totals('전반 '+side+' 득점 언더/오버',.5,{lines:[.5,1.5,2.5]});
        totals('후반 '+side+' 득점 언더/오버',.5,{lines:[.5,1.5,2.5]});
        yesNo(side+' 전·후반 모두 득점',p*.53);
        yesNo(side+' 전·후반 모두 승리',p*.31);
      }
      yesNo('페널티킥 발생',.23);
      yesNo('퇴장 발생',.19);
      for (const [name,base] of [['코너킥',9.5],['경고',4.5]]) {
        totals(name + ' 언더/오버',base,{radius:2,slope:.52});
        handicap(name + ' 핸디캡',half(line),{radius:2,slope:.55});
        totals('전반 ' + name + ' 언더/오버',half(base*.45));
        parity(name + ' 홀/짝');
        for (const side of ['홈팀','원정팀']) totals(side + ' ' + name + ' 언더/오버',half(base/2));
      }
      for (const n of [3,5,7]) {
        const missing = n===3 ? .03 : n===5 ? .24 : .56;
        const p = .5+(chance-.5)*.5;
        outcome('코너킥 '+n+'개 선취',['홈','원정','미달'],prices([p*(1-missing),(1-p)*(1-missing),missing]),[home,away,'미달']);
      }
      firstTeam('첫 코너킥','코너킥 없음');
      firstTeam('첫 경고','경고 없음');
      totals('유효 슈팅 언더/오버',8.5,{radius:2});
      totals('오프사이드 언더/오버',3.5,{radius:2});
      outcome('첫 골 시간대',['1~30분','31~60분','61분~ / 무득점'],prices([.51,.32,.17]),['1~30분','31~60분','61분 이후 또는 무득점']);
    } else {
      result('승패(연장포함)',false,chance,firstNhl ? [1.42,3.37] : undefined);
      handicap('아시안 핸디캡(연장포함)',line,{market:'연장포함 핸디캡'});
      totals('언더/오버(연장포함)',total,{market:'연장포함 언더/오버'});
      for (let i=1;i<=3;i++) {
        const name = i+'피리어드';
        const period = periods[i-1];
        const mid = period?.center ?? Math.max(1.5,half(total*(i === 1 ? .29 : .36)));
        totals(name+' 언더/오버',mid,{fixed:period?.totals});
        result(name+' 승무패',true,.5+(chance-.5)*.6,period?.result);
        handicap(name+' 아시안 핸디캡',half(line/3),{market:name+' 핸디캡',fixed:period?.handicap});
        parity(name+' 홀/짝');
        yesNo(name+' 양 팀 모두 득점',.38);
      }
      yesNo('연장전 진행',drawChance);
      yesNo('승부치기 진행',.1);
      totals('유효 슈팅 언더/오버',58.5,{radius:2,slope:.22});
    }
    teamTotals();
    scoreGrid(sport==='soccer'?3:5);
  }

  if (['basketball','american-football','australian-football'].includes(sport)) {
    const basket = sport==='basketball';
    if (!draw) result('정규시간 승무패',true);
    firstTeam();
    firstTeam('마지막 득점팀');
    teamTotals();
    part('전반',.5,true,2);
    part('후반',.5,true,2);
    for (let i=1;i<=4;i++) {
      const quarter = i+'쿼터';
      part(quarter,.25,true);
      firstTeam(quarter+' 첫 득점팀');
      if (basket) {
        totals(quarter+' 홈팀 언더/오버',half((total-line)/8));
        totals(quarter+' 원정팀 언더/오버',half((total+line)/8));
      }
    }
    for (const n of (basket ? [10,20,30,40,50] : [7,14,21])) {
      if (basket) firstTeam(n+'점 선취팀');
      else outcome(n+'점 선취팀',['홈','원정','미달'],prices([chance,1-chance,n/90]),[home,away,'미달']);
    }
    if (basket) {
      outcome('첫 득점 유형',['자유투','2점슛','3점슛'],prices([.09,.55,.36]));
      totals('3점슛 성공 언더/오버',league.id==='nba'?26.5:16.5,{radius:2});
      handicap('3점슛 성공 핸디캡',half(line/3));
      totals('리바운드 언더/오버',league.id==='nba'?88.5:69.5,{radius:2});
      totals('어시스트 언더/오버',league.id==='nba'?51.5:38.5,{radius:2});
      for (const [side,share] of [['홈팀',-line],['원정팀',line]]) {
        totals(side+' 전반 득점 언더/오버',half((total+share)/4));
        totals(side+' 후반 득점 언더/오버',half((total+share)/4));
        totals(side+' 3점슛 성공 언더/오버',league.id==='nba'?13.5:8.5);
        totals(side+' 자유투 성공 언더/오버',league.id==='nba'?17.5:12.5);
      }
      scores('승리 점수 차',['홈 1~5','홈 6~10','홈 11+','원정 1~5','원정 6~10','원정 11+'],
        [chance*.32,chance*.29,chance*.39,(1-chance)*.32,(1-chance)*.29,(1-chance)*.39]);
    } else if (sport==='american-football') {
      totals('터치다운 언더/오버',5.5);
      totals('필드골 언더/오버',3.5);
      outcome('첫 득점 유형',['터치다운','필드골','기타'],prices([.61,.36,.03]));
      yesNo('세이프티 발생',.07);
      yesNo('2점 전환 성공',.21);
    } else {
      totals('골 언더/오버',24.5);
      totals('비하인드 언더/오버',21.5);
    }
    if (!draw) yesNo('연장전 진행',.08);
  }
  if (sport === 'baseball') {
    result('정규 이닝 승무패',true);
    firstTeam();
    firstTeam('마지막 득점팀');
    teamTotals('득점');
    for (const count of [3,5,7]) part('첫 '+count+'이닝',count/9,true);
    for (let i=1; i<=9; i++) {
      result(i+'이닝 승무패',true,.5+(chance-.5)/3,tri(.5+(chance-.5)/3,.57));
      totals(i+'이닝 언더/오버',.5,{lines:[.5,1.5,2.5],slope:1.28});
    }
    for (const n of [2,3,5,7]) outcome(n+'점 선취팀',['홈','원정','미달'],
      prices([chance,1-chance,(n/6)**2]),[home,away,'미달']);
    totals('총 안타 언더/오버',16.5,{radius:2});
    totals('총 홈런 언더/오버',1.5);
    totals('총 삼진 언더/오버',15.5,{radius:2});
    firstTeam('첫 홈런','홈런 없음');
    firstTeam('첫 안타');
    yesNo('1이닝 득점 발생',.51);
    yesNo('양 팀 모두 홈런',.32);
    for(const side of ['홈팀','원정팀']) {
      totals(side+' 첫 5이닝 득점 언더/오버',half(total*5/18));
      totals(side+' 안타 언더/오버',8.5,{radius:2});
      totals(side+' 홈런 언더/오버',.5,{lines:[.5,1.5,2.5]});
      totals(side+' 탈삼진 언더/오버',7.5);
    }
    yesNo('연장전 진행',.12);
    yesNo('홈팀 완봉승',.07);
    yesNo('원정팀 완봉승',.06);
  }

  if (setGame) {
    const best = sport==='volleyball' || sport==='table-tennis' ? 5 :
      sport==='billiards' ? (league.id==='snooker'?9:17) : sport==='darts' ? 11 : 3;
    const target = (best+1)/2;
    const segment = sport==='esports' ? '맵' : sport==='billiards' || sport==='darts' ? unit : '세트';
    const count = Array.from({length:target},(_,i)=>i);
    if (segment !== unit) {
      totals(segment+' 수 언더/오버',target+.5,{lines:count.slice(1).map(n=>target+n-.5)});
      handicap(segment+' 핸디캡',line>0 ? 1.5 : -1.5,{lines:[-1.5,1.5],slope:.43});
    }
    scores('최종 '+segment+' 스코어',
      [...count.map(n=>target+' : '+n),...count.map(n=>n+' : '+target)],
      [...count.map(n=>chance*(1+n*.17)),...count.map(n=>(1-chance)*(1+n*.17))]);
    const segmentTotal = {tennis:9.5,volleyball:45.5,'table-tennis':18.5,badminton:38.5,esports:league.id==='lol'?26.5:22.5}[sport];
    for(let i=1; i<=Math.min(best,5); i++) {
      const name = i+segment;
      result(name+' 승패',false,.5+(chance-.5)*.75);
      if (segmentTotal) {
        totals(name+' '+unit+' 언더/오버',sport==='volleyball' && i===5 ? 26.5 : segmentTotal,
          {limits:sport==='tennis'?[6.5,12.5]:null,market:name+' 언더/오버'});
        handicap(name+' '+unit+' 핸디캡',half(line/target),{market:name+' 핸디캡'});
        parity(name+' 홀/짝');
      }
      if (sport==='tennis') {
        yesNo(name+' 타이브레이크',.24);
        firstTeam(name+' 첫 브레이크','브레이크 없음');
        result(name+' 첫 게임 승자',false);
      } else if (sport==='esports') {
        firstTeam(name+(league.id==='lol'?' 첫 킬':' 피스톨 라운드'));
        if (league.id==='lol') {
          firstTeam(name+' 첫 드래곤');
          firstTeam(name+' 첫 포탑');
          totals(name+' 경기 시간 언더/오버',31.5,{suffix:'분'});
        }
      } else if (segmentTotal) {
        firstTeam(name+' 5점 선취');
        if (sport!=='table-tennis') firstTeam(name+' 10점 선취');
        if (sport==='volleyball' && i<5) {
          firstTeam(name+' 15점 선취');
          firstTeam(name+' 20점 선취');
        }
        yesNo(name+' 듀스',.18);
      }
    }
    if (segmentTotal) teamTotals(unit);
    if (sport==='tennis') {
      totals('서비스 에이스 언더/오버',10.5,{radius:2});
      totals('더블 폴트 언더/오버',5.5);
      totals('브레이크 언더/오버',4.5);
    } else if (sport==='volleyball') {
      totals('서브 에이스 언더/오버',8.5);
      totals('블로킹 언더/오버',18.5);
      yesNo('5세트 진행',.37);
      yesNo('한 세트 이상 듀스',.48);
      for (const side of ['홈팀','원정팀']) {
        totals(side+' 서브 에이스 언더/오버',4.5);
        totals(side+' 블로킹 언더/오버',9.5);
      }
    } else if (sport==='darts') {
      totals('180점 횟수 언더/오버',6.5);
      totals('최고 체크아웃 언더/오버',119.5,{step:5});
      firstTeam('첫 180점','180점 없음');
    } else if (sport==='billiards' && league.id==='snooker') {
      totals('최고 브레이크 언더/오버',109.5,{step:5});
      yesNo('센추리 브레이크',.72);
    }
  }
  if (['handball','rugby','kabaddi'].includes(sport)) {
    part('전반',.5,true,2);
    part('후반',.5,true,2);
    firstTeam();
    firstTeam('마지막 득점팀');
    teamTotals();
    halfFull();
    outcome('득점이 많은 시간대',['전반','동일','후반'],prices([.45,.06,.49]));
    if (sport==='handball') {
      for (const n of [5,10,15,20]) firstTeam(n+'점 선취');
      totals('7m 스로 성공 언더/오버',7.5);
    } else if (sport==='rugby') {
      totals('트라이 언더/오버',5.5);
      totals('페널티 골 언더/오버',4.5);
      firstTeam('첫 트라이','트라이 없음');
    } else {
      totals('슈퍼 태클 언더/오버',2.5);
      totals('올아웃 언더/오버',3.5);
    }
  }
  if (sport==='cricket') {
    teamTotals('런');
    outcome('토스 승자',[home,away],pair(.5));
    firstTeam('첫 바운더리');
    totals('식스 언더/오버',league.id==='t20'?14.5:10.5,{radius:2});
    totals('포 언더/오버',league.id==='t20'?28.5:46.5,{radius:2});
    totals('총 위켓 언더/오버',13.5,{radius:2});
    for (const side of ['홈팀','원정팀']) {
      totals(side+' 파워플레이 런',league.id==='t20'?49.5:54.5);
      totals(side+' 첫 오버 런',5.5);
      yesNo(side+' 첫 오버 위켓',.14);
      totals(side+' 최고 개인 득점',league.id==='t20'?61.5:89.5);
    }
  }
  if (fight) {
    const mma = sport==='mma';
    yesNo('판정까지 진행',mma ? .44:.54);
    const methods = mma ? ['KO/TKO','서브미션','판정'] : ['KO/TKO','판정','실격승'];
    const rates = mma ? [.41,.17,.42] : [.41,.55,.04];
    scores('승리 방식',[...methods.map(n=>'홈 '+n),...methods.map(n=>'원정 '+n),'무승부 / 기타'],
      [...rates.map(n=>n*chance),...rates.map(n=>n*(1-chance)),.025]);
    for(let i=1;i<=rounds;i++){
      result(i+'라운드 승자',false,.5+(chance-.5)*.57);
      yesNo(i+'라운드 종료 전 피니시',.62*i/rounds);
    }
    for (const side of ['홈팀','원정팀']) {
      yesNo(side+' KO/TKO 승',.23);
      yesNo(side+' 판정승',.28);
      if(mma) yesNo(side+' 서브미션 승',.1);
    }
    if (mma) {
      totals('테이크다운 언더/오버',3.5);
      totals('유효 타격 언더/오버',rounds===3?94.5:149.5,{step:5});
    }
  }
  if (sport==='curling') {
    firstTeam('첫 득점팀');
    teamTotals('스톤');
    part('첫 5엔드',.5,true);
    for (let i=1;i<=10;i++) {
      outcome(i+'엔드 결과',['홈','블랭크','원정'],tri(chance,.18),[home,'블랭크 엔드',away],'승무패');
      totals(i+'엔드 언더/오버',1.5);
    }
    yesNo('엑스트라 엔드 진행',.17);
  }
  if (sport==='golf') {
    for (let i=1;i<=9;i++) {
      outcome(i+'번 홀 승무패',[home,'동점',away],tri(chance,.53),[home+' 승','동점',away+' 승'],'승무패');
      yesNo(i+'번 홀 버디 이상',.39);
    }
    totals('동점 홀 언더/오버',8.5);
    yesNo('18번 홀까지 진행',.41);
    yesNo('연장 홀 진입',.16);
  }
  if (race) {
    const field = sport==='motorsport'?20:sport==='horse-racing'?12:8;
    for (const [side,p] of [['홈',chance],['원정',1-chance]]) {
      totals(side+' 최종 순위 언더/오버',half(field*(1-p)),{limits:[1.5,field-.5],suffix:'위'});
      yesNo(side+' 3위 이내',Math.min(.86,p*6/field));
      yesNo(side+' 완주',.91);
      if (timing) totals(side+' 기록 언더/오버',half((total+(side==='홈'?line:-line))/2),{suffix:'초'});
    }
    totals('두 선수 순위 차이',half(field*.24),{limits:[1.5,field-1.5],suffix:'위'});
    if (sport==='motorsport') {
      result('예선 상대 순위',false);
      firstTeam('빠른 랩 타임');
      totals('완주 드라이버 수',16.5);
      yesNo('세이프티 카 출동',.54);
    }
  }
  if (sport==='fencing' || sport==='bowling' || sport==='weightlifting') {
    teamTotals(unit || '득점');
    if(sport==='weightlifting'){
      for(const name of ['인상','용상']) {
        const frac = name === '인상' ? .45 : .55;
        result(name+' 승자',false);
        handicap(name+' 핸디캡',half(line*frac));
        totals(name+' 합계 언더/오버',half(total*frac),{suffix:'kg',step:2});
      }
      for (const side of ['홈','원정']) yesNo(side+' 1차 인상 성공',.83);
    } else if(sport==='bowling') {
      for (const side of ['홈','원정']) {
        totals(side+' 스트라이크 횟수',6.5);
        yesNo(side+' 첫 프레임 스트라이크',.58);
        yesNo(side+' 더블 달성',.73);
      }
      result('첫 5프레임 승자',true);
      totals('첫 5프레임 합계',half(total/2));
    } else {
      firstTeam('첫 득점');
      firstTeam('5점 선취');
      firstTeam('10점 선취');
      if (league.id==='epee') for(let i=1;i<=3;i++) result(i+'피리어드 결과',true);
      else for(let i=1;i<=9;i++) result(i+'번째 릴레이 결과',true);
      totals('최종 점수 차',half(width),{limits:[1.5,12.5]});
      yesNo('연장전 진행',.15);
    }
  }
  return offers;
}
