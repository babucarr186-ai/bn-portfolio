(() => {
  const stage = document.querySelector('.product-media-stage');
  const main = stage.querySelector('img');
  const title = main.alt;
  const row = document.querySelector('.product-thumb-row');
  const buttons = [...row.querySelectorAll('button')];
  const count = document.querySelector('.photo-controls output');
  let current = 0;
  function show(index) {
    current = (index + buttons.length) % buttons.length;
    const active = buttons[current];
    main.src = active.querySelector('img').src;
    main.alt = title + ', photo ' + (current + 1);
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === active)));
    count.textContent = (current + 1) + ' / ' + buttons.length;
    row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  document.querySelectorAll('[data-photo-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.photoStep)));
  });
  stage.parentElement.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (row.contains(event.target)) buttons[current].focus({preventScroll:true});
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - start.clientY))) show(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
})();