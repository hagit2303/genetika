(function(){
const QP=new URLSearchParams(location.search),code=QP.get('s')||'',code0=code;
// גרסת מורים: קישור לקבוצה ?k=סוג&n=שמות&t=נושא (נוצר בדף morim.html)
const OPEN=!GROUPS[code]&&QP.has('k');
const G=GROUPS[code]||(OPEN?{name:(QP.get('t')||'').slice(0,80),students:(QP.get('n')||'').slice(0,80),kind:QP.get('k'),reps:3,times:1,open:1}:{name:'',students:'',levels:[],reps:3,times:1});
const app=document.getElementById('app'),KEY='biochaker-app-'+(OPEN?'open-'+G.kind+'-'+G.students+'-'+G.name:(code||'free'));
// בגרסת המורים אין "שלד ביוחקר": מפנים לעבודה הכתובה
const OF=t=>!OPEN?t:String(t).replace(/בקובץ <b>"שלד ביוחקר"<\/b> של הקבוצה ב-Classroom/g,'<b>בעבודה הכתובה</b>')
 .replace(/(ב|ל)?קובץ (<b>)?"שלד ביוחקר"(<\/b>)?( של הקבוצה)?/g,(m,p)=>(p||'')+'עבודה הכתובה').replace(/"שלד ביוחקר"/g,'העבודה הכתובה')
 .replace(/,? ?מסמנים את השורה שמתחילה ב־\S+( \([^)]*\))?/g,'').replace(/ ומדביקים במקומה/g,' ומדביקים')
 .replace(/בפרק ט \(נספחים\)/g,'בפרק הנספחים').replace(/פרק ט \(נספחים\)/g,'פרק הנספחים')
 .replace(/בשורה האחרונה של השלד/g,'בסוף העבודה').replace(/בסוף קובץ העבודה הכתובה/g,'בסוף העבודה הכתובה')
 .replace(/לשלד/g,'לעבודה').replace(/בשלד/g,'בעבודה').replace(/השלד/g,'העבודה')
 .replace(/הכתובה המשותף/g,'הכתובה המשותפת').replace(/את עבודה הכתובה/g,'את העבודה הכתובה').replace(/בסוף עבודה הכתובה/g,'בסוף העבודה הכתובה')
 .replace(/בפרק ט, נספחים/g,'בפרק הנספחים').replace(/ובעבודה ומדביקים/g,'ומדביקים בעבודה')
 .replace(/בעבודה, בפרק התוצאות ומדביקים/g,'מדביקים בעבודה, בפרק התוצאות').replace(/ובפרק התוצאות ומדביקים/g,'ומדביקים בפרק התוצאות')
 .replace(/ובפרק הנספחים, מתחת לכותרת ("[^"]*") ומדביקים/g,'ומדביקים בפרק הנספחים, מתחת לכותרת $1');
const fresh=()=>({lev:[],reps:'',times:String(G.times),tn:[],data:{}});
let S,LS=true;try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){LS=false}
if(!S||typeof S!=='object')S=fresh();S.tn=S.tn||[];S.data=S.data||{};S.lev=S.lev||[];
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
const $=id=>document.getElementById(id);
const hm=d=>d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
function showSaved(ok){const e=$('saved');if(!e)return;e.className='fb '+(ok?'ok':'no');e.textContent=ok?`✓ נשמר אוטומטית בדפדפן הזה · ${hm(new Date())}`:'✗ הדפדפן הזה לא מאפשר שמירה (אולי גלישה בסתר). הנתונים יימחקו כשסוגרים את הדף, אז חשוב להעתיק קוד גיבוי.'}
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));LS=true}catch(e){LS=false}showSaved(LS)};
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
KINDS.other={dv:'מה נמדד? למשל: קצב הגדילה',org:'לא חובה',ms:'למשל: גובה הנבט',u:'למשל: ס״מ',reps:'כל דגימה או מדידה בנפרד היא חזרה',
tip:'🔬 <b>בניסוי שלכם</b>: המשתנה התלוי הוא מה שהושפע מהטיפול. דרך המדידה היא מה שמדדתם בפועל, עם יחידות. כל דגימה או מדידה בנפרד היא חזרה. מדדתם כמה פעמים לאורך זמן? כותבים את מספר זמני המדידה בשלב 2.'};
const KD=KINDS[G.kind]||KINDS.bact;
app.innerHTML=OF(`<span class="note">ביוחקר · פרק התוצאות</span>
<h1>${esc(G.students||'פרק התוצאות')}${G.name?' · '+esc(G.name):''}</h1>
<div class="tip" style="background:#1F3A2E;color:#FBF8F1;border-color:#C4621F;font-size:20px;line-height:1.6">📝 <b>איפה ממלאים?</b> בקובץ <b>"שלד ביוחקר"</b> של הקבוצה ב-Classroom, בפרק התוצאות. שם יש מקום לכתיבה, ורק שם העבודה נבדקת. האפליקציה רק עוזרת לבנות את הטבלה והגרף.</div>
<div class="tip" style="border-color:#C4621F;font-size:17px;line-height:1.7">⚠️ <b>חשוב לדעת: מה שמקלידים כאן נשמר רק בדפדפן ובמכשיר הזה.</b> הנתונים לא עוברים לחברי הקבוצה ולא למחשב אחר.<ol style="margin:6px 0 0;padding-inline-start:22px">
<li>ממלאים את הטבלה <b>במכשיר אחד</b> של הקבוצה.</li>
<li>מיד בסוף המילוי מעתיקים את הטבלאות והגרף לקובץ <b>"שלד ביוחקר"</b> המשותף (הכפתורים למטה).</li>
<li>צריך לתקן משהו אחר כך? פותחים את האפליקציה שוב באותו מכשיר ומתקנים, או משחזרים מקוד הגיבוי. אין גישה למכשיר? לוחצים "העתק את הטבלה הגולמית לנספח", מדביקים בגיליון גוגל או באקסל ומתקנים שם.</li>
<li>בסוף כל עבודה מעתיקים <b>קוד גיבוי</b> ומדביקים אותו בסוף השלד.</li></ol></div>
<div class="c"><h2>📋 מה צריך להיות בפרק התוצאות</h2>
<ol class="ex" style="padding-inline-start:22px;line-height:1.8;font-size:15px">
<li><b>שאלת החקר</b>: "מהי השפעת ... על ...?"</li>
<li><b>המשתנים</b>: המשתנה הבלתי תלוי ויחידות · המשתנה התלוי ושם האורגניזם בלטינית ובאיטליק · דרך המדידה ויחידות.</li>
<li><b>טבלה מעובדת</b> (בפרק התוצאות): ממוספרת, עם כותרת "השפעת [המשתנה הבלתי תלוי] על [המשתנה התלוי]" · המשתנה הבלתי תלוי ויחידות · ממוצע · סטיית תקן · אחוז סטיית תקן · מתחתיה: "התוצאות הגולמיות מופיעות בנספח 1".</li>
<li><b>טבלה גולמית</b> (בפרק ט, נספחים, תחת "נספח 1: תוצאות גולמיות"): כל החזרות, ומעליהן דרך המדידה ויחידות.</li>
<li><b>גרף</b> (מתחת לטבלה): ממוספר בנפרד ("גרף 1"), כותרת כמו בטבלה · ציר X: המשתנה הבלתי תלוי ויחידות · ציר Y: ממוצע דרך המדידה ויחידות · נקודות עם קו (המשתנה רציף) · קו סטיית תקן על כל נקודה.</li>
<li><b>תיאור הגרף</b>: מחלקים את הגרף למגמות: "בטווח ... (ציר X) יש מגמת ... (ציר Y), מ-... עד ...". מתייחסים לשני הצירים. לא נקודה-נקודה, ובלי הסברים: הם שייכים לדיון.</li>
<li><b>תמונה של התוצאות</b>: צילום של הניסוי (למשל הצלחות), ומתחתיו תיאור של מה רואים בתמונה.</li>
</ol>
<div class="tip">📤 <b>בסוף</b>: בקובץ "שלד ביוחקר" של הקבוצה: בפרק התוצאות הטבלה המעובדת, הגרף, תיאור הגרף ותמונה של התוצאות עם תיאור. בפרק ט (נספחים), תחת "נספח 1: תוצאות גולמיות" הטבלה הגולמית.</div>
<p style="font-size:16px"><b>אפשר לבחור:</b> לבנות כאן באפליקציה (שלבים 1 עד 4), או לבנות לבד באקסל או בגוגל שיט.</p>
<details class="tip" style="background:#EEF4F0;border-color:var(--ink)"><summary style="cursor:pointer;font-weight:700">📊 בונים לבד באקסל או בגוגל שיט: הנחיות</summary>
<ol class="ex" style="padding-inline-start:22px;line-height:1.8;margin-top:8px">
<li><b>טבלה</b>: עמודה A = הריכוזים. שורה עליונה מעל החזרות = דרך המדידה ויחידות. עמודה לכל חזרה, ואחריהן ממוצע, סטיית תקן ואחוז סטיית תקן.</li>
<li><b>שתי טבלאות</b>: הטבלה עם כל החזרות היא הטבלה הגולמית, והיא עולה לפרק ט (נספחים), תחת "נספח 1: תוצאות גולמיות". לפרק התוצאות מעתיקים טבלה מעובדת: הריכוזים, הממוצע, סטיית התקן ואחוז סטיית התקן, ומתחתיה "התוצאות הגולמיות מופיעות בנספח 1".</li>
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
<div class="three"><label>כמה טיפולים? (כולל הבקרה)${inp('ntr')}</label><label>מספר חזרות לכל טיפול${inp('reps')}</label><label>כמה פעמים מדדתם? (זמני מדידה)${inp('times','1')}</label></div><button class="btn p" id="mk">בניית הטבלה</button><div class="fb" id="mkf"></div>
<label>כותרת הטבלה${inp('tt','טבלה 1: השפעת ... על ...')}</label><div class="fb" id="ftt"></div>
<div id="tw" style="display:none;flex-direction:column;gap:10px"><div class="tabs" id="tabs"></div><p style="font-weight:700;margin:6px 0 0">📎 טבלה גולמית · עולה לפרק ט (נספחים), תחת "נספח 1: תוצאות גולמיות"</p><div class="tw" id="raw"></div><p style="font-weight:700;margin:10px 0 0">📊 טבלה מעובדת · עולה לפרק התוצאות</p><div class="tw" id="proc"></div>
<div class="row"><button class="btn" id="add">+ הוספת טיפול</button><span style="font-size:14px;color:var(--mut)">הטבלה המעובדת מחושבת לבד. צריך פחות טיפולים? לוחצים על ✕ בשורה של הטיפול, או משנים את המספר למעלה ולוחצים שוב על "בניית הטבלה". הנתונים בשאר הטיפולים נשמרים.</span></div>
<div class="tip">📐 <b>ממוצע</b>: ערך אחד שמייצג את כל החזרות. <b>סטיית תקן</b>: כמה החזרות מפוזרות סביב הממוצע (קטנה = החזרות דומות זו לזו). <b>אחוז סטיית תקן</b>: סטיית התקן ביחס לממוצע, כדי להשוות פיזור בין טיפולים. כשהממוצע 0 אי אפשר לחשב, ולכן מופיע "—".</div></div></div>
<div class="c"><div class="step"><b>3</b><h2>הגרף</h2></div>
<div class="write">כותרת: "השפעת [המשתנה הבלתי תלוי] על [המשתנה התלוי]", כמו בטבלה. ציר X: המשתנה הבלתי תלוי ויחידות. ציר Y: הממוצע של המשתנה התלוי ויחידות. קווי סטיית התקן נוספים לבד.</div>
<label>כותרת הגרף${inp('gt','גרף 1: השפעת ... על ...')}</label><div class="fb" id="fgt"></div>
<div class="two" style="grid-template-columns:1fr 1fr"><label>ציר X${inp('gx','ריכוז ... (%)')}</label><label>ציר Y${inp('gy','ממוצע ... (יחידות)')}</label></div>
<div id="chart"></div></div>
<div class="c"><div class="step"><b>4</b><h2>תיאור הגרף</h2></div>
<div class="write">מחלקים את הגרף למגמות: "בטווח ... עד ... (ציר X) יש מגמת עלייה / ירידה / יציבות, מ-... עד ... (ציר Y, עם יחידות)". מתייחסים לשני הצירים. לא מתארים נקודה-נקודה, ולא מסבירים: הסבר שייך לדיון.</div>
<textarea id="desc" style="min-height:140px"></textarea></div>
<div class="c" id="prodc"><div class="step"><b>✓</b><h2>מעתיקים לקובץ "שלד ביוחקר"</h2></div>
<div class="tip"><b>👣 איך מעבירים לשלד, שלב אחרי שלב:</b>
<ol style="padding-inline-start:22px;margin-top:6px;line-height:1.8">
<li>ממלאים כאן את שלבים 1 עד 4.</li>
<li>הכי פשוט: לוחצים על <b>"העתק את כל פרק התוצאות בלחיצה אחת"</b> ומחכים להודעה הירוקה ✓. בשלד, בפרק התוצאות, מסמנים את השורה שמתחילה ב־📋 ומדביקים, ואז ממשיכים לשלב 6 (הטבלה הגולמית). אם ההדבקה לא עובדת, עושים את שלבים 3 עד 5 (כל חלק בנפרד).</li>
<li>לוחצים על <b>"העתק את הטבלה לפרק התוצאות"</b> ומחכים להודעה הירוקה ✓.</li>
<li>פותחים את קובץ <b>"שלד ביוחקר"</b> של הקבוצה, ובפרק התוצאות מסמנים את השורה שמתחילה ב־📋 (מתחת לכותרת "תוצאות") ומדביקים במקומה: <b>Ctrl+V</b> (במק: Cmd+V, בטאבלט ובטלפון: לחיצה ארוכה ← הדבקה).</li>
<li>חוזרים לכאן, לוחצים על <b>"העתק את הגרף לפרק התוצאות"</b>, ובשלד מסמנים את השורה שמתחילה ב־📈 (מתחת לטבלה) ומדביקים במקומה.</li>
<li>חוזרים לכאן, לוחצים על <b>"העתק את הטבלה הגולמית לנספח"</b>, ובפרק ט (נספחים), מתחת לכותרת "נספח 1: תוצאות גולמיות", מסמנים את השורה שמתחילה ב־🧾 ומדביקים במקומה.</li>
<li>בסוף: לוחצים למטה על <b>"העתקת קוד גיבוי"</b> ומדביקים בשורה האחרונה של השלד.</li></ol>
<p style="margin-top:6px">⚠️ <b>לא מסמנים את הטבלה במסך ומעתיקים בעכבר</b>: ככה היא נכנסת לשלד ריקה. מעתיקים רק בכפתורים.</p></div>
${G.cr?`<a class="btn big" id="opensk" target="_blank" rel="noopener" href="https://classroom.google.com/c/MTYyNjQ4ODU3NDkw/a/${G.cr}/details">📄 פתיחת קובץ "שלד ביוחקר" של הקבוצה<small>נפתח בלשונית חדשה, במטלה בקלאסרום: לוחצים שם על הקובץ</small></a>`:''}
<button class="btn p big" id="copyall" style="width:100%;font-size:19px;background:#C4621F;border-color:#C4621F">✨ העתק את כל פרק התוצאות בלחיצה אחת<small>הטבלה המעובדת, "התוצאות הגולמיות מופיעות בנספח 1", הגרף ותיאור הגרף. מדביקים בפרק התוצאות בשלד (Ctrl+V)</small></button>
<p style="margin:2px 0;font-size:14px;color:var(--mut)">אם ההדבקה של הכול יחד לא עובדת, מעתיקים כל חלק בנפרד:</p>
<div class="cpy">
<button class="btn p big" id="copyp">📋 העתק את הטבלה לפרק התוצאות<small>הטבלה המעובדת: ממוצע, סטיית תקן, אחוז סטיית תקן</small></button>
<button class="btn p big" id="copy">📎 העתק את הטבלה הגולמית לנספח<small>כל החזרות, וגם ממוצע, סטיית תקן ואחוז סטיית תקן</small></button>
<button class="btn p big" id="copyg">📈 העתק את הגרף לפרק התוצאות<small>הגרף נכנס כתמונה</small></button>
</div>
<div class="fb" id="fb"></div>
<div id="gimg" class="gimg" style="display:none"></div>
<div class="row"><button class="btn" id="png">🖼️ הורדת הגרף כתמונה</button><button class="btn p" id="gdoc">🟦 יצירת קובץ בגוגל דוקס</button><button class="btn p" id="docx">📄 הורדה כקובץ Word</button><button class="btn" id="pdf">⬇️ שמירה כ-PDF</button></div>
<div class="tip">בקובץ "שלד ביוחקר" של הקבוצה: <b>בפרק התוצאות</b> מדביקים את הטבלה המעובדת, מתחתיה את הגרף ואת תיאור הגרף, ואחריהם תמונה של התוצאות ותיאור שלה מתחתיה. <b>בפרק ט (נספחים), תחת "נספח 1: תוצאות גולמיות"</b> מדביקים את הטבלה הגולמית.</div>
<div class="prod" id="prod"></div></div>
<div class="c" id="savec"><div class="step"><b>💾</b><h2>הנתונים שלכם שמורים</h2></div>
<div class="fb ok" id="saved"></div>
<div class="tip">כל מה שכותבים כאן נשמר לבד, <b>בדפדפן הזה ובמכשיר הזה</b>. במכשיר אחר, בגלישה בסתר או אחרי ניקוי הדפדפן הנתונים לא יופיעו. לכן <b>בסוף כל עבודה</b>: מעתיקים קוד גיבוי ומדביקים אותו בסוף קובץ "שלד ביוחקר". ככה הנתונים שמורים גם בדרייב.</div>
<div class="row"><button class="btn p" id="bk">💾 העתקת קוד גיבוי</button></div>
<details class="tip" style="background:#EEF4F0;border-color:var(--ink)"><summary style="cursor:pointer;font-weight:700">♻️ שחזור הנתונים מקוד גיבוי (למשל במחשב אחר)</summary>
<p style="margin:8px 0">מעתיקים מהשלד את כל השורה שמתחילה ב"ביוחקר-גיבוי", מדביקים כאן ולוחצים על "שחזור".</p>
<textarea id="rs" dir="ltr" style="min-height:70px;width:100%;font-family:monospace;font-size:12px" placeholder="ביוחקר-גיבוי:..."></textarea>
<div class="row" style="margin-top:8px"><button class="btn" id="rsb">♻️ שחזור</button><button class="btn" id="undo" style="display:none">↩️ ביטול השחזור</button></div>
<div class="fb" id="rsf"></div></details></div>`);
const FIELDS=['rq','iv','ivu','dv','org','ms','dvu','ntr','reps','times','tt','gt','gx','gy','desc'];FIELDS.forEach(id=>{const e=$(id);if(S[id]!=null)e.value=S[id];e.oninput=()=>{S[id]=e.value;save();if(['iv','ivu','dvu','tt','org','ms'].includes(id))head();if(id==='org')orgCheck();titleCheck();draw()}});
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
const rowHas=r=>{const l=S.lev[r];if(String(l??'').trim()!=='')return true;return Object.values(S.data).some(d=>(d[l]||[]).some(v=>String(v??'').trim()!==''))};
const dropRow=r=>{const l=S.lev[r];S.lev.splice(r,1);if(!S.lev.includes(l))Object.values(S.data).forEach(d=>{delete d[l]})};
const syncN=()=>{S.ntr=String(S.lev.length);$('ntr').value=S.ntr};
const mkMsg=(ok,t)=>{const f=$('mkf');f.className='fb '+(ok?'ok':'no');f.textContent=t};
let mkArm=0;
$('mk').onclick=()=>{const n=num(S.ntr);if(!n||n<1){$('ntr').focus();return}if(!R()){$('reps').focus();return}
 if(n<S.lev.length){const gone=[];for(let r=n;r<S.lev.length;r++)if(rowHas(r))gone.push(S.lev[r]||'(בלי שם)');
  if(gone.length&&mkArm!==n){mkArm=n;mkMsg(0,`⚠️ יש נתונים בטיפולים שיימחקו: ${gone.join(', ')}. לחיצה נוספת על "בניית הטבלה" תמחק אותם. רוצים למחוק טיפול אחר? לוחצים על ✕ בשורה שלו.`);return}
  while(S.lev.length>n)dropRow(S.lev.length-1)}
 mkArm=0;while(S.lev.length<n)S.lev.push('');S.built=1;save();build();mkMsg(1,'✓ הטבלה עודכנה. הנתונים שכבר הוקלדו נשמרו.')};
