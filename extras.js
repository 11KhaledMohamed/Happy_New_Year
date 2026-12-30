function sparkle(x, y, count) {
  const colors = ['#ffd95a', '#ffffff', '#ff6b7a', '#7ee29a'];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.6 + Math.random() * 3;
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.9, color: colors[i % colors.length] });
  }
}

// A tap anywhere makes a little firework; dragging leaves a trail.
document.addEventListener('pointerdown', (event) => sparkle(event.clientX, event.clientY, 30));
document.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || event.buttons) sparkle(event.clientX, event.clientY, 2);
});

// Tapping Santa makes him laugh.
document.querySelectorAll('.santa').forEach((santa) => {
  santa.addEventListener('click', () => {
    const bubble = document.createElement('span');
    bubble.className = 'hoho';
    bubble.textContent = 'هو هو هو! 🎅';
    santa.parentElement.appendChild(bubble);
    window.setTimeout(() => bubble.remove(), 1600);
  });
});

// Happy New Year page: appears as soon as the countdown screen leaves.
const nyScreen = document.getElementById('nyScreen');
const countdown = document.getElementById('countdownScreen');
let nyShow;

function showNewYear() {
  if (!nyScreen.hidden) return;
  nyScreen.hidden = false;
  document.body.classList.add('ny-open');
  if (!calm) nyShow = window.setInterval(burst, 600);
}

document.getElementById('nyContinue').addEventListener('click', () => {
  window.clearInterval(nyShow);
  document.body.classList.remove('ny-open');
  window.scrollTo(0, 0);
  nyScreen.remove();
});

if (countdown.classList.contains('is-leaving')) {
  showNewYear();
} else {
  new MutationObserver((changes, observer) => {
    if (!countdown.classList.contains('is-leaving')) return;
    observer.disconnect();
    showNewYear();
  }).observe(countdown, { attributes: true, attributeFilter: ['class'] });
}

// The sleigh wanders to random spots all over the screen.
const sleigh = document.querySelector('.sleigh');
if (!calm) {
  let x = -sleigh.offsetWidth;
  let y = 60;
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 3;
  let facing = 1;
  let last = performance.now();

  const fly = (now) => {
    const step = Math.min(now - last, 50) * 0.14;
    last = now;
    const dx = targetX - x;
    const dy = targetY - y;
    const distance = Math.hypot(dx, dy);
    if (distance <= step) {
      targetX = Math.random() * Math.max(0, window.innerWidth - sleigh.offsetWidth);
      targetY = 30 + Math.random() * Math.max(0, window.innerHeight - sleigh.offsetHeight - 60);
    } else {
      x += (dx / distance) * step;
      y += (dy / distance) * step;
      if (Math.abs(dx) > 8) facing = dx > 0 ? 1 : -1;
    }
    const tilt = Math.max(-18, Math.min(18, (dy / (Math.abs(dx) + 60)) * 20));
    sleigh.style.transform = `translate(${x}px, ${y}px) scaleX(${facing}) rotate(${tilt}deg)`;
    window.requestAnimationFrame(fly);
  };
  window.requestAnimationFrame(fly);
}
