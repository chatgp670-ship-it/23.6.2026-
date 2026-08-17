const screens = [...document.querySelectorAll(".screen")];
const dots = [...document.querySelectorAll(".dot")];
const current = document.getElementById("current");
const nextBtn = document.getElementById("next");
const prevBtn = document.getElementById("prev");
const music = document.getElementById("music");
const enterBtn = document.querySelector(".enter-btn");

let index = 0;
let audioUnlocked = false;

function updateUI() {
  screens.forEach((screen, i) => screen.classList.toggle("active", i === index));
  dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  current.textContent = String(index + 1).padStart(2, "0");

  if (index === 3) {
    startMusic();
  }
}

function startMusic() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  music.volume = 0;
  const play = music.play();
  if (play && typeof play.then === "function") {
    play.then(() => {
      let v = 0;
      const fade = setInterval(() => {
        v += 0.025;
        music.volume = Math.min(v, 0.42);
        if (v >= 0.42) clearInterval(fade);
      }, 90);
    }).catch(() => {
      audioUnlocked = false;
    });
  }
}

function goTo(target) {
  const next = Math.max(0, Math.min(screens.length - 1, target));
  if (next === index) return;
  index = next;
  updateUI();
}

nextBtn.addEventListener("click", () => goTo(index + 1));
prevBtn.addEventListener("click", () => goTo(index - 1));
enterBtn.addEventListener("click", () => goTo(1));
dots.forEach(dot => dot.addEventListener("click", () => goTo(Number(dot.dataset.go))));

document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") goTo(index + 1);
  if (e.key === "ArrowLeft") goTo(index - 1);
});

// The page is intentionally a four-screen experience: no vertical scrolling.
let wheelLock = false;
window.addEventListener("wheel", e => {
  e.preventDefault();
  if (wheelLock) return;
  wheelLock = true;
  goTo(index + (e.deltaY > 0 ? 1 : -1));
  setTimeout(() => wheelLock = false, 900);
}, { passive: false });

let touchStartX = 0;
let touchStartY = 0;

window.addEventListener("touchstart", e => {
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

window.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    goTo(index + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

updateUI();
