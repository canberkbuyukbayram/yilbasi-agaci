// Agacin cizimi. makeTree(canvas, secenekler) masaustu, susleme ve hediye onizlemesinde kullanilir.
function makeTree(c,opts={}){
// Tasarim alani 320x440
const x=c.getContext('2d'),W=320,H=440;
const EDIT=opts.panel||opts.onizleme;
const TREES={yesil:['Yeşil',149,42,0,'#12382a'],mavi:['Buz mavisi',203,42,12,'#1d4460'],pembe:['Pembe',338,48,28,'#8a3f5e'],beyaz:['Beyaz',208,22,50,'#8fa3b8']};
const LIGHTS={renkli:['Renkli',['#ffd56b','#ff6b5e','#6fd3ff','#8df08a','#ff9ad5']],sicak:['Sıcak sarı',['#ffdf9a']],buz:['Buz',['#bfe6ff','#ffffff','#7cc4ff']],klasik:['Kırmızı yeşil',['#ff5a4e','#7dee84']]};
const TOPS={yildiz:'Yıldız',kar:'Kar tanesi',fiyonk:'Fiyonk',yok:'Boş'};
const GLOW={az:'Az',orta:'Orta',cok:'Çok'},GV={az:.45,orta:1,cok:1.6};
const GAR={yok:'Yok',altin:'Altın',kirmizi:'Kırmızı',inci:'İnci'},GC={altin:'#e9bd4c',kirmizi:'#d23440',inci:'#f4f1e8'};
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
const tree=document.createElement('canvas');let K=1,OX=0,OY=0;
const top0=52,bot=372,cx=160;
const half=y=>{ // kademeli siluet
  const t=(y-top0)/(bot-top0),n=5,k=Math.min(n-1,Math.floor(t*n)),u=t*n-k;return 8+(k*17)+u*(34+k*7)};
function needles(g,px,py,ang,len,l){for(let i=0;i<len;i+=1.6){const X=px+Math.cos(ang)*i,Y=py+Math.sin(ang)*i+i*i*.0035,q=(1-i/len)*7+3;
  for(const m of[-1,1]){const a=ang+m*R(.5,.95);g.strokeStyle=`hsl(${T[1]+R(-11,11)} ${T[2]+R(-8,8)}% ${l+T[3]+R(-4,6)}%)`;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q);g.stroke()}}}
