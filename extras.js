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
