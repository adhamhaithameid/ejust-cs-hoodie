(function () {
  "use strict";

  var MAX = 3;
  var KEY = "ejust-hoodie-picks-v2";
  var hoodies = window.HOODIES;
  var labels = window.LABELS;

  var grid = document.getElementById("grid");
  var messageEl = document.getElementById("message");
  var copyBtn = document.getElementById("copy");
  var shareBtn = document.getElementById("share");
  var clearBtn = document.getElementById("clear");
  var toast = document.getElementById("toast");

  // picks: ordered list of hoodie ids, first tap first
  var picks = load();

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY)) || [];
      return saved.filter(function (id) { return hoodies.some(function (h) { return h.id === id; }); }).slice(0, MAX);
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch (e) { /* private mode: keep in memory */ }
  }

  function number(id) {
    for (var i = 0; i < hoodies.length; i++) if (hoodies[i].id === id) return i + 1;
    return 0;
  }
  function label(id) { return labels[id] || id; }

  function message() {
    if (!picks.length) return "";
    var list = picks.map(function (id) { return "#" + number(id) + " " + label(id); });
    return (picks.length === 1 ? "My pick" : "My picks") + " for the E-JUST CS hoodie: " + list.join(", ");
  }

  // Build the cards once
  var buttons = {};
  hoodies.forEach(function (h, i) {
    var li = document.createElement("li");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "option";
    b.setAttribute("aria-pressed", "false");
    b.innerHTML =
      '<span class="photo"><img alt="" loading="lazy" width="600" height="600"></span>' +
      '<span class="name"><span class="num"></span> <span class="lbl"></span></span>' +
      '<span class="badge" aria-hidden="true"></span>';
    b.querySelector("img").src = h.img;
    b.querySelector("img").alt = label(h.id) + " hoodie. " + h.note;
    b.querySelector(".num").textContent = "#" + (i + 1);
    b.querySelector(".lbl").textContent = label(h.id);
    b.addEventListener("click", function () { toggle(h.id); });
    buttons[h.id] = b;
    li.appendChild(b);
    grid.appendChild(li);
  });

  // Photo sources in the footer
  var sources = document.getElementById("sources");
  hoodies.forEach(function (h) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = h.source.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label(h.id) + ": " + h.source.name;
    li.appendChild(a);
    sources.appendChild(li);
  });

  function toggle(id) {
    var at = picks.indexOf(id);
    if (at >= 0) {
      picks.splice(at, 1);
    } else if (picks.length >= MAX) {
      say("You can pick up to 3. Tap one to remove it.");
      return;
    } else {
      picks.push(id);
    }
    save();
    render();
  }

  function render() {
    hoodies.forEach(function (h) {
      var at = picks.indexOf(h.id);
      var b = buttons[h.id];
      b.setAttribute("aria-pressed", String(at >= 0));
      b.querySelector(".badge").textContent = at >= 0 ? String(at + 1) : "";
      b.setAttribute("aria-label", "#" + number(h.id) + " " + label(h.id) + (at >= 0 ? ", picked " + (at + 1) : ""));
    });
    var text = message();
    messageEl.textContent = text || "Tap up to 3 hoodies to make your message.";
    messageEl.classList.toggle("empty", !text);
    copyBtn.disabled = !text;
    shareBtn.disabled = !text;
    clearBtn.disabled = !text;
  }

  var timer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(text); });
    }
    return Promise.resolve(fallback(text));
  }
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  copyBtn.addEventListener("click", function () {
    var text = message();
    if (!text) return;
    copy(text).then(function (ok) {
      if (ok) {
        say("Copied. Paste it in the group chat.");
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy message"; }, 1600);
      } else {
        window.prompt("Copy this message:", text);
      }
    });
  });

  // Share sheet (phones): opens WhatsApp, Telegram and the rest with the message ready
  if (navigator.share) {
    shareBtn.hidden = false;
    shareBtn.addEventListener("click", function () {
      var text = message();
      if (text) navigator.share({ text: text }).catch(function () { /* closed by the user */ });
    });
  }

  clearBtn.addEventListener("click", function () {
    picks = [];
    save();
    render();
  });

  render();
})();
