'use strict';

// Local exhibition schedule. Only the team and league marks come from the publishers.
const esportsSchedule = (() => {
  const sports = { lol:'리그 오브 레전드', val:'발로란트', cs:'CS2', dota:'도타 2', sc2:'스타크래프트 II' };
  const keywords = {lol:'LoL 롤 리그오브레전드',val:'VALORANT 발로란트',cs:'카운터 스트라이크 2 CS2',dota:'DOTA2 도타',sc2:'스타크래프트 2 SC2 스타2'};
  const marks = id => 'esports/game-' + id + (id==='cs'?'.ico':'');
  const {countries} = overseasSchedule;
  const fixtures=[], leagues=[];
  const day=86400000, kst=Date.now()+9*3600000;
  const players={
    t1:'T1',gen:'Gen.G',hle:'한화생명',dk:'디플러스 기아',kt:'KT 롤스터',bfx:'BNK 피어엑스',
    ns:'농심 레드포스',drx:'DRX',blg:'BLG',tes:'Top Esports',ig:'Invictus Gaming',jdg:'JD Gaming',
    g2:'G2 Esports',fnc:'Fnatic',kc:'Karmine Corp',vit:'Vitality',prx:'Paper Rex',
    zeta:'ZETA DIVISION',rrq:'RRQ',ts:'Team Secret',sen:'Sentinels',nrg:'NRG',mibr:'MIBR',c9:'Cloud9'
  };
  function team(item) {
    const [key,player] = item.split(':');
    if (players[item]) return {key:item,name:players[item],image:'esports/'+item};
    return {key:player||key,name:player||countries[key],image:'flags/circle/'+key};
  }
  function add(game,id,title,place,flag,hour,best,entries) {
    const mark=['lck','lpl','lec'].includes(id)?'esports/'+id:marks(game);
    const league={id:'es-'+id,sport:game,game,title,place,flag,mark,best,games:[],keywords:keywords[game]+' '+id+' e스포츠 esports'};
    leagues.push(league);
    const first = Math.floor(kst/day)*day + hour*3600000;
    const startDay = first <= kst+30*60000 ? first+day : first;
    entries.forEach(([a,b],i)=>{
      const start=startDay + Math.floor(i/2)*day + (i%2)*2*3600000;
      const stamp=new Date(start).toISOString().slice(0,16).replace('T',' ');
      const f={id:league.id+'-'+i,league,home:team(a),away:team(b),start,stamp};
      fixtures.push(f);
      league.games.push(f);
    });
  }
  add('lol','lck','LCK','대한민국','kr',17,3,[['t1','gen'],['hle','dk'],['kt','bfx'],['ns','drx']]);
  add('lol','lpl','LPL','중국',null,18,3,[['blg','tes'],['ig','jdg']]);
  add('lol','lec','LEC','유럽',null,1,3,[['g2','fnc'],['kc','vit']]);
  add('val','pacific','VCT 퍼시픽','아시아',null,17,3,[['prx','drx'],['gen','zeta'],['t1','rrq'],['ts','prx']]);
  add('val','americas','VCT 아메리카스','미주',null,6,3,[['sen','nrg'],['mibr','c9']]);
  add('cs','cs-cup','CS2 네이션스 컵','국제',null,19,3,[['dk:덴마크','se'],['pl','ua'],['de','fr'],['br','us'],['fi','no']]);
  add('dota','dota-cup','도타 2 국가대항전','국제',null,15,3,[['cn','ph'],['id','my'],['ua','se'],['ar','br']]);
  add('sc2','masters','스타크래프트 II 마스터스','국제',null,16,5,
    [['kr:Maru','fi:Serral'],['fr:Clem','kr:herO'],['it:Reynor','kr:Solar'],['kr:Dark','pl:Elazer']]);
  return {sports,countries,leagues,fixtures,marks,keywords};
})();