let T;function build(){T=TREES[st.tree]||TREES.yesil;s=7;tree.width=c.width;tree.height=c.height;const g=tree.getContext('2d');g.translate(OX,OY);g.scale(K,K);
  // kar tumsegi
  let sh=g.createRadialGradient(cx,412,10,cx,412,150);sh.addColorStop(0,'rgba(20,35,60,.35)');sh.addColorStop(1,'rgba(20,35,60,0)');g.save();g.translate(0,330);g.scale(1,.2);g.fillStyle=sh;g.fillRect(0,250,W,330);g.restore();
  // govde
  let tg=g.createLinearGradient(146,0,174,0);tg.addColorStop(0,'#6b4529');tg.addColorStop(.5,'#8a5b37');tg.addColorStop(1,'#4a2f1c');g.fillStyle=tg;g.fillRect(147,360,26,48);
  // dallar: alttan uste
  g.lineWidth=1.15;g.lineCap='round';
  g.fillStyle=T[4];g.beginPath();g.moveTo(cx,top0);for(let y=top0;y<bot-6;y+=2)g.lineTo(cx+half(y)*.52,y);for(let y=bot-6;y>top0;y-=2)g.lineTo(cx-half(y)*.52,y);g.fill();
  for(let y=bot-8;y>top0;y-=6.5){const h=half(y),n=Math.max(3,Math.round(h/6));
    for(let i=0;i<n;i++){const u=(i+R(.1,.9))/n*2-1,r=R(.45,.62);needles(g,cx+u*h*r,y-10*(1-Math.abs(u)),Math.PI/2-u*1.25,Math.min(30,12+h*.24),20+(1-Math.abs(u))*9+(bot-y)*.012)}}
  // dallardaki kar
  g.fillStyle='rgba(255,255,255,.93)';
  for(let k=0;k<5;k++){const y=top0+(bot-top0)*(k+1)/5-9,h=half(y);for(const m of[-1,1]){for(let i=0;i<9;i++){const u=.3+i*.048;g.beginPath();g.ellipse(cx+m*h*u,y-14+i*1.5+R(-1.5,1.5),R(3,5.5),R(1.6,3),m*.35,0,6.3);g.fill()}}}
  // zemin kari
  let sg=g.createLinearGradient(0,396,0,428);sg.addColorStop(0,'#fff');sg.addColorStop(1,'#cfdff2');g.fillStyle=sg;g.beginPath();g.moveTo(34,424);g.bezierCurveTo(70,398,110,402,140,398);g.bezierCurveTo(190,392,250,400,288,424);g.quadraticCurveTo(160,434,34,424);g.fill();
  gift(g,78,388,36,28,'#c8323c','#f6d27a');gift(g,206,382,42,34,'#2f5fa8','#f3f6fb');gift(g,116,398,24,18,'#e9b949','#a82632');
}
const KUTU=['#c8323c','#e9b949','#2f5fa8','#2f8f57','#8c4fc0','#e07ba6'];const YX=[146,172,120,198,94,224,68,250],yer=i=>[YX[i],402-(i%2)*2];
function gift(g,X,Y,w,h,a,b){g.fillStyle=a;g.beginPath();g.roundRect(X,Y,w,h,2.5);g.fill();g.fillStyle='rgba(0,0,0,.14)';g.fillRect(X,Y+7,w,1.5);g.fillStyle=b;g.fillRect(X+w/2-2.5,Y,5,h);g.strokeStyle=b;g.lineWidth=2.4;for(const m of[-1,1]){g.beginPath();g.ellipse(X+w/2+m*5,Y-3.5,5,3,m*-.5,0,6.3);g.stroke()}g.lineWidth=1.15}
const BC=['#d8343f','#e8b63e','#3d78c9','#eef2f7','#2f9e5b','#8c4fc0','#f08bb4','#c98a4b'],BN=['Kırmızı','Altın','Mavi','Beyaz','Yeşil','Mor','Pembe','Bakır'];
const KINDS={top:'Top',can:'Çan',fiyonk:'Fiyonk',baston:'Baston',kurabiye:'Kurabiye',kalp:'Kalp',yildiz:'Yıldız',kar:'Kar tanesi'};
// hazir susleme
const hazir=()=>({items:[[-.2,.16],[.35,.27],[-.5,.34],[.05,.41],[.6,.5],[-.35,.53],[.2,.6],[-.68,.71],[-.1,.73],[.5,.74],[-.45,.88],[.12,.9],[.72,.92]].map(([u,v],i)=>{const y=top0+(bot-top0)*v;return{k:'top',c:[0,1,2,3,0][i%5],x:cx+u*half(y)*.85,y,r:6+v*2.5}}),tree:'yesil',lights:'renkli',top:'yildiz',gar:'yok',glow:'orta'});
let st=Object.assign(hazir(),opts.st||{}),gelen=[],kutular=[],ustunde=null;const bulbs=[];
for(let k=0;k<6;k++){const y0=top0+(bot-top0)*(.1+k*.155),n=4+k*2;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,y=y0+(k%2?u:-u)*7+(1-u*u)*11,h=half(Math.min(bot-8,y0))*.72;bulbs.push([cx+u*h,y,bulbs.length,k])}}
let mode=opts.mod||0;
function lum(i,k,t){if(mode==0)return .55+.45*Math.sin(t*1.7+i*2.4);if(mode==1)return .85+.12*Math.sin(t*1.1+i);if(mode==2)return Math.pow(.5+.5*Math.sin(t*3.2-k*1.05),3)*.95+.05;return 0}

