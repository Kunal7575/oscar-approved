'use strict';

const chapters = [
  { eyebrow: 'A VERY UNSERIOUS WARNING', before: "You're very ", emphasis: 'naïve.', after: '', lede: 'You clicked a link from a guy on Hinge. Anyone could hack you.', aside: 'Oscar would like a word about your internet decisions.', image: 'oscar.png', alt: 'Oscar, a fluffy dog, tucked into a blanket', caption: 'Oscar. Head of suspicious links.', sticker: 'OSCAR\nAPPROVED ✓', label: 'The background check', next: "I'll take my chances", kind: '' },
  { eyebrow: 'OKAY, HEAR ME OUT', before: "But you're in ", emphasis: 'safe hands.', after: '', lede: "Hi, I'm Kunal. This is my unnecessarily elaborate way of saying hello.", aside: 'Oscar has approved this message. Reluctantly.', image: 'kunal1.png', alt: 'Kunal wearing glasses and a white T-shirt outdoors', caption: 'The guy behind the suspicious link.', sticker: 'DOG\nREFERENCES ✓', label: 'Meet the suspect', next: 'Okay, keep talking', kind: 'portrait' },
  { eyebrow: 'A SMALL CHANGE OF SCENERY', before: 'Do you like ', emphasis: 'travelling?', after: '', lede: 'Because we could do it together.', aside: 'We can start with coffee and work our way up to a boarding pass.', image: 'kunal2.png', alt: 'Kunal looking out of a train window at a snowy city', caption: 'One window seat. One seat for you.', sticker: 'PLUS ONE\nWANTED ♡', label: 'The possible plot', next: 'That sounds tempting', kind: 'travel' },
  { eyebrow: 'WAIT. YOU\'RE STILL HERE?', before: 'Girl. You are ', emphasis: 'still clicking.', after: '', lede: 'Anyone could hack you. And you stayed for the travel proposal?', aside: 'Even this dog is giving you the side-eye.', image: 'dog.png', alt: 'A dog giving a suspicious sideways glance', caption: 'Your unofficial internet safety advisor.', sticker: 'SIDE-EYE\nINTENSIFIES', label: 'The side-eye intermission', next: "I'm committed to the plot", kind: 'meme' },
  { eyebrow: 'SO YOU TRUST ME...', before: 'I like what ', emphasis: 'that means.', after: '', lede: "Excellent taste. Questionable internet instincts. A very interesting combination.", aside: 'The committee has reviewed your application to keep talking.', image: 'cat.png', alt: 'A cat wearing sunglasses and gold chains in an office chair', caption: 'The committee is impressed.', sticker: 'TRUST\nACCEPTED ♡', label: 'A vote of confidence', next: 'So, what happens now?', kind: 'meme cat' },
  { eyebrow: 'YOU MADE IT TO THE GOOD PART', before: 'Want my ', emphasis: 'number?', after: '', lede: 'A suspicious link. Two dogs. A cat. And somehow, a meet-cute.', aside: 'Lady, you\'ll be hacked one day. Today, you just found a guy with too much free time.', image: 'kunal3.jpeg', alt: 'A playful close-up of Kunal, slowly spinning', caption: 'Still here? I think we should talk.', sticker: 'YOUR\nMOVE ♡', label: 'Take it off the website', next: 'One more look at Oscar', kind: 'finale' }
];

