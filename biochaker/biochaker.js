(function(){
const code=new URLSearchParams(location.search).get('s')||'';
const app=document.getElementById('app');
const ent=STUDENTS[code];
if(!ent){app.innerHTML='<div class="err"><h2>הקישור לא תקין</h2><p>צריך לפתוח את הדף מהקישור האישי שבערוץ הקבוצה ב-Classroom.</p></div>';return}
const G=GROUPS[ent[0]],ME=G.students[ent[1]],KEY='biochaker-'+code;
let S=JSON.parse(localStorage.getItem(KEY)||'{}');
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const $=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const has=(t,arr)=>arr.some(k=>(t||'').includes(k));
const num=v=>v===''||v==null||isNaN(+v)?null:+v;
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const sd=a=>{if(a.length<2)return null;const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};
const f2=x=>x==null?'':(+x).toFixed(2);
const ok=t=>`<div>✓ ${t}</div>`,no=t=>`<div>✗ ${t}</div>`;
function fb(id,msgs){const e=$(id);const bad=msgs.some(m=>m.startsWith('<div>✗'));e.className='fb '+(bad?'no':'ok');e.innerHTML=msgs.join('')}
function inp(id,ph,val){return `<input id="${id}" placeholder="${esc(ph||'')}" value="${esc(val??S[id]??'')}">`}
const multiT=G.times.length>1;

app.innerHTML=`
<span class="note">ביוחקר · פרק התוצאות</span>
<h1>${esc(ME)} · ${esc(G.name)}</h1>
<div class="proto"><b>📋 מהפרוטוקול שלכם:</b> ${esc(G.proto)}</div>

<div class="c"><div class="step"><b>1</b><h2>המשתנים</h2></div>
<div class="write">המשתנה הבלתי תלוי הוא הגורם ששיניתם בכוונה בין הטיפולים. המשתנה התלוי הוא מה שמדדתם, ומה המדידה מבטאת. לכל משתנה יחידות.</div>
<label>שאלת החקר${inp('rq','מהי השפעת ... על ...?')}</label>
<p class="q">מה שיניתם בכוונה בין ה${G.unitLabel}?</p>
<div class="two"><label>המשתנה הבלתי תלוי${inp('iv')}</label><label>יחידות${inp('ivu')}</label></div>
<p class="q">מה מדדתם, ומה המדידה הזו מלמדת?</p>
<div class="two"><label>המשתנה התלוי${inp('dv')}</label><label>יחידות${inp('dvu')}</label></div>
<label>איך מדדתם? (כלי המדידה, ומתי)${inp('how')}</label>
<button class="btn p" id="b1">בדיקה</button><div class="fb" id="f1"></div></div>

<div class="c"><div class="step"><b>2</b><h2>הטבלה</h2></div>
<div class="write">כותרת שכוללת את שני המשתנים ("השפעת ... על ..."). בעמודה הראשונה המשתנה הבלתי תלוי. בכל כותרת של עמודה: שם ויחידות. אחרי החזרות: ממוצע וסטיית תקן.</div>
<p class="q">מה נחשב אצלכם חזרה? כמה חזרות יש לכל ריכוז?</p>
<div class="three"><label>כמה ${G.unitLabel} לכל ריכוז?${inp('nu')}</label><label>כמה ${G.perLabel}?${inp('np')}</label><label>סך הכול חזרות לכל ריכוז${inp('nt')}</label></div>
<p class="q">מה יופיע בשורות של הטבלה, ומה בעמודות?</p>
<div class="opt" id="rowsopt"><button data-v="lev">שורות: ריכוזים · עמודות: חזרות</button><button data-v="rep">שורות: חזרות · עמודות: ריכוזים</button></div>
<label>כותרת הטבלה${inp('tt','טבלה 1: השפעת ... על ...')}</label>
<button class="btn p" id="b2">בדיקה ובניית הטבלה</button><div class="fb" id="f2"></div>
<div id="tblwrap" style="display:none;flex-direction:column;gap:10px">
${multiT?'<p class="q">מדדתם כמה פעמים. בוחרים זמן מדידה וממלאים לכל זמן בנפרד.</p><div class="tabs" id="tabs"></div>':''}
<div class="tw" id="raw"></div>
<div class="row"><button class="btn" id="addrow">+ הוספת ריכוז</button><span style="font-size:14px;color:var(--mut)">הממוצע וסטיית התקן (העמודות האפורות) מחושבים לבד.</span></div>
</div></div>

<div class="c"><div class="step"><b>3</b><h2>מה אומרת סטיית התקן?</h2></div>
<div class="tip">📐 <b>ממוצע</b> הוא ערך אחד שמייצג את כל החזרות. <b>סטיית התקן</b> מראה כמה החזרות מפוזרות סביב הממוצע. סטיית תקן קטנה: החזרות דומות זו לזו, והממוצע מייצג אותן היטב. סטיית תקן גדולה: יש שונות גדולה בין החזרות, ולכן הממוצע מייצג אותן פחות טוב.</div>
<div class="sdv" id="sdv"></div>
<p class="q">באיזה ריכוז התקבלה סטיית התקן הגדולה ביותר?</p>
<select id="maxsd"></select>
<p class="q">מה זה אומר על התוצאות בריכוז הזה?</p>
<textarea id="sdm"></textarea>
<button class="btn p" id="b3">בדיקה</button><div class="fb" id="f3"></div></div>

<div class="c"><div class="step"><b>4</b><h2>הגרף</h2></div>
<div class="write">כותרת עם שני המשתנים. ציר X: המשתנה הבלתי תלוי ויחידות. ציר Y: הממוצע של המשתנה התלוי ויחידות. קו סטיית תקן על כל נקודה.${multiT?' קו נפרד לכל זמן מדידה, ומקרא.':''}</div>
<p class="q">ריכוזי החומר הם ערכים רציפים או קטגוריות נפרדות? איזה גרף מתאים?</p>
<div class="opt" id="gtype"><button data-v="bar">גרף עמודות</button><button data-v="line">גרף נקודות עם קו</button></div>
<div class="fb" id="f4a"></div>
<label>כותרת הגרף${inp('gt','השפעת ... על ...')}</label>
<div class="two" style="grid-template-columns:1fr 1fr"><label>ציר X (שם ויחידות)${inp('gx')}</label><label>ציר Y (שם ויחידות)${inp('gy')}</label></div>
<button class="btn p" id="b4">בדיקה ובניית הגרף</button><div class="fb" id="f4"></div>
<div id="chart"></div>
<p class="q">מה מסמנים הקווים האנכיים על כל נקודה?</p>
${inp('bars')}
<button class="btn" id="b4b">בדיקה</button><div class="fb" id="f4b"></div></div>

<div class="c"><div class="step"><b>5</b><h2>תיאור הגרף</h2></div>
<div class="write">מה מוצג בגרף (שני המשתנים). המגמה בכל תחום של ריכוזים, עם ערכים מספריים ויחידות. היכן סטיות התקן גדולות והיכן קטנות. בלי הסברים ובלי "כי": הסברים שייכים לדיון.</div>
<p class="q">מה קורה למשתנה התלוי כשהריכוז עולה? האם זה קורה באותו אופן בכל התחום?</p>
<textarea id="desc" style="min-height:150px"></textarea>
<button class="btn p" id="b5">בדיקה</button><div class="fb" id="f5"></div></div>

<div class="c" id="prodc"><div class="step"><b>✓</b><h2>התוצר: פרק התוצאות</h2></div>
<div class="prod" id="prod"></div>
<div class="row"><button class="btn p" id="copy">📋 העתקת הטבלה לגוגל שיט</button><button class="btn" id="png">🖼️ הורדת הגרף כתמונה</button><button class="btn" id="pdf">⬇️ הורדה כ-PDF</button></div>
<div class="fb" id="f6"></div>
<div class="tip">📋 בגיליון של הקבוצה ב-Classroom: לוחצים על התא A12 ומדביקים (Ctrl+V). את תמונת הגרף מוסיפים דרך הוספה ← תמונה.</div>
</div>`;

// ---- persist simple inputs
['rq','iv','ivu','dv','dvu','how','nu','np','nt','tt','sdm','gt','gx','gy','bars','desc'].forEach(id=>{const e=$(id);if(S[id]!=null)e.value=S[id];e.addEventListener('input',()=>{S[id]=e.value;save();prod()})});
function opt(id,key,cb){const box=$(id);const mark=()=>box.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.dataset.v===S[key]));
box.querySelectorAll('button').forEach(b=>b.onclick=()=>{S[key]=b.dataset.v;save();mark();cb&&cb()});mark()}

