const skillPage = document.querySelector('.hero-skills');
const cards = document.querySelectorAll('.grid.cards > ul > li');
if (skillPage) {
  cards.forEach(card => {
    const list = card.querySelector('ul');
    const title = card.querySelector('p');
    if (!list || !title) return;
    const button = document.createElement('button');
    button.className = 'skill-toggle';
    button.append(...title.childNodes);
    title.replaceWith(button);
    button.setAttribute('aria-expanded','true');
    button.onclick = () => {
      list.hidden = !list.hidden;
      button.setAttribute('aria-expanded',String(!list.hidden));
    };
  });
} else {
  const dialog = document.createElement('dialog');
  dialog.className = 'certificate-view';
  dialog.innerHTML = '<button type="button">Close ×</button><img alt="">';
  document.body.append(dialog);
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  cards.forEach(card => {
    const image = card.querySelector('img');
    if (!image || image.closest('a')) return;
    const button = document.createElement('button');
    button.className = 'certificate-open';
    button.setAttribute('aria-label','Enlarge ' + image.alt);
    image.replaceWith(button);
    button.append(image);
    button.onclick = () => {
      const large = dialog.querySelector('img');
      large.src = image.src;
      large.alt = image.alt;
      dialog.setAttribute('aria-label',image.alt);
      dialog.showModal();
    };
  });
}