['ntr','reps','times'].forEach(id=>$(id).addEventListener('input',()=>{mkArm=0;if(S.built)mkMsg(0,'שיניתם מספר? לוחצים שוב על "בניית הטבלה" כדי לעדכן את הטבלה.')}));
function head(){const r=$('raw').querySelector('tr');if(!r)return;build()}
function build(){if(!S.built||!R())return;$('tw').style.display='flex';if(T>=NT())T=0;
 $('tabs').innerHTML=NT()>1?Array.from({length:NT()},(_,t)=>`<button data-t="${t}" class="${t===T?'sel':''}">${esc(tname(t))}</button>`).join('')+`<input id="tname" style="width:150px" placeholder="שם הזמן (למשל: 24 שעות)" value="${esc(S.tn[T]||'')}">`:'';
 $('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{T=+b.dataset.t;build()});
 if($('tname'))$('tname').onchange=e=>{S.tn[T]=e.target.value;save();build()};
 const du=S.dvu?` (${esc(S.dvu)})`:'';
 let h=`<table><caption>נספח 1: ${it((S.tt||'').replace(/^טבלה\s*\d*\s*:?\s*/,'')||'תוצאות גולמיות')}${NT()>1?' · '+esc(tname(T)):''}</caption><tr><th rowspan=2>${esc(S.iv||'המשתנה הבלתי תלוי')}${S.ivu?` (${esc(S.ivu)})`:''}</th><th colspan=${R()}>${esc(S.ms||'דרך המדידה')}${du}</th></tr><tr>`;
 for(let i=1;i<=R();i++)h+=`<th>חזרה ${i}</th>`;h+='</tr>';
 S.lev.forEach((l,r)=>{h+=`<tr><td style="white-space:nowrap"><button type="button" class="del" data-del="${r}" title="מחיקת הטיפול">✕</button><input data-lev="${r}" placeholder="?" value="${esc(l)}"></td>`;for(let i=0;i<R();i++)h+=`<td><input data-l="${esc(l)}" data-i="${i}" value="${esc(cell(l,T,i)??'')}"></td>`;h+='</tr>'});
 $('raw').innerHTML=h+'</table>';
 $('raw').querySelectorAll('input[data-i]').forEach(e=>e.oninput=()=>{const l=e.dataset.l;S.data[T]=S.data[T]||{};S.data[T][l]=S.data[T][l]||[];S.data[T][l][+e.dataset.i]=e.value;save();calc()});
 $('raw').querySelectorAll('button[data-del]').forEach(b=>b.onclick=()=>{const r=+b.dataset.del;if(S.lev.length<2)return;
  if(rowHas(r)&&!b.classList.contains('arm')){$('raw').querySelectorAll('button.arm').forEach(x=>{x.classList.remove('arm');x.textContent='✕'});b.classList.add('arm');b.textContent='למחוק?';return}
  dropRow(r);syncN();save();build();mkMsg(1,'✓ הטיפול נמחק.')});
 $('raw').querySelectorAll('input[data-lev]').forEach(e=>e.oninput=()=>{const r=+e.dataset.lev,o=S.lev[r],n=e.value;if(o===n)return;S.lev[r]=n;Object.values(S.data).forEach(d=>{if(d[o]!=null){d[n]=d[o];delete d[o]}});e.closest('tr').querySelectorAll('input[data-l]').forEach(x=>x.dataset.l=n);save();calc()});
 calc()}
function procHTML(t){const du=S.dvu?` (${esc(S.dvu)})`:'';let h=`<table><caption>${it(S.tt||'טבלה 1')}${NT()>1?' · '+esc(tname(t)):''}</caption><tr><th>${esc(S.iv||'המשתנה הבלתי תלוי')}${S.ivu?` (${esc(S.ivu)})`:''}</th><th>ממוצע ${esc(S.ms||'')}${du}</th><th>סטיית תקן${du}</th><th>אחוז סטיית תקן (%)</th></tr>`;
 stats(t).forEach(s=>{h+=`<tr><td>${esc(s.l)}</td><td class="calc">${f2(s.m)}</td><td class="calc">${f2(s.s)}</td><td class="calc">${cv(s.m,s.s)}</td></tr>`});return h+'</table><p style="font-size:14px;margin:4px 0 0">התוצאות הגולמיות מופיעות בנספח 1.</p>'}
function calc(){$('proc').innerHTML=procHTML(T);draw()}
$('add').onclick=()=>{S.lev.push('');syncN();save();build()};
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
// ---- טבלאות להעתקה לגוגל דוקס (HTML אמיתי + טקסט עם טאבים כגיבוי) ----
const ttl=()=>(S.tt||'').trim()||'טבלה 1: השפעת ... על ...';
const rawTtl=t=>'נספח 1: '+(((S.tt||'').replace(/^טבלה\s*\d*\s*:?\s*/,'')).trim()||'תוצאות גולמיות')+(NT()>1?' · '+tname(t):'');
const procTtl=t=>ttl()+(NT()>1?' · '+tname(t):'');
const ivH=()=>`${S.iv||'המשתנה הבלתי תלוי'}${S.ivu?` (${S.ivu})`:''}`,duT=()=>S.dvu?` (${S.dvu})`:'';
const used=()=>Array.from({length:NT()},(_,t)=>t).filter(t=>stats(t).some(s=>s.v.length));
// עיצוב פנימי (inline) כדי שגוגל דוקס ווורד ישמרו גבולות, הדגשה וכיוון מימין לשמאל
const TB='border-collapse:collapse;direction:rtl;font-family:Arial,sans-serif;font-size:11pt',
 TD='border:1px solid #000000;padding:2pt 3pt;text-align:center;direction:rtl',
 TH=TD+';font-weight:bold;background-color:#EEF4F0';
const P='direction:rtl;text-align:right;font-family:Arial,sans-serif;font-size:11pt;margin:0 0 4pt 0';
const tdh=(t,x)=>`<th style="${TH}"${x||''}>${t}</th>`,tdd=t=>`<td style="${TD}">${t}</td>`;
// בטבלה הגולמית יש הרבה עמודות: רוחב מחושב כדי שתיכנס לעמוד, וגופן קטן יותר
const RW=()=>{const n=R(),iv=64,st=44,rep=Math.max(20,Math.floor((468-iv-3*st)/Math.max(n,1)));return{iv,st,rep,fs:n>8?8:n>5?9:10}};
function docProc(){return used().map(t=>{let h=`<p dir="rtl" style="${P};font-weight:bold">${it(procTtl(t))}</p><table dir="rtl" style="${TB}"><tr>${tdh(esc(ivH()))}${tdh('ממוצע '+esc(S.ms||'')+esc(duT()))}${tdh('סטיית תקן'+esc(duT()))}${tdh('אחוז סטיית תקן (%)')}</tr>`;
 stats(t).forEach(s=>{h+=`<tr>${tdd(esc(s.l))}${tdd(f2(s.m))}${tdd(f2(s.s))}${tdd(cv(s.m,s.s))}</tr>`});
 return h+`</table><p dir="rtl" style="${P}">התוצאות הגולמיות מופיעות בנספח 1.</p>`}).join('<p dir="rtl" style="'+P+'">&nbsp;</p>')}
function docRaw(){const W=RW();return used().map(t=>{let h=`<p dir="rtl" style="${P};font-weight:bold">${it(rawTtl(t))}</p><table dir="rtl" style="${TB};font-size:${W.fs}pt"><colgroup><col style="width:${W.iv}pt">${('<col style="width:'+W.rep+'pt">').repeat(R())}${('<col style="width:'+W.st+'pt">').repeat(3)}</colgroup><tr>${tdh('')}${tdh(esc(S.ms||'דרך המדידה')+esc(duT()),` colspan="${R()}"`)}${tdh('')}${tdh('')}${tdh('')}</tr><tr>${tdh(esc(ivH()))}`;
 for(let i=1;i<=R();i++)h+=tdh('חזרה '+i);h+=tdh('ממוצע'+esc(duT()))+tdh('סטיית תקן'+esc(duT()))+tdh('אחוז סטיית תקן (%)')+'</tr>';
 const td2=x=>`<td style="${TD};font-size:${W.fs}pt">${x}</td>`;stats(t).forEach(s=>{h+='<tr>'+td2(esc(s.l));for(let i=0;i<R();i++)h+=td2(esc(cell(s.l,t,i)??''));h+=td2(f2(s.m))+td2(f2(s.s))+td2(cv(s.m,s.s))+'</tr>'});
 return h.split('background-color:#EEF4F0').join('background-color:#EEF4F0;font-size:'+W.fs+'pt')+'</table>'}).join('<p dir="rtl" style="'+P+'">&nbsp;</p>')}
function tsvProc(){const out=[];used().forEach(t=>{out.push(procTtl(t));out.push([ivH(),'ממוצע '+(S.ms||'')+duT(),'סטיית תקן'+duT(),'אחוז סטיית תקן (%)'].join('\t'));
 stats(t).forEach(s=>out.push([s.l,f2(s.m),f2(s.s),cv(s.m,s.s)].join('\t')));out.push('התוצאות הגולמיות מופיעות בנספח 1.','')});return out.join('\n')}
function tsv(){const out=[];used().forEach(t=>{out.push(rawTtl(t));out.push(['',(S.ms||'')+duT()].join('\t'));
 const h=[ivH()];for(let i=1;i<=R();i++)h.push('חזרה '+i);h.push('ממוצע'+duT(),'סטיית תקן'+duT(),'אחוז סטיית תקן (%)');out.push(h.join('\t'));
 stats(t).forEach(s=>{const r=[s.l];for(let i=0;i<R();i++)r.push(cell(s.l,t,i)??'');r.push(f2(s.m),f2(s.s),cv(s.m,s.s));out.push(r.join('\t'))});out.push('')});return out.join('\n')}
const wrapDoc=b=>`<meta charset="utf-8"><div dir="rtl" style="direction:rtl;text-align:right">${b}</div>`;
const msg=(ok,t)=>{$('fb').className='fb '+(ok?'ok':'no');$('fb').textContent=(ok?'✓ ':'✗ ')+OF(t)};
// דרך גיבוי להעתקה: אירוע copy עם HTML (עובד גם כשממשק הלוח החדש חסום)
function copyEvt(html,text){let ok=false;const h=e=>{e.clipboardData.setData('text/html',html);e.clipboardData.setData('text/plain',text);e.preventDefault();ok=true};
 document.addEventListener('copy',h);try{document.execCommand('copy')}catch(e){}document.removeEventListener('copy',h);return ok}
async function copyRich(html,text){html=wrapDoc(html);
 if(navigator.clipboard&&window.ClipboardItem){try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);return true}catch(e){}}
 return copyEvt(html,text)}
