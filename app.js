(function () {
  "use strict";

  var STORE_KEY = "ejust-hoodie-picks-v1";
  var NAME_KEY = "ejust-hoodie-name";
  var hoodies = window.HOODIES;
  var regions = window.REGIONS;
  var tags = window.TAGS;
  var likes = window.LIKES;

  // picks: { hoodieId: { layout: true, colors: false, ... } }
  var picks = load();
  var filter = { region: "all", tag: "all", onlyPicks: false };

  var grid = document.getElementById("grid");
  var countEl = document.getElementById("count");
  var emptyEl = document.getElementById("empty");
  var barCount = document.getElementById("bar-count");
  var copyBtn = document.getElementById("copy");
  var clearBtn = document.getElementById("clear");
  var nameInput = document.getElementById("name");
  var toast = document.getElementById("toast");

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(picks)); } catch (e) { /* private mode: keep in memory */ }
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else if (k === "class") node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  // Filters
  function chip(label, pressed, onClick) {
    var b = el("button", { type: "button", class: "chip", "aria-pressed": String(pressed), text: label });
    b.addEventListener("click", onClick);
    return b;
  }
  function renderFilters() {
    var rc = document.getElementById("region-chips");
    var tc = document.getElementById("tag-chips");
    rc.textContent = "";
    tc.textContent = "";
    rc.appendChild(chip("All", filter.region === "all", function () { filter.region = "all"; update(); }));
    Object.keys(regions).forEach(function (r) {
      rc.appendChild(chip(regions[r], filter.region === r, function () { filter.region = r; update(); }));
    });
    tc.appendChild(chip("Any", filter.tag === "all", function () { filter.tag = "all"; update(); }));
    var used = {};
    hoodies.forEach(function (h) { h.tags.forEach(function (t) { used[t] = true; }); });
    Object.keys(tags).filter(function (t) { return used[t]; }).forEach(function (t) {
      tc.appendChild(chip(tags[t], filter.tag === t, function () { filter.tag = filter.tag === t ? "all" : t; update(); }));
    });
  }

  var heartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';

  function card(h) {
    var picked = !!picks[h.id];
    var heart = el("button", { type: "button", class: "heart", "aria-pressed": String(picked), "aria-label": "Pick " + h.school + " hoodie" });
    heart.innerHTML = heartSvg;
    heart.addEventListener("click", function () {
      if (picks[h.id]) delete picks[h.id]; else picks[h.id] = {};
      save(); update();
    });

    var img = el("img", { src: h.img, alt: h.school + " hoodie. " + h.note, loading: "lazy", width: "600", height: "600" });
    var photo = el("a", { class: "photo", href: h.img, target: "_blank", rel: "noopener", "aria-label": "Open the " + h.school + " photo larger" }, [img]);

    var sw = el("div", { class: "swatches", "aria-label": "Main colours" });
    h.colors.forEach(function (c) { sw.appendChild(el("span", { class: "swatch", style: "background:" + c, title: c })); });

    var tagList = el("ul", { class: "tags" });
    h.tags.forEach(function (t) { tagList.appendChild(el("li", { text: tags[t] || t })); });

    var likeBox = el("div", { class: "likes", role: "group", "aria-label": "What you like about it" }, [
      el("span", { class: "likes-label", text: "What do you like about it?" })
    ]);
    Object.keys(likes).forEach(function (k) {
      var on = !!(picks[h.id] && picks[h.id][k]);
      var b = el("button", { type: "button", class: "like", "aria-pressed": String(on), text: likes[k] });
      b.addEventListener("click", function () {
        if (!picks[h.id]) picks[h.id] = {};
        picks[h.id][k] = !picks[h.id][k];
        save(); update();
      });
      likeBox.appendChild(b);
    });

    var src = el("a", { class: "source", href: h.source.url, target: "_blank", rel: "noopener", text: "Source: " + h.source.name });

    return el("article", { class: "card" + (picked ? " picked" : "") }, [
      photo, heart,
      el("div", { class: "meta" }, [el("h3", { class: "school", text: h.school }), el("span", { class: "region", text: regions[h.region] })]),
      el("p", { class: "note", text: h.note }),
      sw, tagList, likeBox, src
    ]);
  }

  function visible() {
    return hoodies.filter(function (h) {
      if (filter.region !== "all" && h.region !== filter.region) return false;
      if (filter.tag !== "all" && h.tags.indexOf(filter.tag) === -1) return false;
      if (filter.onlyPicks && !picks[h.id]) return false;
      return true;
    });
  }

  function update() {
    renderFilters();
    var list = visible();
    grid.textContent = "";
    list.forEach(function (h) { grid.appendChild(card(h)); });
    emptyEl.hidden = list.length > 0;
    countEl.textContent = "Showing " + list.length + " of " + hoodies.length + " hoodies";
    var n = Object.keys(picks).length;
    barCount.textContent = n === 1 ? "1 pick" : n + " picks";
    copyBtn.disabled = n === 0;
    clearBtn.disabled = n === 0;
  }

  function summary() {
    var name = nameInput.value.trim() || "Someone";
    var lines = [name + "'s hoodie picks (" + Object.keys(picks).length + "):"];
    hoodies.forEach(function (h) {
      var p = picks[h.id];
      if (!p) return;
      var why = Object.keys(likes).filter(function (k) { return p[k]; }).map(function (k) { return likes[k].toLowerCase(); });
      lines.push("- " + h.school + " (" + h.id + ")" + (why.length ? ": likes the " + why.join(", ") : ""));
    });
    return lines.join("\n");
  }

  var toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  copyBtn.addEventListener("click", function () {
    var text = summary();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { say("Copied. Paste it in the group chat."); }, function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  });
  function fallbackCopy(text) {
    var ta = el("textarea", { readonly: "", style: "position:fixed;opacity:0" });
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    if (ok) say("Copied. Paste it in the group chat.");
    else window.prompt("Copy your picks:", text);
  }

  clearBtn.addEventListener("click", function () {
    if (!window.confirm("Remove all your picks?")) return;
    picks = {};
    save(); update();
    say("Picks cleared.");
  });

  document.getElementById("only-picks").addEventListener("change", function (e) {
    filter.onlyPicks = e.target.checked;
    update();
  });

  try { nameInput.value = localStorage.getItem(NAME_KEY) || ""; } catch (e) { /* ignore */ }
  nameInput.addEventListener("input", function () {
    try { localStorage.setItem(NAME_KEY, nameInput.value); } catch (e) { /* ignore */ }
  });

  update();
})();