function starPath(g,X,Y,r,q){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*q:r;g.lineTo(X+Math.cos(a)*d,Y+Math.sin(a)*d)}g.closePath()}
function flakeShape(g,X,Y,r,col){g.strokeStyle=col;g.lineWidth=Math.max(1.1,r*.16);g.lineCap='round';g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2,C=Math.cos(a),S=Math.sin(a);g.moveTo(X,Y);g.lineTo(X+C*r,Y+S*r);for(const m of[-1,1]){g.moveTo(X+C*r*.55,Y+S*r*.55);g.lineTo(X+C*r*.55+Math.cos(a+m*.8)*r*.36,Y+S*r*.55+Math.sin(a+m*.8)*r*.36)}}g.stroke()}
function bow(g,X,Y,r,col){g.fillStyle=col;for(const m of[-1,1]){g.beginPath();g.moveTo(X,Y);g.lineTo(X+m*r*.75,Y+r*1.15);g.lineTo(X+m*r*.3,Y+r*1.05);g.closePath();g.fill();g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+m*r*.6,Y-r,X+m*r*1.35,Y-r*.6,X+m*r*1.15,Y);g.bezierCurveTo(X+m*r*1.2,Y+r*.6,X+m*r*.5,Y+r*.5,X,Y);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(X+m*r*.68,Y-r*.08,r*.26,r*.2,m*.2,0,6.3);g.fill();g.fillStyle=col}
 g.beginPath();g.arc(X,Y,r*.27,0,6.3);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(X-r*.06,Y-r*.08,r*.13,0,6.3);g.fill()}
