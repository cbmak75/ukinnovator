/* Cookie consent and Google Analytics.
   Configure on the script tag:
     <script src="/consent.js" data-ga="G-XXXX" data-policy="https://..." defer></script>
   Google Analytics loads only after the visitor chooses "Accept analytics".
   Any element with data-cookie-settings reopens the banner. */
(function () {
  'use strict';

  var me = document.currentScript || document.querySelector('script[data-ga]');
  if (!me) return;
  var GA_ID = me.getAttribute('data-ga');
  var POLICY = me.getAttribute('data-policy') || '#';
  var KEY = 'site-cookie-choice-v1';
  if (!GA_ID) return;

  var choice = null;
  try { choice = window.localStorage.getItem(KEY); } catch (err) { choice = null; }

  function record(value) {
    choice = value;
    try { window.localStorage.setItem(KEY, value); } catch (err) { /* storage blocked */ }
  }

  /* ---------- Google Analytics ---------- */
  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded) return;
    gaLoaded = true;
    window['ga-disable-' + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, {
      /* query strings and fragments can carry sign-in codes: never send them */
      page_location: window.location.origin + window.location.pathname,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function clearAnalytics() {
    window['ga-disable-' + GA_ID] = true;
    var host = window.location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  /* Booking clicks as a named event */
  document.addEventListener('click', function (e) {
    if (!gaLoaded || !window.gtag || !e.target.closest) return;
    var a = e.target.closest('a[href*="acuityscheduling.com"]');
    if (!a) return;
    window.gtag('event', 'book_consultation', {
      page_path: window.location.pathname,
      transport_type: 'beacon'
    });
  });

  /* ---------- Banner ---------- */
  var CSS =
    '.cc-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#1d1d1b;color:#e9e5dc;' +
    'font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;' +
    'box-shadow:0 -4px 18px rgba(0,0,0,.18);transform:translateY(110%);transition:transform .25s ease}' +
    '.cc-bar.cc-show{transform:none}' +
    '.cc-in{max-width:1100px;margin:0 auto;padding:16px 22px;display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
    '.cc-in p{margin:0;max-width:62em}' +
    '.cc-in a{color:#f2d894;text-decoration:underline}' +
    '.cc-btns{display:flex;gap:10px;flex-shrink:0}' +
    '.cc-bar button{font:600 14px/1 inherit;font-family:inherit;padding:11px 16px;border-radius:4px;cursor:pointer}' +
    '.cc-yes{background:#0f5a43;color:#fff;border:1px solid #0f5a43}' +
    '.cc-no{background:transparent;color:#e9e5dc;border:1px solid rgba(255,255,255,.45)}' +
    '.cc-link{display:block;text-align:center;font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;' +
    'padding:10px 0 14px;opacity:.75}' +
    '.cc-link a{color:inherit;text-decoration:underline;cursor:pointer}';

  function addStyles() {
    if (document.getElementById('cc-style')) return;
    var st = document.createElement('style');
    st.id = 'cc-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function buildBar() {
    if (document.querySelector('.cc-bar')) return;
    addStyles();
    var bar = document.createElement('div');
    bar.className = 'cc-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookie choices');
    bar.innerHTML =
      '<div class="cc-in">' +
        '<p>With your permission we use Google Analytics cookies to see how visitors use this site. ' +
        'Essential only sets nothing beyond a record of this choice. ' +
        '<a href="' + POLICY + '" target="_blank" rel="noopener">Privacy and cookies</a></p>' +
        '<div class="cc-btns">' +
          '<button type="button" class="cc-yes">Accept analytics</button>' +
          '<button type="button" class="cc-no">Essential only</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);
    requestAnimationFrame(function () { bar.classList.add('cc-show'); });

    function dismiss(value) {
      record(value);
      if (value === 'accepted') { loadAnalytics(); } else { clearAnalytics(); }
      bar.classList.remove('cc-show');
      setTimeout(function () { bar.remove(); }, 260);
    }
    bar.querySelector('.cc-yes').addEventListener('click', function () { dismiss('accepted'); });
    bar.querySelector('.cc-no').addEventListener('click', function () { dismiss('essential'); });
  }

  /* A small "Cookie settings" link at the foot of every page, so
     consent can be withdrawn as easily as it was given. */
  function addSettingsLink() {
    if (document.querySelector('[data-cookie-settings]')) return;
    addStyles();
    var p = document.createElement('div');
    p.className = 'cc-link';
    p.innerHTML = '<a href="#" data-cookie-settings>Cookie settings</a>';
    document.body.appendChild(p);
  }

  function whenReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  if (choice === 'accepted') loadAnalytics();

  whenReady(function () {
    addSettingsLink();
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (!t) return;
      e.preventDefault();
      buildBar();
    });
    if (choice !== 'accepted' && choice !== 'essential') buildBar();
  });

  window.siteConsent = function () { return choice === 'accepted'; };
})();
