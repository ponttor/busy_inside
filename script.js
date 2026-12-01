(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Появление пятен, текста и фото при прокрутке
  const targets = document.querySelectorAll('.reveal, .blob, .about__photo, .steps');
  if (!('IntersectionObserver' in window)) targets.forEach(el => el.classList.add('is-visible'));
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(el => io.observe(el));
  }

  // 2. Пятна плывут при прокрутке (каждое со своей скоростью и направлением)
  const blobs = [...document.querySelectorAll('.blob')];
  const heroBg = document.querySelector('.hero__bg');
  const speeds = blobs.map((_, i) => ({ y: [-0.35, 0.25, -0.2, 0.4, -0.3][i % 5], x: [0.12, -0.15, 0.08, -0.1, 0.18][i % 5] }));
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    blobs.forEach((b, i) => {
      const r = b.parentElement.getBoundingClientRect();
      const d = r.top + r.height / 2 - vh / 2;          // расстояние секции от центра экрана
      b.style.setProperty('--py', `${(d * speeds[i].y).toFixed(1)}px`);
      b.style.setProperty('--px', `${(d * speeds[i].x).toFixed(1)}px`);
    });
    if (heroBg && !reduce && window.scrollY < vh * 1.2) heroBg.style.setProperty('--hy', `${(window.scrollY * 0.25).toFixed(1)}px`);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // 3. Мобильное меню
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Закрыть' : 'Меню';
    document.body.classList.toggle('menu-open', open);
  });
  nav?.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) toggle.click();
  }));

  // 4. Форма → Telegram: текст копируется, открывается чат
  const form = document.getElementById('booking');
  const hint = form?.querySelector('.form__hint');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const text = `Здравствуйте, Татьяна! Меня зовут ${d.get('name')}. Хочу записаться на сессию.` +
      (d.get('request') ? `\nМой запрос: ${d.get('request')}` : '');
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (_) {}
    if (hint) hint.textContent = copied
      ? 'Сообщение скопировано — вставьте его в открывшийся чат Telegram.'
      : 'Откроется Telegram — напишите в чат ваше имя и запрос.';
    window.open('https://t.me/jugofwater', '_blank', 'noopener');
  });
})();
