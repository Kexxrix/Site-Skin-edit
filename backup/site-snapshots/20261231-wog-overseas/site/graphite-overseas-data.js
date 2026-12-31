'use strict';

// Local schedule only. Club names/keys follow TEMP/Sports-Images. Times are KST.
// A fixture keeps its ID and offer prices when the list is filtered or reloaded.
const overseasSchedule = (() => {
  const sports = {
    soccer: '축구', basketball: '농구', baseball: '야구', volleyball: '배구', 'ice-hockey': '아이스하키',
    tennis: '테니스', 'table-tennis': '탁구', badminton: '배드민턴', 'american-football': '미식축구', esports: 'E스포츠',
    handball: '핸드볼', rugby: '럭비', cricket: '크리켓', boxing: '복싱', mma: '종합격투기',
    darts: '다트', billiards: '당구', golf: '골프', motorsport: '모터스포츠', curling: '컬링',
    fencing: '펜싱', bowling: '볼링', 'australian-football': '호주식 풋볼', kabaddi: '카바디', 'horse-racing': '경마',
    athletics: '육상', swimming: '수영', cycling: '사이클', skiing: '스키', weightlifting: '역도'
  };
  const countries = {
    kr:'대한민국', jp:'일본', cn:'중국', tw:'대만', hk:'홍콩', th:'태국', vn:'베트남', id:'인도네시아',
    my:'말레이시아', sg:'싱가포르', ph:'필리핀', in:'인도', pk:'파키스탄', bd:'방글라데시', lk:'스리랑카',
    np:'네팔', kz:'카자흐스탄', uz:'우즈베키스탄', ir:'이란', iq:'이라크', sa:'사우디아라비아', ae:'아랍에미리트',
    qa:'카타르', tr:'튀르키예', gb:'영국', 'gb-eng':'잉글랜드', 'gb-sct':'스코틀랜드', 'gb-wls':'웨일스', 'gb-nir':'북아일랜드',
    fr:'프랑스', de:'독일', es:'스페인', it:'이탈리아', pt:'포르투갈', nl:'네덜란드', be:'벨기에',
    ch:'스위스', at:'오스트리아', se:'스웨덴', no:'노르웨이', dk:'덴마크', fi:'핀란드', is:'아이슬란드',
    ie:'아일랜드', pl:'폴란드', cz:'체코', sk:'슬로바키아', hu:'헝가리', ro:'루마니아', bg:'불가리아',
    gr:'그리스', hr:'크로아티아', rs:'세르비아', si:'슬로베니아', ua:'우크라이나', ge:'조지아',
    lt:'리투아니아', lv:'라트비아', us:'미국', ca:'캐나다', mx:'멕시코', br:'브라질', ar:'아르헨티나',
    uy:'우루과이', cl:'칠레', co:'콜롬비아', pe:'페루', ec:'에콰도르', ve:'베네수엘라', do:'도미니카 공화국',
    cu:'쿠바', au:'호주', nz:'뉴질랜드', za:'남아프리카공화국', eg:'이집트', ma:'모로코', ng:'나이지리아',
    gh:'가나', ke:'케냐', et:'에티오피아', jm:'자메이카'
  };
  const leagues = [];
  const clubs = new Map();
  function club(id, sport, title, flag, time, keywords, entrants) {
    const teams = entrants.map(([key, name]) => {
      const team = { key, name, image: 'teams/' + key };
      clubs.set(key, team);
      return team;
    });
    leagues.push({ id, sport, title, flag, time, keywords, teams, mark: 'leagues/' + id, rounds: 3 });
  }

  club('premier-league', 'soccer', '프리미어리그', 'gb-eng', '00:30', 'EPL 잉글리시 프리미어 리그 잉글랜드 PL', [
    ['liverpool', '리버풀'], ['sunderland', '선덜랜드'],
    ['chelsea', '첼시'], ['crystal-palace', '크리스털 팰리스'],
    ['manchester-city', '맨체스터 시티'], ['leeds-united', '리즈 유나이티드'],
    ['hull-city', '헐 시티'], ['nottingham-forest', '노팅엄 포리스트'],
    ['aston-villa', '애스턴 빌라'], ['everton', '에버턴'],
    ['newcastle-united', '뉴캐슬 유나이티드'], ['manchester-united', '맨체스터 유나이티드'],
    ['afc-bournemouth', '본머스'], ['brighton-hove-albion', '브라이턴'],
    ['brentford', '브렌트퍼드'], ['arsenal', '아스널'],
    ['coventry-city', '코번트리 시티'], ['fulham', '풀럼'],
    ['ipswich-town', '입스위치 타운'], ['tottenham-hotspur', '토트넘 홋스퍼'],
  ]);
  club('nba', 'basketball', 'NBA', 'us', '09:00', '미국 프로농구', [
    ['boston-celtics', '보스턴 셀틱스'], ['charlotte-hornets', '샬럿 호니츠'],
    ['oklahoma-city-thunder', '오클라호마시티'], ['brooklyn-nets', '브루클린 네츠'],
    ['new-orleans-pelicans', '뉴올리언스 펠리컨스'], ['los-angeles-lakers', 'LA 레이커스'],
    ['dallas-mavericks', '댈러스 매버릭스'], ['orlando-magic', '올랜도 매직'],
    ['milwaukee-bucks', '밀워키 벅스'], ['new-york-knicks', '뉴욕 닉스'],
    ['san-antonio-spurs', '샌안토니오 스퍼스'], ['toronto-raptors', '토론토 랩터스'],
    ['atlanta-hawks', '애틀랜타 호크스'], ['indiana-pacers', '인디애나 페이서스'],
    ['phoenix-suns', '피닉스 선스'], ['sacramento-kings', '새크라멘토 킹스'],
    ['la-clippers', 'LA 클리퍼스'], ['minnesota-timberwolves', '미네소타 팀버울브스'],
    ['golden-state-warriors', '골든스테이트 워리어스'], ['denver-nuggets', '덴버 너기츠'],
    ['chicago-bulls', '시카고 불스'], ['cleveland-cavaliers', '클리블랜드 캐벌리어스'],
    ['detroit-pistons', '디트로이트 피스턴스'], ['houston-rockets', '휴스턴 로키츠'],
    ['memphis-grizzlies', '멤피스 그리즐리스'], ['miami-heat', '마이애미 히트'],
    ['philadelphia-76ers', '필라델피아 76ers'], ['portland-trail-blazers', '포틀랜드 트레일블레이저스'],
    ['utah-jazz', '유타 재즈'], ['washington-wizards', '워싱턴 위저즈'],
  ]);
  club('kbo', 'baseball', 'KBO 리그', 'kr', '18:30', '한국 프로야구', [
    ['samsung-lions', '삼성 라이온즈'], ['kiwoom-heroes', '키움 히어로즈'],
    ['lg-twins', 'LG 트윈스'], ['doosan-bears', '두산 베어스'],
    ['kia-tigers', 'KIA 타이거즈'], ['hanwha-eagles', '한화 이글스'],
    ['ssg-landers', 'SSG 랜더스'], ['lotte-giants', '롯데 자이언츠'],
    ['kt-wiz', 'KT 위즈'], ['nc-dinos', 'NC 다이노스'],
  ]);
  club('v-league-men', 'volleyball', 'V리그 남자부', 'kr', '19:00', 'KOVO 남자배구', [
    ['korean-air-jumbos', '대한항공'], ['kepco-vixtorm', '한국전력'],
    ['hyundai-capital-skywalkers', '현대캐피탈'], ['wooricard-woori-won', '우리카드'],
    ['ok-savingsbank-okman', 'OK저축은행'], ['samsung-bluefang-volleyball-club', '삼성화재'],
    ['kb-insurance-stars', 'KB손해보험'],
  ]);
  club('nhl', 'ice-hockey', 'NHL', 'us', '09:30', '북미 하키 캐나다', [
    ['new-york-rangers', '뉴욕 레인저스'], ['boston-bruins', '보스턴 브루인스'],
    ['pittsburgh-penguins', '피츠버그 펭귄스'], ['washington-capitals', '워싱턴 캐피털스'],
    ['vegas-golden-knights', '베이거스 골든 나이츠'], ['los-angeles-kings', 'LA 킹스'],
    ['montreal-canadiens', '몬트리올 캐나디언스'], ['tampa-bay-lightning', '탬파베이 라이트닝'],
    ['st-louis-blues', '세인트루이스 블루스'], ['edmonton-oilers', '에드먼턴 오일러스'],
    ['utah-mammoth', '유타 매머드'], ['winnipeg-jets', '위니펙 제츠'],
    ['anaheim-ducks', '애너하임 덕스'], ['buffalo-sabres', '버팔로 세이버스'],
    ['calgary-flames', '캘거리 플레임스'], ['carolina-hurricanes', '캐롤라이나 허리케인스'],
    ['chicago-blackhawks', '시카고 블랙호크스'], ['colorado-avalanche', '콜로라도 애벌랜치'],
    ['columbus-blue-jackets', '콜럼버스 블루재키츠'], ['dallas-stars', '댈러스 스타스'],
    ['detroit-red-wings', '디트로이트 레드윙스'], ['florida-panthers', '플로리다 팬서스'],
    ['minnesota-wild', '미네소타 와일드'], ['nashville-predators', '내슈빌 프레더터스'],
    ['new-jersey-devils', '뉴저지 데블스'], ['new-york-islanders', '뉴욕 아일런더스'],
    ['ottawa-senators', '오타와 세너터스'], ['philadelphia-flyers', '필라델피아 플라이어스'],
    ['san-jose-sharks', '산호세 샤크스'], ['seattle-kraken', '시애틀 크라켄'],
    ['toronto-maple-leafs', '토론토 메이플리프스'], ['vancouver-canucks', '밴쿠버 캐넉스'],
  ]);
  club('la-liga', 'soccer', '라리가', 'es', '03:00', '프리메라 디비시온', [
    ['real-sociedad', '레알 소시에다드'], ['real-madrid', '레알 마드리드'],
    ['barcelona', 'FC 바르셀로나'], ['atletico-madrid', '아틀레티코 마드리드'],
    ['sevilla', '세비야'], ['real-betis', '레알 베티스'],
    ['rayo-vallecano', '라요 바예카노'], ['valencia', '발렌시아'],
    ['alaves', '알라베스'], ['athletic-club', '아틀레틱 빌바오'],
    ['celta-vigo', '셀타 비고'], ['deportivo', '데포르티보'],
    ['elche', '엘체'], ['espanyol', '에스파뇰'],
    ['getafe', '헤타페'], ['levante', '레반테'],
    ['malaga', '말라가'], ['osasuna', '오사수나'],
    ['racing-santander', '라싱 산탄데르'], ['villarreal', '비야레알'],
  ]);
  club('bundesliga', 'soccer', '분데스리가', 'de', '00:45', '독일 1부', [
    ['bayern-munich', '바이에른 뮌헨'], ['borussia-dortmund', '도르트문트'],
    ['rb-leipzig', 'RB 라이프치히'], ['bayer-leverkusen', '레버쿠젠'],
    ['eintracht-frankfurt', '프랑크푸르트'], ['borussia-monchengladbach', '묀헨글라트바흐'],
    ['1-fc-union-berlin', '우니온 베를린'], ['fc-augsburg', '아우크스부르크'],
    ['fc-cologne', '쾰른'], ['hamburg-sv', '함부르크'],
    ['mainz', '마인츠'], ['sc-freiburg', '프라이부르크'],
    ['sc-paderborn-07', '파더보른'], ['sv-elversberg', '엘버스베르크'],
    ['schalke-04', '샬케 04'], ['tsg-hoffenheim', '호펜하임'],
    ['vfb-stuttgart', '슈투트가르트'], ['werder-bremen', '베르더 브레멘'],
  ]);
  club('serie-a', 'soccer', '세리에 A', 'it', '04:30', '세리에A', [
    ['ac-milan', 'AC 밀란'], ['internazionale', '인터 밀란'],
    ['juventus', '유벤투스'], ['napoli', '나폴리'],
    ['as-roma', 'AS 로마'], ['lazio', '라치오'],
    ['atalanta', '아탈란타'], ['bologna', '볼로냐'],
    ['cagliari', '칼리아리'], ['como', '코모'],
    ['fiorentina', '피오렌티나'], ['frosinone', '프로시노네'],
    ['genoa', '제노아'], ['lecce', '레체'],
    ['monza', '몬차'], ['parma', '파르마'],
    ['sassuolo', '사수올로'], ['torino', '토리노'],
    ['udinese', '우디네세'], ['venezia', '베네치아'],
  ]);
  club('ligue-1', 'soccer', '리그 1', 'fr', '04:45', '리그앙', [
    ['paris-saint-germain', '파리 생제르맹'], ['marseille', '마르세유'],
    ['as-monaco', 'AS 모나코'], ['lille', '릴'],
    ['lyon', '올랭피크 리옹'], ['nice', '니스'],
    ['aj-auxerre', '오세르'], ['angers', '앙제'],
    ['brest', '브레스트'], ['le-havre-ac', '르아브르'],
    ['le-mans', '르망'], ['lens', '랑스'],
    ['lorient', '로리앙'], ['paris-fc', '파리 FC'],
    ['stade-rennais', '렌'], ['strasbourg', '스트라스부르'],
    ['toulouse', '툴루즈'], ['troyes', '트루아'],
  ]);
  club('k-league-1', 'soccer', 'K리그1', 'kr', '14:00', 'K리그 클래식', [
    ['fc-seoul', 'FC 서울'], ['ulsan-hd', '울산 HD'],
    ['jeonbuk-hyundai-motors', '전북 현대'], ['jeju-sk', '제주 SK'],
    ['gangwon-fc', '강원 FC'], ['daejeon-hana-citizen', '대전 하나시티즌'],
    ['incheon-united', '인천 유나이티드'], ['pohang-steelers', '포항 스틸러스'],
    ['fc-anyang', 'FC 안양'], ['gwangju-fc', '광주 FC'],
    ['bucheon-fc-1995', '부천 FC 1995'], ['gimcheon-sangmu', '김천 상무'],
  ]);
  club('k-league-2', 'soccer', 'K리그2', 'kr', '16:00', 'K리그 챌린지', [
    ['suwon-samsung-bluewings', '수원 삼성'], ['daegu-fc', '대구 FC'],
    ['suwon-fc', '수원 FC'], ['seoul-e-land', '서울 이랜드'],
    ['hwaseong-fc', '화성 FC'], ['busan-ipark', '부산 아이파크'],
    ['gyeongnam-fc', '경남 FC'], ['gimpo-fc', '김포 FC'],
    ['chungnam-asan', '충남 아산'], ['seongnam-fc', '성남 FC'],
    ['yongin-fc', '용인 FC'], ['chungbuk-cheongju', '충북 청주'],
    ['paju-frontier', '파주 프런티어'], ['cheonan-city', '천안 시티'],
    ['ansan-greeners', '안산 그리너스'], ['jeonnam-dragons', '전남 드래곤즈'],
    ['gimhae-fc', '김해 FC'],
  ]);
  club('mls', 'soccer', 'MLS', 'us', '08:30', '메이저리그 사커', [
    ['inter-miami-cf', '인터 마이애미'], ['lafc', 'LAFC'],
    ['la-galaxy', 'LA 갤럭시'], ['sporting-kansas-city', '스포팅 캔자스시티'],
    ['atlanta-united-fc', '애틀랜타 유나이티드'], ['austin-fc', '오스틴 FC'],
    ['cf-montreal', 'CF 몬트리올'], ['charlotte-fc', '샬럿 FC'],
    ['chicago-fire-fc', '시카고 파이어'], ['colorado-rapids', '콜로라도 래피즈'],
    ['columbus-crew', '콜럼버스 크루'], ['d-c-united', 'DC 유나이티드'],
    ['fc-cincinnati', 'FC 신시내티'], ['fc-dallas', 'FC 댈러스'],
    ['houston-dynamo-fc', '휴스턴 다이너모'], ['minnesota-united-fc', '미네소타 유나이티드'],
    ['nashville-sc', '내슈빌 SC'], ['new-england-revolution', '뉴잉글랜드'],
    ['new-york-city-fc', '뉴욕 시티 FC'], ['orlando-city-sc', '올랜도 시티'],
    ['philadelphia-union', '필라델피아 유니언'], ['portland-timbers', '포틀랜드 팀버스'],
    ['real-salt-lake', '리얼 솔트레이크'], ['red-bull-new-york', '뉴욕 레드불스'],
    ['san-diego-fc', '샌디에이고 FC'], ['san-jose-earthquakes', '산호세 어스퀘이크스'],
    ['seattle-sounders-fc', '시애틀 사운더스'], ['st-louis-city-sc', '세인트루이스 시티'],
    ['toronto-fc', '토론토 FC'], ['vancouver-whitecaps', '밴쿠버 화이트캡스'],
  ]);
  club('nwsl', 'soccer', 'NWSL', 'us', '09:15', '미국 여자축구', [
    ['angel-city-fc', '엔젤 시티'], ['bay-fc', '베이 FC'],
    ['boston-legacy-fc', '보스턴 레거시'], ['chicago-stars-fc', '시카고 스타스'],
    ['denver-summit-fc', '덴버 서밋'], ['gotham-fc', '고섬 FC'],
    ['houston-dash', '휴스턴 대시'], ['kansas-city-current', '캔자스시티 커런트'],
    ['north-carolina-courage', '노스캐롤라이나'], ['orlando-pride', '올랜도 프라이드'],
    ['portland-thorns-fc', '포틀랜드 손스'], ['racing-louisville-fc', '루이빌'],
    ['san-diego-wave-fc', '샌디에이고 웨이브'], ['seattle-reign-fc', '시애틀 레인'],
    ['utah-royals', '유타 로열스'], ['washington-spirit', '워싱턴 스피릿'],
  ]);
  club('eredivisie', 'soccer', '에레디비시', 'nl', '02:15', '네덜란드 1부', [
    ['ajax-amsterdam', '아약스'], ['feyenoord-rotterdam', '페예노르트'],
    ['psv-eindhoven', 'PSV 에인트호번'], ['az-alkmaar', 'AZ 알크마르'],
    ['ado-den-haag', '덴하흐'], ['excelsior', '엑셀시오르'],
    ['fc-groningen', '흐로닝언'], ['fc-twente', '트벤테'],
    ['fc-utrecht', '위트레흐트'], ['fortuna-sittard', '시타르트'],
    ['go-ahead-eagles', '고 어헤드 이글스'], ['heerenveen', '헤이렌베인'],
    ['nec-nijmegen', '네이메헌'], ['pec-zwolle', '즈볼러'],
    ['sc-cambuur', '캄뷔르'], ['sparta-rotterdam', '스파르타 로테르담'],
    ['telstar', '텔스타'], ['willem-ii', '빌럼 II'],
  ]);
  club('primeira-liga', 'soccer', '프리메이라리가', 'pt', '04:15', '포르투갈 1부', [
    ['benfica', '벤피카'], ['fc-porto', 'FC 포르투'],
    ['sporting-cp', '스포르팅 CP'], ['braga', '브라가'],
    ['academico-de-viseu', '비제우'], ['alverca', '알베르카'],
    ['arouca', '아로카'], ['c-d-nacional', '나시오날'],
    ['casa-pia', '카사 피아'], ['estoril', '에스토릴'],
    ['estrela', '아마도라'], ['fc-famalicao', '파말리캉'],
    ['gil-vicente', '질 비센트'], ['maritimo', '마리티무'],
    ['moreirense', '모레이렌스'], ['rio-ave', '히우 아브'],
    ['santa-clara', '산타 클라라'], ['vitoria-de-guimaraes', '비토리아'],
  ]);
  club('scottish-premiership', 'soccer', '스코티시 프리미어십', 'gb-sct', '01:15', 'SPL', [
    ['celtic', '셀틱'], ['rangers', '레인저스'],
    ['dundee', '던디'], ['dundee-united', '던디 유나이티드'],
    ['aberdeen', '애버딘'], ['falkirk', '폴커크'],
    ['heart-of-midlothian', '하츠'], ['hibernian', '하이버니언'],
    ['kilmarnock', '킬마녹'], ['motherwell', '머더웰'],
    ['st-johnstone', '세인트 존스턴'], ['st-mirren', '세인트 미렌'],
  ]);
  club('efl-championship', 'soccer', 'EFL 챔피언십', 'gb-eng', '01:00', '잉글랜드 2부', [
    ['birmingham-city', '버밍엄 시티'], ['blackburn-rovers', '블랙번 로버스'],
    ['bolton-wanderers', '볼턴'], ['bristol-city', '브리스틀 시티'],
    ['burnley', '번리'], ['cardiff-city', '카디프 시티'],
    ['charlton-athletic', '찰턴'], ['derby-county', '더비 카운티'],
    ['lincoln-city', '링컨 시티'], ['middlesbrough', '미들즈브러'],
    ['millwall', '밀월'], ['norwich-city', '노리치 시티'],
    ['portsmouth', '포츠머스'], ['preston-north-end', '프레스턴'],
    ['queens-park-rangers', '퀸즈 파크 레인저스'], ['sheffield-united', '셰필드 유나이티드'],
    ['southampton', '사우샘프턴'], ['stoke-city', '스토크 시티'],
    ['swansea-city', '스완지 시티'], ['watford', '왓퍼드'],
    ['west-bromwich-albion', '웨스트 브로미치'], ['west-ham-united', '웨스트햄'],
    ['wolverhampton-wanderers', '울버햄프턴'], ['wrexham', '렉섬'],
  ]);
  club('kbl', 'basketball', 'KBL', 'kr', '19:00', '한국 프로농구', [
    ['goyang-sono-skygunners', '고양 소노'], ['seoul-sk-knights', '서울 SK'],
    ['changwon-lg-sakers', '창원 LG'], ['anyang-jung-kwan-jang', '안양 정관장'],
    ['wonju-db-promy', '원주 DB'], ['ulsan-hyundai-mobis-phoebus', '울산 현대모비스'],
    ['seoul-samsung-thunders', '서울 삼성'], ['busan-kcc-egis', '부산 KCC'],
    ['suwon-kt-sonicboom', '수원 KT'], ['daegu-kogas-pegasus', '대구 한국가스공사'],
  ]);
  club('wkbl', 'basketball', 'WKBL', 'kr', '19:00', '여자 프로농구', [
    ['kb-stars', 'KB 스타즈'], ['woori-bank-wooriwon', '우리은행'],
    ['hana-bank', '하나은행'], ['bnk-sum', 'BNK 썸'],
    ['samsung-life-blueminx', '삼성생명'], ['shinhan-bank-s-birds', '신한은행'],
  ]);
  club('wnba', 'basketball', 'WNBA', 'us', '10:00', '여자 프로농구', [
    ['atlanta-dream', '애틀랜타 드림'], ['chicago-sky', '시카고 스카이'],
    ['connecticut-sun', '코네티컷 선'], ['dallas-wings', '댈러스 윙스'],
    ['golden-state-valkyries', '골든스테이트 발키리스'], ['indiana-fever', '인디애나 피버'],
    ['las-vegas-aces', '라스베이거스 에이시스'], ['los-angeles-sparks', 'LA 스파크스'],
    ['minnesota-lynx', '미네소타 링크스'], ['new-york-liberty', '뉴욕 리버티'],
    ['phoenix-mercury', '피닉스 머큐리'], ['portland-fire', '포틀랜드 파이어'],
    ['seattle-storm', '시애틀 스톰'], ['toronto-tempo', '토론토 템포'],
    ['washington-mystics', '워싱턴 미스틱스'],
  ]);
  club('mlb', 'baseball', 'MLB', 'us', '08:05', '메이저리그', [
    ['los-angeles-dodgers', 'LA 다저스'], ['new-york-yankees', '뉴욕 양키스'],
    ['seattle-mariners', '시애틀 매리너스'], ['boston-red-sox', '보스턴 레드삭스'],
    ['kansas-city-royals', '캔자스시티 로열스'], ['philadelphia-phillies', '필라델피아 필리스'],
    ['chicago-cubs', '시카고 컵스'], ['chicago-white-sox', '시카고 화이트삭스'],
    ['arizona-diamondbacks', '애리조나 D백스'], ['athletics', '애슬레틱스'],
    ['atlanta-braves', '애틀랜타 브레이브스'], ['baltimore-orioles', '볼티모어 오리올스'],
    ['cincinnati-reds', '신시내티 레즈'], ['cleveland-guardians', '클리블랜드 가디언스'],
    ['colorado-rockies', '콜로라도 로키스'], ['detroit-tigers', '디트로이트 타이거스'],
    ['houston-astros', '휴스턴 애스트로스'], ['los-angeles-angels', 'LA 에인절스'],
    ['miami-marlins', '마이애미 말린스'], ['milwaukee-brewers', '밀워키 브루어스'],
    ['minnesota-twins', '미네소타 트윈스'], ['new-york-mets', '뉴욕 메츠'],
    ['pittsburgh-pirates', '피츠버그 파이리츠'], ['san-diego-padres', '샌디에이고 파드리스'],
    ['san-francisco-giants', '샌프란시스코 자이언츠'], ['st-louis-cardinals', '세인트루이스 카디널스'],
    ['tampa-bay-rays', '탬파베이 레이스'], ['texas-rangers', '텍사스 레인저스'],
    ['toronto-blue-jays', '토론토 블루제이스'], ['washington-nationals', '워싱턴 내셔널스'],
  ]);
  club('v-league-women', 'volleyball', 'V리그 여자부', 'kr', '19:00', 'KOVO 여자배구', [
    ['heungkuk-life-insurance-volleyballclub-pinkspiders', '흥국생명'], ['hyundai-e-c-hillstate-volleyball-team', '현대건설'],
    ['ibk-altos-volleyball-team', 'IBK기업은행'], ['jung-kwan-jang-red-sparks', '정관장'],
    ['korea-expressway-hipass', '한국도로공사'], ['gs-caltex-seoul-kixx-volleyball-club', 'GS칼텍스'],
    ['soop-soopers', 'SOOP 슈퍼스'],
  ]);
  club('nfl', 'american-football', 'NFL', 'us', '03:00', '미식축구 슈퍼볼', [
    ['kansas-city-chiefs', '캔자스시티 치프스'], ['buffalo-bills', '버펄로 빌스'],
    ['philadelphia-eagles', '필라델피아 이글스'], ['san-francisco-49ers', '샌프란시스코 포티나이너스'],
    ['baltimore-ravens', '볼티모어 레이븐스'], ['cincinnati-bengals', '신시내티 벵골스'],
    ['dallas-cowboys', '댈러스 카우보이스'], ['green-bay-packers', '그린베이 패커스'],
    ['arizona-cardinals', '애리조나 카디널스'], ['atlanta-falcons', '애틀랜타 팰컨스'],
    ['carolina-panthers', '캐롤라이나 팬서스'], ['chicago-bears', '시카고 베어스'],
    ['cleveland-browns', '클리블랜드 브라운스'], ['denver-broncos', '덴버 브롱코스'],
    ['detroit-lions', '디트로이트 라이온스'], ['houston-texans', '휴스턴 텍산스'],
    ['indianapolis-colts', '인디애나폴리스 콜츠'], ['jacksonville-jaguars', '잭슨빌 재규어스'],
    ['las-vegas-raiders', '라스베이거스 레이더스'], ['los-angeles-chargers', 'LA 차저스'],
    ['los-angeles-rams', 'LA 램스'], ['miami-dolphins', '마이애미 돌핀스'],
    ['minnesota-vikings', '미네소타 바이킹스'], ['new-england-patriots', '뉴잉글랜드 패트리어츠'],
    ['new-orleans-saints', '뉴올리언스 세인츠'], ['new-york-giants', '뉴욕 자이언츠'],
    ['new-york-jets', '뉴욕 제츠'], ['pittsburgh-steelers', '피츠버그 스틸러스'],
    ['seattle-seahawks', '시애틀 시호크스'], ['tampa-bay-buccaneers', '탬파베이 버커니어스'],
    ['tennessee-titans', '테네시 타이탄스'], ['washington-commanders', '워싱턴 커맨더스'],
  ]);

  // Continental cup ties are separate fixtures from the domestic club rounds.
  function cup(id, title, pairs, keywords) {
    leagues.push({ id, sport:'soccer', title, place:'유럽', time:'04:00', keywords, mark:'leagues/' + id,
      teams:pairs.split(' ').map(key => clubs.get(key)), rounds:1, offset:4 });
  }
  cup('uefa-champions-league', 'UEFA 챔피언스리그',
    'real-madrid manchester-city bayern-munich barcelona paris-saint-germain arsenal liverpool internazionale borussia-dortmund ac-milan atletico-madrid juventus benfica chelsea napoli bayer-leverkusen', 'UCL 챔스');
  cup('uefa-europa-league', 'UEFA 유로파리그',
    'as-roma manchester-united tottenham-hotspur ajax-amsterdam lyon fc-porto athletic-club vfb-stuttgart lazio real-sociedad sporting-cp eintracht-frankfurt', 'UEL');
  cup('uefa-conference-league', 'UEFA 콘퍼런스리그',
    'fiorentina crystal-palace sc-freiburg real-betis az-alkmaar braga strasbourg heart-of-midlothian rangers fc-twente', 'UECL 컨퍼런스리그');

  // National teams use their flags. Singles and head-to-heads show the competitor's country.
  function event(id, sport, title, entrants, mark, offset = 1) {
    const teams = entrants.split(' ').map(entry => {
      const [flag, label] = entry.split(':');
      return { key:flag, name:label?.replaceAll('_', ' ') || countries[flag], image:'flags/circle/' + flag };
    });
    const time = String(9 + leagues.length % 13).padStart(2,'0') + ':00';
    leagues.push({ id, sport, title, time, teams, place:'국제', offset, keywords:mark || '',
      mark:mark ? 'leagues/' + mark : 'icons/' + sport, rounds: 1 });
  }
  event('national-football','soccer','축구 국가대표 평가전','kr jp br ar de fr es gb-eng pt nl it hr mx us ma uy');
  event('national-women','soccer','여자 축구 국가대항전','us ca jp au kr cn de gb-eng fr es se nl', null, 5);
  event('asia','soccer','아시아 국가대항전','kr au jp ir qa sa id th ae uz iq vn', null, 7);
  event('world-basketball','basketball','농구 월드컵 예선','us ca rs fr es it kr jp cn ph br ar au nz de lt');
  event('asia-basketball','basketball','아시아컵 농구','kr cn jp ph ir au nz tw', null, 4);
  event('world-baseball','baseball','월드 베이스볼 클래식','kr jp us do tw au mx ve cu ca it nl');
  event('premier-baseball','baseball','프리미어 12','kr tw jp cu us mx do ve au nl ca ar', null, 5);
  event('vnl-men','volleyball','네이션스리그 남자부','pl it br fr jp ir us ca de rs ar tr');
  event('vnl-women','volleyball','네이션스리그 여자부','kr jp cn it br tr us pl rs th de nl', null, 2);
  event('world-ice','ice-hockey','아이스하키 세계선수권','ca us se fi cz sk ch de lv no dk at');
  event('world-ice-junior','ice-hockey','주니어 세계선수권 U20','ca se us fi cz de sk lv', null, 3);
  event('atp-singles','tennis','ATP 투어 · 남자 단식',
    'es:카를로스_알카라스 it:야닉_시너 rs:노바크_조코비치 de:알렉산더_즈베레프 us:테일러_프리츠 au:알렉스_드미노 ca:펠릭스_오제알리아심 no:카스페르_루드 gb:잭_드레이퍼 us:벤_셸턴 dk:홀게르_루네 gr:스테파노스_치치파스','atp');
  event('wta-singles','tennis','WTA 투어 · 여자 단식',
    'pl:이가_시비옹테크 us:코코_고프 jp:오사카_나오미 cn:정친원 us:제시카_페굴라 kz:엘레나_리바키나 it:자스민_파올리니 us:매디슨_키스 kr:장수정 gb:에마_라두카누','wta');
  event('tennis-cup','tennis','국가대항전 · 단식','es it us ca au gb fr de kr jp cz ar',null,5);
  event('wtt-men','table-tennis','WTT · 남자 단식','kr:장우진 jp:하리모토_토모카즈 cn:왕추친 fr:펠릭스_르브룅 se:트룰스_뫼레고드 tw:린윈루 kr:임종훈 br:우고_칼데라노','wtt');
  event('wtt-women','table-tennis','WTT · 여자 단식','kr:신유빈 jp:하야타_히나 cn:쑨잉사 jp:이토_미마 kr:전지희 cn:왕만위 tw:정이징 br:브루나_다카하시','wtt');
  event('bwf-singles','badminton','월드투어 · 여자 단식','kr:안세영 cn:왕즈이 jp:야마구치_아카네 th:랏차녹_인타논 id:그레고리아_툰중 in:푸살라_신두 cn:한웨 my:고진웨이');
  event('bwf-doubles','badminton','월드투어 · 복식','kr cn jp id th my in dk tw fr gb-eng sg',null,2);
  event('lol','esports','리그 오브 레전드 · 국가대항전','kr cn tw vn jp hk us ca fr de se dk');
  event('valorant','esports','발로란트 · 국가대항전','kr jp br us ca tr th id cn sg fr gb',null,2);
  event('cs2','esports','카운터 스트라이크 2 · 국가대항전','dk se pl ua de fr us br fi no au ca',null,3);
  event('handball-men','handball','세계 핸드볼 선수권 · 남자','dk fr de se es no hr hu kr jp eg is');
  event('handball-women','handball','세계 핸드볼 선수권 · 여자','kr no dk se fr de nl hu jp br ro es',null,3);
  event('six-nations','rugby','식스 네이션스','gb-eng fr ie gb-wls gb-sct it');
  event('rugby-test','rugby','국제 테스트 매치','nz za au ar jp ge it gb-wls fr ie gb-eng gb-sct',null,8);
  event('t20','cricket','T20 인터내셔널','in pk au gb-eng nz za lk bd np ae');
  event('odi','cricket','원데이 인터내셔널','in au pk nz gb-eng za lk bd',null,6);
  event('boxing','boxing','국제 복싱 · 프로 12라운드','mx us gb jp kr ph ua de au ie fr kz','world-boxing');
  event('boxing-light','boxing','국제 복싱 · 8라운드','kr th jp ph gb ca cu mx', 'world-boxing',4);
  event('ufc','mma','UFC · 메인 카드','us br au nz kr jp gb fr ca ge mx cn','ufc');
  event('mma-main','mma','UFC · 타이틀전','kr us jp br fr au gb ca','ufc',5);
  event('darts','darts','월드 다트 · 개인전','gb-eng:루크_리틀러 nl:마이클_판_헤르벤 gb-eng:루크_험프리스 gb-wls:거윈_프라이스 gb-sct:게리_앤더슨 be:디미트리_판덴베르흐 de:마르틴_신들러 au:데이먼_헤타');
  event('darts-cup','darts','다트 월드컵 · 복식','gb-eng nl gb-sct gb-wls be de au at jp ph',null,4);
  event('snooker','billiards','스누커 · 9프레임','gb-eng:로니_오설리번 gb-sct:존_히긴스 gb-eng:저드_트럼프 cn:딩쥔후이 gb-wls:마크_윌리엄스 au:닐_로버트슨 cn:자오신퉁 gb-eng:마크_셀비');
  event('nine-ball','billiards','나인볼 월드컵 · 복식','kr jp ph tw us gb-eng de at pl nl',null,3);
  event('pga','golf','PGA 투어 · 매치플레이','us:스코티_셰플러 gb-nir:로리_매킬로이 kr:임성재 jp:마쓰야마_히데키 us:잰더_쇼플리 us:콜린_모리카와 kr:김주형 au:애덤_스콧','pga-tour');
  event('lpga','golf','LPGA 투어 · 매치플레이','kr:고진영 us:넬리_코다 kr:김효주 nz:리디아_고 jp:야마시타_미유 th:아타야_티띠꾼 ca:브룩_헨더슨 au:이민지','lpga');
  event('formula','motorsport','F1 · 드라이버 매치업','nl:막스_베르스타펜 gb:랜도_노리스 au:오스카_피아스트리 gb:조지_러셀 gb:루이스_해밀턴 es:페르난도_알론소 es:카를로스_사인츠 fr:피에르_가슬리','formula-1');
  event('curling-men','curling','세계 컬링 선수권 · 남자','ca se kr jp ch no gb-sct it us de');
  event('curling-women','curling','세계 컬링 선수권 · 여자','kr jp ca ch se gb-sct us cn dk no',null,2);
  event('epee','fencing','에페 월드컵 · 개인전','kr jp fr it hu pl ch de cn eg');
  event('sabre','fencing','사브르 월드컵 · 단체전','kr hu it fr us de cn jp eg ua', null,3);
  event('world-bowling','bowling','볼링 세계선수권 · 개인전','kr jp us ca se fi dk de my ph');
  event('australian','australian-football','호주식 풋볼 · 퍼시픽컵','nz au jp us ca gb ie za');
  event('asian-kabaddi','kabaddi','아시아 카바디 선수권','in ir kr jp pk bd lk np th my');
  event('jockeys','horse-racing','국제 기수전 · 상대 순위','kr jp hk au gb ie fr de us za');
  event('relay-men','athletics','남자 4×100m 계주 · 매치업','us jm ca gb jp cn it de fr br');
  event('relay-women','athletics','여자 4×400m 계주 · 매치업','nl us gb jm pl be au ca de fr',null,2);
  event('freestyle','swimming','자유형 100m · 매치업','kr au us cn br gb jp it fr ca');
  event('medley','swimming','혼계영 400m · 매치업','us au cn jp kr gb it fr ca de', null,2);
  event('cycling','cycling','트랙 사이클 · 팀 스프린트','nl gb de fr au jp cn kr ca nz');
  event('slalom','skiing','알파인 스키 · 회전 매치업','ch at it no fr de se us ca si');
  event('weights','weightlifting','역도 · 합계 중량 맞대결','kr cn th id ir uz us jp ge eg');


  // A round-robin rotation keeps every pairing unique, including leagues with byes.
  const day = 86400000;
  const tomorrow = (Math.floor((Date.now() + 9 * 3600000) / day) + 1) * day;
  const fixtures = [];
  for (const league of leagues) {
    const teams = [...league.teams];
    if (teams.length % 2) teams.push(null);
    const ring = teams.filter((_,i) => i % 2 === 0).concat(teams.filter((_,i) => i % 2).reverse());
    league.place ||= countries[league.flag];
    league.games = [];
    for (let round = 0; round < league.rounds; round++) {
      for (let i = 0; i < ring.length / 2; i++) {
        let home = ring[i], away = ring.at(-1 - i);
        if (!home || !away) continue;
        if (round % 2) [home, away] = [away, home];
        const [hour, minute] = league.time.split(':').map(Number);
        const gap = league.sport === 'soccer' || league.sport === 'american-football' ? 7 : 3;
        const start = tomorrow + ((league.offset || 0) + round * gap) * day +
          (hour * 60 + minute + Math.floor(i / 2) * 15) * 60000;
        const stamp = new Date(start).toISOString().slice(0, 16).replace('T', ' ');
        const fixture = { id:league.id + '-' + round + '-' + i, league, home, away, stamp, start };
        league.games.push(fixture);
        fixtures.push(fixture);
      }
      ring.splice(1, 0, ring.pop());
    }
  }
  return { sports, countries, leagues, fixtures };
})();
