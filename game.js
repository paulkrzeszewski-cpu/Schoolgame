(function () {
  "use strict";

  var USERS_KEY = "schoolgame.users.v1";
  var SESSION_KEY = "schoolgame.session.v1";

  // Circle positions on the map (same order as MONSTERS).
  var MAP_NODES = [
    { x: 150, y: 160 },
    { x: 650, y: 330 },
    { x: 180, y: 520 },
    { x: 630, y: 700 },
    { x: 200, y: 900 },
    { x: 600, y: 1050 }
  ];

  function $(id) { return document.getElementById(id); }

  // ---------- Storage ----------
  function loadUsers() {
    try {
      var raw = localStorage.getItem(USERS_KEY);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (e) {
      return {};
    }
  }

  function saveUsers() {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) { /* storage is full or blocked */ }
  }

  function readSession() {
    try { return localStorage.getItem(SESSION_KEY) || ""; } catch (e) { return ""; }
  }

  function writeSession(key) {
    try {
      if (key) { localStorage.setItem(SESSION_KEY, key); }
      else { localStorage.removeItem(SESSION_KEY); }
    } catch (e) { /* ignore */ }
  }

  // ---------- State ----------
  var users = loadUsers();
  var currentUser = null;
  var activeMonsterIndex = -1;
  var runId = 0;
  var timeouts = [];

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTeacher(id) {
    for (var i = 0; i < TEACHERS.length; i++) {
      if (TEACHERS[i].id === id) { return TEACHERS[i]; }
    }
    return null;
  }

  function later(fn, ms, run) {
    var t = setTimeout(function () {
      if (run === runId) { fn(); }
    }, ms);
    timeouts.push(t);
  }

  function clearTimers() {
    for (var i = 0; i < timeouts.length; i++) { clearTimeout(timeouts[i]); }
    timeouts = [];
  }

  // ---------- Sounds ----------
  var SOUNDS = {
    tap: "sounds/tap.mp3",
    shake: "sounds/egg-shake.mp3",
    crack: "sounds/egg-crack.mp3",
    pop: "sounds/confetti-pop.mp3",
    celebrate: "sounds/celebrate-kazoo.mp3"
  };
  var soundCache = {};

  function playSound(name) {
    var src = SOUNDS[name];
    if (!src || typeof Audio === "undefined") { return; }
    try {
      if (!soundCache[name]) {
        soundCache[name] = new Audio(src);
        soundCache[name].preload = "auto";
      }
      var a = soundCache[name].cloneNode();
      a.volume = 0.85;
      var p = a.play();
      if (p && p.catch) { p.catch(function () {}); }
    } catch (e) { /* sound is blocked or missing */ }
  }

  // ---------- Screens ----------
  function showScreen(name) {
    $("login-screen").classList.toggle("hidden", name !== "login");
    $("signup-screen").classList.toggle("hidden", name !== "signup");
    $("teacher-screen").classList.toggle("hidden", name !== "teacher");
    $("map-screen").classList.toggle("hidden", name !== "map");
    if (name === "teacher") { renderTeachers(); }
    if (name === "map") { renderMap(); }
  }

  function route() {
    if (!currentUser) { showScreen("login"); return; }
    if (!getTeacher(currentUser.teacherId)) { showScreen("teacher"); return; }
    showScreen("map");
  }

  // ---------- Auth ----------
  function startSession(key) {
    currentUser = users[key];
    writeSession(key);
    $("login-pass").value = "";
    $("signup-pass").value = "";
    $("signup-pass2").value = "";
    route();
  }

  function handleLogin(ev) {
    ev.preventDefault();
    var name = $("login-name").value.trim();
    var pass = $("login-pass").value;
    var err = $("login-error");
    err.textContent = "";

    if (name.length < 2) { err.textContent = "Type your name."; return; }
    if (pass.length < 4) { err.textContent = "Use a password with at least 4 letters or numbers."; return; }

    var key = name.toLowerCase();
    var user = users[key];
    if (!user) { err.textContent = "No account with that name. Create one first."; return; }
    if (user.password !== pass) { err.textContent = "That password is not right."; return; }
    startSession(key);
  }

  function handleSignup(ev) {
    ev.preventDefault();
    var name = $("signup-name").value.trim();
    var pass = $("signup-pass").value;
    var pass2 = $("signup-pass2").value;
    var err = $("signup-error");
    err.textContent = "";

    if (name.length < 2) { err.textContent = "Type your name."; return; }
    if (pass.length < 4) { err.textContent = "Use a password with at least 4 letters or numbers."; return; }
    if (pass !== pass2) { err.textContent = "The two passwords are not the same."; return; }

    var key = name.toLowerCase();
    if (users[key]) { err.textContent = "That name is already used. Log in instead."; return; }

    users[key] = {
      name: name,
      password: pass,
      teacherId: null,
      progress: 0
    };
    saveUsers();
    startSession(key);
  }

  function logout() {
    closeOverlay();
    currentUser = null;
    writeSession("");
    $("login-name").value = "";
    $("login-pass").value = "";
    $("login-error").textContent = "";
    showScreen("login");
  }

  // ---------- Teacher ----------
  function renderTeachers() {
    var list = $("teacher-list");
    list.innerHTML = "";
    TEACHERS.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "teacher-card";
      btn.style.setProperty("--c1", t.color);
      btn.style.setProperty("--c2", t.color2);
      var plain = t.name.replace(/^(Mrs|Mr|Ms|Miss|Dr)\.?\s+/i, "").trim();
      var initial = (plain || t.name).charAt(0).toUpperCase();
      btn.innerHTML = '<span class="avatar">' + escapeHtml(initial) +
        '</span><span class="t-name">' + escapeHtml(t.name) + "</span>";
      btn.addEventListener("click", function () { chooseTeacher(t.id); });
      list.appendChild(btn);
    });
  }

  function chooseTeacher(id) {
    if (!currentUser || !getTeacher(id)) { return; }
    currentUser.teacherId = id;
    saveUsers();
    showScreen("map");
  }

  // ---------- Map ----------
  function roadPath() {
    var n = MAP_NODES;
    var d = "M " + n[0].x + " 0 L " + n[0].x + " " + n[0].y;
    for (var i = 1; i < n.length; i++) {
      var a = n[i - 1];
      var b = n[i];
      var dy = b.y - a.y;
      d += " C " + a.x + " " + (a.y + dy * 0.55) + ", " +
        b.x + " " + (b.y - dy * 0.55) + ", " + b.x + " " + b.y;
    }
    return d;
  }

  function buildScenery() {
    var html = "";
    var cloud = function (x, y, s) {
      return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" fill="#ffffff" opacity="0.85">' +
        '<ellipse cx="0" cy="0" rx="46" ry="24"/>' +
        '<ellipse cx="34" cy="-12" rx="34" ry="22"/>' +
        '<ellipse cx="-32" cy="-6" rx="30" ry="18"/>' +
        "</g>";
    };
    var tree = function (x, y, s) {
      return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
        '<rect x="-7" y="0" width="14" height="34" rx="5" fill="#a2703f"/>' +
        '<circle cx="0" cy="-14" r="30" fill="#4fb85c"/>' +
        '<circle cx="-22" cy="4" r="22" fill="#5cc96a"/>' +
        '<circle cx="22" cy="4" r="22" fill="#5cc96a"/>' +
        '<circle cx="-8" cy="-26" r="12" fill="#83e08c" opacity="0.7"/>' +
        "</g>";
    };
    var flower = function (x, y, c) {
      return '<g transform="translate(' + x + " " + y + ')">' +
        '<circle cx="-7" cy="0" r="6" fill="' + c + '"/>' +
        '<circle cx="7" cy="0" r="6" fill="' + c + '"/>' +
        '<circle cx="0" cy="-7" r="6" fill="' + c + '"/>' +
        '<circle cx="0" cy="6" r="6" fill="' + c + '"/>' +
        '<circle cx="0" cy="0" r="5" fill="#ffe066"/>' +
        "</g>";
    };

    html += cloud(90, 60, 1);
    html += cloud(690, 120, 0.85);
    html += cloud(430, 440, 0.8);
    html += cloud(120, 690, 0.75);
    html += cloud(700, 850, 0.8);
    html += cloud(420, 1010, 0.7);

    // Hills at the bottom
    html += '<ellipse cx="140" cy="1150" rx="320" ry="95" fill="#7fd06f"/>';
    html += '<ellipse cx="650" cy="1160" rx="340" ry="90" fill="#6fc45e"/>';
    html += '<ellipse cx="400" cy="1190" rx="300" ry="70" fill="#8bdb7a"/>';

    // Bushes and trees along the sides
    html += tree(48, 360, 0.9);
    html += tree(748, 560, 1);
    html += tree(52, 760, 0.85);
    html += tree(750, 980, 0.9);
    html += tree(50, 1040, 0.8);

    html += flower(70, 230, "#ff8ad0");
    html += flower(730, 250, "#ffd93d");
    html += flower(60, 610, "#ffffff");
    html += flower(745, 760, "#b56bff");
    html += flower(95, 950, "#ff8a3d");
    html += flower(700, 1105, "#ff8ad0");
    html += flower(370, 90, "#ffd93d");
    html += flower(480, 870, "#ffffff");

    $("scenery").innerHTML = html;
  }

  function nodeMarkup(i, state, teacher) {
    if (state === "locked") {
      return '<circle class="base" r="42" fill="#aab3bf" stroke="#8a95a3" stroke-width="6"/>' +
        '<rect x="-12" y="-2" width="24" height="20" rx="5" fill="#eef2f6"/>' +
        '<path d="M-7 -2 v-7 a7 7 0 0 1 14 0 v7" fill="none" stroke="#eef2f6" stroke-width="4.5"/>' +
        '<circle cx="0" cy="8" r="3" fill="#8a95a3"/>';
    }
    if (state === "current") {
      return '<circle class="pulse" r="46" fill="none" stroke="#ffffff" stroke-width="6"/>' +
        '<circle class="base" r="42" fill="#ffffff" stroke="' + teacher.color + '" stroke-width="8"/>' +
        '<text y="11" text-anchor="middle" font-size="34" font-weight="bold" fill="' +
        teacher.color + '">' + (i + 1) + "</text>";
    }
    var m = MONSTERS[i];
    return '<circle class="base" r="42" fill="' + m.color + '" stroke="#ffffff" stroke-width="7"/>' +
      '<circle cx="-14" cy="-6" r="9" fill="#ffffff"/>' +
      '<circle cx="14" cy="-6" r="9" fill="#ffffff"/>' +
      '<circle cx="-13" cy="-5" r="4.5" fill="#22243a"/>' +
      '<circle cx="15" cy="-5" r="4.5" fill="#22243a"/>' +
      '<path d="M-11 12 Q0 23 11 12" fill="none" stroke="#22243a" stroke-width="4" stroke-linecap="round"/>';
  }

  function renderMap() {
    if (!currentUser) { return; }
    var teacher = getTeacher(currentUser.teacherId);
    if (!teacher) { return; }

    var total = MONSTERS.length;
    var progress = Math.max(0, Math.min(Number(currentUser.progress) || 0, total));

    $("chip-user").textContent = currentUser.name;
    $("chip-teacher").textContent = teacher.name;
    $("chip-count").textContent = progress + " / " + total + " monsters";
    $("finish-banner").classList.toggle("hidden", progress < total);

    var d = roadPath();
    var roadEls = document.querySelectorAll(".road-outline, .road-color, .road-dash");
    for (var r = 0; r < roadEls.length; r++) { roadEls[r].setAttribute("d", d); }

    var html = "";
    for (var i = 0; i < MAP_NODES.length && i < total; i++) {
      var state = i < progress ? "done" : (i === progress ? "current" : "locked");
      var node = MAP_NODES[i];
      html += '<g class="node ' + state + '" transform="translate(' +
        node.x + " " + node.y + ')" data-index="' + i + '">' +
        nodeMarkup(i, state, teacher) + "</g>";
    }
    $("nodes").innerHTML = html;
  }

  // ---------- Monster art ----------
  function monsterArt(m) {
    var topper = "";
    if (m.topper === "horns") {
      topper =
        '<path d="M64 62 C 52 40 58 24 68 18 C 78 30 84 46 82 68 Z" fill="' + m.dark + '"/>' +
        '<path d="M136 62 C 148 40 142 24 132 18 C 122 30 116 46 118 68 Z" fill="' + m.dark + '"/>';
    } else if (m.topper === "antennae") {
      topper =
        '<path d="M80 60 Q 68 32 58 26" fill="none" stroke="' + m.dark + '" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="56" cy="24" r="12" fill="' + m.dark + '"/>' +
        '<circle cx="53" cy="21" r="4" fill="#ffffff" opacity="0.7"/>' +
        '<path d="M120 60 Q 132 32 142 26" fill="none" stroke="' + m.dark + '" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="144" cy="24" r="12" fill="' + m.dark + '"/>' +
        '<circle cx="141" cy="21" r="4" fill="#ffffff" opacity="0.7"/>';
    } else if (m.topper === "ears") {
      topper =
        '<circle cx="42" cy="78" r="25" fill="' + m.dark + '"/>' +
        '<circle cx="42" cy="78" r="13" fill="' + m.belly + '"/>' +
        '<circle cx="158" cy="78" r="25" fill="' + m.dark + '"/>' +
        '<circle cx="158" cy="78" r="13" fill="' + m.belly + '"/>';
    }

    return topper +
      '<ellipse cx="62" cy="180" rx="22" ry="12" fill="' + m.dark + '"/>' +
      '<ellipse cx="138" cy="180" rx="22" ry="12" fill="' + m.dark + '"/>' +
      '<ellipse cx="100" cy="118" rx="66" ry="64" fill="' + m.color + '"/>' +
      '<ellipse cx="100" cy="144" rx="40" ry="32" fill="' + m.belly + '"/>' +
      '<ellipse cx="56" cy="120" rx="10" ry="7" fill="' + m.dark + '" opacity="0.22"/>' +
      '<ellipse cx="144" cy="120" rx="10" ry="7" fill="' + m.dark + '" opacity="0.22"/>' +
      '<ellipse cx="74" cy="96" rx="18" ry="20" fill="#ffffff"/>' +
      '<ellipse cx="126" cy="96" rx="18" ry="20" fill="#ffffff"/>' +
      '<circle cx="77" cy="99" r="9" fill="#22243a"/>' +
      '<circle cx="129" cy="99" r="9" fill="#22243a"/>' +
      '<circle cx="80" cy="95" r="3.2" fill="#ffffff"/>' +
      '<circle cx="132" cy="95" r="3.2" fill="#ffffff"/>' +
      '<path d="M76 130 Q 100 152 124 130" fill="none" stroke="#22243a" stroke-width="6" stroke-linecap="round"/>';
  }

  function monsterSvg(m) {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' + monsterArt(m) + "</svg>";
  }

  function eggSvg(m) {
    return '<svg class="egg-svg" viewBox="0 0 300 340" aria-hidden="true">' +
      '<g class="egg-monster"><g transform="translate(65 150) scale(0.85)">' + monsterArt(m) + "</g></g>" +
      // bottom shell
      '<path class="egg-bottom" d="M62 165 L74 152 L92 168 L110 152 L128 168 L146 152 L164 168 L182 152 L200 168 L218 152 L238 165 C238 252 198 312 150 312 C102 312 62 252 62 165 Z" fill="#fff3d1" stroke="#e0a94a" stroke-width="8" stroke-linejoin="round"/>' +
      '<ellipse cx="112" cy="238" rx="15" ry="11" fill="#ffd98a"/>' +
      '<ellipse cx="188" cy="256" rx="11" ry="8" fill="#ffd98a"/>' +
      '<ellipse cx="150" cy="290" rx="13" ry="9" fill="#ffd98a"/>' +
      // top shell
      '<path class="egg-top" d="M150 28 C204 28 238 96 238 165 L218 152 L200 168 L182 152 L164 168 L146 152 L128 168 L110 152 L92 168 L74 152 L62 165 C62 96 96 28 150 28 Z" fill="#fff8e6" stroke="#e0a94a" stroke-width="8" stroke-linejoin="round"/>' +
      '<ellipse cx="118" cy="92" rx="13" ry="10" fill="#ffe3a3"/>' +
      '<ellipse cx="186" cy="118" rx="9" ry="7" fill="#ffe3a3"/>' +
      '<path d="M98 88 Q 104 62 122 48" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>' +
      "</svg>";
  }

  // ---------- Question overlay ----------
  function openQuestion(index) {
    var m = MONSTERS[index];
    if (!m) { return; }

    clearTimers();
    runId++;
    var run = runId;
    activeMonsterIndex = index;

    var eggStage = $("egg-stage");
    eggStage.className = "egg-stage";
    eggStage.innerHTML = eggSvg(m);

    $("question-text").textContent = m.question;
    var fb = $("feedback");
    fb.textContent = "";
    fb.className = "feedback";
    $("confetti").innerHTML = "";

    var opts = $("options");
    opts.innerHTML = "";
    m.options.forEach(function (text, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.textContent = text;
      btn.addEventListener("click", function () { answer(i, btn, run); });
      opts.appendChild(btn);
    });

    $("question-card").classList.remove("hidden");
    $("collected-card").classList.add("hidden");
    $("overlay").classList.remove("hidden");
  }

  function answer(i, btn, run) {
    if (activeMonsterIndex < 0 || run !== runId) { return; }
    var m = MONSTERS[activeMonsterIndex];
    if (!m) { return; }

    var buttons = $("options").querySelectorAll("button");
    var fb = $("feedback");

    if (i === m.answer) {
      btn.classList.add("correct");
      for (var b = 0; b < buttons.length; b++) {
        buttons[b].disabled = true;
        if (buttons[b] !== btn) { buttons[b].classList.add("dim"); }
      }
      fb.textContent = "Yes! Crack the egg!";
      fb.className = "feedback good";

      var eggStage = $("egg-stage");
      eggStage.classList.add("shaking");
      playSound("shake");
      later(function () {
        eggStage.classList.add("cracked");
        playSound("crack");
      }, 600, run);
      later(function () { showCollected(m); }, 1350, run);
    } else {
      btn.classList.add("wrong");
      btn.disabled = true;
      fb.textContent = "Not quite. Try again!";
      fb.className = "feedback";
    }
  }

  function showCollected(m) {
    currentUser.progress = Math.max(Number(currentUser.progress) || 0, activeMonsterIndex + 1);
    saveUsers();
    renderMap();

    $("monster-show").innerHTML = monsterSvg(m);
    $("monster-name").textContent = m.name;
    $("question-card").classList.add("hidden");
    $("collected-card").classList.remove("hidden");
    burstConfetti();
    playSound("pop");
    later(function () { playSound("celebrate"); }, 450, runId);
  }

  function burstConfetti() {
    var box = $("confetti");
    var colors = ["#ff5d73", "#ffb703", "#06d6a0", "#3fa9f5", "#b56bff", "#ff8a3d"];
    var html = "";
    for (var i = 0; i < 90; i++) {
      var ang = Math.random() * Math.PI * 2;
      var dist = 90 + Math.random() * 240;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist + 60;
      var rot = Math.round(Math.random() * 720 - 360);
      var delay = (Math.random() * 0.12).toFixed(2);
      var c = colors[i % colors.length];
      var round = Math.random() < 0.35;
      var shape = round ? "border-radius:50%;width:9px;height:9px;" : "";
      html += '<span style="background:' + c + ";--dx:" + dx.toFixed(0) + "px;--dy:" +
        dy.toFixed(0) + "px;--rot:" + rot + "deg;--delay:" + delay + "s;" + shape + '"></span>';
    }
    box.innerHTML = html;
  }

  function closeOverlay() {
    clearTimers();
    runId++;
    activeMonsterIndex = -1;
    $("confetti").innerHTML = "";
    $("overlay").classList.add("hidden");
    $("egg-stage").classList.remove("shaking", "cracked");
  }

  // ---------- Wire up ----------
  function init() {
    buildScenery();

    $("login-form").addEventListener("submit", handleLogin);
    $("signup-form").addEventListener("submit", handleSignup);
    $("go-signup").addEventListener("click", function () {
      $("signup-error").textContent = "";
      showScreen("signup");
    });
    $("go-login").addEventListener("click", function () {
      $("login-error").textContent = "";
      showScreen("login");
    });
    $("logout-btn").addEventListener("click", logout);

    $("close-overlay").addEventListener("click", closeOverlay);
    $("back-to-map").addEventListener("click", closeOverlay);

    $("nodes").addEventListener("click", function (ev) {
      var node = ev.target.closest ? ev.target.closest(".node.current") : null;
      if (!node) { return; }
      var idx = Number(node.getAttribute("data-index"));
      if (isNaN(idx)) { return; }
      playSound("tap");
      openQuestion(idx);
    });

    var saved = readSession();
    if (saved && users[saved]) { currentUser = users[saved]; }
    route();
  }

  init();
})();