function hook(g,X,Y,r){g.fillStyle='#c9a24a';g.fillRect(X-r*.2,Y-r*1.35,r*.4,r*.42)}
function shade(g,X,Y,r){const q=g.createRadialGradient(X-r*.35,Y-r*.4,.5,X,Y,r*1.1);q.addColorStop(0,'rgba(255,255,255,.7)');q.addColorStop(.35,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,.32)');g.fillStyle=q;g.fill()}
function orn(g,o){const{k,x:X,y:Y,r}=o,col=BC[o.c]||BC[0];g.save();
 if(k=='top'){hook(g,X,Y,r);g.fillStyle=col;g.beginPath();g.arc(X,Y,r,0,6.3);g.fill();shade(g,X,Y,r)}
 else if(k=='can'){hook(g,X,Y,r);g.fillStyle='#8a5a1e';g.beginPath();g.arc(X,Y+r*.95,r*.25,0,6.3);g.fill();g.fillStyle=col;g.beginPath();g.moveTo(X-r*1.05,Y+r*.8);g.bezierCurveTo(X-r*.6,Y+r*.4,X-r*.8,Y-r,X,Y-r);g.bezierCurveTo(X+r*.8,Y-r,X+r*.6,Y+r*.4,X+r*1.05,Y+r*.8);g.closePath();g.fill();shade(g,X,Y,r*1.1)}
 else if(k=='fiyonk')bow(g,X,Y,r*1.05,col);
 else if(k=='baston'){g.lineCap='round';const p=()=>{g.beginPath();g.moveTo(X+r*.35,Y+r*1.3);g.lineTo(X+r*.35,Y-r*.55);g.arc(X-r*.2,Y-r*.55,r*.55,0,Math.PI,true)};g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=r*.56;p();g.stroke();g.strokeStyle='#fff';g.lineWidth=r*.44;p();g.stroke();g.strokeStyle=o.c==3?BC[0]:col;g.lineCap='butt';g.setLineDash([r*.34,r*.34]);p();g.stroke()}
 else if(k=='kurabiye'){g.lineCap='round';g.strokeStyle='#b8733a';g.lineWidth=r*.55;g.beginPath();g.moveTo(X-r*.85,Y);g.lineTo(X+r*.85,Y);g.moveTo(X,Y);g.lineTo(X-r*.5,Y+r*1.05);g.moveTo(X,Y);g.lineTo(X+r*.5,Y+r*1.05);g.stroke();g.lineWidth=r*.75;g.beginPath();g.moveTo(X,Y);g.lineTo(X,Y+r*.35);g.stroke();g.fillStyle='#b8733a';g.beginPath();g.arc(X,Y-r*.65,r*.55,0,6.3);g.fill();g.fillStyle='#fff';for(const m of[-1,1]){g.beginPath();g.arc(X+m*r*.2,Y-r*.72,r*.085,0,6.3);g.fill()}g.strokeStyle='#fff';g.lineWidth=r*.09;g.beginPath();g.arc(X,Y-r*.6,r*.24,.4,2.74);g.stroke();g.fillStyle=col;for(const d of[0,.38]){g.beginPath();g.arc(X,Y+r*d,r*.13,0,6.3);g.fill()}}
 else if(k=='kalp'){hook(g,X,Y+r*.3,r);g.fillStyle=col;g.beginPath();g.moveTo(X,Y+r);g.bezierCurveTo(X-r*1.7,Y-r*.1,X-r*.9,Y-r*1.25,X,Y-r*.45);g.bezierCurveTo(X+r*.9,Y-r*1.25,X+r*1.7,Y-r*.1,X,Y+r);g.fill();shade(g,X,Y,r*1.15)}
 else if(k=='yildiz'){g.fillStyle=col;g.lineJoin='round';starPath(g,X,Y,r*1.2,.48);g.fill();shade(g,X,Y,r*1.2)}
 else if(k=='kar')flakeShape(g,X,Y,r*1.25,o.c==0?BC[0]:col);
 g.restore()}
function topper(g,t){const X=cx,Y=44,on=mode!=3;if(st.top=='yok')return;
 if(on&&st.top!='fiyonk'){const col=st.top=='kar'?'#bfe4ff':'#ffd873',v=GV[st.glow]||1,p=.9+.1*Math.sin(t*2);g.save();g.globalCompositeOperation='lighter';glow(g,X,Y,43,43,col,Math.min(.8,.5*v)*p,1);glow(g,X,Y,43,43,col,.8*v*p);
  g.translate(X,Y);g.rotate(t*.12);for(let i=0;i<4;i++){g.rotate(Math.PI/4);glow(g,0,0,i%2?34:43,2.6,col,.7*v*p)}g.restore()}
 if(st.top=='yildiz'){g.fillStyle=on?'#ffd95a':'#d9b04a';g.strokeStyle='#c98f1e';g.lineWidth=1;starPath(g,X,Y,18,.42);g.fill();g.stroke()}
 else if(st.top=='kar')flakeShape(g,X,Y,18,'#eaf6ff');else bow(g,X,Y+4,17,'#d23440')}
function garland(g){const col=GC[st.gar];if(!col)return;for(let k=0;k<5;k++){const y0=top0+(bot-top0)*(.17+k*.158),h=half(Math.min(bot-8,y0))*.74,y=u=>y0+(k%2?-u:u)*8+(1-u*u)*12;
 if(st.gar=='inci'){const n=Math.round(h/3);for(let i=0;i<=n;i++){const u=i/n*2-1;g.fillStyle=col;g.beginPath();g.arc(cx+u*h,y(u),2.1,0,6.3);g.fill();g.fillStyle='rgba(90,80,60,.3)';g.beginPath();g.arc(cx+u*h+.5,y(u)+.7,1.1,0,6.3);g.fill()}}
 else for(const[w,cl,d]of[[5,'rgba(0,0,0,.25)',1.5],[4.4,col,0],[1.2,'rgba(255,255,255,.45)',-1]]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let u=-1;u<=1.001;u+=.05)g.lineTo(cx+u*h,y(u)+d);g.stroke()}}}
