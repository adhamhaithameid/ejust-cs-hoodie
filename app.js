(function () {
  "use strict";

  var groups = window.GROUPS;
  var labels = window.LABELS;
  // Order the hoodies by group. The numbers on the cards follow this order.
  var hoodies = [];
  groups.forEach(function (g) {
    window.HOODIES.forEach(function (h) { if (h.region === g.id) hoodies.push(h); });
  });
  var store = window.VoteStore;
  var PICK_KEY = "ejust-hoodie-draft-v3";

  var $ = function (id) { return document.getElementById(id); };
  var grid = $("grid"), bar = $("bar"), barCount = $("bar-count");
  var reviewBtn = $("review"), clearBtn = $("clear");
  var sheet = $("sheet"), sheetList = $("sheet-list"), sheetError = $("sheet-error"), sendBtn = $("send");
  var resultsEl = $("results"), resultsLead = $("results-lead"), gate = $("results-gate");
  var toast = $("toast");

  var ready = false;        // store answered
  var sending = false;
  var draft = loadDraft();  // ids picked but not sent
  var latest = null;        // last totals
  var watching = false;

  function label(id) { return labels[id] || id; }
  function number(id) {
    for (var i = 0; i < hoodies.length; i++) if (hoodies[i].id === id) return i + 1;
    return 0;
  }
  function byId(id) {
    for (var i = 0; i < hoodies.length; i++) if (hoodies[i].id === id) return hoodies[i];
    return null;
  }
  function voted() { return !!store.myVote; }

  function loadDraft() {
    try { return (JSON.parse(sessionStorage.getItem(PICK_KEY)) || []).filter(byId); } catch (e) { return []; }
  }
  function saveDraft() {
    try { sessionStorage.setItem(PICK_KEY, JSON.stringify(draft)); } catch (e) { /* ignore */ }
  }

  var checkSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';

  // Groups: a heading and a grid each, plus a row of jump buttons at the top
  var lists = {};
  var jump = $("jump");
  groups.forEach(function (g) {
    var count = hoodies.filter(function (h) { return h.region === g.id; }).length;
    if (!count) return;
    var sec = document.createElement("section");
    sec.className = "group";
    sec.id = "group-" + g.id;
    sec.setAttribute("aria-labelledby", "group-title-" + g.id);
    sec.innerHTML = '<div class="group-head"><h2></h2><span class="group-count"></span></div><p class="group-note"></p><ul class="grid"></ul>';
    sec.querySelector("h2").id = "group-title-" + g.id;
    sec.querySelector("h2").textContent = g.title;
    sec.querySelector(".group-count").textContent = count;
    sec.querySelector(".group-note").textContent = g.note;
    lists[g.id] = sec.querySelector(".grid");
    lists[g.id].setAttribute("aria-label", g.title);
    grid.appendChild(sec);

    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = g.title;
    chip.addEventListener("click", function () {
      var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      sec.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    jump.appendChild(chip);
  });
  $("count-all").textContent = hoodies.length;

  // Cards
  var cards = {};
  hoodies.forEach(function (h, i) {
    var li = document.createElement("li");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "option";
    b.setAttribute("aria-pressed", "false");
    b.innerHTML =
      '<span class="photo"><img alt="" loading="lazy" decoding="async" width="600" height="600"></span>' +
      '<span class="name"><span class="num"></span><span class="lbl"></span></span>' +
      '<span class="check">' + checkSvg + '</span>';
    var img = b.querySelector("img");
    img.src = h.img;
    img.alt = label(h.id) + " hoodie. " + h.note;
    b.querySelector(".num").textContent = "#" + (i + 1);
    b.querySelector(".lbl").textContent = label(h.id);
    b.addEventListener("click", function () { toggle(h.id); });
    cards[h.id] = b;
    li.appendChild(b);
    lists[h.region].appendChild(li);
  });

  // Photo sources
  hoodies.forEach(function (h) {
    if (!h.source) return; // drawn for this vote
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = h.source.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label(h.id) + ": " + h.source.name;
    li.appendChild(a);
    $("sources").appendChild(li);
  });

  function toggle(id) {
    if (!ready || voted()) return;
    var at = draft.indexOf(id);
    if (at >= 0) draft.splice(at, 1); else draft.push(id);
    saveDraft();
    renderVote();
  }

  function renderVote() {
    var mine = store.myVote || draft;
    var locked = !ready || voted();
    hoodies.forEach(function (h) {
      var on = mine.indexOf(h.id) >= 0;
      var b = cards[h.id];
      b.setAttribute("aria-pressed", String(on));
      b.disabled = locked;
      b.classList.toggle("locked", voted());
      b.setAttribute("aria-label", "#" + number(h.id) + " " + label(h.id) + (on ? ", picked" : ""));
    });
    $("voted-banner").hidden = !voted();
    $("preview-banner").hidden = !(ready && store.mode === "preview");
    var n = draft.length;
    barCount.textContent = n === 0 ? "Pick the ones you like" : n === 1 ? "1 picked" : n + " picked";
    reviewBtn.disabled = n === 0;
    clearBtn.hidden = n === 0;
    bar.classList.toggle("hidden", !ready || voted() || currentView() !== "vote");
  }

  // Review sheet
  function openSheet() {
    if (!draft.length) return;
    sheetList.textContent = "";
    hoodies.forEach(function (h) {
      if (draft.indexOf(h.id) === -1) return;
      var li = document.createElement("li");
      var img = document.createElement("img");
      img.src = h.img;
      img.alt = "";
      img.width = 44;
      img.height = 44;
      var span = document.createElement("span");
      span.textContent = "#" + number(h.id) + " " + label(h.id);
      li.appendChild(img);
      li.appendChild(span);
      sheetList.appendChild(li);
    });
    $("sheet-title").textContent = draft.length === 1 ? "Send your vote for 1 hoodie?" : "Send your vote for " + draft.length + " hoodies?";
    sheetError.hidden = true;
    if (typeof sheet.showModal === "function") sheet.showModal(); else sheet.setAttribute("open", "");
    sendBtn.focus();
  }
  function closeSheet() {
    if (typeof sheet.close === "function") sheet.close(); else sheet.removeAttribute("open");
  }

  sendBtn.addEventListener("click", function () {
    if (sending || !draft.length) return;
    sending = true;
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending…";
    store.submit(draft.slice()).then(function (res) {
      sending = false;
      sendBtn.disabled = false;
      sendBtn.textContent = "Send vote";
      if (res.ok) {
        draft = [];
        saveDraft();
        closeSheet();
        say("Thanks. Your vote is in.");
        location.hash = "#results";
        renderAll();
      } else if (res.reason === "already") {
        sheetError.textContent = "This device already voted. Each person can vote once.";
        sheetError.hidden = false;
        if (!store.myVote) store.myVote = [];
        renderAll();
      } else {
        sheetError.textContent = "Your vote did not go through. Check your connection and try again.";
        sheetError.hidden = false;
      }
    });
  });

  sheet.addEventListener("click", function (e) {
    if (e.target === sheet) closeSheet(); // tap on the dimmed area
  });
  reviewBtn.addEventListener("click", openSheet);
  clearBtn.addEventListener("click", function () {
    draft = [];
    saveDraft();
    renderVote();
  });

  // Results
  var rows = {};
  function buildResults() {
    hoodies.forEach(function (h) {
      var li = document.createElement("li");
      li.className = "row";
      li.innerHTML =
        '<img alt="" width="48" height="48" loading="lazy">' +
        '<div class="row-main">' +
          '<div class="row-top"><span class="row-name"></span><span class="row-count"></span></div>' +
          '<div class="track"><span class="fill"></span></div>' +
        '</div>';
      li.querySelector("img").src = h.img;
      li.querySelector(".row-name").textContent = "#" + number(h.id) + " " + label(h.id);
      rows[h.id] = li;
      resultsEl.appendChild(li);
    });
  }
  buildResults();

  function renderResults() {
    var showGate = ready && !voted();
    gate.hidden = !showGate;
    resultsEl.hidden = !ready || showGate || !latest;
    if (!ready) { resultsLead.textContent = "Loading…"; return; }
    if (showGate) { resultsLead.textContent = "The results open after you vote."; return; }
    if (!latest) { resultsLead.textContent = "Loading the votes…"; return; }

    var total = latest.total;
    resultsLead.textContent = total === 1 ? "1 person voted so far." : total + " people voted so far.";
    var order = hoodies.slice().sort(function (a, b) {
      return (latest.counts[b.id] - latest.counts[a.id]) || (number(a.id) - number(b.id));
    });
    var max = Math.max(1, latest.counts[order[0].id]);
    order.forEach(function (h, i) {
      var li = rows[h.id];
      var c = latest.counts[h.id];
      li.querySelector(".row-count").textContent = c + (total ? " · " + Math.round((c / total) * 100) + "%" : "");
      li.querySelector(".fill").style.transform = "scaleX(" + (c / max) + ")";
      li.classList.toggle("mine", (store.myVote || []).indexOf(h.id) >= 0);
      li.classList.toggle("top", c > 0 && c === max);
      li.setAttribute("aria-label", "#" + number(h.id) + " " + label(h.id) + ": " + c + (c === 1 ? " vote" : " votes"));
      resultsEl.appendChild(li); // moves the row into sorted order
    });
  }

  function startWatch() {
    if (watching || !voted()) return;
    watching = true;
    store.watch(function (t) {
      if (!t) { resultsLead.textContent = "The results cannot load right now. Try again later."; return; }
      latest = t;
      renderResults();
    });
  }

  // Navigation (hash based, so the back button works and links open the right view)
  function currentView() { return location.hash === "#results" ? "results" : "vote"; }
  function showView() {
    var v = currentView();
    $("view-vote").hidden = v !== "vote";
    $("view-results").hidden = v !== "results";
    document.querySelectorAll(".tab").forEach(function (t) {
      if (t.getAttribute("data-view") === v) t.setAttribute("aria-current", "page");
      else t.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", function () { showView(); renderAll(); });

  function renderAll() {
    renderVote();
    if (voted()) startWatch();
    renderResults();
    if (typeof placeTop === "function") placeTop();
  }

  // Back-to-top button: shows after some scrolling, sits above the bottom bar
  var totop = $("totop");
  function placeTop() {
    totop.hidden = window.scrollY < 600;
    totop.classList.toggle("lift", !bar.classList.contains("hidden"));
  }
  window.addEventListener("scroll", placeTop, { passive: true });
  totop.addEventListener("click", function () {
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  var timer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  // Start
  showView();
  renderAll();
  store.init().then(function () {
    ready = true;
    if (voted()) { draft = []; saveDraft(); }
    renderAll();
  }, function () {
    resultsLead.textContent = "The vote store cannot be reached right now.";
    $("preview-banner").textContent = "The vote store cannot be reached right now. Try again later.";
    $("preview-banner").hidden = false;
  });
})();
