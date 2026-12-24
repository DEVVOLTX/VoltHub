/* صفحة كلمات بأنيميشن — الكلمات في مصفوفة lyrics تحت، حط كلامك بين علامتي التنصيص. */

const nameTag = document.getElementById('name');
const screen = document.getElementById('screen');
const emojiLayer = document.getElementById('emojis');

const emojis = ['🎵', '🎶', '💜', '⚡', '🎧', '✨'];

const lyrics = [
  "", "", "", "", "", "",
  "", "", "", "", "", ""
];

const BASE_SPEED = 120;
const LINE_DELAY = 1500;

let line = 0;
let char = 0;

function typeChar() {
  if (char < lyrics[line].length) {
    screen.textContent += lyrics[line][char];
    char++;
    setTimeout(typeChar, lyrics[line].length > 15 ? 160 : BASE_SPEED);
  } else {
    line++;
    char = 0;
    if (line >= lyrics.length) return;
    setTimeout(typeSong, LINE_DELAY);
  }
}

function typeSong() {
  screen.textContent = '';
  typeChar();
}

function spawnEmoji() {
  const e = document.createElement('div');
  e.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  e.style.left = Math.random() * 100 + 'vw';
  e.style.transition = 'transform 7s linear, opacity 7s';
  emojiLayer.appendChild(e);
  setTimeout(() => {
    e.style.transform = 'translateY(-110vh)';
    e.style.opacity = '0';
  }, 100);
  setTimeout(() => { e.remove(); }, 7000);
}

setInterval(spawnEmoji, 700);

setInterval(() => {
  nameTag.style.textShadow = '2px 0 red, -2px 0 cyan';
  setTimeout(() => {
    nameTag.style.textShadow = '0 0 12px #b84dff, 0 0 25px #7a00ff';
  }, 200);
}, 2800);

typeSong();
