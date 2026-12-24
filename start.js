/* Das Zeichen ist der Vorhang: Der Spalt zwischen den beiden Pfeilen öffnet sich schräg, dahinter liegt das nächste Bild. */
(() => {
  const w = document.documentElement, $ = (s, e = document) => e.querySelector(s), alle = (s, e = document) => [...e.querySelectorAll(s)];
  const akte = alle('.akt'), filme = akte.map((a) => $('video', a));
  const hoch = () => innerHeight > innerWidth;
  const laden = (v) => {
    if (v.src) return;
    v.src = (hoch() && (innerWidth <= 600 || v.dataset.spulen === undefined) && v.dataset.hoch) || v.dataset.quer;
    v.muted = true;
    v.preload = 'auto';
    v.addEventListener('loadeddata', () => { v.classList.add('da'); neu = true; }, { once: true });
    v.addEventListener('canplaythrough', () => { neu = true; }, { once: true });
    v.load();
  };
  const spielt = (v, an) => { if (v.dataset.spulen !== undefined) return; if (an && v.paused) v.play().catch(() => {}); else if (!an && !v.paused) v.pause(); };
  let neu = true;
  if (!w.classList.contains('fahrt')) return; // ohne Bewegung bleiben die Standbilder

  const strecke = $('.strecke'), buehne = $('.buehne'), falten = $('.falten');
  const oben = $('.oben', falten), unten = $('.unten', falten), kanten = alle('.kanten polygon');
  const schluss = $('.schluss'), so = $('.oben', schluss), su = $('.unten', schluss), kontakt = $('#kontakt');
  const thema = $('meta[name="theme-color"]');
  const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const weich = (x) => x * x * (3 - 2 * x);
  /* Richtung des Spalts im Logo und die Senkrechte dazu */
  const lang = Math.hypot(58.5, 39), D = [58.5 / lang, -39 / lang], N = [39 / lang, 58.5 / lang], SPALT = 5.75;
  const WECHSEL = [[0.12, 1.15], [1.85, 2.7], [3.45, 4.3]], ENDE = 6.2;
  let B = 1, H = 1, schritt = 1, ort = 0, id = 0, beginn = performance.now(), farbe = '';
  const masse = () => {
    B = buehne.clientWidth; H = buehne.clientHeight;
    schritt = (strecke.offsetHeight - H) / ENDE;
    alle('.marke-punkt').forEach((m) => { m.style.top = m.dataset.ort * schritt + 'px'; });
    neu = true;
  };
  const punkte = (l) => l.map((p) => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',');
  const weit = (c) => Math.max(...[[0, 0], [B, 0], [0, H], [B, H]].map(([x, y]) => Math.abs((x - c[0]) * N[0] + (y - c[1]) * N[1]))) + 4;
  const band = (c, h) => { const L = B + H, p = (a, b) => [c[0] + D[0] * L * a + N[0] * h * b, c[1] + D[1] * L * a + N[1] * h * b]; return [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]; };
  const setze = (g, c, s, v) => g.setAttribute('transform', `translate(${(c[0] + N[0] * v).toFixed(2)} ${(c[1] + N[1] * v).toFixed(2)}) scale(${s.toFixed(4)}) translate(-51 -72.2)`);
  const faerbe = (f) => { if (f !== farbe) { farbe = f; w.style.backgroundColor = f; thema.content = f; } };

  const male = (jetzt) => {
    id = requestAnimationFrame(male);
    const soll = -strecke.getBoundingClientRect().top / schritt;
    if (Math.abs(soll - ort) > 2) ort = soll;
    const zug = (soll - ort) * 0.16;
    ort += Math.abs(soll - ort) < 0.0005 ? soll - ort : zug;
    const auftakt = klemme((jetzt - beginn - 150) / 1500), rein = 1 - Math.pow(1 - auftakt, 4);
    if (!neu && Math.abs(zug) < 1e-5 && auftakt === 1) return;
    neu = auftakt < 1;
    const p = ort, da = soll < ENDE + H / schritt;
    faerbe(soll < ENDE + 0.95 * H / schritt ? '#1d1428' : '#f3f5f2');

    const quer = B > H, mitte = [B / 2, H / 2];
    const zeichen = quer ? [B * 0.735, H * 0.47] : [B * 0.56, H * 0.31];
    const s0 = quer ? Math.min(H * 0.74 / 118, B * 0.4 / 82) : Math.min(H * 0.42 / 118, B * 0.74 / 82);
    let vorn = 0;
    kanten.forEach((k) => k.setAttribute('points', ''));
    WECHSEL.forEach(([a, b], i) => {
      const t = klemme((p - a) / (b - a)), akt = akte[i + 1], c = i ? mitte : zeichen;
      const e = Math.pow(weich(t), i ? 1.15 : 1.5), h = e * weit(c);
      akt.style.visibility = t > 0 ? 'visible' : 'hidden';
      akt.style.clipPath = t >= 1 ? 'none' : `polygon(${punkte(band(c, h))})`;
      /* Erst geht die alte Schrift, dann kommt die neue. Nie stehen zwei übereinander. */
      const kommt = weich(klemme((t - 0.62) / 0.38)), geht = weich(klemme((t - 0.06) / 0.26));
      const neuT = $('.text', akt), altT = $('.text', akte[i]);
      neuT.style.opacity = kommt.toFixed(3);
      neuT.style.transform = `translate3d(0,${((1 - kommt) * 5).toFixed(2)}vh,0)`;
      if (t > 0 || p < b) if (i === 0 || p > a) { altT.style.opacity = (1 - geht).toFixed(3); altT.style.visibility = geht === 1 ? 'hidden' : ''; }
      $('.bild', akt).style.transform = `scale(${(1.14 - 0.14 * weich(t)).toFixed(4)})`;
      if (t >= 1) vorn = i + 1;
      if (i === 0) {
        const s = s0 * (1 + 0.55 * weich(t)), v = Math.max(0, h - SPALT * s) + (1 - rein) * H * 0.3;
        setze(oben, c, s, -v); setze(unten, c, s, v);
        falten.style.opacity = klemme(auftakt * 3);
        const weg = t >= 1 ? 'none' : ''; oben.style.display = weg; unten.style.display = weg;
      } else if (t > 0 && t < 1) {
        /* Zwei gefaltete Papierkanten begleiten den Spalt */
        const L = B + H, f = Math.sin(Math.PI * t) * Math.min(B, H) * 0.17;
        const q = (l, m) => [c[0] + D[0] * L * l + N[0] * m, c[1] + D[1] * L * l + N[1] * m].map((x) => x.toFixed(1)).join(',');
        kanten[0].setAttribute('points', [q(-0.75, -h), q(0.18, -h - f), q(0.75, -h)].join(' '));
        kanten[1].setAttribute('points', [q(-0.75, -h), q(0.18, -h - f * 0.42), q(0.75, -h)].join(' '));
        kanten[2].setAttribute('points', [q(-0.75, h), q(-0.18, h + f), q(0.75, h)].join(' '));
        kanten[3].setAttribute('points', [q(-0.75, h), q(-0.18, h + f * 0.42), q(0.75, h)].join(' '));
      }
    });
    akte.forEach((a, i) => {
      const sichtbar = da && i >= vorn && (i === 0 || p > WECHSEL[i - 1][0]);
      if (i < vorn) a.style.visibility = 'hidden'; else if (i === 0) a.style.visibility = 'visible';
      if (i === 0 || p > WECHSEL[i - 1][0] - 1) laden(filme[i]);
      spielt(filme[i], sichtbar); if (sichtbar && filme[i].readyState === 4 && filme[i + 1]) laden(filme[i + 1]); // läuft der Film flüssig, holt der nächste schon auf
    });
    const bau = filme[3];
    if (bau.duration && bau.readyState > 1 && !bau.seeking) {
      const z = klemme((p - 3.45) / (ENDE - 3.45)) * (bau.duration - 0.08);
      if (Math.abs(bau.currentTime - z) > 0.02) { bau.currentTime = z; }
    }
    if (bau.seeking) neu = true;

    /* Am Schluss finden die beiden Hälften zusammen */
    const r = kontakt.getBoundingClientRect(), z = 1 - weich(klemme((innerHeight * 0.95 - r.top) / (innerHeight * 0.85)));
    so.setAttribute('transform', `translate(${-N[0] * z * 60} ${-N[1] * z * 60})`);
    su.setAttribute('transform', `translate(${N[0] * z * 60} ${N[1] * z * 60})`);
  };
  addEventListener('scroll', () => { neu = true; }, { passive: true });
  new ResizeObserver(masse).observe(buehne);
  masse();
  ort = -strecke.getBoundingClientRect().top / schritt;
  if (location.hash) requestAnimationFrame(() => $(location.hash)?.scrollIntoView());
  id = requestAnimationFrame(male);
})();
