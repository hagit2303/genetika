// ניווט במצגות ההנדסה הגנטית: שלבי אנימציה (כמו לחיצה במצגת), חיצים, מקלדת, החלקה
(function(){
const S=[...document.querySelectorAll('.s')];let i=0,f=0;
const cnt=document.getElementById('cnt'),bar=document.getElementById('prog');
const fr=s=>[...s.querySelectorAll('img.sl')];
function show(){S.forEach((s,k)=>{s.classList.toggle('on',k===i);
  fr(s).forEach((im,j)=>{im.classList.toggle('cur',k===i?j===f:j===fr(s).length-1);
    if(k===i&&Math.abs(j-f)<=1&&im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}})});
 const n=fr(S[i]).length;
 if(cnt)cnt.textContent=(i+1)+' / '+S.length+(n>1?' · '+(f+1)+'/'+n:'');
 if(bar)bar.style.setProperty('--p',((i+1)/S.length*100)+'%');
 try{history.replaceState(null,'','#s'+(i+1))}catch(e){}}
function go(n,last){i=Math.max(0,Math.min(S.length-1,n));f=last?fr(S[i]).length-1:0;show()}
function next(){if(f<fr(S[i]).length-1){f++;show()}else if(i<S.length-1)go(i+1)}
function prev(){if(f>0){f--;show()}else if(i>0)go(i-1,true)}
const nx=document.getElementById('next'),pv=document.getElementById('prev');
if(nx)nx.onclick=next;if(pv)pv.onclick=prev;
S.forEach(s=>fr(s).forEach(im=>im.addEventListener('click',next)));
addEventListener('keydown',e=>{if(['ArrowLeft','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();next()}
 if(['ArrowRight','PageUp','Backspace'].includes(e.key)){e.preventDefault();prev()}});
let tx=null;addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)(d>0?next:prev)();tx=null});
window.goSlide=go;
const m=/#s(\d+)/.exec(location.hash);go(m?+m[1]-1:0);
})();