// אם הדפדפן חוסם העתקה: מציגים את הטבלה כטקסט רגיל (לא תיבות) ומסמנים אותה, כדי להעתיק ידנית
function manual(h){const g=$('gimg');g.style.display='block';g.innerHTML='<p><b>הדפדפן הזה לא נתן להעתיק ישירות.</b> הטבלה מסומנת כאן למטה: מעתיקים אותה עכשיו (Ctrl+C, במק: Cmd+C, בטאבלט: לחיצה ארוכה ← העתק) ומדביקים בשלד.</p><div id="mtab" class="tw" style="background:#fff"></div><button class="btn" id="msel" style="margin-top:8px">סימון הטבלה מחדש</button>';
 $('mtab').innerHTML=h;const sel=()=>{const r=document.createRange();r.selectNodeContents($('mtab'));const s=getSelection();s.removeAllRanges();s.addRange(r)};$('msel').onclick=sel;sel();g.scrollIntoView({block:'center'})}
function copied(ok,h,t){if(ok){$('gimg').style.display='none';return msg(1,t)}msg(0,'ההעתקה נחסמה בדפדפן הזה. מעתיקים את הטבלה שמופיעה למטה.');manual(h)}
$('copyp').onclick=async()=>{if(!used().length)return msg(0,'הטבלה עדיין ריקה: קודם ממלאים את הטבלה הגולמית בשלב 2.');
 copied(await copyRich(docProc(),tsvProc()),docProc(),'הטבלה המעובדת הועתקה! עוברים לפרק התוצאות בקובץ "שלד ביוחקר" ומדביקים (Ctrl+V, במק: Cmd+V).')};
