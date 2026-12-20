(function(){
const code=new URLSearchParams(location.search).get('s')||'';
const G=GROUPS[code]||{name:'',students:'',levels:[],reps:3,times:1};
const app=document.getElementById('app'),KEY='biochaker-app-'+(code||'free');
let S=JSON.parse(localStorage.getItem(KEY)||'null')||{lev:[],reps:'',times:String(G.times),tn:[],data:{}};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S)),$=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>v===''||v==null||isNaN(+v)?null:+v,mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const sd=a=>{if(a.length<2)return null;const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};
const f2=x=>x==null?'':(+x).toFixed(2),cv=(m,s)=>m==null||s==null?'':m===0?'—':(s/m*100).toFixed(2);
const inp=(id,ph)=>`<input id="${id}" placeholder="${esc(ph||'')}">`;
const KINDS={
bact:{dv:'למשל: מידת עיכוב תרבית החיידק',org:'Escherichia coli',ms:'למשל: קוטר הילת העיכוב',u:'מ״מ או ס״מ',reps:'למשל: 3 צלחות × 4 דיסקיות = 12 חזרות',
tip:'🧫 <b>בניסוי שלכם (חיידקים)</b>: המשתנה התלוי הוא מידת עיכוב תרבית החיידק, עם שם החיידק בלטינית. דרך המדידה: קוטר הילת העיכוב (מ״מ או ס״מ). כל דיסקית היא חזרה.'},
yeast:{dv:'מה הושפע בשמרים?',org:'Saccharomyces cerevisiae',ms:'למשל: נפח ה-NaOH בטיטרציה',u:'מ״ל',reps:'למשל: 3 טיטרציות לכל ריכוז = 3 חזרות',
tip:'🍞 <b>בניסוי שלכם (שמרים)</b>: דרך המדידה היא נפח ה-NaOH בטיטרציה (מ״ל). כל טיטרציה היא חזרה. השם המדעי <i dir="ltr">Saccharomyces cerevisiae</i> לא חובה.'},
garlic:{dv:'מה הושפע בשום?',org:'Allium sativum',ms:'למשל: אורך השורשים',u:'ס״מ או מ״מ',reps:'כל שורש שנמדד הוא חזרה',
tip:'🧄 <b>בניסוי שלכם (שום)</b>: דרך המדידה היא אורך השורשים, כל 24 שעות. כל שורש שנמדד הוא חזרה. מדדתם כמה פעמים? כותבים את מספר זמני המדידה בשלב 2, ובגרף יופיע קו לכל יום מדידה. השם המדעי <i dir="ltr">Allium sativum</i> לא חובה.'}};
const KD=KINDS[G.kind]||KINDS.bact;
app.innerHTML=`<span class="note">ביוחקר · פרק התוצאות</span>
<h1>${esc(G.students||'פרק התוצאות')}${G.name?' · '+esc(G.name):''}</h1>
<div class="tip" style="background:#1F3A2E;color:#FBF8F1;border-color:#C4621F;font-size:20px;line-height:1.6">📝 <b>איפה ממלאים?</b> בקובץ <b>"שלד ביוחקר"</b> של הקבוצה ב-Classroom, בפרק התוצאות. שם יש מקום לכתיבה, ורק שם העבודה נבדקת. האפליקציה רק עוזרת לבנות את הטבלה והגרף.</div>
<div class="c"><h2>📋 מה צריך להיות בפרק התוצאות</h2>
<ol class="ex" style="padding-inline-start:22px;line-height:1.8;font-size:15px">
<li><b>שאלת החקר</b>: "מהי השפעת ... על ...?"</li>
<li><b>המשתנים</b>: המשתנה הבלתי תלוי ויחידות · המשתנה התלוי ושם האורגניזם בלטינית ובאיטליק · דרך המדידה ויחידות.</li>
<li><b>טבלה מעובדת</b> (בפרק התוצאות): ממוספרת, עם כותרת "השפעת [המשתנה הבלתי תלוי] על [המשתנה התלוי]" · המשתנה הבלתי תלוי ויחידות · ממוצע · סטיית תקן · אחוז סטיית תקן · מתחתיה: "התוצאות הגולמיות מופיעות בנספח 1".</li>
<li><b>טבלה גולמית</b> (בפרק הנספחים): כל החזרות, ומעליהן דרך המדידה ויחידות.</li>
<li><b>גרף</b> (מתחת לטבלה): ממוספר בנפרד ("גרף 1"), כותרת כמו בטבלה · ציר X: המשתנה הבלתי תלוי ויחידות · ציר Y: ממוצע דרך המדידה ויחידות · נקודות עם קו (המשתנה רציף) · קו סטיית תקן על כל נקודה.</li>
<li><b>תיאור הגרף</b>: מחלקים את הגרף למגמות: "בטווח ... (ציר X) יש מגמת ... (ציר Y), מ-... עד ...". מתייחסים לשני הצירים. לא נקודה-נקודה, ובלי הסברים: הם שייכים לדיון.</li>
<li><b>תמונה של התוצאות</b>: צילום של הניסוי (למשל הצלחות), ומתחתיו תיאור של מה רואים בתמונה.</li>
</ol>
<div class="tip">📤 <b>בסוף</b>: בקובץ "שלד ביוחקר" של הקבוצה: בפרק התוצאות הטבלה המעובדת, הגרף, תיאור הגרף ותמונה של התוצאות עם תיאור. בפרק הנספחים הטבלה הגולמית.</div>
<p style="font-size:16px"><b>אפשר לבחור:</b> לבנות כאן באפליקציה (שלבים 1 עד 4), או לבנות לבד באקסל או בגוגל שיט.</p>
<details class="tip" style="background:#EEF4F0;border-color:var(--ink)"><summary style="cursor:pointer;font-weight:700">📊 בונים לבד באקסל או בגוגל שיט: הנחיות</summary>
<ol class="ex" style="padding-inline-start:22px;line-height:1.8;margin-top:8px">
<li><b>טבלה</b>: עמודה A = הריכוזים. שורה עליונה מעל החזרות = דרך המדידה ויחידות. עמודה לכל חזרה, ואחריהן ממוצע, סטיית תקן ואחוז סטיית תקן.</li>
<li><b>שתי טבלאות</b>: הטבלה עם כל החזרות היא הטבלה הגולמית, והיא עולה לפרק הנספחים. לפרק התוצאות מעתיקים טבלה מעובדת: הריכוזים, הממוצע, סטיית התקן ואחוז סטיית התקן, ומתחתיה "התוצאות הגולמיות מופיעות בנספח 1".</li>
<li><b>ממוצע</b>: <code dir="ltr">=AVERAGE(B3:M3)</code> (הטווח = כל החזרות בשורה), וגוררים למטה.</li>
<li><b>סטיית תקן</b>: <code dir="ltr">=STDEV(B3:M3)</code> (אותו טווח).</li>
<li><b>אחוז סטיית תקן</b>: <code dir="ltr">=O3/N3*100</code> (סטיית התקן חלקי הממוצע, כפול 100). כשהממוצע 0 כותבים "—".</li>
<li><b>גרף באקסל</b>: מסמנים את עמודת הריכוזים ואת עמודת הממוצע ← הוספה ← פיזור עם קווים וסמנים ← לוחצים על הגרף ← ➕ רכיבי תרשים ← קווי שגיאה ← אפשרויות נוספות ← כמות שגיאה: <b>מותאם אישית</b> ← ציין ערך ← בוחרים את עמודת סטיית התקן גם בערך החיובי וגם בשלילי.</li>
<li><b>גרף בגוגל שיט</b>: לוחצים על הכוכבית של Gemini ומבקשים, למשל: "בנה גרף פיזור עם קו: ציר X עמודת הריכוזים, ציר Y עמודת הממוצע, והוסף לכל נקודה קו שגיאה לפי עמודת סטיית התקן". אם זה לא מצליח, מדביקים את שלוש העמודות ב<a href="graf.html">כלי הגרף</a>.</li>
<li>⚠️ לא בוחרים בקווי השגיאה את האפשרות "סטיית תקן", כי היא מחשבת ערך אחד לכל הגרף ולא את סטיית התקן של כל ריכוז.</li>
</ol></details></div>
<div class="c"><div class="step"><b>1</b><h2>המשתנים</h2></div>
<div class="write">המשתנה הבלתי תלוי: מה שיניתם בכוונה, עם יחידות. המשתנה התלוי: מה הושפע, עם שם האורגניזם. דרך המדידה: מה מדדתם בפועל, עם יחידות. היא תופיע בכותרת הטבלה.</div>
<label>שאלת החקר${inp('rq','מהי השפעת ... על ...?')}</label>
<div class="two"><label>המשתנה הבלתי תלוי${inp('iv','למשל: ריכוז ...')}</label><label>יחידות${inp('ivu','%')}</label></div>
<div class="two"><label>המשתנה התלוי${inp('dv',KD.dv)}</label><label>שם האורגניזם בלטינית<input id="org" dir="ltr" style="font-style:italic" placeholder="${KD.org}"></label></div>
<div class="tip">${KD.tip}</div>
<div class="tip" style="direction:rtl">🔤 <b>שם מדעי</b>: באותיות לטיניות ובאיטליק. שם הסוג באות ראשונה גדולה, ושם המין באותיות קטנות. למשל: <i dir="ltr">Escherichia coli</i> · <i dir="ltr">Staphylococcus aureus</i> · <i dir="ltr">Bacillus subtilis</i> · שמרים: <i dir="ltr">Saccharomyces cerevisiae</i> · שום: <i dir="ltr">Allium sativum</i> (בשמרים ובשום זה לא חובה).</div>
<div class="fb" id="forg"></div>
<div class="two"><label>דרך המדידה (מה מדדתם בפועל)${inp('ms',KD.ms)}</label><label>יחידות המדידה${inp('dvu',KD.u)}</label></div></div>
<div class="c"><div class="step"><b>2</b><h2>הטבלאות: גולמית ומעובדת</h2></div>
<div class="write">כמה חזרות יש לכל טיפול? (${KD.reps}.) <b>בכותרת</b>: "השפעת [המשתנה הבלתי תלוי] על [המשתנה התלוי]". <b>בתוך הטבלה</b>, מעל החזרות: דרך המדידה ויחידות (נכנס לבד משלב 1).<br>ממלאים כאן את <b>הטבלה הגולמית</b> (כל החזרות). האפליקציה בונה ממנה לבד את <b>הטבלה המעובדת</b>: ממוצע, סטיית תקן ואחוז סטיית תקן.</div>
<div class="three"><label>כמה טיפולים? (כולל הבקרה)${inp('ntr')}</label><label>מספר חזרות לכל טיפול${inp('reps')}</label><label>כמה פעמים מדדתם? (זמני מדידה)${inp('times','1')}</label></div><button class="btn p" id="mk">בניית הטבלה</button>
<label>כותרת הטבלה${inp('tt','טבלה 1: השפעת ... על ...')}</label><div class="fb" id="ftt"></div>
<div id="tw" style="display:none;flex-direction:column;gap:10px"><div class="tabs" id="tabs"></div><p style="font-weight:700;margin:6px 0 0">📎 טבלה גולמית · עולה לפרק הנספחים</p><div class="tw" id="raw"></div><p style="font-weight:700;margin:10px 0 0">📊 טבלה מעובדת · עולה לפרק התוצאות</p><div class="tw" id="proc"></div>
<div class="row"><button class="btn" id="add">+ הוספת טיפול</button><span style="font-size:14px;color:var(--mut)">הטבלה המעובדת מחושבת לבד.</span></div>
<div class="tip">📐 <b>ממוצע</b>: ערך אחד שמייצג את כל החזרות. <b>סטיית תקן</b>: כמה החזרות מפוזרות סביב הממוצע (קטנה = החזרות דומות זו לזו). <b>אחוז סטיית תקן</b>: סטיית התקן ביחס לממוצע, כדי להשוות פיזור בין טיפולים. כשהממוצע 0 אי אפשר לחשב, ולכן מופיע "—".</div></div></div>
<div class="c"><div class="step"><b>3</b><h2>הגרף</h2></div>
<div class="write">כותרת: "השפעת [המשתנה הבלתי תלוי] על [המשתנה התלוי]", כמו בטבלה. ציר X: המשתנה הבלתי תלוי ויחידות. ציר Y: הממוצע של המשתנה התלוי ויחידות. קווי סטיית התקן נוספים לבד.</div>
<label>כותרת הגרף${inp('gt','גרף 1: השפעת ... על ...')}</label><div class="fb" id="fgt"></div>
<div class="two" style="grid-template-columns:1fr 1fr"><label>ציר X${inp('gx','ריכוז ... (%)')}</label><label>ציר Y${inp('gy','ממוצע ... (יחידות)')}</label></div>
<div id="chart"></div></div>
<div class="c"><div class="step"><b>4</b><h2>תיאור הגרף</h2></div>
<div class="write">מחלקים את הגרף למגמות: "בטווח ... עד ... (ציר X) יש מגמת עלייה / ירידה / יציבות, מ-... עד ... (ציר Y, עם יחידות)". מתייחסים לשני הצירים. לא מתארים נקודה-נקודה, ולא מסבירים: הסבר שייך לדיון.</div>
<textarea id="desc" style="min-height:140px"></textarea></div>
<div class="c" id="prodc"><div class="step"><b>✓</b><h2>מורידים ומעלים לפרק התוצאות</h2></div>
<div class="row"><button class="btn p" id="copyp">📋 העתקת הטבלה המעובדת (לפרק התוצאות)</button><button class="btn" id="copy">📎 העתקת הטבלה הגולמית (לנספחים)</button><button class="btn" id="png">🖼️ הורדת הגרף כתמונה</button><button class="btn" id="pdf">⬇️ PDF</button></div>
<div class="fb" id="fb"></div>
<div class="tip">בקובץ "שלד ביוחקר" של הקבוצה: <b>בפרק התוצאות</b> מדביקים את הטבלה המעובדת (Ctrl+V), מתחתיה את הגרף ואת תיאור הגרף, ואחריהם תמונה של התוצאות ותיאור שלה מתחתיה. <b>בפרק הנספחים</b> מדביקים את הטבלה הגולמית.</div>
<div class="prod" id="prod" style="display:none"></div></div>`;
['rq','iv','ivu','dv','org','ms','dvu','ntr','reps','times','tt','gt','gx','gy','desc'].forEach(id=>{const e=$(id);if(S[id]!=null)e.value=S[id];e.oninput=()=>{S[id]=e.value;save();if(['iv','ivu','dvu','tt','org','ms'].includes(id))head();if(id==='org')orgCheck();titleCheck();draw()}});
function titleCheck(){[['tt','ftt'],['gt','fgt']].forEach(([k,f])=>{const t=(S[k]||'').trim(),e=$(f);if(!t){e.className='fb';e.textContent='';return}const m=[];
 if(!t.includes('השפעת'))m.push('מתחילים ב"השפעת".');
 if(S.dv&&!t.includes(S.dv.trim()))m.push(`בכותרת צריך להופיע המשתנה התלוי: "${S.dv.trim()}".`);
 if(S.ms&&t.includes(S.ms.trim())&&!(S.dv&&t.includes(S.dv.trim())))m.push('דרך המדידה שייכת לתוך הטבלה, לא לכותרת.');
 if(S.iv&&!t.includes(S.iv.trim()))m.push(`בכותרת צריך להופיע המשתנה הבלתי תלוי: "${S.iv.trim()}".`);
 e.className='fb '+(m.length?'no':'ok');e.textContent=m.length?'✗ '+m.join(' '):'✓ כותרת תקינה'})}
