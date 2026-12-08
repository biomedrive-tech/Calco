(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasG = window.gsap && window.ScrollTrigger;
  const desk = matchMedia('(min-width: 901px)');

  /* nav turns solid once the hero is behind it */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > innerHeight * .85);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* free-estimate form: opens a pre-filled email (no server on a static demo) */
  $('#es-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target), body = [...f].map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:calcosystems@gmail.com?subject=${encodeURIComponent('Free estimate request')}&body=${encodeURIComponent(body)}`;
  });

  /* services: the sticky photo follows the item in the middle of the screen */
  const items = $$('.sv-list li'), pics = $$('.sv-pics img');
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const i = items.indexOf(en.target);
    items.forEach((x, j) => x.classList.toggle('on', j === i));
    pics.forEach((x, j) => x.classList.toggle('on', j === i));
  }), { rootMargin: '-45% 0px -45% 0px' });
  items.forEach(li => io.observe(li));

  /* split the statement into words for the scroll reveal */
  const say = $('[data-words]');
  say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');

  const done = () => document.documentElement.classList.add('ready');
  if (!hasG || reduce) { $$('.say .w').forEach(w => w.style.opacity = 1); done(); return; }

  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: .1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); } }));

  /* loader: count to 100, lift away, then the hero lines rise (METRIC page loading + header reveal) */
  const c = { v: 0 }, count = $('.loader .count');
  const intro = gsap.timeline({ onComplete: done });
  intro.to(c, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => count.textContent = Math.round(c.v) })
       .to('.loader', { yPercent: -100, duration: .9, ease: 'power4.inOut' })
       .fromTo('.hero-img img', { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, '<')
       .fromTo('.hero-h .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: .12, ease: 'power4.out' }, '-=1.2')
       .fromTo('.hero-foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8 }, '-=.6');

  /* hero photo drifts and darkens as you leave it */
  gsap.fromTo('.hero-img', { yPercent: 0 }, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* words light up one by one (Derckx: text showing on scroll) */
  gsap.fromTo('.say .w', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  /* photos open from the bottom edge (METRIC scroll-reveal hero illustration) */
  $$('.intro-pics figure, .promise figure').forEach(f => {
    gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'power4.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
    gsap.fromTo(f.querySelector('img'), { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
  });
  gsap.fromTo('.creds li', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: .06, duration: .6, scrollTrigger: { trigger: '.creds', start: 'top 90%' } });

  /* big headings: each line rises out of a mask (split-line reveal) */
  $$('.big-h').forEach(h => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/).map(l => `<span class="ln"><span>${l}</span></span>`).join('');
    gsap.fromTo(h.querySelectorAll('.ln > span'), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: .1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  /* service titles rise as each service arrives */
  $$('.sv-list li').forEach(li => {
    gsap.fromTo(li.querySelector('h3 .ln > span'), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: li, start: 'top 75%' } });
    gsap.fromTo(li.querySelectorAll('.n, p, .u-link'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8, stagger: .08, delay: .15, scrollTrigger: { trigger: li, start: 'top 75%' } });
  });

  /* credentials marquee: drifts on its own, speeds up with scroll velocity, rows run opposite ways (React Bits ScrollVelocity) */
  const rows = $$('.mq-in').map((el, i) => ({ el, x: 0, dir: i ? 1 : -1 }));
  let boost = 0;
  ScrollTrigger.create({ onUpdate: s => { boost = gsap.utils.clamp(-12, 12, s.getVelocity() / 250); } });
  gsap.ticker.add(() => {
    boost *= .92;
    rows.forEach(r => {
      const half = r.el.scrollWidth / 2;
      r.x = gsap.utils.wrap(-half, 0, r.x + r.dir * (0.6 + Math.abs(boost)));
      r.el.style.transform = `translate3d(${r.x}px,0,0)`;
    });
  });

  /* hero photo pushes in as you leave it */
  gsap.fromTo('.hero-img', { scale: 1 }, { scale: 1.15, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.hero-h', { opacity: 1, y: 0 }, { opacity: 0, y: -80, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: '20% top', end: '80% top', scrub: true } });

  /* split statement: the two halves slide in from opposite sides (METRIC "first ones in") */
  gsap.fromTo('.pr-a', { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.promise', start: 'top 85%', end: 'top 35%', scrub: true } });
  gsap.fromTo('.pr-b', { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.promise', start: 'top 85%', end: 'top 35%', scrub: true } });

  /* numbers count up */
  $$('.stats dt').forEach(dt => {
    const m = dt.textContent.match(/^([\d,.]+)(.*)$/); if (!m || dt.textContent === '1999') return;
    const end = parseFloat(m[1].replace(/,/g, '')), dec = m[1].includes('.') ? 1 : 0, o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: dt, start: 'top 90%' },
      onUpdate: () => dt.textContent = o.v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[2] });
  });

  /* past projects: pinned horizontal track on desktop (Derckx projects on scroll) */
  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const track = $('.work-track'), pin = $('.work-pin');
      const dist = () => track.scrollWidth - innerWidth;
      const slide = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
      /* each photo slides inside its frame as the track moves (horizontal parallax) and opens as it enters */
      $$('.work-track figure').forEach(f => {
        gsap.fromTo(f.querySelector('img'), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
        gsap.fromTo(f, { clipPath: 'inset(12% 0 12% 0)' }, { clipPath: 'inset(0% 0 0% 0)', ease: 'none', scrollTrigger: { trigger: f, containerAnimation: slide, start: 'left right', end: 'left 55%', scrub: true } });
      });
    }
  });

  /* footer wordmark: letters rise one after another */
  gsap.fromTo('.wordmark span', { yPercent: 100 }, { yPercent: 0, stagger: .08, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 85%', end: 'bottom bottom', scrub: true } });
})();
