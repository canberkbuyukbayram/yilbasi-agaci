// Agacin cizimi. makeTree(canvas, secenekler) masaustu, susleme ve hediye onizlemesinde kullanilir.
function makeTree(c,opts={}){
// Cizim koordinatlari 320x440'a gore; altta tren yolu icin yer var, gorunen alan 360x480 (x -20..340)
const x=c.getContext('2d'),W=320,VW=360,VH=480;
const EDIT=opts.panel||opts.onizleme;
// [isim, ton, doygunluk, aciklik farki, govde rengi, dugme rengi, sim renkleri]
const TREES={yesil:['Yeşil',149,42,0,'#12382a','#2a8c62'],cam:['Çam yeşili',165,48,-5,'#0b2a24','#17594b'],fistik:['Fıstık yeşili',92,46,14,'#35561f','#86b84a'],nane:['Nane',160,40,34,'#4d8f7b','#9be0c6'],turkuaz:['Turkuaz',182,60,10,'#0f4a50','#25a5ad'],mavi:['Buz mavisi',203,42,12,'#1d4460','#5a9cc4'],lacivert:['Lacivert',222,55,0,'#101f45','#2c4a94'],mor:['Mor',272,42,8,'#331f55','#7d4fb8'],lila:['Lila',266,45,36,'#7a68a8','#c3b0ee'],pembe:['Pembe',338,48,28,'#8a3f5e','#e58bab'],kirmizi:['Kırmızı',354,62,4,'#4f0f18','#c02c3a'],turuncu:['Turuncu',24,70,14,'#6e3110','#e07f35'],beyaz:['Beyaz',208,22,50,'#8fa3b8','#eef3f8'],siyah:['Siyah',220,12,-10,'#0d1016','#2b303a'],
simaltin:['Altın',42,66,18,'#6b4a10','#e3b23c',['#fff3c4','#ffd95e','#f2b632','#fffbe8']],simgumus:['Gümüş',212,12,34,'#5d6878','#c9d2dd',['#ffffff','#dfe8f5','#b9c8dc','#f3f8ff']],simrose:['Rose gold',12,46,30,'#84493c','#e6a593',['#ffe6dc','#ffc3ae','#f5a08a','#fff6f0']],simbakir:['Bakır',20,60,10,'#5a2a12','#c5733c',['#ffd9b8','#ffab6b','#e58342','#fff0e0']],simzumrut:['Zümrüt',156,66,4,'#063b2a','#0f9a68',['#c9ffe6','#5dffb9','#2fd68e','#f0fff8']],simmavi:['Safir',218,70,8,'#0d2762','#2f66d8',['#d6e6ff','#7fb0ff','#4a86ff','#f2f7ff']],simmor:['Ametist',276,56,12,'#3a1766','#9150d8',['#f0dcff','#cd96ff','#a65cff','#fbf4ff']],simpembe:['Pembe',332,68,26,'#8c2456','#f074ae',['#ffe0ef','#ff9fcb','#ff6bb0','#fff5fa']],simkirmizi:['Yakut',352,72,6,'#5c0a18','#d5203c',['#ffd3d8','#ff7a88','#ff3f58','#fff0f2']],simbuz:['Buz',196,46,40,'#6a9db3','#c4ecfa',['#ffffff','#d2f5ff','#9fe3ff','#f3fdff']]};
const LIGHTS={renkli:['Renkli',['#ffd56b','#ff6b5e','#6fd3ff','#8df08a','#ff9ad5']],sicak:['Sıcak sarı',['#ffdf9a']],buz:['Buz',['#bfe6ff','#ffffff','#7cc4ff']],klasik:['Kırmızı yeşil',['#ff5a4e','#7dee84']]};
const TOPS={yildiz:'Yıldız',kar:'Kar tanesi',fiyonk:'Fiyonk',yok:'Boş'};
const GLOW={az:'Az',orta:'Orta',cok:'Çok'},GV={az:.45,orta:1,cok:1.6};
const GAR={yok:['Yok'],altin:['Altın','#e9bd4c'],gumus:['Gümüş','#c3ccd8'],kirmizi:['Kırmızı','#d23440'],bordo:['Bordo','#7d1f33'],turuncu:['Turuncu','#e8843a'],pembe:['Pembe','#ee8db3'],mor:['Mor','#8c56c9'],mavi:['Mavi','#3f7fd6'],turkuaz:['Turkuaz','#2fb3b5'],yesil:['Yeşil','#3aa866'],beyaz:['Beyaz','#f3f6fb'],inci:['İnci','#f4f1e8'],altininci:['Altın inci','#e6be62'],
simaltin:['Altın','#dba92f',['#fff3c4','#ffe07a','#fffbe8']],simgumus:['Gümüş','#aeb9c8',['#ffffff','#dfe8f5','#f3f8ff']],simrose:['Rose gold','#dc9482',['#ffe6dc','#ffc3ae','#fff6f0']],simkirmizi:['Yakut','#c01c34',['#ffd3d8','#ff7a88','#fff0f2']],simpembe:['Pembe','#e8609f',['#ffe0ef','#ff9fcb','#fff5fa']],simmor:['Ametist','#7f40c6',['#f0dcff','#cd96ff','#fbf4ff']],simmavi:['Safir','#2b5fcb',['#d6e6ff','#7fb0ff','#f2f7ff']],simzumrut:['Zümrüt','#0f8f60',['#c9ffe6','#5dffb9','#f0fff8']]};
// Sim: her pul isiga baska bir acidan bakar, acisi denk gelince cakar.
let pul=[];const pulEkle=(X,Y,r,renk)=>pul.push([X,Y,r,renk,R(0,6.283),R(.5,1.5)*(rnd()<.5?-1:1),R(0,1)]);
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
const tree=document.createElement('canvas'),zemin=document.createElement('canvas');let K=1,OX=0,OY=0;
const top0=52,bot=372,cx=160;
const half=y=>{ // kademeli siluet
  const t=(y-top0)/(bot-top0),n=5,k=Math.min(n-1,Math.floor(t*n)),u=t*n-k;return 8+(k*17)+u*(34+k*7)};
function needles(g,px,py,ang,len,l){for(let i=0;i<len;i+=1.6){const X=px+Math.cos(ang)*i,Y=py+Math.sin(ang)*i+i*i*.0035,q=(1-i/len)*7+3;
  for(const m of[-1,1]){const a=ang+m*R(.5,.95),S=T[6];g.strokeStyle=`hsl(${T[1]+R(-11,11)*(S?.6:1)} ${T[2]+R(-8,8)}% ${Math.max(5,l+T[3]+(S?R(-20,14):R(-4,6)))}%)`;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q);g.stroke();
   if(S&&rnd()<.6){const e=R(.35,1);uc.push([X+Math.cos(a)*q*e,Y+Math.sin(a)*q*e])}}}}