function orgCheck(){const o=(S.org||'').trim(),e=$('forg');if(!o){e.className='fb';e.textContent='';return}const ok=/^[A-Z][a-z]+( (sp\.|[a-z]+))?$/.test(o);e.className='fb '+(ok?'ok':'no');e.textContent=ok?'✓ כתיבה נכונה':'✗ שם הסוג באות ראשונה גדולה, ושם המין באותיות קטנות. למשל: Escherichia coli'}
const it=t=>{const o=(S.org||'').trim();let h=esc(t);if(o)h=h.split(esc(o)).join('<i dir="ltr">'+esc(o)+'</i>');return h};
const itS=t=>{const o=(S.org||'').trim();let h=esc(t);if(o)h=h.split(esc(o)).join('<tspan font-style="italic">'+esc(o)+'</tspan>');return h};
let T=0;const R=()=>num(S.reps)||0,NT=()=>Math.max(1,num(S.times)||1);
const cell=(l,t,i)=>(((S.data[t]||{})[l])||[])[i],vals=(l,t)=>{const a=[];for(let i=0;i<R();i++){const v=num(cell(l,t,i));if(v!=null)a.push(v)}return a};
const stats=t=>S.lev.filter(l=>num(l)!=null).map(l=>{const v=vals(l,t),m=v.length?mean(v):null,s=sd(v);return{x:+l,l,v,m,s}}).sort((a,b)=>a.x-b.x);
const tname=t=>(S.tn[t]||`זמן ${t+1}`);
$('mk').onclick=()=>{if(!num(S.ntr)){$('ntr').focus();return}if(!R()){$('reps').focus();return}while(S.lev.length<num(S.ntr))S.lev.push('');S.built=1;save();build()};
function head(){const r=$('raw').querySelector('tr');if(!r)return;build()}
function build(){if(!S.built||!R())return;$('tw').style.display='flex';if(T>=NT())T=0;
 $('tabs').innerHTML=NT()>1?Array.from({length:NT()},(_,t)=>`<button data-t="${t}" class="${t===T?'sel':''}">${esc(tname(t))}</button>`).join('')+`<input id="tname" style="width:150px" placeholder="שם הזמן (למשל: 24 שעות)" value="${esc(S.tn[T]||'')}">`:'';
 $('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{T=+b.dataset.t;build()});
 if($('tname'))$('tname').onchange=e=>{S.tn[T]=e.target.value;save();build()};
 const du=S.dvu?` (${esc(S.dvu)})`:'';
 let h=`<table><caption>נספח 1: ${it((S.tt||'').replace(/^טבלה\s*\d*\s*:?\s*/,'')||'תוצאות גולמיות')}${NT()>1?' · '+esc(tname(T)):''}</caption><tr><th rowspan=2>${esc(S.iv||'המשתנה הבלתי תלוי')}${S.ivu?` (${esc(S.ivu)})`:''}</th><th colspan=${R()}>${esc(S.ms||'דרך המדידה')}${du}</th></tr><tr>`;
 for(let i=1;i<=R();i++)h+=`<th>חזרה ${i}</th>`;h+='</tr>';
 S.lev.forEach((l,r)=>{h+=`<tr><td><input data-lev="${r}" placeholder="?" value="${esc(l)}"></td>`;for(let i=0;i<R();i++)h+=`<td><input data-l="${esc(l)}" data-i="${i}" value="${esc(cell(l,T,i)??'')}"></td>`;h+='</tr>'});
 $('raw').innerHTML=h+'</table>';
 $('raw').querySelectorAll('input[data-i]').forEach(e=>e.oninput=()=>{const l=e.dataset.l;S.data[T]=S.data[T]||{};S.data[T][l]=S.data[T][l]||[];S.data[T][l][+e.dataset.i]=e.value;save();calc()});
 $('raw').querySelectorAll('input[data-lev]').forEach(e=>e.oninput=()=>{const r=+e.dataset.lev,o=S.lev[r],n=e.value;if(o===n)return;S.lev[r]=n;Object.values(S.data).forEach(d=>{if(d[o]!=null){d[n]=d[o];delete d[o]}});e.closest('tr').querySelectorAll('input[data-l]').forEach(x=>x.dataset.l=n);save();calc()});
 calc()}
function procHTML(t){const du=S.dvu?` (${esc(S.dvu)})`:'';let h=`<table><caption>${it(S.tt||'טבלה 1')}${NT()>1?' · '+esc(tname(t)):''}</caption><tr><th>${esc(S.iv||'המשתנה הבלתי תלוי')}${S.ivu?` (${esc(S.ivu)})`:''}</th><th>ממוצע ${esc(S.ms||'')}${du}</th><th>סטיית תקן${du}</th><th>אחוז סטיית תקן (%)</th></tr>`;
 stats(t).forEach(s=>{h+=`<tr><td>${esc(s.l)}</td><td class="calc">${f2(s.m)}</td><td class="calc">${f2(s.s)}</td><td class="calc">${cv(s.m,s.s)}</td></tr>`});return h+'</table><p style="font-size:14px;margin:4px 0 0">התוצאות הגולמיות מופיעות בנספח 1.</p>'}
function calc(){$('proc').innerHTML=procHTML(T);draw()}
$('add').onclick=()=>{S.lev.push('');save();build()};
const COLS=['#1F4D3A','#3A6EA5','#C98A1B','#7A4FA0'];
function svg(){const sets=Array.from({length:NT()},(_,t)=>stats(t).filter(s=>s.m!=null));const all=sets.flat();if(all.length<2)return '';const multi=sets.filter(s=>s.length).length>1;
 const W=760,H=430,L=84,Rr=30,T0=50,B=70+(multi?26:0),xmx=Math.max(...all.map(p=>p.x))||1,y0=Math.max(...all.map(p=>p.m+(p.s||0)));
 const st=y0<=2?.5:y0<=5?1:y0<=12?2:y0<=30?5:y0<=60?10:y0<=150?20:50,ym=Math.ceil(y0/st)*st||1;
 const XL=x=>L+x/xmx*(W-L-Rr),Y=y=>H-B-y/ym*(H-T0-B),xs=[...new Set(all.map(p=>p.x))];const F='font-family="Rubik,Arial"';
 let s=`<svg xmlns="http://www.w3.org/2000/svg" direction="ltr" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;background:#fff"><rect width="${W}" height="${H}" fill="#fff"/><text x="${W/2}" y="28" text-anchor="middle" font-size="17" font-weight="700" ${F} direction="rtl">${itS(S.gt||'')}</text>`;
 for(let y=0;y<=ym+1e-9;y+=st)s+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(y)}" y2="${Y(y)}" stroke="#E3EAE6"/><text x="${L-10}" y="${Y(y)+5}" text-anchor="end" font-size="13" ${F}>${+y.toFixed(2)}</text>`;
 xs.forEach(x=>s+=`<text x="${XL(x)}" y="${H-B+22}" text-anchor="middle" font-size="13" ${F}>${x}</text>`);
 s+=`<line x1="${L}" x2="${W-Rr}" y1="${H-B}" y2="${H-B}" stroke="#1F4D3A" stroke-width="2"/><line x1="${L}" x2="${L}" y1="${T0}" y2="${H-B}" stroke="#1F4D3A" stroke-width="2"/>`;
 s+=`<text x="${(L+W-Rr)/2}" y="${H-B+48}" text-anchor="middle" font-size="15" ${F} direction="rtl">${esc(S.gx||'')}</text><text transform="translate(24 ${(T0+H-B)/2}) rotate(-90)" text-anchor="middle" font-size="15" ${F} direction="rtl">${esc(S.gy||'')}</text>`;
 sets.forEach((P,i)=>{if(!P.length)return;const c=COLS[i%4],off=multi?(i-(sets.length-1)/2)*5:0;
  s+=`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${P.map(p=>(XL(p.x)+off)+','+Y(p.m)).join(' ')}"/>`;
  P.forEach(p=>{const x=XL(p.x)+off;if(p.s){const a=Y(p.m+p.s),b=Y(Math.max(p.m-p.s,0));s+=`<line x1="${x}" x2="${x}" y1="${a}" y2="${b}" stroke="#B8423A" stroke-width="2"/><line x1="${x-6}" x2="${x+6}" y1="${a}" y2="${a}" stroke="#B8423A" stroke-width="2"/><line x1="${x-6}" x2="${x+6}" y1="${b}" y2="${b}" stroke="#B8423A" stroke-width="2"/>`}
   s+=`<circle cx="${x}" cy="${Y(p.m)}" r="6" fill="${i?'#fff':'#F4D35E'}" stroke="${c}" stroke-width="2"/>`});
  if(multi){const lx=W-Rr-40-i*150;s+=`<line x1="${lx}" x2="${lx+24}" y1="${H-14}" y2="${H-14}" stroke="${c}" stroke-width="3"/><text x="${lx-6}" y="${H-9}" text-anchor="end" font-size="13" ${F} direction="rtl">${esc(tname(i))}</text>`}});
 return s+'</svg>'}
