// Runs before first paint (a plain script, because the CSP blocks inline scripts).
// 1. Theme: light is the default for everyone; dark only when the visitor picked it (no flash).
// 2. Splash: shown on the first load of each browser session. It never blocks: it fades out once the
//    app shell has rendered (after at least 1 s, so the logo, wordmark and gauge play once), and after 4 s no matter what.
(function () {
  var root = document.documentElement;
  try {
    if (localStorage.getItem('tl.theme') === 'dark') root.setAttribute('data-theme', 'dark');
  } catch (e) { /* storage blocked: stay light */ }

  var show = true;
  try { show = !sessionStorage.getItem('tl.splash'); sessionStorage.setItem('tl.splash', '1'); } catch (e) { show = false; }
  var t0 = Date.now();
  var done = false;
  window.tlSplashDone = function () {
    if (done) return;
    done = true;
    if (!show) return;
    var wait = Math.max(0, 1000 - (Date.now() - t0));
    setTimeout(function () {
      var el = document.getElementById('splash');
      if (!el) { root.classList.remove('splash'); return; }
      el.classList.add('out');
      setTimeout(function () { root.classList.remove('splash'); }, 340);
    }, wait);
  };
  if (show) {
    root.classList.add('splash');
    setTimeout(window.tlSplashDone, 4000);
  }
})();