$('copy').onclick=async()=>{if(!used().length)return msg(0,'הטבלה עדיין ריקה: קודם ממלאים את הטבלה הגולמית בשלב 2.');
 copied(await copyRich(docRaw(),tsv()),docRaw(),'הטבלה הגולמית הועתקה! עוברים לפרק ט (נספחים), תחת "נספח 1: תוצאות גולמיות" בקובץ "שלד ביוחקר" ומדביקים (Ctrl+V, במק: Cmd+V).')};
// הגרף כתמונה
function pngBlob(){return new Promise((res,rej)=>{const v=svg();if(!v)return rej(new Error('empty'));const img=new Image(),c=document.createElement('canvas');c.width=1520;c.height=860;
 img.onload=()=>{const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/png')};img.onerror=rej;
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.replace('width="100%"','width="760" height="430"'))})}
function showImg(b){const u=URL.createObjectURL(b),g=$('gimg');g.style.display='block';g.innerHTML=`<p><b>אם ההדבקה לא עובדת:</b> לוחצים על הגרף כאן למטה בכפתור הימני של העכבר ← "העתקת תמונה" (בטאבלט ובטלפון: לחיצה ארוכה ← "העתק"), ומדביקים בשלד.</p><img alt="הגרף" src="${u}">`}
$('copyg').onclick=async()=>{if(!svg())return msg(0,'הגרף עדיין ריק: קודם ממלאים את הטבלה.');const pb=pngBlob();let ok=false;
 if(navigator.clipboard&&window.ClipboardItem){try{await navigator.clipboard.write([new ClipboardItem({'image/png':pb})]);ok=true}catch(e){}}
 try{showImg(await pb)}catch(e){}
 ok?msg(1,'הגרף הועתק כתמונה! עוברים לפרק התוצאות בקובץ "שלד ביוחקר" ומדביקים מתחת לטבלה (Ctrl+V).'):msg(0,'הדפדפן הזה לא נתן להעתיק את התמונה ישירות. העתיקו את הגרף מהתמונה שמופיעה למטה.')};