function draw(){$('chart').innerHTML=svg()||'<p style="color:var(--mut);font-size:14px">הגרף יופיע כאן אחרי שממלאים את הטבלה.</p>'}
function tsvProc(){const out=[];for(let t=0;t<NT();t++){const st=stats(t);if(!st.some(s=>s.v.length))continue;const du=S.dvu?` (${S.dvu})`:'';
 out.push((S.tt||'טבלה 1')+(NT()>1?' · '+tname(t):''));out.push([`${S.iv||''}${S.ivu?` (${S.ivu})`:''}`,'ממוצע '+(S.ms||'')+du,'סטיית תקן'+du,'אחוז סטיית תקן (%)'].join('\t'));
 st.forEach(s=>out.push([s.l,f2(s.m),f2(s.s),cv(s.m,s.s)].join('\t')));out.push('התוצאות הגולמיות מופיעות בנספח 1.');out.push('')}return out.join('\n')}
function tsv(){const out=[];for(let t=0;t<NT();t++){const st=stats(t);if(!st.some(s=>s.v.length))continue;
 out.push('נספח 1: '+((S.tt||'').replace(/^טבלה\s*\d*\s*:?\s*/,'')||'תוצאות גולמיות')+(NT()>1?' · '+tname(t):''));const du=S.dvu?` (${S.dvu})`:'';out.push(['',(S.ms||'')+du].join('\t'));
 const h=[`${S.iv||''}${S.ivu?` (${S.ivu})`:''}`];for(let i=1;i<=R();i++)h.push('חזרה '+i);out.push(h.join('\t'));
 st.forEach(s=>{const r=[s.l];for(let i=0;i<R();i++)r.push(cell(s.l,t,i)??'');out.push(r.join('\t'))});out.push('')}return out.join('\n')}