const phone = { display: '+1 519 731 0414', copy: '+15197310414' };
const byId = id => document.getElementById(id);
// Automatic reading time for each scene, in milliseconds. The last scene stays open.
const durations = [7500, 7500, 6500, 7500, 7500, Infinity];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let revealed = false;
let userPaused = false;
let holding = false;
let imageReady = false;
let elapsed = 0;
let previousFrame = null;
let renderGeneration = 0;
let pointer = null;
let holdTimer;
let transitionTimer;
let toastTimer;
let suppressClick = false;
const progressTracks = chapters.map(() => {
  const track = document.createElement('span');
  track.className = 'progress-track';
  const fill = document.createElement('span');
  fill.className = 'progress-fill';
  track.append(fill);
  byId('progress').append(track);
  return fill;
});
function notify(message) {
  clearTimeout(toastTimer);
  byId('toast').textContent = message;
  byId('toast').classList.add('show');
  toastTimer = setTimeout(() => byId('toast').classList.remove('show'), 2800);
}
async function copyNumber() {
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(phone.copy);
    if (!byId('copy')) return;
    byId('copy').textContent = 'Copied ✓';
    notify('Number copied. Your move. ♡');
    setTimeout(() => { const button = byId('copy'); if (button) button.textContent = 'Copy'; }, 2400);
  } catch {
    const field = byId('phone');
    if (!field) return;
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    const help = byId('copy-help');
    help.hidden = false;
    help.textContent = 'Number selected. Press and hold to copy, or use your keyboard’s copy command.';
    notify('Select and copy the number above.');
  }
}

function addFinale() {
  const extras = byId('extras');
  extras.innerHTML = `<button class="reveal-button" id="reveal" type="button" aria-expanded="${revealed}" aria-controls="number-panel">${revealed ? 'There you go ♡' : 'Want my number?'}</button>
    <div class="number-panel" id="number-panel" hidden></div>`;
  byId('reveal').addEventListener('click', () => {
    revealed = true;
    byId('number-panel').hidden = false;
    byId('number-panel').innerHTML = `<p class="number-label">Kunal · say hello</p>
      <div class="number-row"><input id="phone" type="text" inputmode="tel" readonly aria-label="Kunal's phone number" value="${phone.display}"><button class="copy-button" id="copy" type="button">Copy</button></div>
      <p class="copy-help" id="copy-help" hidden></p>
      <a class="text-link" href="sms:${phone.copy}">Or send me a text</a>`;
    byId('copy').addEventListener('click', copyNumber);
    byId('reveal').setAttribute('aria-expanded', 'true');
    byId('reveal').textContent = 'There you go ♡';
    celebrate();
    byId('reveal').disabled = true;
  });
}


function celebrate() {
  if (reducedMotion.matches || userPaused) return;
  const box = byId('reveal').getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const particle = document.createElement('span');
    particle.className = 'heart-particle';
    particle.textContent = i % 2 ? '♡' : '✧';
    particle.style.left = `${box.left + box.width / 2}px`;
    particle.style.top = `${box.top + box.height / 2}px`;
    particle.style.setProperty('--dx', `${(i - 4.5) * 24}px`);
    particle.style.setProperty('--dy', `${-65 - Math.random() * 100}px`);
    particle.style.setProperty('--twist', `${(i - 5) * 14}deg`);
    byId('celebration').append(particle);
    setTimeout(() => particle.remove(), 1100);
  }
}

function syncPlayback() {
  const paused = userPaused || holding || document.hidden;
  document.body.classList.toggle('motion-paused', paused);
  byId('playback-toggle').textContent = userPaused ? 'Play' : 'Pause';
  byId('playback-toggle').setAttribute('aria-label', userPaused ? 'Play story' : 'Pause story');
  byId('playback-toggle').setAttribute('aria-pressed', String(userPaused));
  previousFrame = null;
}

