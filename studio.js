const $ = selector => document.querySelector(selector);
const wrap = (n, length) => (n + length) % length;
function setupControls(container, change) {
  container.querySelector('.prev').onclick = () => change(-1);
  container.querySelector('.next').onclick = () => change(1);
  container.onkeydown = event => {
    if (event.key === 'ArrowLeft') change(-1);
    if (event.key === 'ArrowRight') change(1);
  };
  let x, y;
  container.ontouchstart = ({touches}) => {
    x = touches[0].clientX;
    y = touches[0].clientY;
  };
  container.ontouchend = ({changedTouches}) => {
    const dx = x - changedTouches[0].clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(y - changedTouches[0].clientY))) change(Math.sign(dx));
  };
}
const menu = $('#menu');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => { if (!menu.contains(event.target)) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.querySelectorAll('dialog:has(.close)').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
});
const form = $('form');
const statusText = $('[role=status]');
let suggestedSubject = '';
document.querySelectorAll('[data-contact]').forEach(button => {
  button.onclick = () => {
    const subject = form.elements.subject;
    if (!subject.value || subject.value === suggestedSubject) {
      suggestedSubject = button.dataset.contact;
      subject.value = suggestedSubject;
    }
    statusText.textContent = '';
    $('#contact').showModal();
  };
});
form.onsubmit = async event => {
  event.preventDefault();
  const submit = form.querySelector('button');
  submit.disabled = true;
  statusText.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {method:'POST', body:new FormData(form), headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error();
    statusText.textContent = 'Thanks! Your message has been sent.';
    form.reset();
  } catch {
    statusText.textContent = 'Couldn’t send your message. Please try again.';
  } finally {
    submit.disabled = false;
  }
};

const viewer = $('#viewer');
if (viewer) {
  const shots = [...document.querySelectorAll('.shots a')];
  let selected = 0;
  function showShot(index) {
    selected = wrap(index, shots.length);
    const shot = shots[selected];
    const alt = shot.querySelector('img').alt;
    $('#preview').src = shot.href;
    $('#preview').alt = alt;
    $('#caption').textContent = (selected + 1) + ' / ' + shots.length + ' — ' + alt;
  }
  shots.forEach((shot, index) => {
    shot.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showShot(index);
      viewer.showModal();
    };
  });
  viewer.querySelectorAll('.media button').forEach(button => button.hidden = shots.length === 1);
  setupControls(viewer, direction => showShot(selected + direction));
}
