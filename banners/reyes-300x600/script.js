(() => {
  const banner = document.querySelector('.banner');
  const slides = [...document.querySelectorAll('.slide')];
  const dots = document.querySelector('.dots');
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
    index = (i + slides.length) % slides.length;
    slides.forEach((slide,j) => {
      const active = j === index;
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
  banner.querySelectorAll('a').forEach(a => {
    a.href = clickTag;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.addEventListener('visibilitychange', schedule);
  display(0);
  schedule();
})();