$('png').onclick=async()=>{if(!svg())return msg(0,'קודם ממלאים את הטבלה.');try{const b=await pngBlob(),a=document.createElement('a');a.download='גרף.png';a.href=URL.createObjectURL(b);document.body.appendChild(a);a.click();a.remove();showImg(b)}catch(e){msg(0,'ההורדה לא הצליחה.')}};
// PDF: האזור להדפסה נבנה מהנתונים השמורים, גם כשמדפיסים מתפריט הדפדפן
function renderProd(){const tb=used();const sty=h=>h.replace(/ style="[^"]*"/g,'');
 $('prod').innerHTML=`<h3>פרק התוצאות · ${esc(G.students)}</h3><p><b>שאלת החקר:</b> ${esc(S.rq||'')}</p><p><b>המשתנה הבלתי תלוי:</b> ${esc(S.iv||'')} (${esc(S.ivu||'')}). <b>המשתנה התלוי:</b> ${esc(S.dv||'')} ${S.org?'<i dir="ltr">'+esc(S.org)+'</i>':''}. <b>דרך המדידה:</b> ${esc(S.ms||'')} (${esc(S.dvu||'')}).</p>`
 +(tb.length?`<div class="tw">${sty(docProc())}</div>`:'<p>הטבלה עדיין ריקה.</p>')+`<div style="max-width:640px">${svg()}</div><p><b>תיאור הגרף:</b> ${esc(S.desc||'').replace(/\n/g,'<br>')}</p>`
 +(tb.length?`<h3>נספחים</h3><div class="tw">${sty(docRaw())}</div>`:'')}