const msg=(ok,t)=>{$('fb').className='fb '+(ok?'ok':'no');$('fb').textContent=(ok?'✓ ':'✗ ')+t};
$('copy').onclick=async()=>{const t=tsv();if(!t)return msg(0,'הטבלה עדיין ריקה.');try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}msg(1,'הטבלה הגולמית הועתקה. מדביקים אותה בפרק הנספחים בקובץ "שלד ביוחקר".')};
$('copyp').onclick=async()=>{const t=tsvProc();if(!t)return msg(0,'הטבלה עדיין ריקה.');try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}msg(1,'הטבלה המעובדת הועתקה. מדביקים אותה בפרק התוצאות בקובץ "שלד ביוחקר".')};
$('png').onclick=()=>{const v=svg();if(!v)return msg(0,'קודם ממלאים את הטבלה.');const img=new Image(),c=document.createElement('canvas');c.width=1520;c.height=860;
 img.onload=()=>{const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);const a=document.createElement('a');a.download='גרף.png';a.href=c.toDataURL('image/png');a.click()};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.replace('width="100%"','width="760" height="430"'))};
$('pdf').onclick=()=>{const tb=[];for(let t=0;t<NT();t++){if(stats(t).some(s=>s.v.length)){T=t;build();tb.push({p:procHTML(t),r:$('raw').innerHTML.replace(/<input[^>]*value="([^"]*)"[^>]*>/g,'$1')})}}
 $('prod').style.display='flex';$('prod').innerHTML=`<h3>פרק התוצאות · ${esc(G.students)}</h3><p><b>שאלת החקר:</b> ${esc(S.rq||'')}</p><p><b>המשתנה הבלתי תלוי:</b> ${esc(S.iv||'')} (${esc(S.ivu||'')}). <b>המשתנה התלוי:</b> ${esc(S.dv||'')} ${S.org?'<i dir="ltr">'+esc(S.org)+'</i>':''}. <b>דרך המדידה:</b> ${esc(S.ms||'')} (${esc(S.dvu||'')}).</p>${tb.map(x=>'<div class="tw">'+x.p+'</div>').join('')}<div style="max-width:640px">${svg()}</div><p><b>תיאור הגרף:</b> ${esc(S.desc||'').replace(/\n/g,'<br>')}</p><h3>נספחים</h3>${tb.map(x=>'<div class="tw">'+x.r+'</div>').join('')}`;
 print();$('prod').style.display='none'};
if(!S.reps&&G.reps){} build();draw();orgCheck();titleCheck();
})();
