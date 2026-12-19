export const BONUS_KEY='sql-detective:bonus-v1';
export const MAIN_IDS=[...Array.from({length:12},(_,i)=>'chapter'+String(i).padStart(2,'0')),'final'];
export const STUDY_GROUPS=[
 ['基本検索',['SELECT','WHERE'],['chapter00','chapter01','chapter02']],
 ['文字列・重複',['LIKE','DISTINCT'],['chapter03']],
 ['並べ替え・演算',['ORDER BY','算術'],['chapter04']],
 ['集計',['集計','GROUP BY','HAVING'],['chapter05','chapter06']],
 ['表の結合',['JOIN','別名'],['chapter07']],
 ['範囲・集合',['BETWEEN','IN'],['chapter08']],
 ['副問合せ',['副問合せ','EXISTS'],['chapter09','chapter10']],
 ['データ変更',['INSERT','UPDATE','DELETE'],['chapter11']]
];
const EX_IDS=['XQ1','XQ2','XQ3','XQ4'],EX_INTERVIEWS=['miyahara','saegusa','kamishiro'];
export const BOARD_EDGES=[
 ['chapter01:E005','chapter02:E005','同じ管理コードZ-017。これだけで共謀は立証できない。'],
 ['chapter02:E005','chapter03:E005','同様の様式コード。試験と営業実績の区別が必要。'],
 ['chapter04:E006','chapter09:E008','報告の見出し・計上基準と実態の区別。'],
 ['chapter05:E006','chapter01:E005','帳簿と現物の照合により、内部移動と損失を区別。'],
 ['chapter06:E007','chapter07:E007','B61の請求と独立支払通知が対応。'],
 ['chapter07:E007','chapter10:E004','同じK77の二件。新規の損失として二重計上しない。'],
 ['chapter08:E007','chapter11:E002','直人は不一致を申告していた。保全原本と対応。'],
 ['chapter08:E006','chapter11:E007','10:15の報告確定より前に10:03の添付差替え。'],
 ['chapter09:E008','final:E002','同じ過大報告額420,000円。'],
 ['chapter10:E006','final:E003','同じ裏付け契約のない234,000円。'],
 ['chapter11:E007','final:E009','旧報告の差替えと署名済指示原本。'],
 ['chapter09:E005','final:E008','試験注文の営業計上を指示した原本へ。'],
 ['chapter10:E005','final:E008','例外承認名義と独立確認済の指示を照合。'],
 ['final:E008','final:E009','別時点の三つの指示。金額・対象・証拠を区別して立証。']
];
export const ACH=[
 ['first','最初の足跡','初めてSQL捜査に成功'],['training','研修修了','CASE 00を解決'],['cash','行方を追う者','CASE 01を解決'],['three','駆け出し探偵','本編3話を解決'],['six','一人前の探偵','本編6話を解決'],['nine','熟練探偵','本編9話を解決'],['full','真実の探偵','本編13話を解決'],['ev10','証拠収集家','本編証拠10件を収集'],['ev40','記録の番人','本編証拠40件を収集'],['evall','完全な調査記録','本編の必須証拠を全収集'],['q10','捜査官','本編SQL10件を達成'],['q30','データ分析官','本編SQL30件を達成'],['q53','SQL探偵','本編SQL53件を達成'],['self','独力の一歩','模範解答なしで1話解決'],['self5','自ら考える者','模範解答なしで5話解決'],['join','関連性を見抜く者','CASE 07を解決'],['aggregate','数字を読む者','CASE 06を解決'],['restore','原本の守護者','CASE 11を解決'],['comeback','もう一度、記録へ','練習の再挑戦で正解'],['board','捜査の糸','自分の証拠リンクを作る'],['board5','相関の達人','証拠リンクを5本作る'],['lab','実験室の扉','自由捜査でSQLを実行'],['lab5','五つの現場','自由捜査で5種類のDBを利用'],['practice1','復習の第一歩','練習1問を正解'],['practice10','着実な前進','練習10問を正解'],['practiceAll','SQL研究員','全練習問題を正解'],['mock','模擬捜査完了','模擬検定を最後まで解答'],['mock8','安定した分析力','模擬検定10問中8問以上'],['gallery','記憶の断片','CGを鑑賞'],['ex','完全なる偽装','EX CASEを解決']
];
export function emptyBonus(){return {version:1,links:[],practice:{},lab:[],awards:[],gallerySeen:false,galleryUnlocked:[],mock:null,mockBest:null,everCleared:false,epilogue:0,ex:{phase:'intro',line:0,interviews:[],done:[],hints:[],statement:0}};}
const list=(v,allowed)=>Array.isArray(v)?[...new Set(v.filter(x=>allowed.includes(x)))]:[];
const boundedInt=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
export const evidenceKey=v=>typeof v==='string'&&/^(chapter(?:0[0-9]|1[01])|final):E\d{3}$/.test(v);
export function normalizeBonus(value,content){
 const d=emptyBonus(),v=value&&typeof value==='object'&&value.version===1?value:{};
 const ids=content.questions.map(x=>x.id);
 if(Array.isArray(v.links)){const keys=new Set();for(const x of v.links.slice(0,120)){if(!x||!evidenceKey(x.a)||!evidenceKey(x.b)||x.a===x.b||!['照合','矛盾候補','同一記録','時系列','別の指標'].includes(x.type))continue;const k=[x.a,x.b].sort().join('|');if(keys.has(k))continue;keys.add(k);d.links.push({a:x.a,b:x.b,type:x.type});}}
 for(const id of ids){const x=v.practice?.[id];if(x&&typeof x==='object'){const tries=boundedInt(x.tries,100000);d.practice[id]={tries,solved:x.solved===true&&tries>0,help:x.help===true,self:x.self===true&&x.solved===true&&tries>0};}}
 d.lab=list(v.lab,['sales','products','clients','stock','vendors']);d.awards=list(v.awards,ACH.map(x=>x[0]));d.gallerySeen=v.gallerySeen===true;d.galleryUnlocked=list(v.galleryUnlocked,['accounting','old-report','reunion','cutin-hikari','cutin-mikage','cutin-kamishiro','cutin-kurosaki']);d.everCleared=v.everCleared===true;d.epilogue=boundedInt(v.epilogue,20);
 const m=v.mock;if(m&&Array.isArray(m.ids)&&m.ids.length===10&&new Set(m.ids).size===10&&m.ids.every(x=>ids.includes(x))&&Array.isArray(m.results)&&m.results.length<=10&&m.results.every(x=>typeof x==='boolean'))d.mock={ids:[...m.ids],results:[...m.results]};
 if(Number.isInteger(v.mockBest)&&v.mockBest>=0&&v.mockBest<=10)d.mockBest=v.mockBest;
 const e=v.ex;if(e&&typeof e==='object'){
  const interviews=list(e.interviews,EX_INTERVIEWS),done=list(e.done,EX_IDS),hints=list(e.hints,EX_IDS),line=boundedInt(e.line,10),statement=boundedInt(e.statement,2);
  const phase=['intro','interview','sql','confront','deduce','ending','closed'].includes(e.phase)?e.phase:'intro';
  if((phase==='intro'&&interviews.length===0&&done.length===0)||(phase==='interview'&&done.length===0)||(phase==='sql'&&interviews.length===3&&done.length<4)||(['confront','deduce','ending','closed'].includes(phase)&&interviews.length===3&&done.length===4))d.ex={phase,line,interviews,done,hints,statement};
 }
 return d;
}
export function loadBonus(storage,content){try{return normalizeBonus(JSON.parse(storage.getItem(BONUS_KEY)),content);}catch{return emptyBonus();}}
export function saveBonus(storage,state){try{storage.setItem(BONUS_KEY,JSON.stringify(state));return true;}catch{return false;}}
export const mainCleared=slots=>MAIN_IDS.every(id=>slots[id]?.cleared);
export function acquired(chapters,slots){const out=[];for(const id of MAIN_IDS){const c=chapters[id],s=slots[id];if(!c||!s)continue;for(const e of c.evidence)if(Object.hasOwn(s.evidence,e.id))out.push({key:id+':'+e.id,chapter:id,caseTitle:c.title,...e});}return out;}
export function accessibleEdges(chapters,slots){const have=new Set(acquired(chapters,slots).map(x=>x.key));return BOARD_EDGES.filter(([a,b])=>have.has(a)&&have.has(b));}
export function addLink(state,a,b,type,valid){if(a===b||!valid.includes(a)||!valid.includes(b)||state.links.length>=120||state.links.some(x=>x.a===a&&x.b===b||x.a===b&&x.b===a)||!['照合','矛盾候補','同一記録','時系列','別の指標'].includes(type))return false;state.links.push({a,b,type});return true;}
export function updateAwards(state,chapters,slots,content){
 const ss=MAIN_IDS.map(id=>slots[id]).filter(Boolean),clears=ss.filter(s=>s.cleared).length,ev=acquired(chapters,slots).length,total=MAIN_IDS.reduce((n,id)=>n+(chapters[id]?.evidence.length??0),0),q=ss.reduce((n,s)=>n+s.tasks.length,0),self=ss.filter(s=>s.cleared&&s.tasks.every(id=>(s.hints[id]??0)<5)).length,solved=Object.values(state.practice).filter(x=>x.solved).length;
 if(mainCleared(slots))state.everCleared=true;
 for(const [chapter,line,asset] of [['chapter06',0,'accounting'],['chapter08',7,'old-report'],['chapter11',1,'reunion'],['final',1,'cutin-hikari'],['final',2,'cutin-mikage'],['final',3,'cutin-kamishiro'],['final',7,'cutin-kurosaki']]){const s=slots[chapter];if((s?.cleared||s?.scene==='ending'&&s.line>=line)&&!state.galleryUnlocked.includes(asset))state.galleryUnlocked.push(asset);}

 const checks={first:q>0,training:slots.chapter00?.cleared,cash:slots.chapter01?.cleared,three:clears>=3,six:clears>=6,nine:clears>=9,full:state.everCleared,ev10:ev>=10,ev40:ev>=40,evall:total>0&&ev===total,q10:q>=10,q30:q>=30,q53:q>=53,self:self>0,self5:self>=5,join:slots.chapter07?.cleared,aggregate:slots.chapter06?.cleared,restore:slots.chapter11?.cleared,comeback:Object.values(state.practice).some(x=>x.solved&&x.tries>1),board:state.links.length>0,board5:state.links.length>=5,lab:state.lab.length>0,lab5:state.lab.length===5,practice1:solved>0,practice10:solved>=10,practiceAll:solved===content.questions.length,mock:state.mockBest!==null,mock8:state.mockBest>=8,gallery:state.gallerySeen,ex:state.ex.phase==='closed'};
 for(const [id] of ACH)if(checks[id]&&!state.awards.includes(id))state.awards.push(id);
 return ACH.filter(([id])=>state.awards.includes(id));
}
export function recordPractice(state,id,passed,help=false){const x=state.practice[id]??{tries:0,solved:false,help:false,self:false};x.tries=Math.min(x.tries+1,100000);x.help||=help;x.solved||=passed;if(passed&&!x.help)x.self=true;state.practice[id]=x;return x;}
export const MOCK_IDS=['P04','F01','R03','P09','C04','P15','P16','R05','F07','P22'];
export function beginMock(state){state.mock={ids:[...MOCK_IDS],results:[]};}
export function answerMock(state,passed){const m=state.mock;if(!m||m.results.length>=10)return false;m.results.push(!!passed);if(m.results.length===10)state.mockBest=Math.max(state.mockBest??0,m.results.filter(Boolean).length);return true;}
export function advanceEx(state,event,value){const e=state.ex;
 if(e.phase==='intro'&&event==='next'){if(e.line<3)e.line++;else{e.phase='interview';e.line=0;}return true;}
 if(e.phase==='interview'&&event==='interview'&&EX_INTERVIEWS.includes(value)){if(!e.interviews.includes(value))e.interviews.push(value);if(e.interviews.length===3)e.phase='sql';return true;}
 if(e.phase==='sql'&&event==='sql'&&EX_IDS.includes(value)&&!e.done.includes(value)){e.done.push(value);if(e.done.length===4)e.phase='confront';return true;}
 if(e.phase==='confront'&&event==='contradict'&&value?.statement===1&&value.evidence==='XQ2'){e.phase='deduce';return true;}
 if(e.phase==='deduce'&&event==='deduce'&&value?.cause==='bypass'&&Array.isArray(value.proofs)&&value.proofs.length===3&&['XQ2','XQ3','XQ4'].every(x=>value.proofs.includes(x))){e.phase='ending';e.line=0;return true;}
 if(e.phase==='ending'&&event==='next'){if(e.line<4)e.line++;else{e.phase='closed';e.line=0;}return true;}return false;
}