function render(index, focus = false) {
  const previous = current;
  current = Math.max(0, Math.min(chapters.length - 1, index));
  const generation = ++renderGeneration;
  elapsed = 0;
  previousFrame = null;
  imageReady = false;
  revealed = false;
  byId('toast').classList.remove('show');
  const chapter = chapters[current];
  const final = current === chapters.length - 1;
  byId('story').dataset.final = String(final);
  document.body.dataset.chapter = current;
  document.body.dataset.direction = current < previous ? 'back' : 'forward';
  byId('eyebrow').textContent = chapter.eyebrow;
  const em = document.createElement('em');
  em.textContent = chapter.emphasis;
  byId('headline').replaceChildren(document.createTextNode(chapter.before), em);
  for (const key of ['lede', 'aside', 'caption']) byId(key).textContent = chapter[key];
  byId('sticker').replaceChildren(...chapter.sticker.split('\n').flatMap((line, i) => i ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
  const img = byId('story-image');
  img.onload = img.onerror = () => { if (generation === renderGeneration) imageReady = true; };
  img.src = `images/${chapter.image}`;
  img.alt = chapter.alt;
  if (img.complete) imageReady = true;
  byId('photo-window').className = `photo-window ${chapter.kind}`;
  byId('artwork').className = `artwork ${final ? 'finale' : ''}`;
  byId('ticker').hidden = !final;
  byId('tap-hint').textContent = final ? 'Your move. The story ends here. ♡' : 'Plays automatically · tap to skip · hold to pause';
  byId('extras').replaceChildren();
  if (final) addFinale();
  progressTracks.forEach((fill, i) => { fill.style.width = i < current || (final && i === current) ? '100%' : '0%'; });
  byId('progress').setAttribute('aria-label', `Story ${current + 1} of ${chapters.length}: ${chapter.label}`);
  clearTimeout(transitionTimer);
  byId('story').classList.remove('arriving');
  void byId('story').offsetWidth;
  byId('story').classList.add('arriving');
  transitionTimer = setTimeout(() => byId('story').classList.remove('arriving'), 1050);
  // Timed slides don't move keyboard focus. Focus the final reveal only if the story had focus.
  if (final && byId('story').contains(document.activeElement)) byId('reveal').focus({preventScroll:true});
  else if (focus) byId('story').focus({preventScroll:true});
  window.scrollTo({top:0, behavior:'instant'});
}

function advance() {
  if (current < chapters.length - 1) render(current + 1);
}
function frame(now) {
  const active = !userPaused && !holding && !document.hidden && imageReady && current < chapters.length - 1;
  if (active && previousFrame !== null) {
    elapsed += now - previousFrame;
    progressTracks[current].style.width = `${Math.min(100, elapsed / durations[current] * 100)}%`;
    if (elapsed >= durations[current]) advance();
  }
  previousFrame = active ? now : null;
  requestAnimationFrame(frame);
}

byId('restart').addEventListener('click', () => { userPaused = false; holding = false; syncPlayback(); render(0); });
byId('playback-toggle').addEventListener('click', () => { userPaused = !userPaused; syncPlayback(); });
document.addEventListener('visibilitychange', syncPlayback);
document.addEventListener('keydown', event => {
  if (event.target.closest('input,textarea,select,button,a')) return;
  if (event.key === 'ArrowRight' || event.key === 'Enter') { event.preventDefault(); advance(); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); if (current > 0) render(current - 1); }
  if (event.code === 'Space') { event.preventDefault(); userPaused = !userPaused; syncPlayback(); }
});

// Any short tap on the story advances it. A long press pauses it until released.
// The reveal, copy and SMS controls keep their own behavior on the last scene.
const story = byId('story');
story.addEventListener('pointerdown', event => {
  if (event.target.closest('button,a,input') || event.button !== 0) return;
  pointer = {x:event.clientX, y:event.clientY, held:false, moved:false};
  suppressClick = false;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => {
    if (pointer && !pointer.moved) { pointer.held = true; holding = true; syncPlayback(); }
  }, 220);
});
story.addEventListener('pointermove', event => {
  if (pointer && Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y) > 12) {
    pointer.moved = true;
    clearTimeout(holdTimer);
  }
});
function releasePointer(cancelled = false) {
  clearTimeout(holdTimer);
  if (pointer) suppressClick = cancelled || pointer.held || pointer.moved;
  pointer = null;
  holding = false;
  syncPlayback();
}
window.addEventListener('pointerup', () => releasePointer());
window.addEventListener('pointercancel', () => releasePointer(true));
window.addEventListener('blur', () => releasePointer(true));
story.addEventListener('click', event => {
  if (event.target.closest('button,a,input') || current === chapters.length - 1) return;
  if (suppressClick) { suppressClick = false; return; }
  const box = story.getBoundingClientRect();
  if (event.clientX < box.left + box.width * .2 && current > 0) render(current - 1);
  else advance();
});

render(0);
requestAnimationFrame(frame);
window.addEventListener('load', () => chapters.slice(1).forEach(chapter => { const img = new Image(); img.src = `images/${chapter.image}`; }));
