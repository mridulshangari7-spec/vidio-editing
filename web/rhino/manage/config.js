/* Rhino's Gym Manager settings.
   RGM_API: the gym's Google Apps Script web-app link (…/exec). Empty = demo mode (data stays in this browser).
   A link can also be given once as ?k=<deployment id> in the address bar. */
window.RGM_API = "";
(function(){ try { var k = new URLSearchParams(location.search).get("k");
  if (k && /^[\w-]{20,}$/.test(k)) { var u = "https://script.google.com/macros/s/" + k + "/exec";
    if (/(join|hub)\.html/.test(location.pathname)) window.RGM_API = u; else { localStorage.setItem("rgm_api", u); history.replaceState(null, "", location.pathname + location.hash); } }
} catch (e) {} })();
