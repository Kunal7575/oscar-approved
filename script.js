'use strict';
const chapters = [
  { eyebrow: 'A VERY UNSERIOUS WARNING', before: 'A link from ', emphasis: 'Hinge?', after: '', lede: 'Bold move. Oscar has a few questions.', aside: 'A tiny background check before we continue.', image: 'oscar.png', alt: 'Oscar, a fluffy dog, tucked into a blanket', caption: 'Oscar. Head of suspicious links.', label: 'The background check', next: "I'll take my chances", kind: '' },
  { eyebrow: 'OKAY, HEAR ME OUT', before: "But you're in ", emphasis: 'safe hands.', after: '', lede: "Hi, I'm Kunal. This is my unnecessarily elaborate way of saying hello.", aside: 'Oscar has approved this message. Reluctantly.', image: 'kunal1.png', alt: 'Kunal wearing glasses and a white T-shirt outdoors', caption: 'The guy behind the suspicious link.', label: 'Meet the suspect', next: 'Okay, keep talking', kind: 'portrait' },
  { eyebrow: 'A SMALL CHANGE OF SCENERY', before: 'Do you like ', emphasis: 'travelling?', after: '', lede: 'Because we could do it together.', aside: 'We can start with coffee and work our way up to a boarding pass.', image: 'kunal2.png', alt: 'Kunal looking out of a train window at a snowy city', caption: 'One window seat. One seat for you.', label: 'The possible plot', next: 'That sounds tempting', kind: 'travel' },
  { eyebrow: 'A VERY ROMANTIC MOMENT', before: 'He brought ', emphasis: 'flowers.', after: '', lede: 'Everything was going so well.', aside: 'Wait for it…', image: '', alt: '', caption: 'A love story. Sort of.', label: 'An unexpected plot twist', next: 'What just happened?', kind: 'comedy', comedy: true },
  { eyebrow: 'THE REAL COMPATIBILITY TEST', before: 'Did that make you ', emphasis: 'laugh?', after: '', lede: 'If yes, I’m counting that as our first shared sense of humour.', aside: 'If not, Oscar would like to apologise on my behalf.', image: '', alt: '', caption: 'The face of instant regret.', label: 'Did that make you laugh?', next: 'Okay, you got me', kind: 'comedy', comedy: true },
  { eyebrow: 'THE GOOD PART', before: 'So, shall we ', emphasis: 'meet?', after: '', lede: 'I think we should meet in person.', aside: 'Oscar approves.', image: 'kunal3.jpg', alt: 'A playful close-up of Kunal', caption: 'Still here? I think we should talk.', label: 'Take it off the website', next: 'One more look at Oscar', kind: 'finale' }
];

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const duration = [7500,7500,7500,9000,7500,Infinity];
const icons = ['Oscar','Kunal','Travelling','A little comedy','The reaction','Kunal'];
let current=0, elapsed=0, prev=null, paused=reduced.matches, holding=false, holdTimer, pointer=null, suppress=false;
let answer='pending', interestState='idle', messageState='idle', dodges=0, requestId='', messageId='';
const uid=()=>crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const tracks=chapters.map((chapter,i)=>{const button=document.createElement('button');button.type='button';button.className='track';button.setAttribute('aria-label',`Chapter ${i+1}: ${chapter.label}`);const fill=document.createElement('span');fill.className='fill';button.append(fill);button.addEventListener('click',()=>render(i));$('progress').append(button);return {button,fill};});
function playback(){const final=current===chapters.length-1;$('play').disabled=final;$('play-label').textContent=paused?'Play':'Pause';$('play').setAttribute('aria-label',paused?'Start autoplay':'Pause autoplay');$('play').setAttribute('aria-pressed',String(paused));prev=null;}
function render(i){current=Math.max(0,Math.min(chapters.length-1,i));elapsed=0;prev=null;const c=chapters[current],final=current===chapters.length-1;document.body.dataset.chapter=current;$('story').dataset.final=String(final);$('count').textContent=`${String(current+1).padStart(2,'0')} / ${String(chapters.length).padStart(2,'0')}`;$('eyebrow').textContent=c.eyebrow;const em=document.createElement('em');em.textContent=c.emphasis;$('headline').replaceChildren(document.createTextNode(c.before),em);for(const k of ['lede','aside','caption'])$(k).textContent=c[k];$('fallback-icon').textContent=icons[current];$('photo-window').className=`photo-window ${c.kind}`;const old=$('photo'), img=document.createElement('img');img.id='photo';img.alt=c.alt;img.hidden=true;$('fallback').hidden=false;old.replaceWith(img);img.onload=()=>{if(!img.isConnected)return;img.hidden=false;$('fallback').hidden=true;};img.onerror=()=>{if(!img.isConnected)return;img.hidden=true;$('fallback').hidden=false;};$('comedy-scene').toggleAttribute('hidden',!c.comedy);$('comedy-replay').hidden=!c.comedy;if(c.comedy){$('fallback').hidden=true;updateComedy();}else{img.src=`images/${c.image}`;}$('extras').hidden=!final;$('back').disabled=current===0;$('next').textContent=final?'Start over':c.next;$('hint').textContent=final?'Thanks for reading.':'Tap the photo to skip or hold to pause';syncMusic(final);document.querySelector('.navigation').classList.toggle('final-nav',final);tracks.forEach(({button,fill},n)=>{fill.style.width=n<current||(n===current&&final)?'100%':'0%';if(n===current)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});$('story').classList.remove('arrive');void $('story').offsetWidth;$('story').classList.add('arrive');playback();window.scrollTo({top:0,behavior:'instant'});}
function updateComedy(){
  const scene=$('comedy-scene');
  if(!chapters[current].comedy)return;
  const beat=current===4||reduced.matches?3:elapsed<1900?0:elapsed<3200?1:elapsed<4500?2:3;
  if(scene.dataset.beat!==String(beat))scene.dataset.beat=String(beat);
  if(current===3){const aside=beat===3?'Well. That was romantic.':'Wait for it…';if($('aside').textContent!==aside)$('aside').textContent=aside;}
}
$('comedy-replay').addEventListener('pointerdown',e=>e.stopPropagation());
$('comedy-replay').addEventListener('click',e=>{e.stopPropagation();if(!reduced.matches)paused=false;render(3);});
function frame(now){const active=!paused&&!holding&&!document.hidden&&current<chapters.length-1;if(active&&prev!==null){elapsed+=Math.min(now-prev,100);updateComedy();tracks[current].fill.style.width=`${Math.min(100,elapsed/duration[current]*100)}%`;if(elapsed>=duration[current])render(current+1);}prev=active?now:null;requestAnimationFrame(frame);}
function advance(){if(current<chapters.length-1)render(current+1);else render(0);}
$('next').addEventListener('click',advance);$('back').addEventListener('click',()=>render(current-1));$('restart').addEventListener('click',()=>render(0));$('play').addEventListener('click',()=>{paused=!paused;playback();});document.addEventListener('visibilitychange',()=>{prev=null;});
const art=$('artwork');art.addEventListener('pointerdown',e=>{if(current===chapters.length-1||e.button!==0)return;pointer={x:e.clientX,y:e.clientY};suppress=false;holdTimer=setTimeout(()=>{holding=true;suppress=true;prev=null;},220);});art.addEventListener('pointermove',e=>{if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>12){clearTimeout(holdTimer);suppress=true;}});function release(){clearTimeout(holdTimer);pointer=null;holding=false;prev=null;}window.addEventListener('pointerup',release);window.addEventListener('pointercancel',()=>{suppress=true;release();});window.addEventListener('blur',release);art.addEventListener('click',()=>{if(!suppress&&current<chapters.length-1)advance();suppress=false;});document.addEventListener('keydown',e=>{if(e.target.closest('button,a,input,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'&&current<chapters.length-1){e.preventDefault();advance();}if(e.key==='ArrowLeft'&&current>0){e.preventDefault();render(current-1);}});
function evade(){
  if(reduced.matches||dodges>=4||answer!=='pending')return false;
  dodges++;
  const no=$('no'), choices=$('choices');
  if(dodges===4){
    const focused=document.activeElement===no;
    no.hidden=true;no.style.transform='';choices.classList.remove('dodging');choices.classList.add('no-gone');
    $('chase-note').textContent='No has left the chat.';
    if(focused)$('decline').focus({preventScroll:true});
    return true;
  }
  choices.classList.add('dodging');
  const max=Math.max(0,choices.clientWidth-76);
  no.style.transform=`translate(${-Math.round(max*[.82,.12,.48][dodges-1])}px, 54px)`;
  $('chase-note').textContent=['Are you sure?','No is apparently doing cardio.','One last escape.'][dodges-1];
  return true;
}
let lastDodge=-Infinity;
$('no').addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&document.activeElement!==$('no')&&performance.now()-lastDodge>250){if(evade())lastDodge=performance.now();}});
$('no').addEventListener('click',e=>{if(e.detail!==0&&!reduced.matches){if(performance.now()-lastDodge<250)return;if(evade()){lastDodge=performance.now();return;}}decline();});
$('decline').addEventListener('click',decline);
function decline(){if(answer!=='pending')return;answer='no';$('date-card').hidden=true;$('declined-card').hidden=false;$('reconsider').focus({preventScroll:true});}
$('reconsider').addEventListener('click',()=>{answer='pending';dodges=0;lastDodge=-Infinity;$('no').hidden=false;$('no').style.transform='';$('choices').classList.remove('dodging','no-gone');$('date-card').hidden=false;$('declined-card').hidden=true;$('chase-note').textContent='';$('yes').focus({preventScroll:true});});
// Direct browser integration: this URL is public to anyone who can access the site.
const POWER_AUTOMATE_URL = 'https://defaultbe62a12b2cad49a1a5fa85f4f3156a.7d.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/11/workflows/f7c738a47b7f4ed399710efd0e865a0f/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=eyJ8EVO1nccFWfbHJWgc_yIEUctebUAAS4ak2_AukFw';
async function sendEvent(event, eventId, details = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(POWER_AUTOMATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        eventId,
        requestId,
        contact: details.contact || '',
        message: details.message || '',
        source: 'oscar-approved',
        receivedAt: new Date().toISOString()
      }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok !== true) throw new Error('Notification not confirmed');
  } finally {
    clearTimeout(timer);
  }
}
async function notifyInterest(){if(interestState==='sending'||interestState==='sent')return;interestState='sending';$('response-status').textContent='Kunal is being notified...';$('response-copy').textContent='Leave your contact details and a little message while the notification is sent.';$('retry-interest').hidden=true;try{await sendEvent('date_accepted',requestId);interestState='sent';$('response-status').textContent='Kunal has been notified!';$('response-copy').textContent='Leave a message and a way for Kunal to reach you.';}catch{interestState='error';$('response-status').textContent='Notification not confirmed';$('response-copy').textContent='Try again, send your contact below, or message Kunal on Instagram.';$('retry-interest').hidden=false;}}
$('yes').addEventListener('click',()=>{if(answer!=='pending')return;answer='yes';requestId=uid();$('date-card').hidden=true;$('response-card').hidden=false;$('response-title').focus({preventScroll:true});notifyInterest();});$('retry-interest').addEventListener('click',notifyInterest);
$('message-form').addEventListener('submit',async e=>{e.preventDefault();if(messageState==='sending'||messageState==='sent')return;const contact=$('contact').value.trim(),message=$('message').value.trim();if(!contact){$('form-status').textContent='Please include a way to reach you.';$('contact').focus();return;}messageId ||= uid();messageState='sending';$('send').disabled=true;$('contact').readOnly=true;$('message').readOnly=true;$('form-status').textContent='Sending your message...';try{await sendEvent('date_message',messageId,{contact,message});messageState='sent';$('form-status').textContent='Your message has been sent. Kunal has your contact details!';$('send').textContent='Sent';$('contact').value='';$('message').value='';}catch{messageState='error';$('send').disabled=false;$('contact').readOnly=false;$('message').readOnly=false;$('form-status').textContent='Delivery could not be confirmed. Try again or message Kunal directly on Instagram.';}});
$('number-toggle').addEventListener('click',()=>{const show=$('number-panel').hidden;$('number-panel').hidden=!show;$('number-toggle').setAttribute('aria-expanded',String(show));});$('copy-number').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('+15197310414');$('copy-number').textContent='Copied';}catch{const range=document.createRange();range.selectNodeContents($('number'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('copy-number').textContent='Select & copy';}});
const music=$('music');
let musicWanted=false;
music.volume=0.16;
function updateMusicButton(){ $('music-toggle').textContent=music.paused?'Play music':'Pause music'; $('music-toggle').setAttribute('aria-pressed',String(!music.paused)); }
async function syncMusic(final){
  $('music-control').hidden=!final;
  if(!final||document.hidden||!musicWanted){music.pause();updateMusicButton();return;}
  try{await music.play();if(current!==chapters.length-1||document.hidden||!musicWanted)music.pause();$('music-note').textContent='A little background music';}catch{$('music-note').textContent='Tap Play music to listen';}updateMusicButton();
}
$('music-toggle').addEventListener('click',()=>{musicWanted=music.paused;syncMusic(current===chapters.length-1);});
for(const event of ['play','pause','ended'])music.addEventListener(event,updateMusicButton);
music.addEventListener('error',()=>{$('music-note').textContent='Music unavailable';updateMusicButton();});
document.addEventListener('visibilitychange',()=>syncMusic(current===chapters.length-1));
window.addEventListener('pagehide',()=>music.pause());

render(0);requestAnimationFrame(frame);
