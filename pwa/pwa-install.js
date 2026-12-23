/* Install button, iOS instructions, offline indicator, service worker registration. */
(function () {
  "use strict";
  var btn = document.getElementById("installBtn");
  var tag = document.getElementById("installedTag");
  var help = document.getElementById("installHelp");
  var helpBody = document.getElementById("installHelpBody");
  var helpClose = document.getElementById("installHelpClose");
  var dot = document.getElementById("netDot");
  var status = document.getElementById("netStatus");
  var deferredPrompt = null;
  var swReady = false;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }
  function isIOS() {
    var ua = window.navigator.userAgent || "";
    var iOSDevice = /iPad|iPhone|iPod/.test(ua);
    var iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    return iOSDevice || iPadOS;
  }
  function isNativeShell() {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }
  function showHelp(html) {
    if (!help) return;
    helpBody.innerHTML = html;
    help.hidden = false;
    help.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  if (helpClose) helpClose.addEventListener("click", function () { help.hidden = true; });

  function refreshInstallUI() {
    if (!btn) return;
    if (isNativeShell()) { btn.hidden = true; if (tag) tag.hidden = true; return; }
    if (isStandalone()) { btn.hidden = true; if (tag) tag.hidden = false; return; }
    if (tag) tag.hidden = true;
    btn.hidden = !(deferredPrompt || isIOS());
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    if (isIOS()) return; // iOS never fires this; guard against emulated UAs
    deferredPrompt = e;
    refreshInstallUI();
  });
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    if (btn) btn.hidden = true;
    if (tag) tag.hidden = false;
    if (help) help.hidden = true;
  });

  if (btn) btn.addEventListener("click", function () {
    if (deferredPrompt && !isIOS()) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; refreshInstallUI(); });
      return;
    }
    if (isIOS()) {
      showHelp("<h3>Install on iPhone or iPad</h3><ol>" +
        "<li>Tap the <strong>Share</strong> button (the square with an arrow pointing up) in Safari’s toolbar.</li>" +
        "<li>Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>" +
        "</ol><p>The calendar then opens from its own icon, like an app, and works offline. Use Safari for these steps.</p>");
    }
  });

  function setStatus() {
    if (!status || !dot) return;
    dot.className = "net-dot";
    if (!navigator.onLine) {
      dot.classList.add("offline");
      status.textContent = swReady ? "Offline — using the saved copy on this device" : "Offline";
    } else if (swReady) {
      dot.classList.add("ready");
      status.textContent = "Offline-ready — saved on this device";
    } else if (!("serviceWorker" in navigator)) {
      dot.classList.add("none");
      status.textContent = "Online";
    } else {
      status.textContent = "Preparing offline copy…";
    }
  }
  window.addEventListener("online", setStatus);
  window.addEventListener("offline", setStatus);

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then(function (reg) {
        return navigator.serviceWorker.ready.then(function () { swReady = true; setStatus(); return reg; });
      }).catch(function () { swReady = false; setStatus(); });
    });
    if (navigator.serviceWorker.controller) { swReady = true; }
  } else {
    setStatus();
  }
  setStatus();
  refreshInstallUI();
  window.TXGardenPWA = { isStandalone: isStandalone, isIOS: isIOS };
})();
