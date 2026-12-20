const $=id=>document.getElementById(id),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COLS=['#1F4D3A','#3A6EA5','#C98A1B','#7A4FA0'];
function parse(txt){const L=txt.trim().split(/\r?\n/).map(l=>l.split(/\t|,(?=\s*[-\d.])|;/).map(s=>s.trim()));if(!L.length)return null;
 const isNum=v=>v!==''&&!isNaN(+v.replace('—','x'));let head=L[0].some(v=>v&&!isNum(v))?L.shift():null;
 const nS=Math.floor((Math.max(...L.map(r=>r.length))-1)/2);const series=[];
 for(let s=0;s<nS;s++){const name=head?(head[1+2*s]||'').replace(/^ממוצע\s*/,''):'';series.push({name,pts:L.filter(r=>isNum(r[0])&&isNum(r[1+2*s]||'')).map(r=>({x:+r[0],m:+r[1+2*s],s:isNum(r[2+2*s]||'')?+r[2+2*s]:0}))})}
 return series.filter(s=>s.pts.length)}
function svg(series,T,X,Y){const all=series.flatMap(s=>s.pts);if(all.length<2)return '';const multi=series.length>1;
 const W=760,H=430,L=84,R=30,T0=50,B=70+(multi?26:0),xmx=Math.max(...all.map(p=>p.x))||1,y0=Math.max(...all.map(p=>p.m+p.s));
 const st=y0<=2?.5:y0<=5?1:y0<=12?2:y0<=30?5:y0<=60?10:y0<=150?20:50,ym=Math.ceil(y0/st)*st||1;
 const XL=x=>L+x/xmx*(W-L-R),Yv=y=>H-B-y/ym*(H-T0-B),xs=[...new Set(all.map(p=>p.x))].sort((a,b)=>a-b);
 let s=`<svg xmlns="http://www.w3.org/2000/svg" direction="ltr" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;background:#fff"><rect width="${W}" height="${H}" fill="#fff"/><text x="${W/2}" y="28" text-anchor="middle" font-size="17" font-weight="700" font-family="Rubik,Arial" direction="rtl">${esc(T).replace(/([A-Z][a-z]+ (sp\.|[a-z]+))/g,'<tspan font-style="italic">$1</tspan>')}</text>`;
 for(let y=0;y<=ym+1e-9;y+=st)s+=`<line x1="${L}" x2="${W-R}" y1="${Yv(y)}" y2="${Yv(y)}" stroke="#E3EAE6"/><text x="${L-10}" y="${Yv(y)+5}" text-anchor="end" font-size="13" font-family="Rubik,Arial">${+y.toFixed(2)}</text>`;
 xs.forEach(x=>s+=`<text x="${XL(x)}" y="${H-B+22}" text-anchor="middle" font-size="13" font-family="Rubik,Arial">${x}</text>`);
 s+=`<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="#1F4D3A" stroke-width="2"/><line x1="${L}" x2="${L}" y1="${T0}" y2="${H-B}" stroke="#1F4D3A" stroke-width="2"/>`;
 s+=`<text x="${(L+W-R)/2}" y="${H-B+48}" text-anchor="middle" font-size="15" font-family="Rubik,Arial" direction="rtl">${esc(X)}</text><text transform="translate(24 ${(T0+H-B)/2}) rotate(-90)" text-anchor="middle" font-size="15" font-family="Rubik,Arial" direction="rtl">${esc(Y)}</text>`;
 series.forEach((sr,i)=>{const c=COLS[i%4],off=multi?(i-(series.length-1)/2)*5:0,P=sr.pts.slice().sort((a,b)=>a.x-b.x);
  s+=`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${P.map(p=>(XL(p.x)+off)+','+Yv(p.m)).join(' ')}"/>`;
  P.forEach(p=>{const x=XL(p.x)+off;if(p.s){const a=Yv(p.m+p.s),b=Yv(Math.max(p.m-p.s,0));s+=`<line x1="${x}" x2="${x}" y1="${a}" y2="${b}" stroke="#B8423A" stroke-width="2"/><line x1="${x-6}" x2="${x+6}" y1="${a}" y2="${a}" stroke="#B8423A" stroke-width="2"/><line x1="${x-6}" x2="${x+6}" y1="${b}" y2="${b}" stroke="#B8423A" stroke-width="2"/>`}
   s+=`<circle cx="${x}" cy="${Yv(p.m)}" r="6" fill="${i?'#fff':'#F4D35E'}" stroke="${c}" stroke-width="2"/>`});
  if(multi){const lx=W-R-150-i*140;s+=`<line x1="${lx+100}" x2="${lx+124}" y1="${H-14}" y2="${H-14}" stroke="${c}" stroke-width="3"/><text x="${lx+95}" y="${H-9}" text-anchor="end" font-size="13" font-family="Rubik,Arial" direction="rtl">${esc(sr.name)}</text>`}});
 return s+'</svg>'}
const K='biochaker-graf';const S=JSON.parse(localStorage.getItem(K)||'{}');
['in','t','x','y'].forEach(id=>{if(S[id])$(id).value=S[id];$(id).oninput=()=>{S[id]=$(id).value;localStorage.setItem(K,JSON.stringify(S));draw()}});
const q=new URLSearchParams(location.search);['in','t','x','y'].forEach(id=>{if(q.get(id)){$(id).value=q.get(id);}});
function draw(){const sr=parse($('in').value)||[];const v=svg(sr,$('t').value,$('x').value,$('y').value);$('chart').innerHTML=v||'<p style="color:var(--mut)">הגרף יופיע כאן אחרי ההדבקה.</p>';return v}
$('png').onclick=()=>{const v=draw();if(!v)return;const img=new Image(),c=document.createElement('canvas');c.width=1520;c.height=860;
 img.onload=()=>{const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);const a=document.createElement('a');a.download='גרף.png';a.href=c.toDataURL('image/png');a.click()};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.replace('width="100%"','width="760" height="430"'))};
draw();