window.addEventListener('beforeprint',renderProd);
$('pdf').onclick=()=>{renderProd();msg(1,'נפתח חלון ההדפסה: בוחרים "שמירה כ-PDF". אם החלון לא נפתח, לוחצים Ctrl+P.');setTimeout(()=>{try{window.print()}catch(e){}},50)};

// כל פרק התוצאות בהעתקה אחת: טבלה מעובדת + הגרף כתמונה + תיאור הגרף
const b2u=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
const descHTML=()=>(S.desc||'').trim()?`<p dir="rtl" style="${P}">${esc(S.desc.trim()).replace(/\n/g,'<br>')}</p>`:'';
$('copyall').onclick=async()=>{if(!used().length)return msg(0,'הטבלה עדיין ריקה: קודם ממלאים את הטבלה הגולמית בשלב 2.');msg(1,'מעתיקים…');
 const hp=(async()=>{let img='';try{const u=await b2u(await pngBlob());img=`<p dir="rtl" style="${P}"><img src="${u}" width="600" height="339" alt="גרף"></p>`}catch(e){}return docProc()+`<p dir="rtl" style="${P}">&nbsp;</p>`+img+descHTML()})();
 const t=tsvProc()+'\n'+(S.desc||'');let ok=false;
 // הלוח מקבל הבטחה מיד, בתוך הלחיצה (נדרש בספארי ובאייפד)
 if(navigator.clipboard&&window.ClipboardItem){try{await navigator.clipboard.write([new ClipboardItem({'text/html':hp.then(h=>new Blob([wrapDoc(h)],{type:'text/html'})),'text/plain':new Blob([t],{type:'text/plain'})})]);ok=true}catch(e){}}
 const h=await hp;if(!ok)ok=copyEvt(wrapDoc(h),t);
 copied(ok,h,'פרק התוצאות הועתק! עוברים לפרק התוצאות בקובץ "שלד ביוחקר", מסמנים את השורה שמתחילה ב־📋 ומדביקים (Ctrl+V, במק: Cmd+V). את הטבלה הגולמית מעתיקים בנפרד לנספח.')};