// ---- step 1
$('b1').onclick=()=>{const m=[];
 const rq=S.rq||'';m.push(rq.length>10&&rq.includes('השפעת')?ok('שאלת החקר'):no('שאלת חקר מתחילה ב"מהי השפעת" ומזכירה את שני המשתנים.'));
 const iv=S.iv||'';m.push(iv.includes('ריכוז')?ok('המשתנה הבלתי תלוי'):no(`${G.subst} הוא החומר. מה בדיוק היה שונה בין ה${G.unitLabel}?`));
 m.push(has(S.ivu,['%','אחוז'])?ok('יחידות'):no('באילו יחידות מדדתם את הריכוז?'));
 m.push(has(S.dv,G.dv)?ok('המשתנה התלוי'):no(G.dvHint));
 m.push(has(S.dvu,G.unit)?ok('יחידות'):no('מה היחידות של כלי המדידה?'));
 m.push((S.how||'').length>4?ok('איך מדדתם'):no('איזה כלי מדידה, ומתי מדדתם?'));
 fb('f1',m)};

// ---- step 2: table
S.lev=S.lev||G.levels.map(String);
S.data=S.data||{};
let T=0;
function dims(){const u=num(S.nu)||G.units,p=num(S.np)||G.per;return{u,p,n:u*p}}
$('b2').onclick=()=>{const m=[];const u=num(S.nu),p=num(S.np),t=num(S.nt);
 if(u===G.units&&p===G.per&&t===G.units*G.per)m.push(ok(`${t} חזרות לכל ריכוז: ${u} ${G.unitLabel} × ${p}.`));
 else if(u&&p&&t!==u*p)m.push(no(`בדקו את סך החזרות: ${u} × ${p} = ?`));
 else m.push(no(G.repHint));
 m.push(S.rows==='lev'?ok('ריכוזים בשורות'):S.rows?no('בעמודה הראשונה נהוג לשים את המשתנה הבלתי תלוי, וכל שורה היא ריכוז אחד.'):no('בחרו מה יופיע בשורות.'));
 const tt=S.tt||'';m.push(tt.includes('השפעת')&&tt.includes('ריכוז')&&has(tt,G.dv)?ok('כותרת הטבלה'):no('בכותרת צריכים להופיע שני המשתנים: "השפעת ריכוז ... על ...".'));
 fb('f2',m);S.built=1;save();buildTable()};