let uc=[];
let T;function build(){T=TREES[st.tree]||TREES.yesil;s=7;pul=[];uc=[];doku.clear();
  for(const k of[tree,zemin]){k.width=c.width;k.height=c.height}
  // zemin katmani: trenin arka yarisi bununla agac arasindan gecer
  const z=zemin.getContext('2d');z.translate(OX,OY);z.scale(K,K);
  const leke=(X,Y,rx,ry,c0)=>{z.save();z.translate(X,Y);z.scale(1,ry/rx);const q=z.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,c0);q.addColorStop(.6,c0);q.addColorStop(1,c0.replace(/[\d.]+\)$/,'0)'));z.fillStyle=q;z.fillRect(-rx,-rx,rx*2,rx*2);z.restore()};
  leke(160,446,176,26,'rgba(20,35,60,.22)');
  let sg=z.createLinearGradient(0,372,0,458);sg.addColorStop(0,'#e3edf9');sg.addColorStop(.45,'#ffffff');sg.addColorStop(.8,'#e6effa');sg.addColorStop(1,'#bdd1ea');z.fillStyle=sg;z.beginPath();z.moveTo(-14,424);z.bezierCurveTo(-8,398,60,378,160,376);z.bezierCurveTo(262,378,328,396,334,424);z.bezierCurveTo(334,446,250,459,160,459);z.bezierCurveTo(70,459,-16,447,-14,424);z.fill();
  leke(160,404,118,17,'rgba(70,100,150,.26)');
  const g=tree.getContext('2d');g.translate(OX,OY);g.scale(K,K);
  // govde
  let tg=g.createLinearGradient(146,0,174,0);tg.addColorStop(0,'#6b4529');tg.addColorStop(.5,'#8a5b37');tg.addColorStop(1,'#4a2f1c');g.fillStyle=tg;g.fillRect(147,360,26,46);g.fillStyle='#fff';g.beginPath();g.ellipse(160,407,20,5,0,0,6.3);g.fill();
  // dallar: alttan uste
  g.lineWidth=1.15;g.lineCap='round';
  g.fillStyle=T[4];g.beginPath();g.moveTo(cx,top0);for(let y=top0;y<bot-6;y+=2)g.lineTo(cx+half(y)*.52,y);for(let y=bot-6;y>top0;y-=2)g.lineTo(cx-half(y)*.52,y);g.fill();
  for(let y=bot-8;y>top0;y-=6.5){const h=half(y),n=Math.max(3,Math.round(h/6));
    for(let i=0;i<n;i++){const u=(i+R(.1,.9))/n*2-1,r=R(.45,.62);needles(g,cx+u*h*r,y-10*(1-Math.abs(u)),Math.PI/2-u*1.25,Math.min(30,12+h*.24),20+(1-Math.abs(u))*9+(bot-y)*.012)}}
  if(T[6]){ // durgun sim: her igne ucunda farkli parlaklikta minik pullar
    for(const[X,Y]of uc){const z=R(.45,1.05),p=rnd();g.globalAlpha=p<.2?1:p<.5?.65:.35;g.fillStyle=rnd()<.25?T[4]:T[6][Math.floor(rnd()*4)];g.save();g.translate(X,Y);g.rotate(R(0,3));g.fillRect(-z/2,-z/2,z,z*R(.6,1));g.restore()}
    g.globalAlpha=1;const n=Math.min(uc.length,2400);for(let i=0;i<n;i++){const[X,Y]=uc[Math.floor(rnd()*uc.length)];pulEkle(X,Y,R(.6,1.15),T[6][Math.floor(rnd()*4)])}}
  // dallardaki kar
  g.fillStyle='rgba(255,255,255,.93)';
  for(let k=0;k<5;k++){const y=top0+(bot-top0)*(k+1)/5-9,h=half(y);for(const m of[-1,1]){for(let i=0;i<9;i++){const u=.3+i*.048;g.beginPath();g.ellipse(cx+m*h*u,y-14+i*1.5+R(-1.5,1.5),R(3,5.5),R(1.6,3),m*.35,0,6.3);g.fill()}}}
  garland(g);
  gift(g,78,388,36,28,'#c8323c','#f6d27a');gift(g,206,382,42,34,'#2f5fa8','#f3f6fb');gift(g,116,398,24,18,'#e9b949','#a82632');
}
const KUTU=['#c8323c','#e9b949','#2f5fa8','#2f8f57','#8c4fc0','#e07ba6'];const YX=[146,172,120,198,94,224,68,250],yer=i=>[YX[i],402-(i%2)*2];
function gift(g,X,Y,w,h,a,b){g.fillStyle=a;g.beginPath();g.roundRect(X,Y,w,h,2.5);g.fill();g.fillStyle='rgba(0,0,0,.14)';g.fillRect(X,Y+7,w,1.5);g.fillStyle=b;g.fillRect(X+w/2-2.5,Y,5,h);g.strokeStyle=b;g.lineWidth=2.4;for(const m of[-1,1]){g.beginPath();g.ellipse(X+w/2+m*5,Y-3.5,5,3,m*-.5,0,6.3);g.stroke()}g.lineWidth=1.15}
// ---------- tren ----------
// Yol, agacin cevresinde yatik bir cember. Aci f: 0 sol, PI/2 on, PI sag, 3PI/2 arka. Tren onde saga gider.
const YOL={x:160,y:413,rx:140,ry:29,z:.3},ARA=.262,HIZ=Math.PI*2/17,TAU=Math.PI*2;
const yolYeri=f=>({x:YOL.x-YOL.rx*Math.cos(f),y:YOL.y+YOL.ry*Math.sin(f),s:.92+.3*(Math.sin(f)+1)/2});
let tren=opts.tren!==false,trenF=1.2,trenT=0,plan=null,duman=[],dumanT=0,teslim=null;
const yumusak=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// Vagon i, t aninda (ms) tam onde olsun diye trenin hizini yumusakca ayarlar.
function hizala(i,t1,tur=0){const t0=Date.now(),s=(t1-t0)/1000;if(s<=0)return;const f0=trenF,hedef=Math.PI/2+i*ARA;let ek=(hedef-f0-HIZ*s)%TAU;if(ek<0)ek+=TAU;plan={t0,t1,f0,ek:ek+tur*TAU}}
function trenYurut(now){if(plan){const u=(now-plan.t0)/(plan.t1-plan.t0);trenF=plan.f0+HIZ*(now-plan.t0)/1000+plan.ek*yumusak(u);if(u>=1)plan=null}else trenF+=HIZ*Math.min(.2,Math.max(0,(now-trenT)/1000));trenT=now}
function parca(g,f,kx){const p=yolYeri(f),S=Math.sin(f),C=Math.cos(f),P=(a,b,h)=>[p.x+p.s*(a*S-b*C),p.y+p.s*((a*C+b*S)*YOL.z-h)];
 const yuz=(q,renk,golge)=>{g.beginPath();for(const[X,Y]of q)g.lineTo(X,Y);g.closePath();g.fillStyle=renk;g.fill();g.strokeStyle=renk;g.lineWidth=.4;g.stroke();if(golge){g.fillStyle=golge;g.fill()}};
 const kutu=(a0,a1,w,h0,h1,renk)=>{const b=S>=0?w:-w,a=C>=0?a1:a0;yuz([P(a,-w,h0),P(a,w,h0),P(a,w,h1),P(a,-w,h1)],renk,'rgba(0,0,20,.22)');yuz([P(a0,b,h0),P(a1,b,h0),P(a1,b,h1),P(a0,b,h1)],renk,S<0?'rgba(0,0,20,.18)':0);yuz([P(a0,-w,h1),P(a1,-w,h1),P(a1,w,h1),P(a0,w,h1)],renk,'rgba(255,255,255,.28)')};
 const teker=(a,rr,w)=>{const[X,Y]=P(a,S>=0?w:-w,rr),k=Math.max(.18,Math.abs(S))*p.s;g.fillStyle='#22262f';g.beginPath();g.ellipse(X,Y,rr*k,rr*p.s,0,0,TAU);g.fill();g.fillStyle='#e9bd4c';g.beginPath();g.ellipse(X,Y,rr*.5*k,rr*.5*p.s,0,0,TAU);g.fill();g.strokeStyle='#22262f';g.lineWidth=.7;const u=f*22;g.beginPath();g.moveTo(X-Math.cos(u)*rr*.5*k,Y-Math.sin(u)*rr*.5*p.s);g.lineTo(X+Math.cos(u)*rr*.5*k,Y+Math.sin(u)*rr*.5*p.s);g.stroke()};
 return{p,S,C,P,yuz,kutu,teker}}
