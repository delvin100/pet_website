// id, name, role (as in electron/pets.json), accent colour
const PETS = [
  ['byte', 'Byte', 'Pocket robot coder', '#5ef2df'],
  ['splash', 'Splash', 'Otter sailor', '#64b5ff'],
  ['fang', 'Fang', 'Sleepy wolf swordsman', '#a9b8ff'],
  ['mochi', 'Mochi', 'Round white cat', '#ffb3c7'],
  ['ziggy', 'Ziggy', 'Baby dragon', '#7ee787'],
  ['kofi', 'Kofi', 'Calm capybara', '#e9b77a'],
  ['lulu', 'Lulu', 'Bubbly axolotl', '#ff8fc7'],
  ['rusty', 'Rusty', 'Red panda DJ', '#ff8a5c'],
  ['pip', 'Pip', 'Polite penguin', '#8fd8ff'],
  ['hoot', 'Hoot', 'Night owl', '#ffd166'],
  ['boo', 'Boo', 'Shy little ghost', '#c6a8ff'],
  ['puddle', 'Puddle', 'Rain-loving frog', '#a5e65a'],
];
// frames, fps (as in src/pet/petRegistry.js)
const ANIMS = {
  idle: [5, 5], wave: [4, 8], dance: [6, 7], jump: [5, 9], cheer: [5, 8], love: [4, 6],
};

const $ = (id) => document.getElementById(id);
const sprite = $('sprite');
const bubble = $('bubble');
const picker = $('picker');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let pet = 'byte';
let timer;

// Loops idle; any other animation runs for about three seconds, then returns to idle.
function play(anim) {
  const [frames, fps] = ANIMS[anim];
  let frame = 0;
  clearInterval(timer);
  sprite.style.backgroundImage = `url("assets/${pet}/${anim}.png")`;
  sprite.style.backgroundSize = `calc(56px * var(--s) * ${frames}) 100%`;
  sprite.style.backgroundPosition = '0 0';
  if (still) return;
  const total = Math.max(1, Math.round((fps * 3) / frames)) * frames;
  timer = setInterval(() => {
    frame += 1;
    if (anim !== 'idle' && frame >= total) return play('idle');
    sprite.style.backgroundPosition = `calc(-56px * var(--s) * ${frame % frames}) 0`;
  }, 1000 / fps);
}

function say(text) {
  bubble.textContent = text;
  bubble.classList.remove('pop');
  void bubble.offsetWidth; // restart the animation
  bubble.classList.add('pop');
}

// Fetch a pet's sheets ahead of time so switching animation never flashes blank.
function preload(id) {
  Object.keys(ANIMS).forEach((anim) => { new Image().src = `assets/${id}/${anim}.png`; });
}

function choose(id) {
  const [, name, role, accent] = PETS.find((p) => p[0] === id);
  pet = id;
  preload(id);
  $('petName').textContent = name;
  $('petRole').textContent = role;
  document.documentElement.style.setProperty('--accent', accent);
  [...picker.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  play('wave');
  say(`Hi, I'm ${name}!`);
}

for (const [id, name, role] of PETS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.id = id;
  button.title = `${name}, ${role}`;
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-pressed', String(id === pet));
  button.innerHTML = `<img src="assets/${id}/icon.png" alt="" width="32" height="32">`;
  button.addEventListener('click', () => choose(id));
  picker.append(button);
}

const REACTIONS = [['love', 'Aww, thank you!'], ['jump', 'Boing!'], ['dance', "Let's dance!"], ['cheer', 'Yay!'], ['wave', 'Hello there!']];
let next = 0;
$('pet').addEventListener('click', () => {
  const [anim, text] = REACTIONS[next++ % REACTIONS.length];
  play(anim);
  say(text);
  if (still) return;
  for (let i = 0; i < 4; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart';
    heart.textContent = '♥';
    heart.setAttribute('aria-hidden', 'true');
    heart.style.left = `${35 + Math.random() * 30}%`;
    heart.style.animationDelay = `${i * 90}ms`;
    heart.addEventListener('animationend', () => heart.remove());
    document.querySelector('.stage').append(heart);
  }
});

document.querySelectorAll('.card').forEach((card, i) => {
  card.style.setProperty('--i', i);
  card.addEventListener('pointermove', (e) => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - box.left}px`);
    card.style.setProperty('--y', `${e.clientY - box.top}px`);
  });
});

preload(pet);
play('idle');