opt('rowsopt','rows');
function cell(l,t,i){return (((S.data[t]||{})[l])||[])[i]}
function vals(l,t){const {n}=dims();const a=[];for(let i=0;i<n;i++){const v=num(cell(l,t,i));if(v!=null)a.push(v)}return a}
function stats(t){return S.lev.filter(l=>num(l)!=null).map(l=>{const v=vals(l,t);return{x:+l,l,v,m:v.length?mean(v):null,s:sd(v)}}).sort((a,b)=>a.x-b.x)}
function tableHTML(t,edit){const {u,p}=dims();const ivh=`${esc(S.iv||'ריכוז')} (${esc(S.ivu||'%')})`,dvu=esc(S.dvu||'');
 let h=`<table><caption>${esc(S.tt||'טבלה 1')}${multiT?` · ${esc(G.times[t])}`:''}</caption><tr><th rowspan=2>${ivh}</th>`;
 for(let k=1;k<=u;k++)h+=`<th colspan=${p}>${G.unitLabel.replace(/ות$/,'ה').replace(/ים$/,'')} ${k}</th>`;
 h+=`<th rowspan=2>ממוצע${dvu?` (${dvu})`:''}</th><th rowspan=2>סטיית תקן${dvu?` (${dvu})`:''}</th></tr><tr>`;
 for(let i=1;i<=u*p;i++)h+=`<th>${i}</th>`;h+='</tr>';
 const ls=edit?S.lev:stats(t).map(s=>s.l);
 ls.forEach((l,r)=>{const v=vals(l,t),m=v.length?mean(v):null,s=sd(v);
  h+='<tr><td>'+(edit?`<input data-lev="${r}" value="${esc(l)}">`:esc(l))+'</td>';
  for(let i=0;i<u*p;i++)h+=edit?`<td><input data-l="${esc(l)}" data-i="${i}" value="${esc(cell(l,t,i)??'')}"></td>`:`<td>${esc(cell(l,t,i)??'')}</td>`;
  h+=`<td class="calc">${f2(m)}</td><td class="calc">${f2(s)}</td></tr>`});
 return h+'</table>'}
