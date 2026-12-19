// Presentation only. No chapter conditions or save format changes.
export const CAST = Object.freeze({
 '黒崎誠一':{id:'kurosaki',role:'黒崎データ探偵事務所 / 所長',intro:'記録の意味を問い直す、事務所の所長。'},
 '水瀬ひかり':{id:'hikari',role:'データ分析担当 / 助手',intro:'新人探偵の相棒。分析と聞き込みを支える。'},
 '青木奏':{id:'aoki',role:'ミナト商店 / 新人店員',intro:'ミナト商店で働く新人。'},
 '大庭修司':{id:'oba',role:'ミナト商店 / 店長',intro:'店内の業務と現金管理を統括する。'},
 '佐倉美緒':{id:'sakura',role:'ミナト商店 / 副店長',intro:'店長を補佐し、店内業務を確認する。'},
 '宮原澪':{id:'miyahara',role:'港湾物流センター責任者',intro:'現場の業務と記録を確認する責任者。'},
 '三枝修':{id:'saegusa',role:'NEXUS社技術担当',intro:'業務システムの技術担当。'},
 '神代怜':{id:'kamishiro',role:'独立調査官',intro:'推測と立証を区別する独立調査官。'},
 '藤堂真琴':{id:'todo',role:'内部監査担当',intro:'業務の記録と手続きを確認する監査担当。'},
 '御影宗一郎':{id:'mikage',role:'NEXUS社代表',intro:'業務管理システムを提供する企業の代表。'},
 '成瀬遼':{id:'naruse',role:'経理統括',intro:'支払い・承認の手続きを担当する。'},
 '水瀬直人':{id:'naoto',role:'元NEXUS監査設計担当',intro:'監査の仕組みの設計に携わった人物。'}
});
export const normalizeName=name=>String(name??'').replace(/\s/g,'');
export const castFor=name=>CAST[normalizeName(name)]??null;
export const portraitFile=(name,think=false)=>{const c=castFor(name);return c?(think&&c.id==='hikari'?'hikari-think':c.id)+'.webp':null;};
const PLACES={chapter00:'office',chapter01:'shop',chapter02:'harbor',chapter03:'boardroom',chapter04:'showroom',chapter05:'warehouse',chapter06:'executive',chapter07:'joint',chapter08:'office',chapter09:'joint',chapter10:'joint',chapter11:'archive',final:'hearing'};
export const ACCENTS={chapter00:'#c9b178',chapter01:'#d9a575',chapter02:'#8cb8d5',chapter03:'#7eb7ab',chapter04:'#c8ae77',chapter05:'#a9b58a',chapter06:'#d4a5a0',chapter07:'#91b7d7',chapter08:'#d6a190',chapter09:'#97b4ce',chapter10:'#c7b59a',chapter11:'#a9b5db',final:'#e8c583'};
export function placeFor(chapter,scene,line=0){if(chapter==='final'&&scene==='ending'&&line>=12)return 'office';if(chapter==='chapter01'&&scene==='extra')return 'safe';if(chapter==='chapter01'&&((scene==='intro'&&line<2)||(scene==='ending'&&[3,4,5,8].includes(line))))return 'office';if(chapter==='chapter02'&&scene==='extra')return 'warehouse';if(chapter==='chapter10'&&scene==='extra')return 'archive';return PLACES[chapter]??'office';}
export function placeLabel(chapter,scene,line,fallback){const p=placeFor(chapter,scene,line);if(chapter==='final'&&scene==='ending'&&line>=12||chapter==='chapter01'&&p==='office')return '黒崎データ探偵事務所';if(chapter==='chapter01'&&scene==='ending'&&line>=7)return line===7?'ミナト商店からの連絡':'黒崎データ探偵事務所';return fallback;}
export const assetUrl=(dir,file)=>new URL('../assets/'+dir+'/'+file,import.meta.url).href;
export const backgroundFor=(chapter,scene,line)=>assetUrl('backgrounds',placeFor(chapter,scene,line)+'.webp');
export function thumbnailFor(chapter){const place=placeFor(chapter,'interview');return assetUrl('backgrounds',place+(['harbor','boardroom','joint'].includes(place)?'-detail':'')+'.webp');}
export function reactionAsset(speaker,phase,line=0,hasReply=false,chapter=''){const c=castFor(speaker);if(!c)return null;if(c.id==='hikari'){if(phase==='intro')return 'hikari-'+(chapter==='chapter08'||chapter==='chapter11'?'worry':chapter==='chapter00'&&line===1?'smile':'serious')+'.webp';if(phase==='ending')return 'hikari-'+(chapter==='chapter08'||chapter==='chapter11'?'worry':chapter==='final'&&line>=15||chapter==='chapter00'||chapter==='chapter01'&&line===2?'smile':'think')+'.webp';return null;}if(['miyahara','saegusa','kamishiro','todo'].includes(c.id)){if(phase==='confront'&&hasReply)return c.id+'-surprise.webp';if(phase==='ending')return c.id+'-reflect.webp';}if(c.id==='oba'&&phase==='confront'&&hasReply)return 'oba-shock.webp';return null;}
// Only characters whose lines have actually been shown (plus explicitly visited witnesses).
export function seenCharacters(chapters,slots,backlog){const seen=new Set();for(const c of Object.values(chapters)){const s=slots[c.id];if(!s)continue;for(const {speaker} of backlog(s,c))if(castFor(speaker))seen.add(normalizeName(speaker));if(['confront','extra','deduction','ending','closed'].includes(s.scene)){const witness=c.ui?.witness??'大庭 修司';if(castFor(witness))seen.add(normalizeName(witness));}if(c.rules?.second&&(s.secondContradiction||['deduction','ending','closed'].includes(s.scene))&&castFor(c.rules.second.witness))seen.add(normalizeName(c.rules.second.witness));}return Object.entries(CAST).filter(([name])=>seen.has(name));}

