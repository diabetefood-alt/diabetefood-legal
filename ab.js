/* DiabeteFood - test A/B « format PeptIQ » (décembre 2026)
   A = page actuelle.
   B = calculateur en carte sombre avec résultat mis en avant + barre fixe en bas « Télécharger l'appli ».
   Chaque visiteur reçoit A ou B au hasard (50/50) et garde la même version.
   Mesure dans GoatCounter (événements) : ab-A-vue / ab-B-vue, ab-A-clic / ab-B-clic (clic vers /app ou un store). */
(function () {
  var v = null;
  try { v = localStorage.getItem('df_ab1'); } catch (e) {}
  if (v !== 'A' && v !== 'B') {
    v = Math.random() < 0.5 ? 'A' : 'B';
    try { localStorage.setItem('df_ab1', v); } catch (e) {}
  }
  document.documentElement.setAttribute('data-ab', v);
  var lang = (document.documentElement.lang || 'fr').slice(0, 2);
  var T = lang === 'de'
    ? { t: 'Nicht alles abwiegen.', s: 'Teller fotografieren: DiabeteFood schätzt die Kohlenhydrate.', b: 'App holen →', x: 'Schließen' }
    : { t: 'Pas besoin de tout peser.', s: 'Photographiez votre assiette : DiabeteFood estime les glucides.', b: 'Télécharger →', x: 'Fermer' };

  function ev(name) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: 'ab-' + v + '-' + name, title: location.pathname, event: true });
      }
    } catch (e) {}
  }
  function isApp(h) { return /\/app(\?|$|#)|apps\.apple\.com|play\.google\.com/.test(h || ''); }

  function tag(a) {
    try {
      var u = new URL(a.href, location.href);
      if (u.origin === location.origin && /^\/app/.test(u.pathname)) { u.searchParams.set('ab', v); a.href = u.toString(); }
    } catch (e) {}
  }

  function run() {
    ev('vue');
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) if (isApp(links[i].getAttribute('href'))) tag(links[i]);
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (a && isApp(a.getAttribute('href'))) ev('clic');
    }, true);

    if (v !== 'B') return;
    var css = document.createElement('style');
    css.textContent =
      '[data-ab=B] .calc{background:#2C1810!important;color:#FFF4E9;border:none!important;border-radius:22px!important;padding:22px!important;box-shadow:0 10px 30px rgba(44,24,16,.25)}' +
      '[data-ab=B] .calc h2{color:#F6C26A;margin-top:0}' +
      '[data-ab=B] .calc p,[data-ab=B] .calc label{color:#FFF4E9}' +
      '[data-ab=B] .calc input,[data-ab=B] .calc select{background:#3E2418;color:#fff;border:1px solid #6E4A32!important}' +
      '[data-ab=B] .calc .calc-out{display:inline-block;background:#E67034;color:#fff;font-size:30px;padding:4px 14px;border-radius:12px}' +
      '[data-ab=B] .calc .calc-app{background:#F6C26A!important;color:#2C1810!important;font-size:17px}' +
      '.ab-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;display:flex;align-items:center;gap:12px;background:#2C1810;color:#FFF4E9;border-radius:16px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:640px;margin:0 auto;font-family:inherit}' +
      '.ab-bar strong{display:block;color:#F6C26A;font-size:15px}.ab-bar span{font-size:13px;line-height:1.3}' +
      '.ab-bar a{flex:none;background:#E67034;color:#fff;text-decoration:none;font-weight:600;padding:10px 14px;border-radius:10px;font-size:14px}' +
      '.ab-bar button{flex:none;background:none;border:none;color:#B8A090;font-size:20px;cursor:pointer;padding:0 4px}';
    document.head.appendChild(css);

    var closed = false;
    try { closed = sessionStorage.getItem('df_ab1_x') === '1'; } catch (e) {}
    if (closed) return;
    var bar = document.createElement('div');
    bar.className = 'ab-bar';
    bar.innerHTML = '<div style="flex:1"><strong>' + T.t + '</strong><span>' + T.s + '</span></div>' +
      '<a href="/app?src=ab-barre&ab=B">' + T.b + '</a><button type="button" aria-label="' + T.x + '">×</button>';
    bar.querySelector('button').addEventListener('click', function () {
      bar.remove();
      try { sessionStorage.setItem('df_ab1_x', '1'); } catch (e) {}
      ev('fermer');
    });
    var shown = false;
    window.addEventListener('scroll', function () {
      if (!shown && window.scrollY > 600) { shown = true; document.body.appendChild(bar); ev('barre'); }
    }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
