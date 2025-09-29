// --- FRASES ---
const texts = [
  "Te Amo","Amore mio","Mi niña hermosa","Futura esposa mia",
  "Eres mi todo","Eres preciosa","Me encantas","Amor de mi vida","Para Ti","❤️❤️",
];

// --- TUS FOTOS (carpeta images/) ---
const images = [
  "images/1.jpeg","images/2.jpeg","images/3.jpeg",
  "images/4.jpeg","images/5.jpeg","images/6.jpeg","images/7.jpeg",
];
const DUPLICATES = 6;
// ----- Estrellas fugaces -----
const SHOOTING_MAX = 3;        // Máximo simultáneas
const SHOOTING_RATE = 0.006;   // Probabilidad por frame de generar una nueva


// --- CANVAS ---
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
let W = canvas.width = innerWidth;
let H = canvas.height = innerHeight;
addEventListener("resize", () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; });

// --- UTILS ---
const rand = (a,b)=>Math.random()*(b-a)+a;
const TAU = Math.PI*2;

// --- BG STARS ---
class Star{
  constructor(){ this.reset(true); }
  reset(rndY=false){ this.x=rand(0,W); this.y=rndY?rand(0,H):-5; this.z=rand(.2,1.2); this.r=rand(.3,1.8)*this.z; this.a=rand(.2,.9); this.s=rand(.05,.25)*this.z; this.tw=rand(0,TAU); }
  step(dt){ this.y+=this.s*40*dt; this.tw+=dt; if(this.y>H+3) this.reset(false); }
  draw(){ ctx.globalAlpha=this.a*(.6+.4*Math.sin(this.tw*3)); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
}

// --- HEARTS ---
function heartPath(x,y,s,r=0){ ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.scale(s,s); ctx.beginPath(); ctx.moveTo(0,-12); ctx.bezierCurveTo(12,-24,32,-10,0,18); ctx.bezierCurveTo(-32,-10,-12,-24,0,-12); ctx.restore(); }
class Heart{
  constructor(){ this.reset(true); }
  reset(rndY){ this.x=rand(0,W); this.y=rndY?rand(0,H):-20; this.sc=rand(.3,1.2); this.r=rand(0,TAU); this.v=rand(15,45)*this.sc; this.spin=rand(-.4,.4); this.a=rand(.55,.95); }
  step(dt){ this.y+=this.v*dt; this.r+=this.spin*dt; if(this.y>H+30) this.reset(false); }
  draw(){ ctx.save(); ctx.shadowBlur=18; ctx.shadowColor="rgba(255,106,180,.8)"; ctx.fillStyle=`rgba(255,106,180,${this.a})`; heartPath(this.x,this.y,this.sc,this.r); ctx.fill(); ctx.shadowBlur=0; ctx.restore(); }
}

// --- LABELS ---
class Label{
  constructor(){ this.reset(true); }
  reset(rndY){
    this.text = texts[(Math.random()*texts.length)|0];
    this.f    = rand(10, 20);          // antes 12..44 → ahora más pequeña
    this.x    = rand(0, W);
    this.y    = rndY ? rand(0, H) : -10;
    this.z    = rand(.6, 1.2);
    this.v    = rand(12, 28) * this.z;
    this.a    = rand(.6, .95);
  }
  step(dt){
    this.y += this.v * dt;
    if (this.y > H + 20) this.reset(false);
  }
  draw(){
    ctx.save();
    ctx.font = `${this.f}px 'Poppins', ui-rounded, system-ui, -apple-system, Segoe UI, Roboto, sans-serif`;
    ctx.fillStyle = `rgba(255,106,180,${this.a})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = "rgba(255,106,180,.8)";
    ctx.fillText(this.text, this.x, this.y);
    ctx.shadowBlur = 0;
    ctx.restore();
  }
}

// --- PHOTOS ---
class Photo{
  constructor(img){ this.img=img; this.ready=true; this.reset(true); }
  reset(rndY){ this.w=rand(28,50); this.h=this.w; this.x=rand(0,W); this.y=rndY?rand(0,H):-this.h; this.v=rand(16,36); this.a=rand(.8,.95); this.rot=rand(-.15,.15); this.spin=rand(-.1,.1); this.r=6; }
  step(dt){ this.y+=this.v*dt; this.rot+=this.spin*dt; if(this.y>H+this.h) this.reset(false); }
  draw(){
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.rot); ctx.globalAlpha=this.a;
    const w=this.w,h=this.h,r=this.r; ctx.beginPath();
    ctx.moveTo(-w/2+r,-h/2); ctx.arcTo(w/2,-h/2,w/2,h/2,r); ctx.arcTo(w/2,h/2,-w/2,h/2,r);
    ctx.arcTo(-w/2,h/2,-w/2,-h/2,r); ctx.arcTo(-w/2,-h/2,w/2,-h/2,r); ctx.closePath(); ctx.clip();
    ctx.drawImage(this.img,-w/2,-h/2,w,h); ctx.restore();
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.rot); ctx.shadowBlur=12; ctx.shadowColor="rgba(255,106,180,.9)";
    ctx.strokeStyle="rgba(255,106,180,.9)"; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(-w/2+r,-h/2); ctx.arcTo(w/2,-h/2,w/2,h/2,r); ctx.arcTo(w/2,h/2,-w/2,h/2,r);
    ctx.arcTo(-w/2,h/2,-w/2,-h/2,r); ctx.arcTo(-w/2,-h/2,w/2,-h/2,r); ctx.closePath(); ctx.stroke(); ctx.restore();
  }
}

class ShootingStar {
  constructor(){ this.reset(); }

  reset(){
    // Origen: borde superior o izquierdo, para que crucen en diagonal
    const fromTop = Math.random() < 0.5;
    if (fromTop) {
      this.x = rand(-W*0.2, W*0.8);
      this.y = rand(-60, -20);
    } else {
      this.x = rand(-60, -20);
      this.y = rand(-H*0.2, H*0.8);
    }

    // Dirección hacia abajo a la derecha (entre ~10° y ~35°)
    const angle = rand(Math.PI * 0.08, Math.PI * 0.35);
    const speed = rand(500, 900); // px/s

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.len = rand(80, 160);        // longitud de la cola
    this.life = rand(0.6, 1.2);      // duración en segundos
    this.elapsed = 0;
    this.w = rand(1.5, 2.5);         // grosor
    this.dead = false;
  }

  step(dt){
    this.elapsed += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.elapsed > this.life || this.x > W + 120 || this.y > H + 120) {
      this.dead = true;
    }
  }

  draw(){
    const ex = this.x, ey = this.y;
    const vlen = Math.hypot(this.vx, this.vy);
    const sx = ex - (this.vx / vlen) * this.len;
    const sy = ey - (this.vy / vlen) * this.len;

    // Cola con gradiente (blanco → rosa transparente)
    const grad = ctx.createLinearGradient(ex, ey, sx, sy);
    grad.addColorStop(0.00, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.30, "rgba(255,220,245,0.75)");
    grad.addColorStop(1.00, "rgba(255,106,180,0)");

    ctx.save();
    ctx.globalCompositeOperation = "lighter"; // brillo aditivo

    // Cola
    ctx.shadowBlur = 18;
    ctx.shadowColor = "rgba(255,160,220,0.9)";
    ctx.strokeStyle = grad;
    ctx.lineWidth = this.w;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Cabeza brillante
    ctx.shadowBlur = 24;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(ex, ey, this.w * 1.2, 0, TAU);
    ctx.fill();

    ctx.restore();
  }
}


// --- CREATE OBJECTS ---
const stars = Array.from({length:250},()=>new Star());
const hearts = Array.from({length:36},()=>new Heart());
const labels = Array.from({length:44},()=>new Label());
const photos = [];
const shootingStars = [];


// Carga robusta de imágenes locales (sin crossOrigin)
images.forEach(src=>{
  const img = new Image();
  img.onload = () => { for(let i=0;i<DUPLICATES;i++) photos.push(new Photo(img)); };
  img.onerror = () => console.error("No se pudo cargar:", src);
  img.src = src; // relativo a index.html
});

// --- LOOP ---
let last = performance.now();
function loop(now){
  const dt = Math.min(0.033,(now-last)/1000); last=now;
  const g = ctx.createRadialGradient(W/2,H*.2,10,W/2,H*.2,Math.max(W,H));
  g.addColorStop(0,"rgba(13,18,40,.9)"); g.addColorStop(1,"rgba(7,11,26,1)");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  stars.forEach(s=>{s.step(dt); s.draw();});
  if (shootingStars.length < SHOOTING_MAX && Math.random() < SHOOTING_RATE) {
  shootingStars.push(new ShootingStar());
}
for (let i = shootingStars.length - 1; i >= 0; i--) {
  const s = shootingStars[i];
  s.step(dt);
  s.draw();
  if (s.dead) shootingStars.splice(i, 1);
}
  hearts.forEach(h=>{h.step(dt); h.draw();});
  labels.forEach(l=>{l.step(dt); l.draw();});
  photos.forEach(p=>{p.step(dt); p.draw();});
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
