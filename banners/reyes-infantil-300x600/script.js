(() => {
  const banner = document.querySelector('.banner');
  const slides = [...document.querySelectorAll('.slide')];
  const dots = document.querySelector('.dots');
  const cta = banner.querySelector('.cta');
  const unitNote = banner.querySelector('.unit-note:not(.pack)');
  const packNote = banner.querySelector('.unit-note.pack');
  // Independent configurable destinations, in the same order as the slides.
  const exits = [clickTag1,clickTag2,clickTag3,clickTag4,clickTag5,clickTag6,clickTag7];
  slides.forEach((slide,i) => {
    slide.href = exits[i];
    slide.target = '_blank';
    slide.rel = 'noopener';
  });
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, transitions = 0, timer;
  const controls = slides.map((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', slide.getAttribute('aria-label'));
    dot.addEventListener('click', () => choose(i));
    dots.append(dot);
    return dot;
  });
  function display(i) {
    const previous = index;
    index = (i + slides.length) % slides.length;
    cta.href = exits[index];
    const isPack = slides[index].hasAttribute('data-price-pack');
    unitNote.hidden = isPack;
    packNote.hidden = !isPack;
    cta.setAttribute('aria-label','Conseguilas acá: '+slides[index].getAttribute('aria-label'));
    slides.forEach((slide,j) => {
      const active = j === index;
      slide.classList.toggle('leaving',j === previous && j !== index);
      slide.classList.toggle('active',active);
      slide.tabIndex = active ? 0 : -1;
      slide.setAttribute('aria-hidden',!active);
      controls[j].classList.toggle('active',active);
      controls[j].setAttribute('aria-current',active ? 'true' : 'false');
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (reduceMotion.matches || document.hidden || transitions >= 11) return;
    timer = setTimeout(() => {
      transitions++;
      display(index + 1);
      schedule();
    }, 2500);
  }
  function choose(i) { clearTimeout(timer); display(i); schedule(); }
  banner.querySelector('.prev').addEventListener('click', () => choose(index-1));
  banner.querySelector('.next').addEventListener('click', () => choose(index+1));
  document.addEventListener('visibilitychange', schedule);
  display(0);
  schedule();
})();