function paket3b(q,h,k,r=6){q.kutu(-r,r,r*.8,h,h+r*1.7,KUTU[k]||KUTU[0]);const b=k==1?'#d23440':'#fff3d0';q.kutu(-1.3,1.3,r*.8+.15,h,h+r*1.7+.15,b);return q.P(0,0,h+r*1.7)}
function fiyonkcik(g,[X,Y],k,s){g.strokeStyle=k==1?'#d23440':'#fff3d0';g.lineWidth=1.7*s;for(const m of[-1,1]){g.beginPath();g.ellipse(X+m*3.4*s,Y-2*s,3.3*s,2*s,m*-.5,0,TAU);g.stroke()}}
const VRENK=['#2f8f57','#2f5fa8','#e2a93a'];
function lokomotif(g,f){const q=parca(g,f),R0='#c8323c',{S,C}=q;g.fillStyle='rgba(40,65,110,.25)';g.beginPath();g.ellipse(q.p.x,q.p.y+1,15*q.p.s*Math.max(.55,Math.abs(S)),4*q.p.s,0,0,TAU);g.fill();
 q.kutu(-13,14,5,3,6.5,'#2a2f3b');
 const kabin=()=>{q.kutu(-13,-3,5.6,6.5,18.5,R0);const b=S>=0?5.7:-5.7;q.yuz([q.P(-10.5,b,11.5),q.P(-5.5,b,11.5),q.P(-5.5,b,16.5),q.P(-10.5,b,16.5)],'#ffe6a0');q.kutu(-14.2,-1.8,6.6,18.5,20.6,'#e9bd4c')};
 const kazan=()=>{q.kutu(-3,12,4.3,6.5,14.5,R0);q.kutu(1.5,3,4.45,6.5,14.7,'#e9bd4c');q.kutu(12,13,3.6,7.2,13.8,'#2a2f3b');q.kutu(6.6,10,1.7,14.5,20,'#2a2f3b');q.kutu(5.9,10.7,2.4,20,22,'#e9bd4c');q.kutu(-.4,2,1.5,14.5,16.6,'#e9bd4c')};
 if(C>=0){kabin();kazan()}else{kazan();kabin()}
 for(const[a,rr]of[[-9,4],[-1,3],[5.5,3],[11,3]])q.teker(a,rr,5.3);
 const far=q.P(13.4,0,11);if(C>-.25){g.fillStyle='#fff6d0';g.beginPath();g.ellipse(far[0],far[1],1.9*q.p.s*Math.max(.35,C),1.9*q.p.s,0,0,TAU);g.fill()}
 g.save();g.globalCompositeOperation='lighter';glow(g,far[0],far[1],13,13,'#ffe08a',.75);g.restore();
 // farin karda actigi isik
 const y=q.P(30,0,0);glow(g,y[0],y[1],8+20*Math.abs(S),6,'#ffe7a0',.5);
 return q.P(8.3,0,22.5)}
