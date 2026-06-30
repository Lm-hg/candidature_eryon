const lines = [
  "$ ./compat-scan --candidate=modestin.hounga --target=eryon",
  "> chargement du profil candidat...",
  "> analyse des exigences poste...",
  "> 3/3 critères compatibles — voir résultats ci-dessous"
];
const termEl = document.getElementById('terminalLine');
let li = 0, ci = 0;
function typeLine(){
  if(li >= lines.length) return;
  const current = lines[li];
  if(ci <= current.length){
    termEl.innerHTML = current.slice(0, ci) + '<span class="cursor"></span>';
    ci++;
    setTimeout(typeLine, 22);
  } else {
    li++; ci = 0;
    setTimeout(typeLine, 550);
  }
}
typeLine();

// --- Scroll reveal ---
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('in');
      if(e.target.classList.contains('card')){
        const fill = e.target.getAttribute('data-fill');
        const bar = e.target.querySelector('.meter i');
        const pct = e.target.querySelector('.pct');
        setTimeout(()=>{
          bar.style.width = fill + '%';
          let n = 0;
          const step = setInterval(()=>{
            n += 2;
            if(n >= fill){ n = fill; clearInterval(step); }
            pct.textContent = n + '%';
          }, 16);
        }, 150);
      }
      observer.unobserve(e.target);
    }
  });
}, {threshold:0.25});
document.querySelectorAll('.fade-in, .card').forEach(el=>observer.observe(el));

// --- Network canvas background (signature element) ---
const canvas = document.getElementById('net');
const ctx = canvas.getContext('2d');
let w, h, nodes = [];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize(){
  w = canvas.width = canvas.offsetWidth * devicePixelRatio;
  h = canvas.height = canvas.offsetHeight * devicePixelRatio;
}
function initNodes(){
  const count = Math.min(70, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 18000));
  nodes = Array.from({length: count}, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.25 * devicePixelRatio,
    vy: (Math.random() - 0.5) * 0.25 * devicePixelRatio,
    r: Math.random() * 1.6 + 0.6
  }));
}
function draw(){
  ctx.clearRect(0,0,w,h);
  const linkDist = 130 * devicePixelRatio;
  for(let i=0;i<nodes.length;i++){
    const n = nodes[i];
    n.x += n.vx; n.y += n.vy;
    if(n.x < 0 || n.x > w) n.vx *= -1;
    if(n.y < 0 || n.y > h) n.vy *= -1;
    for(let j=i+1;j<nodes.length;j++){
      const m = nodes[j];
      const dx = n.x - m.x, dy = n.y - m.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < linkDist){
        ctx.strokeStyle = `rgba(94,234,212,${(1 - dist/linkDist) * 0.18})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();
      }
    }
  }
  for(const n of nodes){
    ctx.fillStyle = 'rgba(94,234,212,0.55)';
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r * devicePixelRatio, 0, Math.PI*2);
    ctx.fill();
  }
  if(!reduced) requestAnimationFrame(draw);
}
function start(){
  resize(); initNodes(); draw();
}
window.addEventListener('resize', () => { resize(); initNodes(); if(reduced) draw(); });
start();
