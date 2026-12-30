const previewButtons = [...document.querySelectorAll('.preview-modes button')];
const previewImages = document.querySelectorAll('.screen img');
previewButtons.forEach((button, i) => {
  button.onclick = () => {
    previewButtons.forEach((mode, j) => {
      mode.setAttribute('aria-pressed', i === j);
      previewImages[j].hidden = i !== j;
    });
  };
});

// Keep the original section URLs usable even without JavaScript.
const tabBar = $('.product-tabs');
const tabs = [...tabBar.querySelectorAll('a')];
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
tabBar.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.id = 'tab-' + panel.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.onkeydown = event => {
    const next = {
      ArrowRight: wrap(index + 1, tabs.length),
      ArrowLeft: wrap(index - 1, tabs.length),
      Home: 0, End: tabs.length - 1
    }[event.key];
    if (event.key === ' ') {
      event.preventDefault();
      tab.click();
    } else if (next !== undefined) {
      event.preventDefault();
      tabs[next].focus({preventScroll:true});
      tabs[next].click();
    }
  };
});

function showTab(hash, scroll) {
  const current = Math.max(0, tabs.findIndex(tab => tab.hash === hash));
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', i === current);
    tab.tabIndex = i === current ? 0 : -1;
    panels[i].hidden = i !== current;
  });
  if (scroll) {
    // A sticky bar may already be at the top while its panel is scrolled.
    const top = window.scrollY + panels[current].getBoundingClientRect().top - tabBar.offsetHeight;
    window.scrollTo({top, behavior:'instant'});
    tabs[current].focus({preventScroll:true});
  }
}

document.querySelectorAll('main a[href^="#"]').forEach(link => {
  if (!tabs.some(tab => tab.hash === link.hash)) return;
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showTab(link.hash, true);
  });
});
function restoreTab() {
  showTab(location.hash, tabs.some(tab => tab.hash === location.hash));
}
window.addEventListener('hashchange', restoreTab);
restoreTab();

document.querySelectorAll('[data-copy]').forEach(button => {
  const label = button.textContent;
  let reset;
  button.onclick = async () => {
    const target = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(target.textContent);
      button.textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(target);
      button.textContent = 'Text selected';
    }
    clearTimeout(reset);
    reset = setTimeout(() => button.textContent = label, 2000);
  };
});
