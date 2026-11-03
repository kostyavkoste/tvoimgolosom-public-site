/* Откуда пришёл человек → в кабинет (01.10.2026).
   Кабинет пишет источник при регистрации, но сам его почти не видит: при переходе с сайта в кабинет браузер
   сообщает только наш же домен, а метка ссылки (utm_source=tg и т.п.) остаётся на странице сайта. Поэтому
   двое новых после 24.09 записались как «прямой заход» (чат GEO-замера).
   Что делает: при ПЕРВОМ заходе за визит запоминает метки из адреса страницы, домен сайта, откуда пришли (только
   домен, без адреса), и страницу входа; дописывает это к ссылкам в кабинет. Плюс цель Метрики «nachat» по клику на
   регистрацию — только если человек сам согласился на аналитику (иначе ym нет вовсе).
   Ни cookie, ни данных о человеке: sessionStorage на время визита. */
(function () {
  var KEY = 'tvg_src', KAB = 'cabinet.tvoimgolosom.ru';
  var METKI = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'from', 'ref'];
  var s = null;
  try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  if (!s) {
    var m = [], p;
    try { p = new URLSearchParams(location.search); } catch (e) { p = null; }
    if (p) METKI.forEach(function (k) { var v = p.get(k); if (v) m.push([k, v.slice(0, 60)]); });
    var ref = '';
    try {
      var h = new URL(document.referrer).hostname.toLowerCase();
      if (h && !/tvoimgolosom|vizynaskvoz/.test(h)) ref = h.slice(0, 80);
    } catch (e) { ref = ''; }
    // Страница входа нужна, даже если меток нет: «пришёл на статью блога из поиска» — тоже источник.
    s = { m: m, ref: ref, vhod: location.pathname.slice(0, 80) };
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function ukrasit(url) {
    var u;
    try { u = new URL(url, location.href); } catch (e) { return url; }
    if (u.hostname !== KAB || !s) return url;
    s.m.forEach(function (kv) { if (!u.searchParams.has(kv[0])) u.searchParams.set(kv[0], kv[1]); });
    if (s.ref && !u.searchParams.has('ref')) u.searchParams.set('ref', s.ref);
    if (s.vhod && !u.searchParams.has('from')) u.searchParams.set('from', s.vhod);
    return u.toString();
  }
  function cel(url) {
    try {
      var u = new URL(url, location.href);
      if (u.hostname === KAB && /^\/(signup|auth\/)/.test(u.pathname) && typeof window.ym === 'function') {
        window.ym(110748703, 'reachGoal', 'nachat');
      }
    } catch (e) {}
  }
  // Для кнопок, которые уходят через location.href, а не ссылкой (главная: reg()).
  window.tvgKabinet = function (url) { cel(url); return ukrasit(url); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var novyy = ukrasit(a.href);
    if (novyy !== a.href) a.href = novyy;
    cel(a.href);
  }, true);
})();