function buildTable(){if(!S.built)return;$('tblwrap').style.display='flex';
 if(multiT)$('tabs').innerHTML=G.times.map((x,i)=>`<button data-t="${i}" class="${i===T?'sel':''}">${esc(x)}</button>`).join('');
 if(multiT)$('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{T=+b.dataset.t;buildTable()});
 $('raw').innerHTML=tableHTML(T,true);
 $('raw').querySelectorAll('input[data-i]').forEach(e=>e.oninput=()=>{const l=e.dataset.l;S.data[T]=S.data[T]||{};S.data[T][l]=S.data[T][l]||[];S.data[T][l][+e.dataset.i]=e.value;save();refreshCalc()});
 $('raw').querySelectorAll('input[data-lev]').forEach(e=>e.onchange=()=>{const r=+e.dataset.lev,old=S.lev[r];S.lev[r]=e.value;Object.values(S.data).forEach(d=>{if(d[old]){d[e.value]=d[old];delete d[old]}});save();buildTable()});
 refreshCalc()}
function refreshCalc(){const rows=$('raw').querySelectorAll('tr');S.lev.forEach((l,r)=>{const tr=rows[r+2];if(!tr)return;const v=vals(l,T),c=tr.querySelectorAll('td.calc');c[0].textContent=v.length?f2(mean(v)):'';c[1].textContent=f2(sd(v))});sdStep();draw();prod()}
$('addrow').onclick=()=>{S.lev.push('');save();buildTable()};

// ---- step 3
function lastT(){return G.times.length-1}
function sdStep(){const st=stats(multiT?lastT():0).filter(s=>s.s!=null);
 const sel=$('maxsd'),cur=S.maxsd;sel.innerHTML='<option value="">בחירה...</option>'+S.lev.filter(l=>l!=='').map(l=>`<option ${cur===l?'selected':''}>${esc(l)}</option>`).join('');
 if(st.length<2){$('sdv').innerHTML='<p style="color:var(--mut);font-size:14px">כשתמלאו את הטבלה יופיע כאן ציור של הפיזור בתוצאות שלכם.</p>';return}
 const lo=st.reduce((a,b)=>b.s<a.s?b:a),hi=st.reduce((a,b)=>b.s>a.s?b:a);
 const mx=Math.max(...st.flatMap(s=>s.v),1);
 $('sdv').innerHTML=dots(lo,mx,'סטיית התקן הקטנה ביותר')+dots(hi,mx,'סטיית התקן הגדולה ביותר')}
function dots(s,mx,cap){const W=280,H=130,x=v=>20+v/mx*(W-40);let o=`<figure><svg direction="ltr" width="${W}" height="${H}" style="background:#fff;border:1px solid #DDE7EE"><line x1="20" x2="${W-20}" y1="70" y2="70" stroke="#1F4D3A" stroke-width="2"/>`;
 const cnt={};s.v.forEach(v=>{const k=Math.round(x(v)/9);cnt[k]=(cnt[k]||0)+1;o+=`<circle cx="${x(v)}" cy="${62-(cnt[k]-1)*11}" r="5" fill="#F4D35E" stroke="#1F4D3A"/>`});
 const a=x(Math.max(s.m-s.s,0)),b=x(s.m+s.s);o+=`<line x1="${a}" x2="${b}" y1="92" y2="92" stroke="#B8423A" stroke-width="3"/><line x1="${x(s.m)}" x2="${x(s.m)}" y1="84" y2="100" stroke="#1F4D3A" stroke-width="2"/><text x="${x(s.m)}" y="120" text-anchor="middle" font-size="12">ממוצע ± סטיית תקן</text></svg><figcaption>ריכוז ${esc(s.l)}${esc(S.ivu||'')}: ${cap} (${f2(s.s)})</figcaption></figure>`;return o}
$('maxsd').onchange=e=>{S.maxsd=e.target.value;save()};
$('b3').onclick=()=>{const m=[];const st=stats(multiT?lastT():0).filter(s=>s.s!=null);
 if(st.length<2)m.push(no('קודם ממלאים את הטבלה.'));else{const hi=st.reduce((a,b)=>b.s>a.s?b:a);m.push(S.maxsd===hi.l?ok(`נכון, ${hi.l}${S.ivu||''}.`):no('השוו את העמודה של סטיית התקן בטבלה.'))}
 const t=S.sdm||'';m.push(has(t,['חזרות','פיזור','מפוזר','שונ','דומות','מייצג'])?ok('ומה אפשר לבדוק בניסוי כדי להבין מאיפה הגיעה השונות?'):no('מה סטיית תקן גדולה אומרת על החזרות, ועל כמה הממוצע מייצג אותן?'));
 fb('f3',m)};

// ---- step 4: graph
opt('gtype','gtype',()=>fb('f4a',[S.gtype==='line'?ok('נכון: הריכוזים הם משתנה רציף, ולכן גרף נקודות עם קו.'):no('האם יש ערכים בין הריכוזים? מה זה אומר על סוג המשתנה?')]));
if(S.gtype)fb('f4a',[S.gtype==='line'?ok('נכון: הריכוזים הם משתנה רציף, ולכן גרף נקודות עם קו.'):no('האם יש ערכים בין הריכוזים? מה זה אומר על סוג המשתנה?')]);
$('b4').onclick=()=>{const m=[];
 m.push((S.gt||'').includes('השפעת')&&has(S.gt,G.dv)?ok('כותרת'):no('בכותרת צריכים להופיע שני המשתנים.'));
 m.push((S.gx||'').includes('ריכוז')&&/\(.+\)/.test(S.gx||'')?ok('ציר X'):no('על ציר X: המשתנה הבלתי תלוי, ויחידות בסוגריים.'));
 m.push(has(S.gy,G.dv.concat(['קוטר','אורך','נפח']))&&/\(.+\)/.test(S.gy||'')?(has(S.gy,['ממוצע'])?ok('ציר Y'):no('בגרף מוצג הממוצע. איך זה צריך להופיע בשם הציר?')):no('על ציר Y: המשתנה התלוי, ויחידות בסוגריים.'));
 fb('f4',m);S.drawn=1;save();draw()};
$('b4b').onclick=()=>fb('f4b',[has(S.bars,['סטיית','סטיות'])?ok('הם מראים את הפיזור של החזרות בכל ריכוז.'):no('חזרו לשלב 3. מה מראה כמה החזרות מפוזרות סביב הממוצע?')]);
const COLS=['#1F4D3A','#B8423A','#3A6EA5','#C98A1B'];
function svgChart(){const sets=G.times.map((_,t)=>stats(t).filter(s=>s.m!=null));const all=sets.flat();if(all.length<2)return '';
 const bar=S.gtype==='bar',W=760,H=420,L=84,R=30,T0=50,B=70+(multiT?24:0);
 const xmx=Math.max(...all.map(s=>s.x)),ymx0=Math.max(...all.map(s=>s.m+(s.s||0)));
 const step=ymx0<=2?0.5:ymx0<=5?1:ymx0<=12?2:ymx0<=30?5:ymx0<=60?10:20,ym=Math.ceil(ymx0/step)*step||1;
 const lv=[...new Set(all.map(s=>s.x))].sort((a,b)=>a-b);
 const XL=x=>bar?L+(lv.indexOf(x)+.5)/lv.length*(W-L-R):L+(x/(xmx||1))*(W-L-R),Y=y=>H-B-(y/ym)*(H-T0-B);
 let s=`<svg xmlns="http://www.w3.org/2000/svg" direction="ltr" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;background:#fff"><rect width="${W}" height="${H}" fill="#fff"/>`;
 s+=`<text x="${W/2}" y="28" text-anchor="middle" font-size="17" font-weight="700">${esc(S.gt||'')}</text>`;
 for(let y=0;y<=ym+1e-9;y+=step)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(y)}" y2="${Y(y)}" stroke="#E3EAE6"/><text x="${L-10}" y="${Y(y)+5}" text-anchor="end" font-size="13">${+y.toFixed(2)}</text>`;
 lv.forEach(x=>s+=`<text x="${XL(x)}" y="${H-B+22}" text-anchor="middle" font-size="13">${x}</text>`);
 s+=`<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="#1F4D3A" stroke-width="2"/><line x1="${L}" x2="${L}" y1="${T0}" y2="${H-B}" stroke="#1F4D3A" stroke-width="2"/>`;
 s+=`<text x="${(L+W-R)/2}" y="${H-B+48}" text-anchor="middle" font-size="15">${esc(S.gx||'')}</text><text transform="translate(24 ${(T0+H-B)/2}) rotate(-90)" text-anchor="middle" font-size="15">${esc(S.gy||'')}</text>`;
 sets.forEach((st,t)=>{const c=COLS[t%4],bw=(W-L-R)/lv.length*0.6/sets.length;
  st.forEach(p=>{let x=XL(p.x);if(bar){x=x-(W-L-R)/lv.length*0.3+bw*(t+.5);s+=`<rect x="${x-bw/2}" y="${Y(p.m)}" width="${bw}" height="${H-B-Y(p.m)}" fill="${c}" opacity=".75"/>`}p.px=x});
  if(!bar)s+=`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${st.map(p=>p.px+','+Y(p.m)).join(' ')}"/>`;
  st.forEach(p=>{const x=p.px;if(p.s){const a=Y(p.m+p.s),b=Y(Math.max(p.m-p.s,0));s+=`<line x1="${x}" x2="${x}" y1="${a}" y2="${b}" stroke="#B8423A" stroke-width="2"/><line x1="${x-6}" x2="${x+6}" y1="${a}" y2="${a}" stroke="#B8423A" stroke-width="2"/><line x1="${x-6}" x2="${x+6}" y1="${b}" y2="${b}" stroke="#B8423A" stroke-width="2"/>`}
   if(!bar)s+=`<circle cx="${x}" cy="${Y(p.m)}" r="6" fill="${t?'#fff':'#F4D35E'}" stroke="${c}" stroke-width="2"/>`})});
 if(multiT)G.times.forEach((tm,t)=>{const x=L+20+t*150;s+=`<line x1="${x}" x2="${x+24}" y1="${H-14}" y2="${H-14}" stroke="${COLS[t%4]}" stroke-width="3"/><text x="${x+30}" y="${H-9}" font-size="13">${esc(tm)}</text>`});
 return s+'</svg>'}