// yumusak isik lekesi (renk basina bir kez cizilir)
const spr={};function glow(g,X,Y,rx,ry,col,a,soft){if(a<=.01)return;const key=col+(soft?'s':'');let q=spr[key];if(!q){q=spr[key]=document.createElement('canvas');q.width=q.height=128;const h=q.getContext('2d'),d=h.createRadialGradient(64,64,0,64,64,64);for(const[p,o]of soft?[[0,1],[.2,.9],[.4,.66],[.6,.36],[.8,.11],[.92,.025],[1,0]]:[[0,1],[.12,.72],[.3,.32],[.55,.11],[.8,.025],[1,0]])d.addColorStop(p,col+Math.round(o*255).toString(16).padStart(2,'0'));h.fillStyle=d;h.fillRect(0,0,128,128)}
 g.globalAlpha=Math.min(1,a);g.drawImage(q,X-rx,Y-ry,rx*2,ry*2);g.globalAlpha=1}
function size(){const d=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const m=EDIT?.94:1;K=Math.min(w/W,h/H)*d*m;c.width=w*d;c.height=h*d;OX=(c.width-W*K)/2;OY=(c.height-H*K)/2;build()}
let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(size,c.width==300?0:90)}).observe(c);size();
let sel=null;
const yukle=n=>{const old=st.tree;st=Object.assign(hazir(),n);if(st.tree!=old)build()};
let last=0;function tick(ms){requestAnimationFrame(tick);if(ms-last<40||!c.clientWidth||!T)return;last=ms;const t=ms/1000;
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);const LC=(LIGHTS[st.lights]||LIGHTS.renkli)[1],v=GV[st.glow]||1;
 let av=0;for(const b of bulbs)av+=Math.max(0,lum(b[2],b[3],t));av/=bulbs.length;const aura=LC.length==5?'#ffcf80':LC[0];
 x.translate(OX,OY);x.scale(K,K);if(mode!=3)glow(x,cx,240,160,200,aura,Math.min(.8,(.25+.6*av)*.75*v),1);
 x.setTransform(1,0,0,1,0,0);x.drawImage(tree,0,0);x.translate(OX,OY);x.scale(K,K);
 // karin ustune vuran isik
 for(let i=0;i<5;i++)glow(x,80+i*40,411,42,10,LC[i%LC.length],av*.5*v);
 garland(x);
 for(const[X,Y,i,k]of bulbs){const l=Math.max(0,lum(i,k,t)),col=LC[i%LC.length];
  x.globalAlpha=.35+.65*l;x.fillStyle=col;x.beginPath();x.arc(X,Y,2.5,0,6.3);x.fill();x.globalAlpha=l;x.fillStyle='#fff';x.beginPath();x.arc(X,Y,1.1,0,6.3);x.fill();x.globalAlpha=1
  if(l>.03){x.globalCompositeOperation='lighter';glow(x,X,Y,19,19,col,l*.85*v);glow(x,X,Y,7,7,col,l*.8*v);x.globalCompositeOperation='source-over'}}
 for(const o of st.items)orn(x,o);for(const o of gelen)orn(x,o);
 // suslerin ustunde yakindaki ampullerin yansimasi
 x.globalCompositeOperation='lighter';for(const[X,Y,i,k]of bulbs)glow(x,X,Y,15,15,LC[i%LC.length],Math.max(0,lum(i,k,t))*.28*v);x.globalCompositeOperation='source-over';
 topper(x,t);
 kutular.forEach((q,i)=>{const[X,Y]=yer(i),hop=q.kilit?0:Math.max(0,Math.sin(t*2.2+i*1.1))**6*5;glow(x,X+11,Y+6,24,22,q.kilit?'#bfe4ff':'#ffd873',.55);x.save();x.translate(0,-hop);x.lineWidth=1.15;gift(x,X,Y,23,18,KUTU[q.c]||KUTU[0],q.c==1?'#d23440':'#fff3d0');if(q.kilit){x.fillStyle='#1b2d4a';x.beginPath();x.arc(X+11.5,Y+9.5,6,0,6.3);x.fill();x.strokeStyle=x.fillStyle='#fff';x.lineWidth=1.2;x.beginPath();x.arc(X+11.5,Y+8,2,Math.PI,0);x.stroke();x.fillRect(X+8.8,Y+8,5.4,4.3)}x.restore()});
 if(ustunde){x.font='600 11px -apple-system,"Segoe UI",system-ui,sans-serif';const w=Math.min(x.measureText(ustunde.yazi).width,250)+16,X=Math.max(4,Math.min(W-w-4,ustunde.x-w/2)),Y=Math.max(4,ustunde.y-38);x.fillStyle='rgba(16,26,46,.92)';x.beginPath();x.roundRect(X,Y,w,22,7);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='left';x.fillText(ustunde.yazi,X+8,Y+11.5,250)}
 if(sel){x.strokeStyle='#fff';x.lineWidth=1.2;x.setLineDash([3,3]);x.beginPath();x.arc(sel.x,sel.y,sel.r*1.7,0,6.3);x.stroke();x.setLineDash([])}}