// הורדה כקובץ Word: נטען רק בלחיצה
let DX=null;function loadDocx(){return DX?Promise.resolve(DX):new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/docx.iife.js?v=1';sc.onload=()=>{DX=window.docx&&window.docx.Packer?window.docx:null;DX?res(DX):rej(new Error('docx'))};sc.onerror=rej;document.head.appendChild(sc)})}
async function buildDocx(){const D=await loadDocx(),{Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,AlignmentType,ImageRun,BorderStyle,ShadingType}=D;
 const org=(S.org||'').trim();
 const runs=(t,o={})=>{const out=[];const parts=org?String(t).split(org):[String(t)];parts.forEach((x,i)=>{if(x)out.push(new TextRun({text:x,rightToLeft:true,font:'Arial',size:22,...o}));if(i<parts.length-1)out.push(new TextRun({text:org,italics:true,font:'Arial',size:22,...o}))});return out};
 const para=(t,o={},po={})=>new Paragraph({bidirectional:true,alignment:AlignmentType.RIGHT,spacing:{after:120},children:runs(t,o),...po});
 const B={style:BorderStyle.SINGLE,size:6,color:'1F4D3A'},BS={top:B,bottom:B,left:B,right:B};
 const cellP=(t,h)=>new TableCell({borders:BS,shading:h?{type:ShadingType.CLEAR,fill:'EEF4F0',color:'auto'}:undefined,margins:{top:40,bottom:40,left:80,right:80},children:[new Paragraph({bidirectional:true,alignment:AlignmentType.CENTER,children:runs(t,h?{bold:true,size:20}:{size:20})})]});
 const tbl=rows=>new Table({visuallyRightToLeft:true,width:{size:100,type:WidthType.PERCENTAGE},rows:rows.map((r,i)=>new TableRow({tableHeader:i===0,children:r.map(c=>cellP(c,i===0))}))});
 const kids=[para('פרק התוצאות',{bold:true,size:32})];
 used().forEach(t=>{kids.push(para(procTtl(t),{bold:true}));kids.push(tbl([[ivH(),'ממוצע '+(S.ms||'')+duT(),'סטיית תקן'+duT(),'אחוז סטיית תקן (%)'],...stats(t).map(s=>[s.l,f2(s.m),f2(s.s),cv(s.m,s.s)])]));kids.push(para('התוצאות הגולמיות מופיעות בנספח 1.'))});
 try{const pb=await (await pngBlob()).arrayBuffer();kids.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:'png',data:pb,transformation:{width:600,height:339}})]}))}catch(e){}
 if((S.desc||'').trim()){kids.push(para('תיאור הגרף',{bold:true}));S.desc.trim().split(/\n+/).forEach(l=>kids.push(para(l)))}
 kids.push(para('תמונה של התוצאות: מוסיפים כאן צילום של הניסוי, ומתחתיו תיאור של מה רואים בו.',{color:'888888'}));
 kids.push(new Paragraph({pageBreakBefore:true,bidirectional:true,alignment:AlignmentType.RIGHT,children:runs('נספחים',{bold:true,size:32})}));
 used().forEach(t=>{kids.push(para(rawTtl(t),{bold:true}));const hd=[ivH()];for(let i=1;i<=R();i++)hd.push('חזרה '+i);hd.push('ממוצע'+duT(),'סטיית תקן'+duT(),'אחוז סטיית תקן (%)');
  kids.push(para((S.ms||'דרך המדידה')+duT()));kids.push(tbl([hd,...stats(t).map(s=>{const r=[s.l];for(let i=0;i<R();i++)r.push(cell(s.l,t,i)??'');r.push(f2(s.m),f2(s.s),cv(s.m,s.s));return r})]));kids.push(para(''))});
 const doc=new Document({styles:{default:{document:{run:{font:'Arial',rightToLeft:true}}}},sections:[{properties:{page:{margin:{top:1000,bottom:1000,left:1000,right:1000}}},children:kids}]});
 return Packer.toBlob(doc)}