function draw(){if(S.drawn)$('chart').innerHTML=svgChart()}

// ---- step 5
$('b5').onclick=()=>{const t=S.desc||'',m=[];
 m.push(/\d/.test(t)?ok('יש ערכים מספריים'):no('הוסיפו ערכים מספריים מהגרף.'));
 m.push(has(t,G.unit.concat(['%']))?ok('יש יחידות'):no('ליד כל ערך כותבים יחידות.'));
 m.push(has(t,['סטיית','סטיות'])?ok('יש התייחסות לסטיות התקן'):no('איפה סטיות התקן גדולות, ואיפה קטנות?'));
 m.push(has(t,[' כי ','מכיוון','בגלל','מפני ש','לכן'])?no('יש כאן הסבר. בתיאור כותבים רק מה רואים בגרף, וההסבר עובר לדיון.'):ok('בלי הסברים'));
 m.push(has(t,['עד','בין','מ-','מ־'])?ok('יש תיאור לפי תחומים'):no('האם המגמה זהה בכל התחום? תארו כל תחום בנפרד.'));
 fb('f5',m)};

// ---- product
function prod(){const tbls=G.times.map((_,t)=>stats(t).some(s=>s.v.length)?`<div class="tw">${tableHTML(t,false)}</div>`:'').join('');
 $('prod').innerHTML=`<h3>פרק התוצאות · ${esc(G.students.join(', '))}</h3>
 <p><b>שאלת החקר:</b> ${esc(S.rq||'')}</p>
 <p><b>המשתנה הבלתי תלוי:</b> ${esc(S.iv||'')} (${esc(S.ivu||'')}). <b>המשתנה התלוי:</b> ${esc(S.dv||'')} (${esc(S.dvu||'')}).</p>
 <p><b>שיטת המדידה:</b> ${esc(S.how||'')}</p>${tbls}<div style="max-width:640px">${S.drawn?svgChart():''}</div>
 <p><b>תיאור הגרף:</b> ${esc(S.desc||'').replace(/\n/g,'<br>')}</p>`}
