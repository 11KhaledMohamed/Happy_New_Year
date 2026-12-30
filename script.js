document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const lightbox = document.getElementById('lightbox');
const lightboxImage = lightbox.querySelector('img');
document.querySelectorAll('.photo-open').forEach((button) => {
  button.addEventListener('click', () => {
    lightboxImage.src = button.querySelector('img').src;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.src = '';
}
lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeLightbox();
});

// Music and invitation entry: the entry-button tap is the user's gesture
// that allows browsers to start audio playback.
const invitationAudio = document.getElementById('backgroundMusic');
const musicButton = document.getElementById('musicToggle');
const musicButtonLabel = musicButton ? musicButton.querySelector('.music-label') : null;
function syncMusicButton(isPlaying) {
  if (!musicButton) return;
  musicButton.classList.toggle('is-playing', isPlaying);
  musicButton.setAttribute('aria-pressed', String(isPlaying));
  musicButton.setAttribute('aria-label', isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
  if (musicButtonLabel) {
    musicButtonLabel.textContent = isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
  }
}

if (invitationAudio) {
  invitationAudio.volume = 0.72;
  invitationAudio.load();
  invitationAudio.addEventListener('error', () => {
    if (musicButtonLabel) musicButtonLabel.textContent = 'ملف الموسيقى مش متاح';
    console.error('Audio file failed to load:', invitationAudio.currentSrc, invitationAudio.error);
  });
  invitationAudio.addEventListener('play', () => syncMusicButton(true));
  invitationAudio.addEventListener('pause', () => syncMusicButton(false));
  invitationAudio.addEventListener('ended', () => syncMusicButton(false));
}

// Countdown: the message opens by itself at midnight on New Year's Eve (Cairo time).
// Add ?test=10 to the link to preview with a 10 second countdown.
const testSeconds = Number(new URLSearchParams(location.search).get('test'));
const openAt = testSeconds > 0
  ? Date.now() + testSeconds * 1000
  : Date.parse('2027-01-01T00:00:00+02:00');

const countdownScreen = document.getElementById('countdownScreen');
const soundButton = document.getElementById('soundButton');
let soundUnlocked = false;
let opened = false;

// Browsers block sound until the visitor taps, so every tap retries until it works.
function unlockSound(event) {
  if (musicButton.contains(event.target)) return;
  if (soundUnlocked && !opened) return;
  if (!invitationAudio.paused || invitationAudio.networkState === invitationAudio.NETWORK_NO_SOURCE) return;
  if (!opened) invitationAudio.muted = true;
  invitationAudio.play().then(() => {
    soundUnlocked = true;
    if (!opened) {
      invitationAudio.pause();
      soundButton.textContent = 'المزيكا جاهزة ✓';
    }
    invitationAudio.muted = false;
    if (opened) stopListening();
  }).catch((error) => {
    invitationAudio.muted = false;
    console.error('Audio could not play:', error);
  });
}
const tapEvents = ['click', 'touchend', 'keydown'];
tapEvents.forEach((name) => document.addEventListener(name, unlockSound));
function stopListening() {
  tapEvents.forEach((name) => document.removeEventListener(name, unlockSound));
}

// Say so on screen if the song file cannot be loaded.
const songSources = invitationAudio.querySelectorAll('source');
songSources[songSources.length - 1].addEventListener('error', () => {
  invitationAudio.pause();
  // Written after the pause event, so the button does not overwrite it.
  window.setTimeout(() => {
    musicButtonLabel.textContent = 'ملف الأغنية مش موجود';
    soundButton.textContent = 'ملف الأغنية مش موجود';
  }, 100);
});

function startMusic() {
  invitationAudio.muted = false;
  invitationAudio.currentTime = 0;
  invitationAudio.play().then(stopListening).catch(() => {
    const missing = invitationAudio.networkState === invitationAudio.NETWORK_NO_SOURCE;
    musicButtonLabel.textContent = missing ? 'ملف الأغنية مش موجود' : 'اضغطي لتشغيل الموسيقى';
  });
}

function openMessage(celebrate) {
  opened = true;
  window.scrollTo(0, 0);
  countdownScreen.classList.add('is-leaving');
  document.body.classList.remove('invitation-locked');
  window.setTimeout(() => countdownScreen.remove(), 800);
  startMusic();
  if (celebrate) launchShow();
}

function tick() {
  const left = Math.max(0, Math.ceil((openAt - Date.now()) / 1000));
  const parts = {
    cdDays: Math.floor(left / 86400),
    cdHours: Math.floor(left / 3600) % 24,
    cdMinutes: Math.floor(left / 60) % 60,
    cdSeconds: left % 60,
  };
  Object.entries(parts).forEach(([id, value]) => {
    document.getElementById(id).textContent = String(value).padStart(2, '0');
  });
  if (left === 0) openMessage(true);
  else window.setTimeout(tick, 250);
}

// Decorations: string lights and fireworks.
const garland = document.getElementById('garland');
for (let i = 0; i < 24; i += 1) {
  const bulb = document.createElement('i');
  bulb.style.setProperty('--i', i);
  garland.appendChild(bulb);
}

const canvas = document.getElementById('fireworks');
const context = canvas.getContext('2d');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let sparks = [];
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function burst() {
  const x = canvas.width * (0.12 + Math.random() * 0.76);
  const y = canvas.height * (0.1 + Math.random() * 0.4);
  const colors = ['#ffd77a', '#fff3c4', '#ff8fab', '#9ecbff'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 46; i += 1) {
    const angle = (Math.PI * 2 * i) / 46;
    const speed = 1 + Math.random() * 2.6;
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
  }
}

const flakes = Array.from({ length: 70 }, () => ({
  x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 0.0006 + Math.random() * 0.0012,
}));

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.globalAlpha = 0.85;
  context.fillStyle = '#fff';
  flakes.forEach((flake) => {
    flake.y = (flake.y + flake.v) % 1;
    const sway = Math.sin(flake.y * 12 + flake.r * 5) * 10;
    context.beginPath();
    context.arc(flake.x * canvas.width + sway, flake.y * canvas.height, flake.r, 0, Math.PI * 2);
    context.fill();
  });
  sparks = sparks.filter((spark) => spark.life > 0);
  sparks.forEach((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.025;
    spark.vx *= 0.985;
    spark.life -= 0.012;
    context.globalAlpha = Math.max(0, spark.life);
    context.fillStyle = spark.color;
    context.beginPath();
    context.arc(spark.x, spark.y, 2.1, 0, Math.PI * 2);
    context.fill();
  });
  window.requestAnimationFrame(draw);
}

function launchShow() {
  if (calm) return;
  for (let i = 0; i < 14; i += 1) window.setTimeout(burst, i * 420);
}

if (!calm) {
  draw();
  window.setInterval(() => { if (!document.hidden) burst(); }, 2600);
}

if (Date.now() >= openAt) openMessage(true);
else tick();

if (musicButton && invitationAudio) {
  musicButton.addEventListener('click', () => {
    if (invitationAudio.paused) {
      const playback = invitationAudio.play();
      if (playback && typeof playback.catch === 'function') {
        playback.catch(() => {
          if (musicButtonLabel) musicButtonLabel.textContent = 'حاولي مرة أخرى';
        });
      }
    } else {
      invitationAudio.pause();
    }
  });
}
