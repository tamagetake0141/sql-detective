import {SqlEngine} from './sql-engine.js';
import {enhanceEditor} from './sql-editor.js';
import {assetUrl,portraitFile,castFor} from './visual-design.js';
import {ACH,STUDY_GROUPS,MAIN_IDS,loadBonus,saveBonus,normalizeBonus,mainCleared,acquired,accessibleEdges,addLink,updateAwards,recordPractice,beginMock,answerMock,advanceEx} from './bonus-model.js';
const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==null&&text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e;};
const add=(e,...xs)=>{e.append(...xs.filter(Boolean));return e;};
const h=(n,t)=>E('h'+n,t);const p=t=>E('p',t);
const btn=(label,fn,primary=false,disabled=false)=>{const e=E('button',label,primary?'primary':'');e.type='button';if(label)e.setAttribute('aria-label',label);e.disabled=disabled;e.onclick=fn;return e;};
const buttons=(...xs)=>add(E('div',null,'actions bonus-actions'),...xs);
const card=(...xs)=>add(E('section',null,'bonus-card'),...xs);
const msg=(t,kind='')=>E('div',t,'notice '+kind);
function select(label,options){const s=E('select');s.setAttribute('aria-label',label);for(const [value,title] of options){const o=E('option',title);o.value=value;s.append(o);}return s;}
const field=(label,el)=>add(E('label',null,'bonus-field'),E('span',label),el);
function image(dir,file,alt,cls){const i=E('img',null,cls);i.src=assetUrl(dir,file);i.alt=alt;i.loading='lazy';return i;}
function resultTable(result){const box=E('div',null,'bonus-table');const t=E('table'),row=E('tr');for(const c of result.columns)row.append(E('th',c));t.append(add(E('thead'),row));const body=E('tbody');for(const r of result.rows)body.append(add(E('tr'),...r.map(v=>E('td',v===null?'NULL':v))));t.append(body);box.append(t);return add(E('div'),E('small',result.rows.length+'件'+(result.truncated?'（表示上限）':'')),box);}
function showResult(box,r){box.replaceChildren();if(r.actual?.columns.length)box.append(resultTable(r.actual));if(r.state)for(const [name,table] of Object.entries(r.state))box.append(h(3,name+' / 操作後'),resultTable(table));}
function editorArea(value,names=[]){const wrap=E('div',null,'bonus-editor-wrap');const editor=E('textarea');editor.setAttribute('aria-label','SQL入力');editor.maxLength=12000;editor.spellcheck=false;editor.value=value??'';editor.placeholder='SELECT … FROM …';wrap.append(editor);enhanceEditor(editor,wrap,{names});return {wrap,editor};}
function schema(content,ds){return add(E('div',null,'bonus-schema'),h(3,content.datasets[ds].label+' DB'),...content.datasets[ds].tables.map(t=>add(E('details'),E('summary',t.name),E('pre',t.definition),h(3,'初期データ'),resultTable({columns:t.columns,rows:t.rows}))));}
function download(name,blob){const url=URL.createObjectURL(blob);const a=E('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);}
const INTRO=[
 ['黒崎 誠一','北浜共同配送から依頼だ。NEXUSの審査とは別の案件。外部委託会社が処理した設備点検の請求について、確認してほしいそうだ。'],
 ['水瀬 ひかり','「検収番号が全部入っているので問題ない」。それが委託会社の回答です。でも、現場の帳票では三件の確認が取れていません。'],
 ['神代 怜','番号が入っていることと、検収が成立していることは違う。今回も、先に結論を作るな。'],
 ['宮原 澪','支払台帳、独立した検収票、指示文書の控えを用意しました。取消分も混ぜてあります。調べる対象を間違えないでください。']
];
const INTERVIEWS=[
 ['miyahara','宮原 澪','現場の検収','設備点検は拠点ごとに確認します。検収IDが同じでも拠点や金額が異なれば無効です。取消印のある票も使用できません。'],
 ['saegusa','三枝 修','独立記録','請求表と検収表は別系統の控えです。検収表には原本が確認できた記録だけを収録しました。指示表の署名確認欄も別の保管担当の検証結果です。'],
 ['kamishiro','神代 怜','支払対象の確認','支払済だけを対象にする。証拠がなくても、それだけで架空の作業とは断定できない。支払い額と誰が検収を省いたかを分けて調べよう。']
];
const STATEMENTS=['請求台帳の支払済の行には、すべて検収番号が記載されています。','支払済の行には、すべて拠点と金額が一致する有効な検収票があります。','取消した請求も台帳の控えには残っています。'];
const ENDING=[
 ['神代 怜','三件の有効検収がないこと、署名確認済の省略指示が三件と対応すること、そしてその対象額が146,000円であること。これで調査対象が定まった。'],
 ['宮原 澪','委託責任者の坂井さんが「月次を間に合わせたい」と検収省略を指示していたことを、独立した受領者も確認しました。未確認だった三件は再点検し、支払いの妥当性を審査します。'],
 ['三枝 修','照合条件は修正します。番号だけで承認せず、拠点・金額・取消状態も確認する仕組みにします。原本の差替えではなく、訂正履歴を残します。'],
 ['水瀬 ひかり','三件を見つけることより、正しい三件を見つけることの方が難しかったですね。'],
 ['黒崎 誠一','いい報告書だ。分からないことは分からないと書いてある。……では次の依頼に取りかかろう。']
];
const EPILOGUE=[
 ['黒崎 誠一','直人さんが事務所に来た日、返却済みのICレコーダーを手に、ずいぶん長く笑っていたよ。'],
 ['水瀬 ひかり','父は、もう以前の仕事に戻るつもりはないそうです。今は小さな会社に、記録を残す方法を教えているんです。'],
 ['神代 怜','独立審査会の資料は保全された。あとは、次の不一致を見逃さないことだ。'],
 ['黒崎 誠一','正しい数字を出すだけなら、機械に任せられる。何を調べ、何を根拠に説明するか。それは私たちの仕事だ。'],
 ['水瀬 ひかり','次の依頼に行きましょう、探偵さん。']
];
const GALLERY=[['chapter06',0,'accounting','請求の裏側'],['chapter08',7,'old-report','三年前の報告'],['chapter11',1,'reunion','再会']];
export function createBonusUI({content,storage,chapters,slots,showModal,modal,onSave=()=>{}}){
 let state=loadBonus(storage,content),generation=0,pending=false;const engine=new SqlEngine('./bonus-sql-worker.js');let labDs='sales',practiceFilter='all',practiceLevel='all',selectedBoard='all',lastExTask=null;
 const unlocked=()=>state.everCleared||mainCleared(slots);
 function persist(){updateAwards(state,chapters,slots,content);onSave(saveBonus(storage,state));}
 function stop(){generation++;pending=false;engine.stop();}
 modal.addEventListener('close',()=>{stop();modal.classList.remove('bonus-modal');});
 function open(title,body){showModal(title,body);modal.classList.add('bonus-modal');}
 function refreshAwards(){const before=JSON.stringify(state);updateAwards(state,chapters,slots,content);if(JSON.stringify(state)!==before)onSave(saveBonus(storage,state));}
 function nav(){return buttons(btn('追加機能メニュー',hub));}
 function header(title,subtitle){return add(E('div',null,'bonus-head'),h(2,title),p(subtitle));}
 function show(title,subtitle,body){open(title,add(E('section',null,'bonus-body'),add(E('div',null,'bonus-head'),p(subtitle)),body,nav()));}
 function badgeIcon(i,got){return E('span',got?String(i+1).padStart(2,'0'):'—','award-medal '+(got?'earned':''));}
 function hub(){if(pending)stop();refreshAwards();const tiles=[
 ['捜査ボード','取得済の証拠を結び付け、事件の関係を整理する。',board,'archive'],
 ['実績・称号',state.awards.length+' / '+ACH.length+' 解放',awards,'office'],
 ['自由捜査','5種類の独立したDBで検索・追加・更新・削除。',lab,'warehouse'],
 ['検定対策','記述・穴埋め・結果予測・訂正・模擬検定',practice,'boardroom'],
 ['捜査成績表','構文別の取り組み・復習候補を確認。',report,'archive'],
 ['CGギャラリー','本編で閲覧したイベントCGを鑑賞。',gallery,'joint'],
 ['EX CASE',unlocked()?'完全なる偽装 — 追加事件へ':'本編全13話の解決後に解放',ex,'harbor',!unlocked()],
 ['後日談・記念証',unlocked()?'物語の余韻と全話解決の記念証':'本編全13話の解決後に解放',epilogue,'office',!unlocked()]
 ];const grid=E('div',null,'bonus-hub');for(const [name,desc,fn,bg,lock] of tiles){const b=btn('',fn,false,!!lock);b.className='bonus-tile';b.setAttribute('aria-label',name);b.style.setProperty('--tile-art','url("'+assetUrl('backgrounds',bg+'.webp')+'")');b.append(h(3,name),p(desc));grid.append(b);}show('探偵事務所 / 追加ファイル','本編の進行や証拠を変更しない追加コンテンツです。',grid);}
 function awards(){refreshAwards();const grid=E('div',null,'awards-grid');for(const [i,[id,name,desc]] of ACH.entries()){const got=state.awards.includes(id);grid.append(add(E('article',null,'award-card '+(got?'earned':'')),badgeIcon(i,got),add(E('div'),h(3,got||id!=='ex'?name:'？？？？'),p(id==='ex'&&!unlocked()?'本編完結後に解放':desc),E('small',got?'獲得済み':'未獲得'))));}show('実績・称号',state.awards.length+' / '+ACH.length+' 獲得。ヒントの使用で本編の解放が制限されることはありません。',grid);}
 function board(){
  const items=acquired(chapters,slots),map=new Map(items.map(e=>[e.key,e]));const root=E('div',null,'board');
  if(!items.length){show('捜査ボード','取得した証拠だけが表示されます。',msg('まだ証拠がありません。本編から捜査を始めましょう。'));return;}
  const caseSelect=select('事件で絞る',[['all','全事件'],...MAIN_IDS.filter(id=>items.some(e=>e.chapter===id)).map(id=>[id,chapters[id].title])]);caseSelect.value=selectedBoard;if(!caseSelect.value)caseSelect.value='all';caseSelect.onchange=()=>{selectedBoard=caseSelect.value;board();};
  root.append(field('表示する事件',caseSelect));
  const caseGrid=E('div',null,'board-cases');
  for(const id of MAIN_IDS.filter(x=>selectedBoard==='all'||selectedBoard===x)){const ev=items.filter(e=>e.chapter===id);if(!ev.length)continue;const d=add(E('details',null,'board-case'),E('summary',chapters[id].title+' / '+ev.length+'件'));d.open=selectedBoard!=='all'||ev.length<5;for(const e of ev)d.append(add(E('article',null,'board-evidence'),E('strong',e.id+' '+e.name),p(e.text)));caseGrid.append(d);}
  const links=accessibleEdges(chapters,slots),edgeGrid=E('div',null,'board-edges');
  function edge(a,b,caption,remove){return add(E('div',null,'board-edge'),add(E('div',null,'board-node'),E('small',map.get(a).caseTitle),E('strong',map.get(a).name)),add(E('div',null,'edge-connector'),E('span','↔'),E('small',caption)),add(E('div',null,'board-node'),E('small',map.get(b).caseTitle),E('strong',map.get(b).name)),remove?btn('解除',remove):null);}
  for(const [a,b,c] of links)if(selectedBoard==='all'||map.get(a).chapter===selectedBoard||map.get(b).chapter===selectedBoard)edgeGrid.append(edge(a,b,c));
  const personal=E('div');for(const [i,x] of state.links.entries())if(map.has(x.a)&&map.has(x.b))personal.append(edge(x.a,x.b,'仮説：'+x.type,()=>{state.links.splice(i,1);persist();board();}));
  const options=items.map(e=>[e.key,e.caseTitle+' / '+e.name]),a=select('証拠A',options),b=select('証拠B',options),type=select('関連の種類',['照合','矛盾候補','同一記録','時系列','別の指標'].map(x=>[x,x])),feedback=E('p','','muted');if(options.length>1)b.selectedIndex=1;
  const persons=new Set();for(const e of items)for(const person of chapters[e.chapter].people)if(slots[e.chapter]?.interviews.some(id=>person.topics.some(t=>t.id===id)))persons.add(person.name);
  const chronology=[['chapter08:E001','2023/11/17 10:15','旧監査報告確定'],['chapter08:E007','2023/11/17 08:50','不一致申告受付'],['chapter11:E001','2023/11/17 09:40','保全資料'],['final:E009','2023/11/17 09:50','署名済差替え指示'],['chapter11:E007','2023/11/17 10:03','添付表差替え'],['chapter08:E006','2023/11/17 10:42','補足資料受領'],['chapter06:E001','2026/10','月次請求確認'],['chapter09:E001','2026/10','営業報告']].filter(x=>map.has(x[0])).sort((a,b)=>a[1].localeCompare(b[1]));
  const timeList=add(E('div',null,'board-timeline'),...chronology.map(([key,date,title])=>add(E('div',null,'timeline-entry'),E('small',date),E('strong',title),E('span',map.get(key).name))));
  const relation=E('div',null,'board-relations');for(const id of MAIN_IDS){const c=chapters[id],s=slots[id];if(!s)continue;const names=c.people.filter(p=>p.topics.some(t=>s.interviews.includes(t.id)));if(names.length<1)continue;relation.append(add(E('article',null,'relation-row'),E('strong',c.title),E('span','聞き込み'),add(E('div',null,'relation-names'),...names.map(p=>E('span',p.name+' / '+p.role)))));}
  root.append(caseGrid,h(3,'確認できた時系列'),chronology.length?timeList:msg('日付・時刻の確定した資料から順に表示します。'),h(3,'人物と事件の関係'),relation.childElementCount?relation:msg('聞き込み済みの人物を事件ごとに表示します。'),h(3,'確認済みの事件間リンク'),edgeGrid.childElementCount?edgeGrid:msg('対応する証拠が両方そろうと、関連が表示されます。'),h(3,'自分の関連付け'),p('ここでのリンクはあなたの仮説です。正解や事件進行には影響しません。'),personal,card(field('証拠A',a),field('関連の種類',type),field('証拠B',b),btn('関連付ける',()=>{if(addLink(state,a.value,b.value,type.value,[...map.keys()])){persist();board();}else feedback.textContent='同じ証拠、重複した関連、または上限に達しています。';},true,items.length<2),feedback),h(3,'聞き込み済みの人物'),add(E('div',null,'board-people'),...[...persons].filter(n=>castFor(n)).map(n=>add(E('div',null,'board-person'),image('characters',portraitFile(n),n,'board-avatar'),E('strong',n)))));show('捜査ボード','取得済み証拠の整理と仮説の記録。未取得の真相は表示しません。',root);
 }
 function lab(){
  const box=E('div');const ds=select('練習データベース',Object.keys(content.datasets).filter(k=>k!=='ex').map(k=>[k,content.datasets[k].label]));ds.value=labDs;
  const names=content.datasets[labDs].tables.flatMap(t=>[t.name,...t.columns]);const {wrap,editor}=editorArea('SELECT * FROM '+content.datasets[labDs].tables[0].name+';',names);
  const output=E('div',null,'bonus-result'),info=E('p','','muted');
  const run=async()=>{if(pending)return;pending=true;runBtn.disabled=true;ds.disabled=true;reset.disabled=true;stopBtn.disabled=false;info.textContent='実行中…';const gen=generation;try{const r=await engine.request({type:'lab',dataset:labDs,sql:editor.value});if(gen!==generation)return;showResult(output,r);if(!r.actual.columns.length)info.textContent='練習DBを更新しました。';else info.textContent='実行成功';if(!state.lab.includes(labDs))state.lab.push(labDs);persist();}catch(e){if(gen===generation)info.textContent='実行エラー：'+e.message;}finally{if(gen===generation){pending=false;runBtn.disabled=false;ds.disabled=false;reset.disabled=false;stopBtn.disabled=true;}}};
  const runBtn=btn('実行',run,true),stopBtn=btn('停止',()=>{engine.stop();info.textContent='実行を停止しました。再起動後は練習DBが初期化されます。';},false,true),reset=btn('初期化',async()=>{if(pending)return;if(!confirm('この練習DBを初期状態に戻しますか？'))return;try{await engine.request({type:'reset',dataset:labDs});output.replaceChildren();info.textContent='初期化しました。';}catch(e){info.textContent=e.message;}});
  ds.onchange=()=>{labDs=ds.value;lab();};editor.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();run();}});
  box.append(msg('変更は練習DBだけに反映されます。モードを閉じたり実行を停止すると初期化されます。本編の証拠・進行には影響しません。'),field('データベース',ds),add(E('div',null,'bonus-two'),schema(content,labDs),card(wrap,buttons(runBtn,stopBtn,reset),info)),output);
  show('自由捜査','SELECT / INSERT / UPDATE / DELETE を実際に実行できます。1回に1文。',box);
 }
 const kind=q=>q.kind??'sql',kindLabel={sql:'SQL記述',fill:'穴埋め',predict:'結果予測',correct:'誤り訂正'};
 function practice(){
  const root=E('div'),filter=select('出題形式',[['all','すべて'],...Object.entries(kindLabel)]),level=select('難易度',[['all','全範囲'],['2','2級の基礎'],['1','1級中心']]);filter.value=practiceFilter;level.value=practiceLevel;
  filter.onchange=()=>{practiceFilter=filter.value;practice();};level.onchange=()=>{practiceLevel=level.value;practice();};
  root.append(card(h(3,'模擬検定 / 10問'),p('SQL分野のオリジナル模擬問題。時間制限なし。1問につき1回解答（SQL構文エラーは再入力可）、終了後に見直しできます。'),buttons(btn(state.mock&&state.mock.results.length<10?'模擬検定を再開':'模擬検定を開始',()=>{if(!state.mock||state.mock.results.length===10){beginMock(state);persist();}mock();},true),state.mock?.results.length===10?btn('前回の結果',mock):null)),add(E('div',null,'bonus-filters'),field('出題形式',filter),field('難易度',level)));
  const list=E('div',null,'question-list');for(const q of content.questions.filter(q=>(practiceFilter==='all'||kind(q)===practiceFilter)&&(practiceLevel==='all'||String(q.level)===practiceLevel))){const r=state.practice[q.id];list.append(add(E('article',null,'question-row'),add(E('div'),E('small',q.id+' / '+kindLabel[kind(q)]+' / '+q.level+'級'+(r?.solved?' / 正解済み':'')),h(3,q.skills.join('・')),p(q.goal)),btn('解く',()=>question(q,false),true)));}root.append(list.childElementCount?list:msg('該当する問題はありません。'));show('検定対策',content.questions.length+'問。練習に時間制限・ライフはありません。全商SQL範囲を参考にした独自問題です。',root);
 }
 function mock(){
  const m=state.mock;if(!m){beginMock(state);persist();return mock();}
  if(m.results.length<10){question(content.questions.find(q=>q.id===m.ids[m.results.length]),true);return;}
  const score=m.results.filter(Boolean).length,box=add(E('div'),card(h(2,score+' / 10 問正解'),p('SQL分野のみの模擬結果です。実際の検定合否とは異なります。')));
  for(const [i,id] of m.ids.entries()){const q=content.questions.find(q=>q.id===id);box.append(card(h(3,(i+1)+'. '+q.skills.join('・')+' / '+(m.results[i]?'正解':'要復習')),p(q.goal),E('pre',q.sql),p(q.explain),btn('練習として解き直す',()=>question(q,false))));}
  box.append(buttons(btn('もう一度受験する',()=>{beginMock(state);persist();mock();}),btn('問題一覧',practice)));show('模擬検定 / 結果','苦手な構文はここから復習できます。',box);
 }
 function question(q,isMock){
  const root=E('div'),desc=card(h(3,q.goal));if(q.prompt)desc.append(E('pre',q.prompt));if(q.kind==='correct')desc.append(p('次の誤ったSQLを目標に合うように修正してください。'));
  root.append(desc,schema(content,q.dataset));let answer='',help=state.practice[q.id]?.help===true;const out=E('div',null,'bonus-result'),feedback=E('p','','muted');let runBtn;const choices=E('div',null,'choice-list');
  const finish=(correct,r)=>{if(isMock){answerMock(state,correct);recordPractice(state,q.id,correct,false);persist();mock();return;}
   recordPractice(state,q.id,correct,help);persist();if(r)showResult(out,r);else out.replaceChildren();feedback.textContent=correct?'正解！ '+q.explain:r?.reason==='fixture'?'別データでは結果が一致しません。条件を見直しましょう。':'結果または選択が一致していません。再挑戦できます。';feedback.className=correct?'notice ok':'notice error';
   if(correct){out.prepend(card(h(3,'解説'),E('pre',q.sql),p(q.explain)));}runBtn.disabled=false;
  };
  if(q.options){for(const option of q.options){const input=E('input');input.type='radio';input.name='bonus-choice';input.value=option;input.onchange=()=>{answer=option;runBtn.disabled=false;};choices.append(add(E('label',null,'choice-option'),input,E('span',option)));}root.append(choices);runBtn=btn(isMock?'解答を確定':'解答する',()=>{if(answer)finish(answer===q.answer);},true,true);}
  else{
   const {wrap,editor}=editorArea(q.starter??'',content.datasets[q.dataset].tables.flatMap(t=>[t.name,...t.columns]));root.append(wrap);const stopBtn=btn('停止',()=>engine.stop(),false,true);
   async function run(){if(pending)return;pending=true;runBtn.disabled=true;stopBtn.disabled=false;feedback.textContent='実行中…';const gen=generation;try{const r=await engine.request({type:'grade',task:q.id,sql:editor.value});if(generation===gen)finish(r.passed,r);}catch(e){if(generation===gen)feedback.textContent='SQLエラー：'+e.message+'　構文を確認して再実行できます。';}finally{if(gen===generation){pending=false;runBtn.disabled=false;stopBtn.disabled=true;}}}
   runBtn=btn(isMock?'SQLを確定':'採点する',run,true);root.append(buttons(stopBtn));editor.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();run();}});
  }
  root.append(buttons(runBtn,!isMock?btn('ヒント',()=>{if(pending)return;out.replaceChildren(card(h(3,'考え方'),p(q.explain),btn('模範解答を表示',()=>{help=true;const x=state.practice[q.id]??{tries:0,solved:false,help:false,self:false};x.help=true;state.practice[q.id]=x;persist();out.replaceChildren(card(h(3,'模範解答'),E('pre',q.sql),q.options?p('答え：'+q.answer):null,p(q.explain)));})));}):btn('わからない（次へ）',()=>{if(!pending)finish(false);}),btn(isMock?'中断して保存':'問題一覧',()=>{if(pending)stop();practice();})),feedback,out);
  show(isMock?'模擬検定 '+(state.mock.results.length+1)+'/10':q.id+' / '+kindLabel[kind(q)],q.level+'級'+(isMock?'・解答の詳細は全問終了後に確認できます。':'・複数回挑戦できます。'),root);
 }
 function report(){
  refreshAwards();const qs=content.questions,records=Object.values(state.practice),cleared=MAIN_IDS.filter(id=>slots[id]?.cleared).length,total=MAIN_IDS.reduce((n,id)=>n+chapters[id].tasks.length,0),done=MAIN_IDS.reduce((n,id)=>n+(slots[id]?.tasks.length??0),0),solved=records.filter(q=>q.solved).length;
  const root=add(E('div'),add(E('div',null,'report-stats'),...[[cleared+'/13','事件解決'],[done+'/'+total,'本編SQL'],[solved+'/'+qs.length,'練習正解'],[records.filter(q=>q.self).length,'自力正解の記録']].map(([n,l])=>card(E('strong',n),E('small',l)))));
  const rows=[];for(const [label,skills,ids] of STUDY_GROUPS){const items=qs.filter(q=>q.skills.some(s=>skills.includes(s))),s=items.filter(q=>state.practice[q.id]?.solved).length,m=ids.reduce((n,id)=>n+chapters[id].tasks.length,0),d=ids.reduce((n,id)=>n+(slots[id]?.tasks.length??0),0),self=items.filter(q=>state.practice[q.id]?.self).length;rows.push({label,items,s,m,d,self});const prog=E('progress');prog.max=items.length;prog.value=s;prog.setAttribute('aria-label',label+'の正解数');root.append(card(h(3,label),p('本編 '+d+'/'+m+' ／ 練習 '+s+'/'+items.length+' ／ 自力正解 '+self),prog));}
  const needs=rows.filter(x=>x.s<x.items.length).sort((a,b)=>a.s/a.items.length-b.s/b.items.length).slice(0,3);root.append(card(h(3,'おすすめの復習'),needs.length?add(E('div'),...needs.map(x=>btn(x.label,()=>question(x.items.find(q=>!state.practice[q.id]?.solved),false)))):p('すべての練習分野を一通り達成しました。'),p('未着手と苦手は同じではありません。数値は取り組み記録であり、能力や検定の合否を断定しません。')),btn('学習記録をCSVで保存',()=>{const data=[['分野','本編達成','本編課題数','練習正解','練習課題数','自力正解'],...rows.map(x=>[x.label,x.d,x.m,x.s,x.items.length,x.self])];download('sql-detective-report.csv',new Blob(['\ufeff'+data.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));},true));show('捜査成績表','自分の学習状況を振り返る記録です。外部送信・正式な成績管理は行いません。',root);
 }
 function gallery(){
  refreshAwards();const grid=E('div',null,'gallery-grid');for(const [chapter,line,file,title] of GALLERY){const visible=state.galleryUnlocked.includes(file);if(visible){grid.append(add(E('article',null,'gallery-card'),image('events',file+'.webp',title,'gallery-image'),h(3,title),btn('拡大して鑑賞',()=>{state.gallerySeen=true;persist();show(title,'イベントCG',add(E('div'),image('events',file+'.webp',title,'gallery-full'),btn('ギャラリーへ戻る',gallery)));})));}else grid.append(add(E('article',null,'gallery-card locked'),E('div','LOCKED','gallery-placeholder'),h(3,'未解放'),p('本編の該当場面で解放')));}
  const end=slots.final;for(const [speaker,line,id] of [['水瀬 ひかり',1,'hikari'],['御影 宗一郎',2,'mikage'],['神代 怜',3,'kamishiro'],['黒崎 誠一',7,'kurosaki']])if(state.galleryUnlocked.includes('cutin-'+id)){grid.append(add(E('article',null,'gallery-card'),image('cutins',id+'.webp',speaker,'gallery-image'),h(3,speaker+' / 最終対決'),btn('拡大して鑑賞',()=>{state.gallerySeen=true;persist();show(speaker,'最終対決',add(E('div'),image('cutins',id+'.webp',speaker,'gallery-full'),btn('ギャラリーへ戻る',gallery)));})));}
  show('CGギャラリー','閲覧済みのイベントCG・最終話演出のみ解放されます。',grid);
 }
 function vn(speaker,text,next,label='次へ'){const art=portraitFile(speaker),stage=add(E('div',null,'bonus-vn'),art?image('characters',art,speaker,'bonus-vn-portrait'):null,add(E('div',null,'bonus-vn-text'),h(3,speaker),p(text),btn(label,next,true)));return stage;}
 function epilogue(){if(!unlocked())return hub();const idx=Math.min(state.epilogue,EPILOGUE.length);const root=E('div');if(idx<EPILOGUE.length){const [speaker,text]=EPILOGUE[idx];root.append(vn(speaker,text,()=>{state.epilogue=idx+1;persist();epilogue();},idx===EPILOGUE.length-1?'後日談を記録':'次へ'));}else root.append(card(h(2,'また、次の事件へ。'),btn('後日談をもう一度読む',()=>{state.epilogue=0;persist();epilogue();})));root.append(btn('全13話 解決記念証を保存（PNG）',certificate,true));show('後日談','PROJECT ZERO 終結後の事務所。',root);}
 function certificate(){if(!unlocked())return;const canvas=E('canvas');canvas.width=1280;canvas.height=720;const c=canvas.getContext('2d');const grad=c.createLinearGradient(0,0,1280,720);grad.addColorStop(0,'#0a1627');grad.addColorStop(1,'#1d3548');c.fillStyle=grad;c.fillRect(0,0,1280,720);c.strokeStyle='#d2b47e';c.lineWidth=3;c.strokeRect(35,35,1210,650);c.lineWidth=1;c.strokeRect(49,49,1182,622);c.textAlign='center';c.fillStyle='#d2b47e';c.font='26px sans-serif';c.fillText('PROJECT ZERO  /  CASE ARCHIVE',640,135);c.fillStyle='#f2efe5';c.font='bold 58px sans-serif';c.fillText('全13話 解決記念証',640,260);c.font='32px sans-serif';c.fillText('SQL探偵 ― データが語る真実 ―',640,340);c.font='26px sans-serif';c.fillText('すべての本編事件を解決しました',640,410);c.fillStyle='#d2b47e';c.font='bold 40px sans-serif';c.fillText('真実の探偵',640,510);c.font='22px sans-serif';c.fillText('記念日 '+new Date().toLocaleDateString('ja-JP')+'　／　学習用のゲーム内記念証',640,600);canvas.toBlob(blob=>{if(blob)download('sql-detective-clear.png',blob);},'image/png');}
 function ex(){
  if(!unlocked())return hub();const e=state.ex,root=E('div'),feedback=E('p','','muted');
  const evidence=()=>add(E('div',null,'ex-evidence'),...content.ex.filter(t=>e.done.includes(t.id)).map(t=>card(h(3,t.name),p(t.explain))));
  if(e.phase==='intro'){const idx=Math.min(e.line,INTRO.length-1);root.append(vn(...INTRO[idx],()=>{advanceEx(state,'next');persist();ex();},idx===3?'聞き込みへ':'次へ'));}
  else if(e.phase==='interview'){root.append(p('三人の関係者から調査条件を聞き取ってください。'));for(const [id,name,topic,text] of INTERVIEWS){const got=e.interviews.includes(id);root.append(card(h(3,name+' / '+topic),got?p(text):btn('話を聞く',()=>{advanceEx(state,'interview',id);persist();ex();},true)));}}
  else if(e.phase==='sql'){
   root.append(card(h(3,'聞き込み記録'),...INTERVIEWS.map(x=>p(x[1]+'：'+x[3]))),h(3,'SQL捜査 '+e.done.length+'/4',),p('任意の順番で進められます。記録は独立した保全コピーです。'));const tasks=content.ex.filter(t=>!e.done.includes(t.id));const t=tasks.find(t=>t.id===lastExTask)??tasks[0];const pick=select('捜査を選択',tasks.map(t=>[t.id,t.name]));pick.value=t.id;pick.onchange=()=>{lastExTask=pick.value;ex();};const {wrap,editor}=editorArea('',content.datasets.ex.tables.flatMap(x=>[x.name,...x.columns]));const output=E('div');const run=async()=>{if(pending)return;pending=true;runBtn.disabled=true;pick.disabled=true;stopBtn.disabled=false;feedback.textContent='実行中…';const gen=generation;try{const r=await engine.request({type:'grade',task:t.id,sql:editor.value});if(gen!==generation)return;showResult(output,r);if(r.passed){advanceEx(state,'sql',t.id);persist();feedback.textContent='証拠獲得：'+t.name+'。'+t.explain;output.append(btn('捜査を続ける',ex,true));runBtn.disabled=true;pick.disabled=true;return;}feedback.textContent=r.reason==='fixture'?'別データでは一致していません。条件の一般性を確認してください。':'必要な結果と一致しません。';}catch(err){if(gen===generation)feedback.textContent=err.message;}finally{if(gen===generation){pending=false;runBtn.disabled=e.done.includes(t.id);pick.disabled=e.done.includes(t.id);stopBtn.disabled=true;}}};const runBtn=btn('捜査として実行',run,true),stopBtn=btn('停止',()=>engine.stop(),false,true);root.append(field('捜査項目',pick),card(h(3,t.goal),schema(content,'ex'),wrap,buttons(runBtn,stopBtn,btn('ヒント',()=>{if(!e.hints.includes(t.id))e.hints.push(t.id);persist();feedback.textContent=t.hint;},false),btn('模範SQL',()=>{if(!e.hints.includes(t.id))e.hints.push(t.id);persist();editor.value=t.sql;editor.dispatchEvent(new Event('input'));})),feedback,output),evidence());
  }
  else if(e.phase==='confront'){const st=select('証言',STATEMENTS.map((v,i)=>[String(i),v]));st.value=String(e.statement);st.onchange=()=>{e.statement=Number(st.value);persist();};const ev=select('提示する証拠',content.ex.map(t=>[t.id,t.name]));root.append(vn('神代 怜','委託会社の責任者・坂井の回答書だ。どの一文が独立した記録と矛盾する？',()=>{feedback.textContent='証言と対応する証拠を選択してください。';},'確認'),card(field('坂井の証言',st),field('証拠',ev),btn('矛盾を指摘する',()=>{if(advanceEx(state,'contradict',{statement:Number(st.value),evidence:ev.value})){persist();ex();}else feedback.textContent='この組み合わせだけでは証言の矛盾を示せません。番号の記載と有効な検収の成立を区別してください。';},true),feedback),evidence());}
  else if(e.phase==='deduce'){root.append(card(h(3,'追加確認 / 独立した受領者'),p('坂井の署名を検証した保管担当者と指示を受けた経理担当者が、X03・X04・X06について検収を省略して支払うよう本人から求められたと確認した。作業自体の不存在は未確定。')),h(3,'最終推理'));const cause=select('結論',[['','結論を選ぶ'],['all','全件が架空請求である'],['bypass','三件は有効検収を欠き、署名済の省略指示と対応。146,000円を再審査する'],['number','検収番号があるので問題ない']]);const checks=content.ex.map(t=>{const c=E('input');c.type='checkbox';c.value=t.id;return {c,label:add(E('label',null,'choice-option'),c,E('span',t.name))};});root.append(field('結論',cause),p('直接根拠になる証拠を3件選択してください。'),...checks.map(x=>x.label),btn('推理を提示',()=>{if(advanceEx(state,'deduce',{cause:cause.value,proofs:checks.filter(x=>x.c.checked).map(x=>x.c.value)})){persist();ex();}else feedback.textContent='検収の裏付け、指示の対応、対象額の三点を確認しましょう。';},true),feedback,evidence());}
  else if(e.phase==='ending'){const idx=Math.min(e.line,ENDING.length-1);root.append(vn(...ENDING[idx],()=>{advanceEx(state,'next');persist();ex();},idx===4?'事件を記録する':'次へ'));}
  else root.append(card(h(2,'EX CASE 解決'),p('独立した検収と指示文書を照合し、三件の再審査対象を確定しました。'),btn('EX事件を再プレイ',()=>{if(confirm('EX事件だけを初期化しますか？')){state.ex={phase:'intro',line:0,interviews:[],done:[],hints:[],statement:0};persist();ex();}})),evidence());
  show('EX CASE 01 ─ 完全なる偽装','北浜共同配送 / 独立追加事件。ライフ・時間制限なし。',root);
 }
 return {hub,board,awards,lab,practice,report,gallery,epilogue,ex,refreshAwards,export:()=>{refreshAwards();return state;},import:value=>{if(value!==undefined){state=normalizeBonus(value,content);persist();}},stop};
}
