(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = !reduce && window.gsap && window.ScrollTrigger ? window.gsap : null;
  if (G) G.registerPlugin(ScrollTrigger);
  const isDesk = () => innerWidth > 960;

  /* ---------- 진료 상태 (한국 시간 기준) ---------- */
  const status = $('#status');
  const setStatus = () => {
    const h = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Seoul' }).format(new Date()));
    const day = h >= 9 && h < 22;
    status.classList.toggle('night', !day);
    status.querySelector('span').textContent = day ? '진료 중' : '야간 응급진료 중';
  };
  setStatus(); setInterval(setStatus, 60000);

  /* ---------- Header 테마 / 맨 위로 ---------- */
  const hd = $('#hd'), toTop = $('#toTop');
  const sections = $$('[data-theme]');
  const onScroll = () => {
    const y = hd.offsetHeight / 2;
    let mode = 'dark';
    for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { mode = s.dataset.theme; break; } }
    hd.dataset.mode = $('#mnav').hidden ? mode : 'light';
    toTop.classList.toggle('on', scrollY > innerHeight * .6);
    hd.classList.toggle('scrolled', scrollY > innerHeight * .8);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 모바일 메뉴 ---------- */
  const burger = $('#burger'), mnav = $('#mnav');
  burger.addEventListener('click', () => { mnav.hidden = !mnav.hidden; burger.classList.toggle('on', !mnav.hidden); document.body.style.overflow = mnav.hidden ? '' : 'hidden'; onScroll(); });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => { mnav.hidden = true; burger.classList.remove('on'); document.body.style.overflow = ''; onScroll(); }));

  /* ---------- Hero 인트로 ---------- */
  if (G) {
    G.from('.hero__bg img', { scale: 1.3, duration: 2.4, ease: 'power3.out' });
    G.from('.hero__kicker', { y: 30, opacity: 0, duration: 1, delay: .3 });
    G.from('.hero__title .line', { yPercent: 100, opacity: 0, duration: 1.1, stagger: .15, delay: .45, ease: 'power3.out' });
    G.from('.hero__note', { opacity: 0, duration: 1, delay: 1 });
    G.from('.hero__list li', { x: 40, opacity: 0, duration: .9, stagger: .12, delay: .8, ease: 'power3.out' });
    G.to('.hero__bg img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- 텍스트 리빌 ---------- */
  const rt = $('#revealText');
  const txt = rt.textContent.trim();
  const goldFrom = txt.indexOf('24시 일산우리');
  rt.innerHTML = [...txt].map((c, i) => `<span class="ch${i >= goldFrom ? ' gold' : ''}">${c === ' ' ? '&nbsp;' : c}</span>`).join('').replace(/&nbsp;<\/span>/g, ' </span>');
  const chars = $$('.ch', rt);
  const paint = p => { const n = Math.round(p * chars.length); chars.forEach((c, i) => c.classList.toggle('on', i < n)); };
  if (G) ScrollTrigger.create({ trigger: '.hours', start: 'top 70%', end: 'bottom 70%', scrub: true, onUpdate: s => paint(s.progress) });
  else paint(1);

  /* ---------- 스텝 공통 ---------- */
  const stepper = (groups) => (i) => groups.forEach(g => g.forEach((el, k) => el.classList.toggle('is-on', k === i)));

  /* ---------- Promise ---------- */
  const setPromise = stepper([$$('.promise__list li'), $$('.promise__circle img'), $$('.promise__txt')]);
  let promiseTimer;
  const mm = G ? G.matchMedia() : null;

  /* ---------- Treat ---------- */
  const thumbs = [
    ['t-echo.jpg', 't-xray.jpg', 't-heart.jpg'],
    ['t-patella.jpg', 't-or.jpg', 't-surgery.jpg'],
    ['t-lab.jpg', 't-lab2.jpg', 't-endo.jpg']
  ];
  const thumbBox = $('#treatThumbs');
  const panels = $$('.treat__panel'), tImgs = $$('.treat__right img'), tTabs = $$('.treat__tabs button');
  let treatIdx = 0, treatST = null;
  const setTreat = (i) => {
    if (i === treatIdx && thumbBox.childElementCount) return;
    tImgs.forEach((im, k) => { im.classList.toggle('was', k === treatIdx && k !== i); });
    treatIdx = i;
    stepper([panels, tImgs, tTabs])(i);
    thumbBox.innerHTML = thumbs[i].map((f, k) => `<img src="img/${f}" alt="" class="${k === 2 ? 'on' : ''}">`).join('');
  };
  thumbBox.innerHTML = thumbs[0].map((f, k) => `<img src="img/${f}" alt="" class="${k === 2 ? 'on' : ''}">`).join('');
  const goTreat = (i) => {
    if (treatST) { const y = treatST.start + (treatST.end - treatST.start) * (i / 3 + .05); scrollTo({ top: y, behavior: 'smooth' }); }
    else { setTreat(i); $('#treat').scrollIntoView({ behavior: 'smooth' }); }
  };
  tTabs.forEach((b, i) => b.addEventListener('click', () => goTreat(i)));

  /* ---------- Facility ---------- */
  const fac = [
    ['1F', '병원 입구', '3호선 주엽역 4번 출구에서 도보 2분, 대우시티프라자 1층', 'f-entrance.jpg'],
    ['1F', '로비 · 접수', '150평 규모의 넓고 밝은 로비', 'f-lobby.jpg'],
    ['1F', '대기 공간', '반려동물과 보호자가 편안하게 기다리는 공간', 'f-wait.jpg'],
    ['1F', '진료실 · 처치실', '대학병원급 진단 장비와 체계적인 진료 동선', 'f-exam.jpg'],
    ['1F', '고양이 전용 공간', '대기실·진료실·처치실·입원실까지 단독 공간으로 분리', 'f-cat.jpg'],
    ['1F', '입원실', '일반·대형견·격리·중환자 입원실, 모든 장마다 산소·온열·환기 시스템', 'f-ward.jpg'],
    ['1F', '강아지 · 고양이 호텔', '온열·음이온·환기·조명 시스템, 24시간 직원 상주', 'f-hotel.jpg'],
    ['1F', '놀이방', '산소가 공급되는 15평 넓이의 놀이 공간', 'f-play.jpg'],
    ['1F', '임상병리실', 'LaserCyte · Catalyst Dx · SNAPshot Dx · Vet-Chroma', 'f-lab.jpg']
  ];
  const facSlides = $('#facSlides'), facTabs = $('#facTabs');
  facSlides.innerHTML = fac.map(f => `<img src="img/${f[3]}" alt="${f[1]}">`).join('');
  facTabs.innerHTML = fac.map(f => `<li><small>${f[0]}</small>${f[1]}</li>`).join('');
  $('#facTotal').textContent = String(fac.length).padStart(2, '0');
  let facIdx = -1, facTimer;
  const setFac = (i) => {
    facIdx = (i + fac.length) % fac.length;
    $$('img', facSlides).forEach((im, k) => im.classList.toggle('is-on', k === facIdx));
    $$('li', facTabs).forEach((li, k) => { li.classList.remove('is-on'); if (k === facIdx) { void li.offsetWidth; li.classList.add('is-on'); } });
    $('#facCur').textContent = String(facIdx + 1).padStart(2, '0');
    $('#facTitle').innerHTML = `<small>${fac[facIdx][0]}</small>${fac[facIdx][1]}`;
    $('#facDesc').textContent = fac[facIdx][2];
    clearTimeout(facTimer); facTimer = setTimeout(() => setFac(facIdx + 1), 5000);
  };
  setFac(0);
  $('#facPrev').addEventListener('click', () => setFac(facIdx - 1));
  $('#facNext').addEventListener('click', () => setFac(facIdx + 1));
  $$('li', facTabs).forEach((li, k) => li.addEventListener('click', () => setFac(k)));
  const facSec = $('#facility'), frame = $('#facFrame');

  /* ---------- ScrollTrigger 핀 (데스크톱) ---------- */
  if (mm) {
    mm.add('(min-width: 961px)', () => {
      ScrollTrigger.create({ trigger: '.promise', start: 'top top', end: '+=200%', pin: true,
        onUpdate: s => setPromise(Math.min(2, Math.floor(s.progress * 3))) });
      G.from('.promise__circle', { scale: .6, ease: 'none', scrollTrigger: { trigger: '.promise', start: 'top 80%', end: 'top top', scrub: true } });

      treatST = ScrollTrigger.create({ trigger: '.treat', start: 'top top', end: '+=200%', pin: true,
        onUpdate: s => setTreat(Math.min(2, Math.floor(s.progress * 3))) });

      const tl = G.timeline({ scrollTrigger: { trigger: facSec, start: 'top top', end: '+=120%', pin: true, scrub: true,
        onUpdate: s => facSec.classList.toggle('is-full', s.progress > .92) } });
      tl.to(frame, { width: '100vw', height: '100vh', top: '50%', borderRadius: 0, ease: 'power2.inOut' })
        .to('.facility__head', { opacity: 0, y: -40, ease: 'none' }, 0)
        .to({}, { duration: .15 });

      G.from('.card', { y: 60, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.column__grid', start: 'top 85%' } });
      return () => { treatST = null; facSec.classList.remove('is-full'); };
    });
    mm.add('(max-width: 960px)', () => {
      let p = 0; promiseTimer = setInterval(() => setPromise(p = (p + 1) % 3), 3200);
      facSec.classList.add('is-full');
      G.set(frame, { width: '100%', height: '100%', top: '50%', borderRadius: 0 });
      $('.facility__head').style.display = 'none';
      return () => { clearInterval(promiseTimer); $('.facility__head').style.display = ''; };
    });
  } else {
    let p = 0; promiseTimer = setInterval(() => setPromise(p = (p + 1) % 3), 3200);
    facSec.classList.add('is-full');
    Object.assign(frame.style, { width: '100%', height: '100%', top: '50%', borderRadius: 0 });
    $('.facility__head').style.display = 'none';
  }

  /* ---------- Doctor ---------- */
  const docs = $$('.doc'), docImgs = $$('#docImgs figure');
  let docIdx = 0;
  const setDoc = i => { docIdx = (i + docs.length) % docs.length; stepper([docs, docImgs])(docIdx); };
  $('#docPrev').addEventListener('click', () => setDoc(docIdx - 1));
  $('#docNext').addEventListener('click', () => setDoc(docIdx + 1));

  /* ---------- 진료 선택 팝업 ---------- */
  const gate = $('#gate'), KEY = 'woori24_gate_hide';
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const closeGate = () => { gate.hidden = true; document.body.style.overflow = ''; };
  if (localStorage.getItem(KEY) !== today) { gate.hidden = false; document.body.style.overflow = 'hidden'; }
  $('#gateClose').addEventListener('click', closeGate);
  $('#gateToday').addEventListener('click', () => { localStorage.setItem(KEY, today); closeGate(); });
  gate.addEventListener('click', e => { if (e.target === gate) closeGate(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gate.hidden) closeGate(); });

  /* ---------- data-tab / data-fac 링크 ---------- */
  $$('a[data-tab]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); closeGate(); goTreat(Number(a.dataset.tab)); }));
  $$('a[data-fac]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); closeGate(); setFac(Number(a.dataset.fac));
    const st = G ? ScrollTrigger.getAll().find(t => t.trigger === facSec && t.pin) : null;
    if (st && G) scrollTo({ top: st.end - 10, behavior: 'smooth' }); else facSec.scrollIntoView({ behavior: 'smooth' });
  }));

  addEventListener('load', () => G && ScrollTrigger.refresh());
})();