requestAnimationFrame(tick);

 const pos=e=>{const b=c.getBoundingClientRect(),d=c.width/b.width;return[((e.clientX-b.left)*d-OX)/K,((e.clientY-b.top)*d-OY)/K]};
 const okPos=(X,Y)=>Y>top0-4&&Y<bot+8&&Math.abs(X-cx)<half(Math.min(bot-8,Math.max(top0,Y)))+8;
if(opts.panel){
 const P=opts.panel,SZ={6:'Küçük',8.5:'Orta',12:'Büyük'};
 let cur={k:'top',c:0,r:8.5},undo=[];
 const snap=()=>{undo.push(JSON.stringify(st));if(undo.length>60)undo.shift()};
 const save=()=>{const j=JSON.stringify(st);opts.kaydet(JSON.parse(j));ui()};
 const row=(title,id)=>{const h=document.createElement('h2');h.textContent=title;const d=document.createElement('div');d.className='row';d.id=id;P.append(h,d);return d};
 const btn=(d,txt,fn,on)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=fn;b.on=on;d.append(b);return b};
 const tools=row('Süs seç, ağaca tıkla','tools');tools.className='sus';
 for(const k in KINDS){const b=btn(tools,'',()=>{cur.k=k;sel=null;ui()},()=>!sel&&cur.k==k),v=document.createElement('canvas');v.width=v.height=80;b.append(v,KINDS[k]);b.v=v;b.k=k}
 const cols=row('Renk','cols');BC.forEach((q,i)=>{const b=btn(cols,'',()=>{if(sel){snap();sel.c=i;save()}else{cur.c=i;ui()}},()=>(sel||cur).c==i);b.className='sw';b.style.background=q;b.title=BN[i];b.setAttribute('aria-label',BN[i])});
 const szs=row('Süs boyutu','szs');for(const z of Object.keys(SZ).sort((a,b)=>a-b))btn(szs,SZ[z],()=>{if(sel){snap();sel.r=+z;save()}else{cur.r=+z;ui()}},()=>Math.abs((sel||cur).r-z)<.01);
 const msg=document.createElement('p');msg.id='msg';P.append(msg);
 const set=(key,v)=>{snap();st[key]=v;if(key=='tree')build();save()};
 const opt=(title,key,o)=>{const d=row(title,key);for(const v in o)btn(d,Array.isArray(o[v])?o[v][0]:o[v],()=>set(key,v),()=>st[key]==v)};
 opt('Tepe','top',TOPS);opt('Şerit','gar',GAR);opt('Işık rengi','lights',LIGHTS);opt('Parıltı','glow',GLOW);opt('Ağaç','tree',TREES);
 const act=row('Düzenle','act');
 const del=()=>{if(!sel)return;snap();st.items=st.items.filter(o=>o!=sel);sel=null;save()};
 const back=()=>{if(!undo.length)return;const o=st.tree;st=JSON.parse(undo.pop());sel=null;if(o!=st.tree)build();save()};
 const bDel=btn(act,'Seçili süsü sil',del),bUndo=btn(act,'Geri al',back);
 btn(act,'Süsleri temizle',()=>{snap();st.items=[];sel=null;save()});
 btn(act,'Hazır süsleme',()=>{snap();const o=st.tree;st=hazir();sel=null;if(o!=st.tree)build();save()});
 function ui(){for(const b of P.querySelectorAll('button'))if(b.on)b.setAttribute('aria-pressed',b.on());
  for(const b of tools.children){const g=b.v.getContext('2d');g.clearRect(0,0,80,80);orn(g,{k:b.k,c:cur.c,x:40,y:42,r:21})}
  bDel.disabled=!sel;bUndo.disabled=!undo.length;
  msg.textContent=sel?'Süs seçili: sürükle, rengini ya da boyutunu değiştir, veya sil.':'Asılı bir süse tıklarsan onu seçip taşıyabilirsin.'}
 let drag=null;
 c.onpointerdown=e=>{const[X,Y]=pos(e);const hit=[...st.items].reverse().find(o=>Math.hypot(o.x-X,o.y-Y)<o.r*1.35);
  if(hit){sel=hit;drag={dx:hit.x-X,dy:hit.y-Y,m:false,x:X,y:Y};c.setPointerCapture(e.pointerId)}
  else if(sel)sel=null;
  else if(okPos(X,Y)){snap();st.items.push({...cur,x:X,y:Y});save()}
  ui()};
 c.onpointermove=e=>{const[X,Y]=pos(e);if(!drag){c.style.cursor=st.items.some(o=>Math.hypot(o.x-X,o.y-Y)<o.r*1.35)?'grab':okPos(X,Y)&&!sel?'copy':'default';return}
  if(!drag.m){if(Math.hypot(X-drag.x,Y-drag.y)<2)return;snap();drag.m=true}
  const nx=X+drag.dx,ny=Y+drag.dy;if(okPos(nx,ny)){sel.x=nx;sel.y=ny}};
 c.onpointerup=c.onpointercancel=()=>{if(drag&&drag.m)save();drag=null};
 addEventListener('keydown',e=>{if(!c.clientWidth)return;if(e.key=='Backspace'||e.key=='Delete'){e.preventDefault();del()}if(e.key=='Escape'){sel=null;ui()}if(e.key=='z'&&(e.metaKey||e.ctrlKey)){e.preventDefault();back()}});
 ui()}
 const icerde=o=>{const y=Math.min(bot,Math.max(top0+6,o.y)),h=half(Math.min(bot-8,y));return{...o,y,x:Math.min(cx+h,Math.max(cx-h,o.x))}};
 return{pos,okPos,yukle,hazir,KINDS,BC,BN,KUTU,orn,gift,
  mod(){mode=(mode+1)%4;return mode},modAyar(m){mode=m||0},
  gelenler(l){gelen=l.map(icerde)},
  hediyeler(l){kutular=l.slice(0,8)},
  bul(X,Y){const i=kutular.findIndex((q,i)=>{const[a,b]=yer(i);return X>a-2&&X<a+25&&Y>b-8&&Y<b+20});if(i>=0)return{tur:'kutu',o:kutular[i],x:yer(i)[0]+11,y:yer(i)[1]};
   const o=[...gelen].reverse().find(o=>Math.hypot(o.x-X,o.y-Y)<o.r*1.4);return o?{tur:'sus',o,x:o.x,y:o.y}:null},
  etiket(e){ustunde=e}}
}