// 0.5.3: visual-only presentation decisions; no save or scenario changes.
export const EXPRESSIONS=Object.freeze({kurosaki:['stern','troubled','smile'],oba:['protest','shock','troubled'],todo:['smile','worry','stern'],miyahara:['alert','protest','smile'],saegusa:['think','shock','smile'],kamishiro:['think','shock','stern'],mikage:['smile','stern','shock'],naruse:['shock','troubled','regret'],naoto:['think','regret','smile']});
export function expressionFor(speaker,chapter,phase,line=0,reply=false){
 const id=castFor(speaker)?.id;if(!id||!EXPRESSIONS[id])return null;
 const choose=(m)=>EXPRESSIONS[id].includes(m)?id+'-'+m+'.webp':null;
 if(phase==='confront'&&reply)return choose(({kurosaki:'troubled',oba:'shock',todo:'worry',miyahara:'protest',saegusa:'shock',kamishiro:'shock',mikage:'shock',naruse:'shock',naoto:'regret'})[id]);
 if(phase==='confront')return choose(({kurosaki:'stern',oba:'protest',todo:'stern',miyahara:'alert',saegusa:'think',kamishiro:'stern',mikage:'stern',naruse:'troubled',naoto:'think'})[id]);
 if(phase==='ending'){
  if(chapter==='final'&&line<12)return choose(({mikage:line<4?'shock':'stern',kamishiro:'stern',todo:'stern',kurosaki:'troubled',naoto:line===11?'smile':'think'})[id]);
  if(chapter==='chapter08')return choose(({kurosaki:'troubled',kamishiro:'stern'})[id]);
  if(chapter==='chapter11')return choose(({naoto:line===2?'smile':'regret',kurosaki:'troubled',kamishiro:'stern'})[id]);
  return choose(({kurosaki:'smile',oba:'troubled',todo:'stern',miyahara:'smile',saegusa:'smile',kamishiro:'think',mikage:'smile',naruse:'regret',naoto:'smile'})[id]);
 }
 if(phase==='intro'&&chapter==='chapter08'&&id==='kurosaki')return choose('troubled');
 return null;
}
export function eventFor(chapter,phase,line){if(phase!=='ending')return null;return ({chapter06:{0:'accounting'},chapter08:{7:'old-report'},chapter11:{1:'reunion',2:'reunion'}})[chapter]?.[line]??null;}
export function finalePortrait(speaker,phase,line){if(phase!=='ending'||line>=12)return null;const id=castFor(speaker)?.id;return (line===1&&id==='hikari'||line===3&&id==='kamishiro'||line===7&&id==='kurosaki'||line===2&&id==='mikage')?id+'.webp':null;}