function vagon(g,f,i,yuk){const q=parca(g,f),{S}=q;g.fillStyle='rgba(40,65,110,.25)';g.beginPath();g.ellipse(q.p.x,q.p.y+1,13*q.p.s*Math.max(.55,Math.abs(S)),4*q.p.s,0,0,TAU);g.fill();
 g.strokeStyle='#2a2f3b';g.lineWidth=1.3;g.beginPath();g.moveTo(...q.P(10,0,5));g.lineTo(...q.P(17,0,5));g.stroke();
 q.kutu(-11,11,4.6,3,5,'#2a2f3b');q.kutu(-10.5,10.5,5.4,5,11.5,VRENK[i]);const b=S>=0?5.5:-5.5;q.yuz([q.P(-10.5,b,10),q.P(10.5,b,10),q.P(10.5,b,11.5),q.P(-10.5,b,11.5)],i==2?'#c8323c':'#e9bd4c');
 q.teker(-6.5,2.9,5);q.teker(6.5,2.9,5);
 if(yuk!=null)fiyonkcik(g,paket3b(q,10.5,yuk,6.6),yuk,q.p.s);
 else{ // bos vagonda kar yigini ve minik toplar
  const[X,Y]=q.P(0,0,11.5),k=q.p.s*Math.max(.62,Math.abs(S));g.fillStyle='#fff';g.beginPath();g.ellipse(X,Y,9*k,3.6*q.p.s,0,0,TAU);g.fill();for(const[a,h,cc]of[[-5,14,0],[0,15.2,(i+1)%3+1],[5,14,(i+2)%5]]){const[U,V]=q.P(a,0,h-1);g.fillStyle=BC[cc];g.beginPath();g.arc(U,V,2.5*q.p.s,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(U-.8,V-.9,.7*q.p.s,0,TAU);g.fill()}}}
// Rayin karda biraktigi iz: tren gectikten sonra yavasca karla dolar.
function iz(g){const n=110;g.lineCap='butt';for(let j=0;j<n;j++){const f=trenF+.1-j/n*TAU,yas=j/n,A=.1+.9*(1-yas)**1.5,p=yolYeri(f),q=yolYeri(f-TAU/n);
  if(j%2==0){const u=1.045,v=.955;g.strokeStyle=`rgba(120,150,195,${.34*A})`;g.lineWidth=2.1*p.s;g.beginPath();g.moveTo(YOL.x+(p.x-YOL.x)*u,YOL.y+(p.y-YOL.y)*(u+.12));g.lineTo(YOL.x+(p.x-YOL.x)*v,YOL.y+(p.y-YOL.y)*(v-.12));g.stroke()}
  for(const k of[-1,1]){const u=1+k*.03,v=1+k*.115,L=(o,d)=>[YOL.x+(o.x-YOL.x)*u,YOL.y+(o.y-YOL.y)*v+d];g.strokeStyle=`rgba(88,120,172,${.75*A})`;g.lineWidth=1.7*p.s;g.beginPath();g.moveTo(...L(p,0));g.lineTo(...L(q,0));g.stroke();g.strokeStyle=`rgba(255,255,255,${.9*A})`;g.lineWidth=.8*p.s;g.beginPath();g.moveTo(...L(p,1.3));g.lineTo(...L(q,1.3));g.stroke()}}}
function trenCiz(g,on,now){ // on: agacin onundeki yari
 const l=[0,1,2,3].map(i=>({i,f:trenF-i*ARA})).filter(o=>Math.sin(o.f)>=0==on).sort((a,b)=>Math.sin(a.f)-Math.sin(b.f));
 for(const o of l){if(o.i==0){const b=lokomotif(g,o.f);if(now-dumanT>300&&!sakin){dumanT=now;duman.push({x:b[0],y:b[1],t:now,on,s:R(.8,1.25)});if(duman.length>14)duman.shift()}}
  else{const k=teslim&&now>=teslim.in[o.i-1]&&now<teslim.bit?teslim.renk[o.i-1]:null;vagon(g,o.f,o.i-1,k)}}
 for(const d of duman){const u=(now-d.t)/2600;if(u>=1||d.on!=on)continue;g.fillStyle=`rgba(255,255,255,${.62*(1-u)**1.4})`;g.beginPath();g.arc(d.x-u*7+Math.sin(u*5+d.t)*1.5,d.y-u*24,(2+u*7)*d.s,0,TAU);g.fill()}}
const BC=['#d8343f','#e8b63e','#3d78c9','#eef2f7','#2f9e5b','#8c4fc0','#f08bb4','#c98a4b'],BN=['Kırmızı','Altın','Mavi','Beyaz','Yeşil','Mor','Pembe','Bakır'];
const KINDS={top:'Top',cizgili:'Çizgili top',damla:'Damla',sarkit:'Buz sarkıtı',can:'Çan',fiyonk:'Fiyonk',baston:'Baston',kurabiye:'Kurabiye',kalp:'Kalp',yildiz:'Yıldız',kar:'Kar tanesi',ev:'Minik ev',geyik:'Geyik'};
const DOKU={parlak:'Parlak',sim:'Simli',cam:'Cam',mat:'Mat'};const doku=new Map();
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
function shade(g,X,Y,r){if(govdeDuz)return;const q=g.createRadialGradient(X-r*.35,Y-r*.4,.5,X,Y,r*1.1);q.addColorStop(0,'rgba(255,255,255,.7)');q.addColorStop(.35,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,.32)');g.fillStyle=q;g.fill()}
// Sus once bir kez dokusuyla ayri tuvale cizilir, sonra her karede o resim basilir.
let govdeDuz=false;
function tohumlu(n){let q=n*7919%2147483647||1;return()=>(q=q*16807%2147483647)/2147483647}
function orn(g,o){const m=g.getTransform(),S=Math.max(.5,Math.hypot(m.a,m.b)),d=DOKU[o.d]?o.d:'parlak',key=[o.k,o.c,d,o.r.toFixed(1),S.toFixed(2)].join(),R0=o.r*2.1;let q=doku.get(key);
 if(!q){if(doku.size>160)doku.clear();q=document.createElement('canvas');q.width=q.height=Math.ceil(R0*2*S);const h=q.getContext('2d');h.scale(S,S);h.translate(R0,R0);dokula(h,o,d);doku.set(key,q)}
 g.drawImage(q,o.x-R0,o.y-R0,R0*2,R0*2)}
function dokula(h,o,d){const r=o.r,u={...o,x:0,y:0},B=r*2.1;
 govdeDuz=true;ornTemel(h,u);govdeDuz=false;h.globalCompositeOperation='source-atop';
 const rad=(x0,y0,r0,x1,y1,r1,st)=>{const q=h.createRadialGradient(x0,y0,r0,x1,y1,r1);for(const[p,k]of st)q.addColorStop(p,k);h.fillStyle=q;h.fillRect(-B,-B,B*2,B*2)};
 if(d=='mat'){rad(-r*.3,-r*.35,0,0,0,r*1.5,[[0,'rgba(255,255,255,.2)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.3)']]);h.globalCompositeOperation='source-over';return}
 if(d=='sim'){const q=tohumlu(o.c*31+o.k.length*7+3),n=Math.round((90+r*r*3)*(['kurabiye','geyik','ev'].includes(o.k)?.4:1));rad(-r*.3,-r*.35,0,0,0,r*1.55,[[0,'rgba(255,255,255,.22)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.42)']]);
  for(let i=0;i<n;i++){const z=r*.045+q()*r*.075,p=q();h.fillStyle=p<.3?'rgba(0,0,0,.3)':p<.62?'rgba(255,255,255,.35)':p<.86?'rgba(255,255,255,.7)':'#fff';h.save();h.translate((q()*2-1)*r*1.5,(q()*2-1)*r*1.6);h.rotate(q()*3);h.fillRect(-z/2,-z/2,z,z);h.restore()}h.globalCompositeOperation='source-over';return}
 if(d=='cam'){h.globalCompositeOperation='destination-out';rad(0,0,0,0,0,r*1.35,['kurabiye','geyik','ev'].includes(o.k)?[[0,'rgba(0,0,0,.14)'],[1,'rgba(0,0,0,0)']]:[[0,'rgba(0,0,0,.44)'],[.55,'rgba(0,0,0,.34)'],[.8,'rgba(0,0,0,.08)'],[1,'rgba(0,0,0,0)']]);h.globalCompositeOperation='source-atop';rad(r*.3,r*.45,0,r*.2,r*.35,r*.85,[[0,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']])}
 else{ // parlak: ayna gibi ufuk cizgisi, altta kardan yansiyan acik kenar
  const l=h.createLinearGradient(0,-r*1.2,0,r*1.2);for(const[p,k]of[[0,'rgba(255,255,255,.5)'],[.34,'rgba(255,255,255,.1)'],[.5,'rgba(0,0,0,.04)'],[.56,'rgba(0,0,0,.42)'],[.74,'rgba(0,0,0,.14)'],[.9,'rgba(255,255,255,.3)'],[1,'rgba(255,255,255,.42)']])l.addColorStop(p,k);h.fillStyle=l;h.fillRect(-B,-B,B*2,B*2);rad(0,0,r*.72,0,0,r*1.25,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']])}
 // keskin parlama
 h.save();h.translate(-r*.36,-r*.42);h.rotate(-.7);h.scale(1,.55);rad(0,0,0,0,0,r*.46,[[0,'#fff'],[.4,'rgba(255,255,255,.92)'],[1,'rgba(255,255,255,0)']]);h.restore();
 h.fillStyle='rgba(255,255,255,.85)';h.beginPath();h.arc(r*.42,r*.5,r*.1,0,TAU);h.fill();h.globalCompositeOperation='source-over'}
// Yakindaki ampuller susun ustunde renkli yansir, arada bir parlama gecer.
const YAN={parlak:.95,sim:.5,cam:.8,mat:.12};
function ornIsik(g,o,i,t,LC,v){const d=DOKU[o.d]?o.d:'parlak',r=o.r;g.save();g.globalCompositeOperation='lighter';
 for(const[X,Y,j,k]of bulbs){const dx=X-o.x,dy=Y-o.y,m=Math.hypot(dx,dy);if(m>46||m<1)continue;const l=Math.max(0,lum(j,k,t))*(1-m/46)*YAN[d]*Math.min(1.3,v);if(l>.03){const q=Math.min(.62*r,m*.5);glow(g,o.x+dx/m*q,o.y+dy/m*q,r*.62,r*.62,LC[j%LC.length],l)}}
 if(d!='mat'&&!sakin){const u=(t*.17+i*.618)%1,b=u<.09?Math.sin(u/.09*Math.PI):0;if(b>.02){const X=o.x-r*.36,Y=o.y-r*.42,L=r*1.25*b;glow(g,X,Y,L,r*.13,'#ffffff',b);glow(g,X,Y,r*.13,L,'#ffffff',b);glow(g,X,Y,r*.6,r*.6,'#ffffff',b*.7)}
  if(d=='sim')for(let j=0;j<9;j++){const q=tohumlu(i*13+j+1),a=q()*TAU,z=Math.sqrt(q())*r*.85,c1=Math.cos(t*(.8+q())+q()*TAU);if(c1<.86)continue;const b2=(c1-.86)/.14,X=o.x+Math.cos(a)*z,Y=o.y+Math.sin(a)*z;glow(g,X,Y,r*.34,r*.34,'#ffffff',b2*.9);if(j<3){glow(g,X,Y,r*.8*b2,r*.08,'#ffffff',b2);glow(g,X,Y,r*.08,r*.8*b2,'#ffffff',b2)}}}
 g.restore()}
function ornTemel(g,o){const{k,x:X,y:Y,r}=o,col=BC[o.c]||BC[0];g.save();
 if(k=='top'){hook(g,X,Y,r);g.fillStyle=col;g.beginPath();g.arc(X,Y,r,0,6.3);g.fill();shade(g,X,Y,r)}
 else if(k=='cizgili'){hook(g,X,Y,r);g.fillStyle=col;g.beginPath();g.arc(X,Y,r,0,6.3);g.fill();g.save();g.clip();g.fillStyle=o.c==3?'#d8343f':'#fff';for(const e of[-.52,.02,.56]){g.beginPath();g.ellipse(X,Y+e*r-r*.1,r*1.1,r*.26,0,0,Math.PI);g.ellipse(X,Y+e*r-r*.1+r*.2,r*1.1,r*.26,0,Math.PI,0,true);g.fill()}g.restore()}
 else if(k=='damla'){hook(g,X,Y,r);g.fillStyle=col;g.beginPath();g.moveTo(X,Y-r*1.02);g.bezierCurveTo(X+r*1.35,Y-r*.75,X+r*.75,Y+r*.55,X,Y+r*1.75);g.bezierCurveTo(X-r*.75,Y+r*.55,X-r*1.35,Y-r*.75,X,Y-r*1.02);g.fill();g.strokeStyle='#f6d27a';g.lineWidth=r*.13;g.beginPath();g.ellipse(X,Y-r*.12,r*.8,r*.2,0,.1,3.04);g.stroke()}
 else if(k=='sarkit'){g.fillStyle='#c9a24a';g.fillRect(X-r*.22,Y-r*1.5,r*.44,r*.4);g.fillStyle=o.c==3?'#d6efff':col;g.beginPath();g.moveTo(X-r*.5,Y-r*1.12);g.lineTo(X+r*.5,Y-r*1.12);for(const[a,b]of[[.36,-.5],[.42,-.38],[.26,.25],[.31,.36],[.13,1]])g.lineTo(X+a*r,Y+b*r);g.lineTo(X,Y+r*1.95);for(const[a,b]of[[.13,1],[.31,.36],[.26,.25],[.42,-.38],[.36,-.5]])g.lineTo(X-a*r,Y+b*r);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(X-r*.24,Y-r);g.lineTo(X-r*.04,Y-r);g.lineTo(X,Y+r*1.5);g.fill()}
 else if(k=='ev'){g.fillStyle='#b8733a';g.fillRect(X-r*.78,Y-r*.25,r*1.56,r*1.2);g.fillStyle='#8a4f24';g.fillRect(X+r*.32,Y-r*1.15,r*.28,r*.6);g.fillStyle=col;g.beginPath();g.moveTo(X-r*1.12,Y-r*.18);g.lineTo(X,Y-r*1.25);g.lineTo(X+r*1.12,Y-r*.18);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=r*.2;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(X-r*1.05,Y-r*.18);g.lineTo(X,Y-r*1.18);g.lineTo(X+r*1.05,Y-r*.18);g.stroke();g.fillStyle='#ffe08a';for(const m of[-1,1])g.fillRect(X+m*r*.48-r*.17,Y+r*.05,r*.34,r*.34);g.fillStyle='#6b3d1c';g.beginPath();g.roundRect(X-r*.18,Y+r*.35,r*.36,r*.6,[r*.18,r*.18,0,0]);g.fill();g.fillStyle='#fff';g.fillRect(X-r*.9,Y+r*.88,r*1.8,r*.2)}
 else if(k=='geyik'){g.strokeStyle='#7a4a24';g.lineWidth=r*.17;g.lineCap='round';for(const m of[-1,1]){g.beginPath();g.moveTo(X+m*r*.3,Y-r*.5);g.quadraticCurveTo(X+m*r*.55,Y-r*1.05,X+m*r*.95,Y-r*1.3);g.moveTo(X+m*r*.52,Y-r*.92);g.lineTo(X+m*r*.42,Y-r*1.4);g.moveTo(X+m*r*.74,Y-r*1.14);g.lineTo(X+m*r*1.12,Y-r*.88);g.stroke();g.fillStyle='#a8703f';g.beginPath();g.ellipse(X+m*r*.78,Y-r*.28,r*.34,r*.17,m*.35,0,6.3);g.fill()}g.fillStyle='#b8804c';g.beginPath();g.ellipse(X,Y+r*.1,r*.62,r*.85,0,0,6.3);g.fill();g.fillStyle='#e0b98c';g.beginPath();g.ellipse(X,Y+r*.55,r*.45,r*.38,0,0,6.3);g.fill();g.fillStyle='#2a1a10';for(const m of[-1,1]){g.beginPath();g.arc(X+m*r*.24,Y-r*.05,r*.1,0,6.3);g.fill()}g.fillStyle=col;g.beginPath();g.arc(X,Y+r*.42,r*.21,0,6.3);g.fill();g.fillStyle='#d8343f';g.fillRect(X-r*.45,Y+r*.86,r*.9,r*.2)}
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
function garland(g){const G=GAR[st.gar],col=G&&G[1];if(!col)return;for(let k=0;k<5;k++){const y0=top0+(bot-top0)*(.17+k*.158),h=half(Math.min(bot-8,y0))*.74,y=u=>y0+(k%2?-u:u)*8+(1-u*u)*12;
 if(st.gar=='inci'||st.gar=='altininci'){const n=Math.round(h/3);for(let i=0;i<=n;i++){const u=i/n*2-1,X=cx+u*h,Y=y(u);g.fillStyle=col;g.beginPath();g.arc(X,Y,2.1,0,6.3);g.fill();g.fillStyle='rgba(90,70,40,.32)';g.beginPath();g.arc(X+.5,Y+.7,1.1,0,6.3);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(X-.7,Y-.8,.55,0,6.3);g.fill()}continue}
 for(const[w,cl,d]of[[5,'rgba(0,0,0,.25)',1.5],[4.4,col,0],[1.2,`rgba(255,255,255,${G[2]?.2:.45})`,-1]]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let u=-1;u<=1.001;u+=.05)g.lineTo(cx+u*h,y(u)+d);g.stroke()}
 if(G[2]){const n=Math.round(h*7);for(let i=0;i<n;i++){const u=R(-1,1),X=cx+u*h,Y=y(u)+R(-2.1,2.1),z=R(.4,.95),q=G[2][Math.floor(rnd()*3)];g.globalAlpha=rnd()<.3?.95:.45;g.fillStyle=rnd()<.22?'rgba(0,0,0,.35)':q;g.fillRect(X-z/2,Y-z/2,z,z);if(i%4==0)pulEkle(X,Y,R(.6,1.05),q)}g.globalAlpha=1}}}
// Parildayan pullar: isik yavasca gezinir, denk gelen pul kisa bir an parlar; en parlaklari dort kollu yildiz verir.
const sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sim(g,t){if(!pul.length)return;if(sakin)t=0;g.save();g.globalCompositeOperation='lighter';
 for(const[X,Y,r,q,f,w,p]of pul){const c1=Math.cos(t*w*.9+f+X*.018-Y*.012);if(c1<.92)continue;const b=((c1-.92)/.08)**1.7;
  g.globalAlpha=b;g.fillStyle=q;g.fillRect(X-r*.6,Y-r*.6,r*1.2,r*1.2);
  if(p<.3){glow(g,X,Y,r*4,r*4,q,b*.55);if(p<.07&&b>.25){const L=(4+p*50)*b;glow(g,X,Y,L,.75,'#ffffff',b);glow(g,X,Y,.75,L,'#ffffff',b)}}}
 g.restore()}
// yumusak isik lekesi (renk basina bir kez cizilir)
const spr={};function glow(g,X,Y,rx,ry,col,a,soft){if(a<=.01)return;const key=col+(soft?'s':'');let q=spr[key];if(!q){q=spr[key]=document.createElement('canvas');q.width=q.height=128;const h=q.getContext('2d'),d=h.createRadialGradient(64,64,0,64,64,64);for(const[p,o]of soft?[[0,1],[.2,.9],[.4,.66],[.6,.36],[.8,.11],[.92,.025],[1,0]]:[[0,1],[.12,.72],[.3,.32],[.55,.11],[.8,.025],[1,0]])d.addColorStop(p,col+Math.round(o*255).toString(16).padStart(2,'0'));h.fillStyle=d;h.fillRect(0,0,128,128)}
 g.globalAlpha=Math.min(1,a);g.drawImage(q,X-rx,Y-ry,rx*2,ry*2);g.globalAlpha=1}
function size(){const d=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const m=EDIT?.94:1;K=Math.min(w/VW,h/VH)*d*m;c.width=w*d;c.height=h*d;OX=(c.width-W*K)/2;OY=(c.height-VH*K)/2;build()}
let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(size,c.width==300?0:90)}).observe(c);size();
let sel=null,isaret=null;
const temel=()=>st.tree+'|'+st.gar;
// Baskasindan gelen ayar bilinmiyorsa (daha yeni surum) hazir olan kullanilir.
const LISTE={tree:TREES,gar:GAR,lights:LIGHTS,top:TOPS,glow:GLOW};
const yukle=n=>{const old=temel(),h0=hazir();st=Object.assign(hazir(),n);for(const k in LISTE)if(!Object.hasOwn(LISTE[k],st[k]))st[k]=h0[k];if(temel()!=old)build()};
let last=0;function tick(ms){requestAnimationFrame(tick);if(ms-last<40||!c.clientWidth||!T)return;last=ms;const t=ms/1000;
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);const LC=(LIGHTS[st.lights]||LIGHTS.renkli)[1],v=GV[st.glow]||1,az=T[6]?.42:T[3]>25?.5:1; // acik ve simli agacta ampul isigi rengi yikamasin
 let av=0;for(const b of bulbs)av+=Math.max(0,lum(b[2],b[3],t));av/=bulbs.length;const aura=LC.length==5?'#ffcf80':LC[0];
 x.translate(OX,OY);x.scale(K,K);if(mode!=3)glow(x,cx,240,160,200,aura,Math.min(.8,(.25+.6*av)*.75*v),1);
 const now=Date.now();if(tren&&!sakin)trenYurut(now);else trenT=now;
 x.setTransform(1,0,0,1,0,0);x.drawImage(zemin,0,0);x.translate(OX,OY);x.scale(K,K);
 if(tren){iz(x);trenCiz(x,false,now)}
 x.setTransform(1,0,0,1,0,0);x.drawImage(tree,0,0);x.translate(OX,OY);x.scale(K,K);
 // karin ustune vuran isik
 for(let i=0;i<5;i++)glow(x,60+i*50,428,52,13,LC[i%LC.length],av*.38*v);
 sim(x,t);
 for(const[X,Y,i,k]of bulbs){const l=Math.max(0,lum(i,k,t)),col=LC[i%LC.length];
  x.globalAlpha=.35+.65*l;x.fillStyle=col;x.beginPath();x.arc(X,Y,2.5,0,6.3);x.fill();x.globalAlpha=l;x.fillStyle='#fff';x.beginPath();x.arc(X,Y,1.1,0,6.3);x.fill();x.globalAlpha=1
  if(l>.03){x.globalCompositeOperation='lighter';glow(x,X,Y,19,19,col,l*.85*v*az);glow(x,X,Y,7,7,col,l*.8*v*(az+1)/2);x.globalCompositeOperation='source-over'}}
 for(const o of st.items)orn(x,o);for(const o of gelen)orn(x,o);
 // suslerin ustunde yakindaki ampullerin yansimasi
 x.globalCompositeOperation='lighter';for(const[X,Y,i,k]of bulbs)glow(x,X,Y,15,15,LC[i%LC.length],Math.max(0,lum(i,k,t))*.28*v*az);x.globalCompositeOperation='source-over';
[...st.items,...gelen].forEach((o,i)=>ornIsik(x,o,i,t,LC,v));
 topper(x,t);
 kutular.forEach((q,i)=>{const[X,Y]=yer(i),hop=q.kilit?0:Math.max(0,Math.sin(t*2.2+i*1.1))**6*5;glow(x,X+11,Y+6,24,22,q.kilit?'#bfe4ff':'#ffd873',.55);x.save();x.translate(0,-hop);x.lineWidth=1.15;gift(x,X,Y,23,18,KUTU[q.c]||KUTU[0],q.c==1?'#d23440':'#fff3d0');if(q.kilit){x.fillStyle='#1b2d4a';x.beginPath();x.arc(X+11.5,Y+9.5,6,0,6.3);x.fill();x.strokeStyle=x.fillStyle='#fff';x.lineWidth=1.2;x.beginPath();x.arc(X+11.5,Y+8,2,Math.PI,0);x.stroke();x.fillRect(X+8.8,Y+8,5.4,4.3)}x.restore()});
 if(teslim)indir(x,now);
 if(tren)trenCiz(x,true,now);
 if(ustunde){x.font='600 11px -apple-system,"Segoe UI",system-ui,sans-serif';const w=Math.min(x.measureText(ustunde.yazi).width,250)+16,X=Math.max(4,Math.min(W-w-4,ustunde.x-w/2)),Y=Math.max(4,ustunde.y-38);x.fillStyle='rgba(16,26,46,.92)';x.beginPath();x.roundRect(X,Y,w,22,7);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='left';x.fillText(ustunde.yazi,X+8,Y+11.5,250)}
 if(sel){x.strokeStyle='#fff';x.lineWidth=1.2;x.setLineDash([3,3]);x.beginPath();x.arc(sel.x,sel.y,sel.r*1.7,0,6.3);x.stroke();x.setLineDash([])}
 if(isaret){x.strokeStyle='#fff';x.lineWidth=1.3;x.setLineDash([4,3]);x.lineDashOffset=-t*5;x.beginPath();x.arc(isaret.x,isaret.y,isaret.r*1.75,0,6.3);x.stroke();x.setLineDash([])}}
requestAnimationFrame(tick);
// Noel Baba'nin biraktigi kutular: vagona duser, bir tur atar, sonra agacin altina ziplar.
// v: { renk:[...], yuva:[...], in:[ms...], bit } ; ziplama 700 ms surer.
function teslimAl(v){teslim=v;if(tren)hizala(2,v.in[Math.min(1,v.in.length-1)])}
function indir(g,now){if(now>teslim.bit+800){teslim=null;return}
 if(tren&&!plan&&now>teslim.in[teslim.in.length-1]&&now<teslim.bit-3000&&!teslim.tur){teslim.tur=true;hizala(2,teslim.bit)}
 if(!tren||now<teslim.bit)return;
 teslim.renk.forEach((k,i)=>{const u=Math.min(1,(now-teslim.bit)/650),p=yolYeri(trenF-(i+1)*ARA),[X,Y]=yer(teslim.yuva[i]??0);g.lineWidth=1.15;gift(g,p.x-11+(X-p.x+11)*u,p.y-30+(Y-p.y+30)*u-Math.sin(u*Math.PI)*34,23,18,KUTU[k]||KUTU[0],k==1?'#d23440':'#fff3d0')})}

 const pos=e=>{const b=c.getBoundingClientRect(),d=c.width/b.width;return[((e.clientX-b.left)*d-OX)/K,((e.clientY-b.top)*d-OY)/K]};
 const okPos=(X,Y)=>Y>top0-4&&Y<bot+8&&Math.abs(X-cx)<half(Math.min(bot-8,Math.max(top0,Y)))+8;
if(opts.panel){
 const P=opts.panel,SZ={6:'Küçük',8.5:'Orta',12:'Büyük'};
 let cur={k:'top',c:0,r:8.5,d:'parlak'},undo=[];
 const snap=()=>{undo.push(JSON.stringify(st));if(undo.length>60)undo.shift()};
 const save=()=>{const j=JSON.stringify(st);opts.kaydet(JSON.parse(j));ui()};
 const row=(title,id)=>{const h=document.createElement('h2');h.textContent=title;const d=document.createElement('div');d.className='row';d.id=id;P.append(h,d);return d};
 const btn=(d,txt,fn,on)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=fn;b.on=on;d.append(b);return b};
 const tools=row('Süs seç, ağaca tıkla','tools');tools.className='sus';
 for(const k in KINDS){const b=btn(tools,'',()=>{cur.k=k;sel=null;ui()},()=>!sel&&cur.k==k),v=document.createElement('canvas');v.width=v.height=80;b.append(v,KINDS[k]);b.v=v;b.k=k}
 const cols=row('Renk','cols');BC.forEach((q,i)=>{const b=btn(cols,'',()=>{if(sel){snap();sel.c=i;save()}else{cur.c=i;ui()}},()=>(sel||cur).c==i);b.className='sw';b.style.background=q;b.title=BN[i];b.setAttribute('aria-label',BN[i])});
 const dks=row('Süs dokusu','dks');for(const z in DOKU)btn(dks,DOKU[z],()=>{if(sel){snap();sel.d=z;save()}else{cur.d=z;ui()}},()=>((sel||cur).d||'parlak')==z);
 btn(dks,'Hepsine uygula',()=>{snap();const z=(sel||cur).d||'parlak';for(const o of st.items)o.d=z;save()});
 const szs=row('Süs boyutu','szs');for(const z of Object.keys(SZ).sort((a,b)=>a-b))btn(szs,SZ[z],()=>{if(sel){snap();sel.r=+z;save()}else{cur.r=+z;ui()}},()=>Math.abs((sel||cur).r-z)<.01);
 const msg=document.createElement('p');msg.id='msg';P.append(msg);
 const set=(key,v)=>{snap();st[key]=v;if(key=='tree'||key=='gar')build();save()};
 const opt=(title,key,o,sec,ren)=>{const d=row(title,key+(sec==1?'sim':''));for(const v in o){const isSim=v.startsWith('sim');if(sec!=null&&isSim!=(sec==1))continue;const b=btn(d,Array.isArray(o[v])?o[v][0]:o[v],()=>set(key,v),()=>st[key]==v),q=ren&&o[v][ren];if(q){const n=document.createElement('i');n.className='nokta'+(isSim?' simli':'');n.style.backgroundColor=q;b.prepend(n)}}};
 opt('Ağaç rengi','tree',TREES,0,5);opt('Simli ağaç','tree',TREES,1,5);opt('Şerit','gar',GAR,0,1);opt('Simli şerit','gar',GAR,1,1);opt('Tepe','top',TOPS);opt('Işık rengi','lights',LIGHTS);opt('Parıltı','glow',GLOW);
 const act=row('Düzenle','act');
 const del=()=>{if(!sel)return;snap();st.items=st.items.filter(o=>o!=sel);sel=null;save()};
 const back=()=>{if(!undo.length)return;const o=temel();st=JSON.parse(undo.pop());sel=null;if(o!=temel())build();save()};
 const bDel=btn(act,'Seçili süsü sil',del),bUndo=btn(act,'Geri al',back);
 btn(act,'Süsleri temizle',()=>{snap();st.items=[];sel=null;save()});
 btn(act,'Hazır süsleme',()=>{snap();const o=temel();st=hazir();sel=null;if(o!=temel())build();save()});
 function ui(){for(const b of P.querySelectorAll('button'))if(b.on)b.setAttribute('aria-pressed',b.on());
  for(const b of tools.children){const g=b.v.getContext('2d');g.clearRect(0,0,80,80);orn(g,{k:b.k,c:cur.c,d:cur.d,x:40,y:42,r:20})}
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
 return{pos,okPos,yukle,hazir,KINDS,DOKU,yolYeri,yer,ARA,HIZ,teslimAl,trenAyar(v){tren=!!v},glow,BC,BN,KUTU,orn,gift,
  mod(){mode=(mode+1)%4;return mode},modAyar(m){mode=m||0},
  gelenler(l){gelen=l.map(icerde)},
  hediyeler(l){kutular=l.slice(0,8)},
  bul(X,Y){const i=kutular.findIndex((q,i)=>{const[a,b]=yer(i);return X>a-2&&X<a+25&&Y>b-8&&Y<b+20});if(i>=0)return{tur:'kutu',o:kutular[i],x:yer(i)[0]+11,y:yer(i)[1]};
   const o=[...gelen].reverse().find(o=>Math.hypot(o.x-X,o.y-Y)<o.r*1.4);return o?{tur:'sus',o,x:o.x,y:o.y}:null},
  isaretle(o){isaret=o},
  etiket(e){ustunde=e}}
}