function tsv(){const {n}=dims();const out=[];G.times.forEach((tm,t)=>{const st=stats(t);if(!st.some(s=>s.v.length))return;
 out.push([(S.tt||'טבלה 1')+(multiT?' · '+tm:'')].join('\t'));
 const h=[`${S.iv||'ריכוז'} (${S.ivu||'%'})`];for(let i=1;i<=n;i++)h.push('חזרה '+i);h.push(`ממוצע (${S.dvu||''})`,`סטיית תקן (${S.dvu||''})`);out.push(h.join('\t'));
 st.forEach(s=>{const r=[s.l];for(let i=0;i<n;i++)r.push(cell(s.l,t,i)??'');r.push(f2(s.m),f2(s.s));out.push(r.join('\t'))});out.push('')});return out.join('\n')}
$('copy').onclick=async()=>{const t=tsv();if(!t){fb('f6',[no('הטבלה עדיין ריקה.')]);return}
 try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}
 fb('f6',[ok('הטבלה הועתקה. עכשיו מדביקים בתא A12 בגיליון של הקבוצה.')])};
$('png').onclick=()=>{const svg=svgChart();if(!svg){fb('f6',[no('קודם בונים את הגרף בשלב 4.')]);return}
 const img=new Image(),c=document.createElement('canvas');c.width=1520;c.height=840;
 img.onload=()=>{const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);const a=document.createElement('a');a.download='גרף-ביוחקר.png';a.href=c.toDataURL('image/png');a.click()};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('width="100%"','width="760" height="420"'))};
$('pdf').onclick=()=>{prod();print()};

buildTable();draw();sdStep();prod();
})();