$('docx').onclick=async()=>{if(!used().length)return msg(0,'הטבלה עדיין ריקה: קודם ממלאים את הטבלה הגולמית בשלב 2.');msg(1,'מכינים את הקובץ…');
 try{const blob=await buildDocx(),fn='perek-hatotsaot-'+(code0||'biochaker')+'.docx';
 let done=false;try{const d=window.claude&&await window.claude.use('downloads');if(d){await d.save({filename:fn,data:blob});done=true}}catch(e){if(e&&e.code==='declined')return msg(0,'ההורדה בוטלה.')}
 if(!done){const a=document.createElement('a');a.download=fn;a.href=URL.createObjectURL(blob);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
 msg(1,'קובץ ה-Word ירד. פותחים אותו (או מעלים לדרייב ופותחים בגוגל דוקס), ומעתיקים לפרק התוצאות ולנספחים בשלד.')}catch(e){console.error(e);msg(0,'לא הצלחנו להכין את קובץ ה-Word. אפשר להשתמש בכפתורי ההעתקה.')}};

// יצירת קובץ גוגל דוקס בדרייב של התלמיד (סקריפט "ביוחקר דוקס" בחשבון בית הספר, רץ בשם התלמיד)
const GDOCS='https://script.google.com/a/macros/hityash.org.il/s/AKfycbztrLexa9H4wXLP457bHIxsO9R5OT1V5g9FUCpw6tW1yKy24C-59tRb-3ocFS3AzHAo/exec';
if(OPEN&&$('gdoc'))$('gdoc').style.display='none';
$('gdoc').onclick=async()=>{if(!used().length)return msg(0,'הטבלה עדיין ריקה: קודם ממלאים את הטבלה הגולמית בשלב 2.');
 const w=window.open('','_blank');if(w){try{w.document.write('<p dir="rtl" style="font-family:Arial;font-size:20px;margin:40px">מכינים את קובץ הגוגל דוקס… רגע אחד ⏳</p>')}catch(e){}}
 msg(1,'מכינים את קובץ הגוגל דוקס… הוא ייפתח בלשונית חדשה.');
 try{const blob=await buildDocx(),u=await b2u(blob),b64=u.slice(u.indexOf(',')+1);
  const f=document.createElement('form');f.method='POST';f.action=GDOCS;f.target=w?'gdocwin':'_blank';f.acceptCharset='UTF-8';f.style.display='none';
  if(w)w.name='gdocwin';
  [['name','פרק התוצאות'+(G.students?' - '+G.students:'')],['data',b64]].forEach(([k,v])=>{const i=document.createElement('textarea');i.name=k;i.value=v;f.appendChild(i)});
  document.body.appendChild(f);f.submit();setTimeout(()=>f.remove(),3000);
  msg(1,'הקובץ נפתח בלשונית חדשה ונשמר בדרייב שלך, בתיקייה "ביוחקר – פרק התוצאות". בפעם הראשונה גוגל תבקש אישור: לוחצים "Allow" (אישור).')}
 catch(e){console.error(e);if(w)try{w.close()}catch(x){}msg(0,'לא הצלחנו להכין את הקובץ. אפשר להשתמש בכפתור "הורדה כקובץ Word".')}};
// גיבוי ושחזור
const B64=s=>btoa(unescape(encodeURIComponent(s))),U64=s=>decodeURIComponent(escape(atob(s)));
const PFX='ביוחקר-גיבוי:';
$('bk').onclick=async()=>{const code=PFX+(code0||'free')+':'+B64(JSON.stringify(S));let ok=false;
 try{await navigator.clipboard.writeText(code);ok=true}catch(e){ok=copyEvt(esc(code),code)}
 const f=$('rsf');f.className='fb '+(ok?'ok':'no');f.textContent=ok?'✓ קוד הגיבוי הועתק. מדביקים אותו בסוף קובץ "שלד ביוחקר".':'✗ ההעתקה נחסמה. מסמנים את הקוד בתיבה למטה ומעתיקים ידנית.';
 if(!ok){$('rs').value=code;$('rs').closest('details').open=true;$('rs').select()}};
let prev=null,armed=0;
$('rsb').onclick=()=>{const f=$('rsf'),v=$('rs').value.trim();let o;
 try{const m=v.match(/ביוחקר-גיבוי:([^:\s]*):([A-Za-z0-9+/=\s]+)/);if(!m)throw 0;o=JSON.parse(U64(m[2].replace(/\s/g,'')));if(!o||typeof o!=='object'||!o.data)throw 0;
  if(m[1]&&code0&&m[1]!==code0&&armed!==2){armed=2;f.className='fb no';f.textContent='⚠️ הקוד הזה שייך לקבוצה אחרת. לחיצה נוספת על "שחזור" תטען אותו בכל זאת.';return}}
 catch(e){f.className='fb no';f.textContent='✗ זה לא נראה כמו קוד גיבוי. מעתיקים את כל השורה שמתחילה ב"ביוחקר-גיבוי".';return}
 const has=Object.keys(S.data||{}).length||S.rq||S.iv;
 if(has&&!armed){armed=1;f.className='fb no';f.textContent='⚠️ יש כבר נתונים בדף הזה. לחיצה נוספת על "שחזור" תחליף אותם (ואפשר לבטל אחר כך).';return}
 armed=0;prev=JSON.stringify(S);S=o;S.tn=S.tn||[];S.lev=S.lev||[];save();try{localStorage.setItem(KEY+'-prev',prev)}catch(e){}
 refill();f.className='fb ok';f.textContent='✓ הנתונים שוחזרו.';$('undo').style.display=''};
$('undo').onclick=()=>{if(!prev)return;S=JSON.parse(prev);prev=null;save();refill();$('undo').style.display='none';$('rsf').className='fb ok';$('rsf').textContent='↩️ השחזור בוטל.'};
function refill(){FIELDS.forEach(id=>{$(id).value=S[id]??''});T=0;$('tw').style.display=S.built?'flex':'none';build();draw();orgCheck();titleCheck()}
showSaved(LS);
if(!S.reps&&G.reps){} build();draw();orgCheck();titleCheck();
})();
