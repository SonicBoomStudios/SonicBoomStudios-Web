const pages = [...document.querySelectorAll('.shots a')];
const chapters = pages.map((page, i) => {
  const button = document.createElement('button');
  button.textContent = page.dataset.name;
  button.onclick = () => selectPage(i);
  $('.chapters').append(button);
  return button;
});
let currentPage = 0;
function selectPage(index) {
  currentPage = wrap(index, pages.length);
  pages.forEach((page, i) => {
    page.hidden = i !== currentPage;
    chapters[i].setAttribute('aria-pressed', i === currentPage);
  });
  const active = pages[currentPage];
  $('#number').textContent = '0' + (currentPage + 1) + ' / 0' + pages.length;
  $('#chapter').textContent = active.dataset.name;
  $('#description').textContent = active.dataset.description;
}
selectPage(0);
setupControls($('#gallery'), direction => {
  const onImage = pages.includes(document.activeElement);
  const onButton = chapters.includes(document.activeElement);
  selectPage(currentPage + direction);
  if (onImage) pages[currentPage].focus({preventScroll:true});
  if (onButton) chapters[currentPage].focus({preventScroll:true});
});
viewer.addEventListener('close', () => {
  selectPage(pages.findIndex(page => page.href === $('#preview').src));
  pages[currentPage].focus({preventScroll:true});
});

// The supplied sheet has seven columns and six rows of 320 × 180 samples,
// each with a 16 px caption above the image.
const effects = {
  'Colour': ['Neutral','Warm','Cool','Vivid','Faded','Pastel','Teal and Orange','Golden Hour','Moonlight','Bleach Bypass','Cross Process','Technicolor'],
  'One colour': ['Black and White','Noir','Sepia','Duotone','Cyanotype'],
  'Retro': ['90s Tape','Super 8','Old Film','CRT Screen','Film Grain','8-Bit'],
  'Paper and art': ['Paper','Pencil Sketch','Comic','Newsprint','Posterize','Pixelate'],
  'Lens and light': ['Vignette','Blur','Dream Glow','Sharpen','Colour Fringe','Light Leak','Letterbox'],
  'Special': ['Glitch','Night Vision','Thermal','Negative','Camera Shake','Mirror']
};
const look = $('#look');
let tile = 0;
for (const [name, list] of Object.entries(effects)) {
  const group = document.createElement('optgroup');
  group.label = name;
  for (const effect of list) group.append(new Option(effect, tile++));
  look.append(group);
}
look.value = '24';
function showEffect() {
  const index = Number(look.value);
  const x = (index % 7) * 100 / 6;
  const y = (Math.floor(index / 7) * 196 + 16) * 100 / (1176 - 180);
  $('#processed').style.backgroundPosition = x + '% ' + y + '%';
}
const slider = $('.wipe input');
function updateDivider() {
  $('.wipe').style.setProperty('--cut', slider.value + '%');
  slider.setAttribute('aria-valuetext', slider.value + '% original, ' + (100 - slider.value) + '% effect');
}
look.onchange = showEffect;
slider.oninput = updateDivider;
window.addEventListener('pageshow', () => { showEffect(); updateDivider(); });
showEffect();
updateDivider();

function updatePrompt() {
  const cast = $('#cast').value.trim().replace(/^_+/, '').replace(/\s+/g, '_').toLowerCase() || 'mother';
  const action = $('#action').value.trim() || 'opens the door';
  $('#prompt-text').textContent = $('#framing').value + '. _' + cast + ' ' + action.replace(/[.!?]+$/, '') +
    '. Warm hallway light spills into the dark bedroom. Keep the camera at eye level.';
}
$('.prompt-fields').addEventListener('input', updatePrompt);
window.addEventListener('pageshow', updatePrompt);
updatePrompt();
