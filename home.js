const games = [
  {
    page: 'sky-dynasty.html', title: 'Sky Dynasty', category: 'Single-player air racing',
    cover: 'images/studio/sky.jpg',
    summary: $('#summary').textContent,
  },
  {
    page: 'whispers-of-steel.html', title: 'Whispers of Steel', category: 'Game preview', cover: 'images/studio/steel.jpg',
    summary: 'Follow the tracks through a snowbound valley to a remote village beneath the peaks.'
  },
  {
    page: 'starlight-heavens.html', title: 'Starlight Heavens', category: 'Game preview', cover: 'images/studio/heavens.jpg',
    summary: 'Set sail beyond the clouds, where tall ships ride the currents between distant planets.'
  }
];
const apps = [
  {
    page: 'arkaengine.html', title: 'ArkaEngine', category: 'Flagship game engine', cover: 'images/studio/arka.jpg',
    tagline: 'The most advanced game engine in the Multiverse.',
    pricing: '5% royalty on revenue above US$100,000',
  },
  {
    page: 'chitra-studio.html', title: 'Chitra Studio', category: '2D animation', cover: 'images/studio/chitra2.jpg',
    pricing: 'US$99 one-time purchase · 30-day free trial at launch',
  },
  {
    page: 'vegamotion.html', title: 'VegaMotion', category: 'Video to 3D animation', cover: 'images/studio/vegamotion.jpg',
    pricing: 'First month free, then US$24.99/month',
  }
];
let current = 0;
const thumbs = games.map((game, index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', 'Show ' + game.title);
  button.innerHTML = '<img alt="">';
  button.firstChild.src = game.cover;
  button.onclick = () => selectGame(index);
  $('#thumbs').append(button);
  return button;
});
function selectGame(index) {
  current = wrap(index, games.length);
  const game = games[current];
  $('#explore').href = game.page;
  $('#cover').src = game.cover;
  $('h1').textContent = game.title;
  $('h1').classList.toggle('long', current !== 0);
  $('#summary').textContent = game.summary;
  $('.count b').textContent = String(current + 1).padStart(2, '0');
  $('.count').style.setProperty('--progress', (current + 1) / games.length * 100 + '%');
  thumbs.forEach((button, i) => button.setAttribute('aria-pressed', i === current));
}
selectGame(0);

setupControls($('#home'), direction => selectGame(current + direction));

function addCards(items, container) {
  for (const item of items) {
    const card = document.createElement('a');
    card.className = 'card';
    card.innerHTML = '<div><img loading="lazy" alt=""></div><svg class="up"><use href="#arrow"/></svg><h3></h3><span></span>';
    card.querySelector('img').src = item.cover;
    card.querySelector('h3').textContent = item.title;
    card.querySelector('span').textContent = item.tagline || item.category;
    card.href = item.page;
    container.append(card);
  }
}
addCards(games, $('#gameList'));
addCards(apps, $('#appList'));
for (const app of apps) {
  const link = document.createElement('a');
  link.href = app.page + '#licensing';
  link.textContent = app.title;
  link.insertAdjacentHTML('beforeend', '<svg class="up" aria-hidden="true"><use href="#arrow"/></svg>');
  const price = document.createElement('small');
  price.textContent = app.pricing;
  link.append(price);
  $('#license-links').append(link);
}


