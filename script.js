const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/Y88YAAVQBB';
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };

  safe(() => { $('#year').textContent = new Date().getFullYear(); });

  // header
  safe(() => {
    const header = $('#header');
    const f = () => header.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', f, { passive: true }); f();
    const burger = $('#burger'), nav = $('#nav');
    const set = open => {
      burger.classList.toggle('is-open', open); nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };
    burger.addEventListener('click', () => set(!nav.classList.contains('is-open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  });

  // hero: query types into the search bar, then the ad appears
  safe(() => {
    const q = $('#serpQ'), ad = $('.ad--hero');
    const text = q.textContent;
    if (reduce) { ad.classList.add('on'); return; }
    q.textContent = '';
    let i = 0;
    const type = () => {
      q.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(type, 55 + Math.random() * 60);
      else setTimeout(() => ad.classList.add('on'), 280);
    };
    setTimeout(type, 500);
  });

  // scroll scene: the ad is assembled step by step
  safe(() => {
    const scene = $('#how'), build = $('#build'), steps = $$('.step'), prog = $$('.scene__prog i');
    let cur = -1;
    const setStage = s => {
      if (s === cur) return; cur = s;
      build.dataset.s = String(s);
      steps.forEach((el, i) => el.classList.toggle('is-on', reduce ? true : i === s));
      prog.forEach((el, i) => el.classList.toggle('on', i <= s));
    };
    if (reduce) { setStage(3); return; }
    let tick = false;
    const calc = () => {
      tick = false;
      const r = scene.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      setStage(Math.min(3, Math.floor(p * 4)));
    };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(calc); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    calc();
  });

  // service buttons preselect the form
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    const s = $('#serviceSel'); if (s) s.value = a.dataset.service;
  }));

  // phone mask (skip when a Telegram nick is typed)
  $$('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      const raw = e.target.value;
      if (/[a-zA-Zа-яА-Я@_]/.test(raw)) return;
      let v = raw.replace(/\D/g, '');
      if (!v) { e.target.value = ''; return; }
      if (v[0] === '8') v = '7' + v.slice(1);
      if (v[0] !== '7') v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  });

  // form -> Cloudflare Worker -> Telegram
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type="submit"]', form), msg = $('#formMsg');
    const fd = new FormData(form);
    const payload = {};
    fd.forEach((v, k) => { payload[k] = String(v).trim(); });
    if (payload._gotcha) return;
    msg.className = 'form__msg';
    if (!payload.name || !payload.phone) {
      msg.textContent = 'Укажите имя и телефон или ник в Telegram.'; msg.classList.add('err'); return;
    }
    if (!form.consent.checked) {
      msg.textContent = 'Отметьте согласие на обработку данных, без него заявку отправить нельзя.'; msg.classList.add('err'); return;
    }
    delete payload._gotcha;
    payload.consent = 'да';
    payload.source = 'growth-lab-direct';
    const orig = btn.textContent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    try {
      const resp = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      form.reset();
      msg.textContent = 'Заявка отправлена. Мы свяжемся с вами в ближайшее рабочее время.'; msg.classList.add('ok');
      btn.textContent = 'Заявка отправлена';
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла. Проверьте интернет и отправьте ещё раз или позвоните: +7 916 245-08-83.'; msg.classList.add('err');
      btn.textContent = orig;
    } finally {
      setTimeout(() => { btn.disabled = false; btn.textContent = orig; }, 3000);
    }
  });

  // cookie notice
  safe(() => {
    const c = $('#cookie');
    let seen = false;
    try { seen = localStorage.getItem('gl_cookie_ok') === '1'; } catch (e) {}
    if (!seen) c.hidden = false;
    $('#cookieOk').addEventListener('click', () => {
      c.hidden = true;
      try { localStorage.setItem('gl_cookie_ok', '1'); } catch (e) {}
    });
  });
})();
