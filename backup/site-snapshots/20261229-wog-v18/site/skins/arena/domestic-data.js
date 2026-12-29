'use strict';

// Snapshot of skin 1's sports-domestic.html. The first column is the 3566 node suffix.
// KST, teams [name, badge], result, home handicap and total [line, left price, right price].
// A missing market has no selectable prices. These fixed samples never use the rolling feed's clock.
const domesticSchedule = (() => {
  const rows = [
    [584, 'premier-league', '2026-12-08 18:30', ['맨체스터 시티','manchester-city'], ['리버풀','liverpool'], [1.86,4.30,4.35], [-1.5,2.90,1.53], [3.5,1.79,2.27]],
    [618, 'kbl', '2026-12-08 19:00', ['서울 SK','seoul-sk-knights'], ['부산 KCC','busan-kcc-egis'], [1.24,5.13], [-10.5,2.07,1.94], [163.5,1.99,2.00]],
    [656, 'la-liga', '2026-12-08 19:00', ['레알 마드리드','real-madrid'], ['FC 바르셀로나','barcelona'], [3.03,4.52,2.23], [0.5,1.85,2.18], [5.5,2.03,1.96]],
    [690, 'v-league-men', '2026-12-08 19:00', ['대한항공','korean-air-jumbos'], ['현대캐피탈','hyundai-capital-skywalkers'], [2.40,1.71], [3.5,2.02,1.98], [185.5,1.99,2.01]],
    [728, 'v-league-women', '2026-12-08 19:00', ['흥국생명','heungkuk-life-insurance-volleyballclub-pinkspiders'], ['IBK기업은행','ibk-altos-volleyball-team'], [2.74,1.57], [6.5,2.00,2.00], [180.5,2.00,2.00]],
    [759, 'bundesliga', '2026-12-08 21:00', ['바이에른 뮌헨','bayern-munich'], ['도르트문트','borussia-dortmund'], [2.48,4.03,2.85], [-0.5,2.33,1.75], [4.5,1.96,2.04]],
    [798, 'serie-a', '2026-12-08 21:15', ['유벤투스','juventus'], ['피오렌티나','fiorentina'], [1.34,5.63,13.28], [-1.5,1.86,2.16], [2.5,2.36,1.73]],
    [832, 'serie-a', '2026-12-08 21:45', ['인터 밀란','internazionale'], ['AC 밀란','ac-milan'], [1.82,3.97,5.06], [-1.5,2.94,1.52], [2.5,2.09,1.91]],
    [871, 'ligue-1', '2026-12-08 22:30', ['파리 생제르맹','paris-saint-germain'], ['마르세유','marseille'], [1.82,4.82,4.11], [-1.5,2.28,1.78], [5.5,2.12,1.89]],
    [910, 'k-league-1', '2026-12-08 22:30', ['FC 서울','fc-seoul'], ['울산 HD','ulsan-hd'], [3.29,4.18,2.19], [0.5,1.82,2.22], [4.5,2.15,1.88]],
    [944, 'k-league-1', '2026-12-09 00:00', ['포항 스틸러스','pohang-steelers'], ['전북 현대','jeonbuk-hyundai-motors'], [3.22,4.16,2.24], [0.5,1.82,2.21], [4.5,2.15,1.87]],
    [983, 'premier-league', '2026-12-09 00:30', ['맨체스터 유나이티드','manchester-united'], ['아스널','arsenal'], [2.32,4.53,2.88], [-0.5,2.24,1.81], [5.5,2.00,2.01]],
    [1022, 'nhl', '2026-12-09 00:30', ['오타와 세너터스','ottawa-senators'], ['토론토 메이플리프스','toronto-maple-leafs'], [3.59,4.55,1.99], [0.5,1.97,2.03], [5.5,1.93,2.08]],
    [1056, 'nhl', '2026-12-09 00:30', ['버팔로 세이버스','buffalo-sabres'], ['워싱턴 캐피털스','washington-capitals'], [2.99,4.39,2.28], [0.5,1.83,2.20], [5.5,1.79,2.27]],
    [1090, 'nhl', '2026-12-09 00:30', ['플로리다 팬서스','florida-panthers'], ['시카고 블랙호크스','chicago-blackhawks'], [1.41,6.11,7.85], [-2.5,2.26,1.79], [5.5,1.88,2.15]],
    [1124, 'nhl', '2026-12-09 00:30', ['LA 킹스','los-angeles-kings'], ['애너하임 덕스','anaheim-ducks'], [2.40,4.57,2.74], [-0.5,2.33,1.75], [5.5,2.24,1.81]],
    [1158, 'nhl', '2026-12-09 01:00', ['뉴저지 데블스','new-jersey-devils'], ['디트로이트 레드윙스','detroit-red-wings'], [2.19,4.49,3.12], [-0.5,2.13,1.89], [5.5,1.95,2.05]],
    [1192, 'nhl', '2026-12-09 01:00', ['콜럼버스 블루재키츠','columbus-blue-jackets'], ['탬파베이 라이트닝','tampa-bay-lightning'], [3.97,4.43,1.91], [0.5,2.13,1.89], [4.5,2.16,1.86]],
    [1226, 'nhl', '2026-12-09 01:00', ['댈러스 스타스','dallas-stars'], ['위니펙 제츠','winnipeg-jets'], [2.75,4.33,2.47], [1.5,1.41,3.41], [4.5,2.24,1.81]],
    [1267, 'v-league-women', '2026-12-09 01:00', ['정관장','jung-kwan-jang-red-sparks'], ['GS칼텍스','gs-caltex-seoul-kixx-volleyball-club'], [1.07,15.48], [-23.5,2.00,2.01], [129.5,1.95,2.05]],
    [1298, 'premier-league', '2026-12-09 02:00', ['첼시','chelsea'], ['에버턴','everton'], [1.46,4.83,9.24], [-1.5,2.14,1.87], [2.5,2.00,2.00]],
    [1337, 'uefa-champions-league', '2026-12-09 02:45', ['벤피카','benfica'], ['페예노르트','feyenoord-rotterdam'], [2.28,4.13,3.14], [-0.5,2.24,1.81], [3.5,2.10,1.91]],
    [1371, 'uefa-champions-league', '2026-12-09 02:45', ['레알 마드리드','real-madrid'], ['아약스','ajax-amsterdam'], [1.23,8.31,14.44], [-2.5,2.20,1.84], [3.5,2.43,1.71]],
    [1405, 'uefa-champions-league', '2026-12-09 05:00', ['애스턴 빌라','aston-villa'], ['파리 생제르맹','paris-saint-germain'], [3.60,4.11,2.09], [0.5,1.93,2.08], [3.5,1.81,2.23]],
    [1439, 'uefa-champions-league', '2026-12-09 05:00', ['나폴리','napoli'], ['FC 포르투','fc-porto'], [1.90,4.51,3.98], [-0.5,1.88,2.14], [3.5,2.10,1.91]],
    [1473, 'uefa-champions-league', '2026-12-09 05:00', ['아스널','arsenal'], ['RB 라이프치히','rb-leipzig'], [2.07,4.46,3.42], [-0.5,2.05,1.95], [3.5,2.12,1.89]],
    [1507, 'uefa-champions-league', '2026-12-09 05:00', ['FC 바르셀로나','barcelona'], ['맨체스터 시티','manchester-city'], [2.05,4.51,3.42], [-0.5,2.03,1.97], [3.5,2.18,1.85]],
    [1541, 'uefa-champions-league', '2026-12-09 05:00', ['AS 로마','as-roma'], ['스포르팅 CP','sporting-cp'], [1.60,4.90,5.89], [-1.5,2.33,1.75], [3.5,1.91,2.10]],
    [1575, 'uefa-champions-league', '2026-12-09 05:00', ['리버풀','liverpool'], ['인터 밀란','internazionale'], [2.66,3.67,2.84], [0.5,1.60,2.67], [2.5,2.42,1.71]],
    [1609, 'uefa-champions-league', '2026-12-09 05:00', ['바이에른 뮌헨','bayern-munich'], ['셀틱','celtic'], [1.25,8.21,12.83], [-2.5,2.32,1.76], [3.5,2.46,1.68]],
    [1648, 'mlb', '2026-12-09 08:00', ['LA 다저스','los-angeles-dodgers'], ['샌프란시스코 자이언츠','san-francisco-giants']],
    [1661, 'mlb', '2026-12-09 08:00', ['뉴욕 양키스','new-york-yankees'], ['보스턴 레드삭스','boston-red-sox']],
    [1681, 'kbl', '2026-12-09 08:00', ['안양 정관장','anyang-jung-kwan-jang'], ['울산 현대모비스','ulsan-hyundai-mobis-phoebus'], [2.91,1.52], [5.5,1.97,2.02], [156.5,2.01,1.99]],
    [1712, 'nba', '2026-12-09 09:00', ['골든스테이트 워리어스','golden-state-warriors'], ['LA 레이커스','los-angeles-lakers'], [2.87,1.53], [5.5,1.97,2.02], [216.5,1.97,2.02]],
    [1748, 'la-liga', '2026-12-09 09:00', ['아틀레티코 마드리드','atletico-madrid'], ['비야레알','villarreal'], [1.73,4.62,4.90], null, [5.5,1.89,2.13]],
    [1778, 'nhl', '2026-12-09 09:00', ['뉴욕 레인저스','new-york-rangers'], ['뉴욕 아일랜더스','new-york-islanders'], [1.65,5.04,5.13], [-1.5,1.92,2.09], [5.5,2.37,1.73]],
    [1812, 'nhl', '2026-12-09 09:00', ['몬트리올 캐나디언스','montreal-canadiens'], ['보스턴 브루인스','boston-bruins'], [2.59,4.31,2.61], [0.5,1.64,2.55], [5.5,2.23,1.81]],
    [1846, 'nhl', '2026-12-09 09:00', ['피츠버그 펭귄스','pittsburgh-penguins'], ['필라델피아 플라이어스','philadelphia-flyers'], [2.31,4.35,2.97], [-0.5,2.27,1.79], [5.5,2.16,1.86]],
    [1880, 'nhl', '2026-12-09 09:00', ['캐롤라이나 허리케인스','carolina-hurricanes'], ['내슈빌 프레더터스','nashville-predators'], [2.00,4.60,3.54], [-0.5,1.97,2.03], [6.5,1.76,2.30]],
    [1914, 'nhl', '2026-12-09 09:00', ['콜로라도 애벌랜치','colorado-avalanche'], ['미네소타 와일드','minnesota-wild'], [2.21,4.36,3.14], [-0.5,2.18,1.85], [5.5,2.15,1.87]],
    [1948, 'nhl', '2026-12-09 09:30', ['세인트루이스 블루스','st-louis-blues'], ['유타 매머드','utah-mammoth'], [1.91,4.63,3.83], [-0.5,1.86,2.16], [6.5,1.73,2.37]],
    [1987, 'mls', '2026-12-09 10:00', ['LA FC','lafc'], ['인터 마이애미','inter-miami-cf'], [3.45,4.71,2.01], [0.5,2.00,2.00], [5.5,2.16,1.85]],
    [2026, 'nhl', '2026-12-09 10:00', ['캘거리 플레임스','calgary-flames'], ['에드먼턴 오일러스','edmonton-oilers'], [3.00,4.35,2.29], [0.5,1.80,2.24], [5.5,2.17,1.85]],
    [2060, 'nhl', '2026-12-09 10:00', ['밴쿠버 캐넉스','vancouver-canucks'], ['시애틀 크라켄','seattle-kraken'], [2.17,4.41,3.21], [-0.5,2.12,1.89], [5.5,2.19,1.83]],
    [2094, 'nhl', '2026-12-09 10:00', ['산호세 샤크스','san-jose-sharks'], ['베이거스 골든 나이츠','vegas-golden-knights'], [2.65,4.38,2.53], [0.5,1.69,2.46], [5.5,2.34,1.74]],
    [2133, 'kbo', '2026-12-09 11:05', ['LG 트윈스','lg-twins'], ['두산 베어스','doosan-bears']],
    [2146, 'kbo', '2026-12-09 11:30', ['KIA 타이거즈','kia-tigers'], ['삼성 라이온즈','samsung-lions']],
    [2159, 'kbo', '2026-12-09 11:30', ['한화 이글스','hanwha-eagles'], ['롯데 자이언츠','lotte-giants']],
    [2172, 'kbo', '2026-12-09 11:30', ['SSG 랜더스','ssg-landers'], ['키움 히어로즈','kiwoom-heroes']],
    [2185, 'kbo', '2026-12-09 11:30', ['KT 위즈','kt-wiz'], ['NC 다이노스','nc-dinos']],
    [2205, 'nba', '2026-12-09 11:30', ['밀워키 벅스','milwaukee-bucks'], ['보스턴 셀틱스','boston-celtics'], [3.99,1.33], [8.5,2.00,2.00], [219.5,1.99,2.01]],
    [2236, 'ligue-1', '2026-12-09 12:00', ['올랭피크 리옹','lyon'], ['AS 모나코','as-monaco'], [2.79,4.46,2.38], [0.5,1.74,2.35], [5.5,1.95,2.06]],
    [2277, 'bundesliga', '2026-12-09 12:00', ['레버쿠젠','bayer-leverkusen'], ['프랑크푸르트','eintracht-frankfurt'], [2.32,4.42,2.91], [-0.5,2.27,1.78], [6.5,1.76,2.31]],
    [2311, 'premier-league', '2026-12-09 15:30', ['토트넘 홋스퍼','tottenham-hotspur'], ['뉴캐슬 유나이티드','newcastle-united'], [2.10,4.15,3.52], [-0.5,2.08,1.92], [3.5,1.66,2.52]]
  ];
  const titles = { 'v-league-men':'V리그 남자', 'v-league-women':'V리그 여자', kbo:'KBO' };
  const leagues = [
    'premier-league','la-liga','bundesliga','serie-a','ligue-1','k-league-1','mls','uefa-champions-league',
    'nba','kbl','kbo','mlb','v-league-men','v-league-women','nhl'
  ].map(id=>{
    const { sport, place, flag, title, mark, keywords }=overseasSchedule.leagues.find(l=>l.id===id);
    return { id, sport, place:id==='nhl'?'북미':place, flag, title:titles[id] || title,
      mark, keywords, games:[] };
  });
  const team=([name,key])=>({name,key,image:'teams/'+key});
  const fixtures=rows.map(([key,id,stamp,home,away,result,handicap,total])=>{
    const league=leagues.find(l=>l.id===id);
    const f={id:'d-'+key, source:'3566:'+key, domestic:true, league, stamp, home:team(home), away:team(away),
      result, handicap, total};
    league.games.push(f);
    return f;
  });
  const popular=[584,656,690,1022,1158,1648,1712].map(key=>fixtures.find(f=>f.id==='d-'+key));

  function markets(f) {
    if (!f.result) return [];
    const option=(label,choice,odd)=>({label,choice,odd});
    const offer=(title,line,options)=>({title,rows:[{line,options}]});
    const win=[option('홈',f.home.name,f.result[0]),option('원정',f.away.name,f.result.at(-1))];
    if (f.result.length===3) win.splice(1,0,option('무승부','무승부',f.result[1]));
    const {sport}=f.league;
    const extension=sport==='basketball'?'(연장포함)':'(연장미포함)';
    const title=sport==='volleyball'?'아시안 핸디캡 득점':(sport==='basketball'?'아시안핸디캡':'아시안 핸디캡')+extension;
    const signed=n=>n>0?'+'+n:String(n);
    const [line,home,away]=f.handicap || [];
    const [points,under,over]=f.total;
    return [
      offer(win.length===3?'승무패':'승패','',win),
      f.handicap ? offer(title,'H '+line,[
        option('홈',f.home.name+' '+signed(line),home),option('원정',f.away.name+' '+signed(-line),away)
      ]) : offer('핸디캡','',[]),
      offer('언더/오버'+extension,String(points),[
        option('언더','언더 '+points,under),option('오버','오버 '+points,over)
      ])
    ];
  }
  return { leagues, fixtures, popular, markets };
})();
