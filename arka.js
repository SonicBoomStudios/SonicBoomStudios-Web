const screenModes = [...document.querySelectorAll('.switcher button')];
const track = $('.shots');
const frames = [...track.querySelectorAll('a')];
const gallery = $('#gallery');
let activeFrame = 0;

screenModes.forEach((button, index) => {
  button.onclick = () => {
    screenModes.forEach(mode => mode.setAttribute('aria-pressed', mode === button));
    $('#hero-screen').src = frames[index].href;
    $('#hero-screen').alt = frames[index].firstElementChild.alt;
  };
});

// Keep neighbours on both sides. Reposition only distant slides without a transition.
function goToFrame(index) {
  activeFrame = wrap(index, frames.length);
  const half = Math.floor(frames.length / 2);
  frames.forEach((frame, i) => {
    const offset = wrap(i - activeFrame + half, frames.length) - half;
    const previous = Number(frame.style.getPropertyValue('--offset'));
    frame.classList.toggle('reset', Math.abs(previous - offset) > 1);
    frame.style.setProperty('--offset', offset);
    frame.tabIndex = offset === 0 ? 0 : -1;
    if (offset === 0) frame.setAttribute('aria-current', 'true');
    else frame.removeAttribute('aria-current');
    frame.inert = Math.abs(offset) > 1;
    if (Math.abs(offset) <= 2) frame.firstElementChild.loading = 'eager';
  });
  $('#position').textContent = String(activeFrame + 1).padStart(2, '0') + ' / ' + frames.length;
  $('#shot-name').textContent = frames[activeFrame].firstElementChild.alt;
}
goToFrame(0);
$('#gallery .prev').onclick = () => goToFrame(activeFrame - 1);
$('#gallery .next').onclick = () => goToFrame(activeFrame + 1);
$('#expand').onclick = () => frames[activeFrame].click();
$('#logic').onclick = () => goToFrame(9);

gallery.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  goToFrame(activeFrame + (event.key === 'ArrowLeft' ? -1 : 1));
  if (track.contains(event.target)) frames[activeFrame].focus({preventScroll:true});
});

let startX = null;
let dragged = false;
track.ondragstart = () => false;
track.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  startX = event.clientX;
  dragged = false;
};
track.onpointermove = event => {
  if (startX === null || !event.isPrimary) return;
  const distance = event.clientX - startX;
  if (Math.abs(distance) < 7 && !dragged) return;
  dragged = true;
  track.setPointerCapture(event.pointerId);
  track.classList.add('dragging');
  const limit = track.clientWidth;
  track.style.setProperty('--drag', Math.max(-limit, Math.min(distance, limit)) + 'px');
};
function endDrag(event) {
  if (!event.isPrimary || startX === null) return;
  const distance = event.clientX - startX;
  startX = null;
  track.classList.remove('dragging');
  track.style.removeProperty('--drag');
  if (event.type === 'pointerup' && Math.abs(distance) > 36) goToFrame(activeFrame - Math.sign(distance));
}
track.onpointerup = track.onpointercancel = endDrag;
track.onpointerleave = event => { if (!dragged) endDrag(event); };
track.addEventListener('click', event => {
  const frame = event.target.closest('a');
  if (!frame || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const index = frames.indexOf(frame);
  if (index === activeFrame && !(dragged && event.detail)) return;
  event.preventDefault();
  event.stopPropagation();
  if (!dragged) goToFrame(index);
}, true);

let wheelSum = 0, lastWheel = 0, lastStep = -Infinity;
track.addEventListener('wheel', event => {
  if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
  event.preventDefault();
  const now = performance.now();
  if (now - lastWheel > 180) wheelSum = 0;
  lastWheel = now;
  if (now - lastStep < 320) return;
  wheelSum += event.deltaX || event.deltaY;
  if (Math.abs(wheelSum) >= 35) {
    goToFrame(activeFrame + Math.sign(wheelSum));
    lastStep = now;
    wheelSum = 0;
  }
}, {passive:false});

$('#preview').addEventListener('load', () => {
  $('#full-size').href = $('#preview').src;
});
viewer.addEventListener('close', () => {
  const index = frames.findIndex(frame => frame.href === $('#preview').src);
  const restoreFocus = track.contains(document.activeElement);
  goToFrame(index);
  if (restoreFocus) frames[index].focus({preventScroll:true});
});
document.querySelectorAll('.tools-list details').forEach(panel => {
  panel.ontoggle = () => {
    if (!panel.open) return;
    const frame = frames[Number(panel.dataset.shot) - 1];
    $('#feature-image').src = frame.href;
    $('#feature-image').alt = frame.firstElementChild.alt;
  };
});
$('#copy').onclick = async () => {
  const sample = $('pre code');
  try {
    await navigator.clipboard.writeText(sample.textContent);
    $('#copy').textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren(sample);
    $('#copy').textContent = 'Code selected';
  }
  setTimeout(() => $('#copy').textContent = 'Copy code', 2200);
};
$('#specs button').addEventListener('click', () => {
  if (!form.elements.subject.value) form.elements.subject.value = 'ArkaEngine inquiry';
});
