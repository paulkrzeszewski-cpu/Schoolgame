// Schoolgame - game logic.
// Accounts, progress and collected monsters are kept as JSON in the browser's localStorage.
// Monsters, rarities and questions stay in data.js.

(function () {
  "use strict";

  var USERS_KEY = "schoolgame-users";
  var CURRENT_KEY = "schoolgame-current";
  var SVG_NS = "http://www.w3.org/2000/svg";
  var MAX_WRONG = 2; // wrong tries on one question before the egg stays closed
  // 100 circles for the 100 monsters, plus 21 bonus circles where copies can happen.
  // With the fairness rules below, all 100 monsters are always collected by circle 121.
  var ROAD_CIRCLES = 121;

  var $ = function (id) { return document.getElementById(id); };

  // ---------- Sounds ----------
  // The MP3 files are in the sounds folder. They load when the page opens,
  // so the tap and the pop play right away.
  var SOUNDS = {
    tap: "sounds/tap.mp3",
    shake: "sounds/egg-shake.mp3",
    crack: "sounds/egg-crack.mp3",
    pop: "sounds/confetti-pop.mp3",
    celebrate: "sounds/celebrate-kazoo.mp3"
  };
  var soundCache = {};
  var SOUND_KEY = "schoolgame-sound";
  var soundOn = true;

  function loadSoundSetting() {
    try { soundOn = localStorage.getItem(SOUND_KEY) !== "off"; } catch (e) { soundOn = true; }
    renderSoundBtn();
  }

  function saveSoundSetting() {
    try { localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off"); } catch (e) { /* ignore */ }
  }

  function renderSoundBtn() {
    var b = $("sound-btn");
    if (!b) return;
    b.textContent = soundOn ? "Sound: on" : "Sound: off";
    b.setAttribute("aria-pressed", soundOn ? "true" : "false");
  }

  function toggleSound() {
    soundOn = !soundOn;
    saveSoundSetting();
    renderSoundBtn();
  }

  function preloadSounds() {
    if (typeof Audio === "undefined") return;
    Object.keys(SOUNDS).forEach(function (name) {
      try {
        var a = new Audio();
        a.preload = "auto";
        a.src = SOUNDS[name];
        a.volume = 0.85;
        a.load();
        soundCache[name] = a;
      } catch (e) { /* sound is blocked or missing */ }
    });
  }

  // Play a sound. When onDone is given, call it after the sound ends.
  function playSound(name, onDone) {
    var a = soundCache[name];
    if (!a || !soundOn) {
      if (onDone) onDone();
      return;
    }
    var done = false;
    var timer = null;
    var finish = function () {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      a.removeEventListener("ended", finish);
      if (onDone) onDone();
    };
    try {
      a.currentTime = 0;
      if (onDone) {
        a.addEventListener("ended", finish);
        // Fallback: "ended" may not fire when the sound is blocked or slow to load.
        timer = setTimeout(finish, (isFinite(a.duration) && a.duration > 0) ? a.duration * 1000 + 300 : 1000);
      }
      var p = a.play();
      if (p && p.catch) p.catch(function () { finish(); });
    } catch (e) {
      finish(); /* sound is blocked or missing */
    }
  }

  // ---------- JSON "database" (localStorage) ----------
  // users = { "name": { name, password, teacher, progress, collected: ["m001", ...] } }
  function loadUsers() {
    try {
      var raw = localStorage.getItem(USERS_KEY);
      var data = raw ? JSON.parse(raw) : null;
      return (data && typeof data === "object") ? data : {};
    } catch (e) {
      return {};
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {
      // Storage may be full or blocked; the game still works for this session.
    }
  }

  function userKey(name) {
    return name.trim().toLowerCase();
  }

  function saveCurrent(name) {
    try {
      if (name) localStorage.setItem(CURRENT_KEY, name);
      else localStorage.removeItem(CURRENT_KEY);
    } catch (e) { /* ignore */ }
  }

  function loadCurrent() {
    try { return localStorage.getItem(CURRENT_KEY); } catch (e) { return null; }
  }

  function collectedList() {
    if (!Array.isArray(currentUser.collected)) currentUser.collected = [];
    return currentUser.collected;
  }

  // Monster ids that have a rainbow Shimmer copy. Shimmer only comes from a trade.
  function shimmerList() {
    if (!Array.isArray(currentUser.shimmer)) currentUser.shimmer = [];
    return currentUser.shimmer;
  }

  // Questions the player got wrong on the first try, newest first (for "Try again").
  function reviewList() {
    if (!Array.isArray(currentUser.review)) currentUser.review = [];
    return currentUser.review;
  }

  // Older saves may miss the newer fields.
  function ensureUserFields(u) {
    if (!Array.isArray(u.collected)) u.collected = [];
    if (!Array.isArray(u.redeemed)) u.redeemed = [];
    if (!Array.isArray(u.shimmer)) u.shimmer = [];
    if (!Array.isArray(u.topicOff)) u.topicOff = [];
    if (!Array.isArray(u.review)) u.review = [];
    if (!u.stats || typeof u.stats !== "object") u.stats = {};
    if (typeof u.stats.asked !== "number") u.stats.asked = 0;
    if (typeof u.stats.firstTry !== "number") u.stats.firstTry = 0;
    if (!u.stats.band) u.stats.band = {};
    if (!u.stats.topic) u.stats.topic = {};
    if (typeof u.dayCount !== "number") u.dayCount = 0;
    if (typeof u.dayDate !== "string") u.dayDate = "";
    if (typeof u.streak !== "number") u.streak = 0;
    if (typeof u.streakBonusPaid !== "number") u.streakBonusPaid = 0;
    if (typeof u.lastPlay !== "string") u.lastPlay = "";
    return u;
  }

  // ---------- Daily limit (eggs per day) ----------
  // The count is kept in this browser for today only. A new day starts at 0.
  function dailyLimit() {
    var n = (typeof DAILY_LIMIT === "number") ? DAILY_LIMIT : 0;
    return n > 0 ? Math.floor(n) : 0;
  }

  function collectedToday() {
    return currentUser.dayDate === todayStr() ? (currentUser.dayCount || 0) : 0;
  }

  function dailyLeft() {
    var lim = dailyLimit();
    return lim ? Math.max(0, lim - collectedToday()) : Infinity;
  }

  function addDailyCount() {
    var today = todayStr();
    if (currentUser.dayDate !== today) {
      currentUser.dayDate = today;
      currentUser.dayCount = 0;
    }
    currentUser.dayCount = (currentUser.dayCount || 0) + 1;
  }

  // ---------- Dates, daily streak and monster of the day ----------
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function dateStr(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function todayStr() { return dateStr(new Date()); }

  function yesterdayStr() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return dateStr(d);
  }

  // One day in a row for each day the player opens the game. Miss a day and it starts again at 1.
  function updateStreak() {
    var today = todayStr();
    if (currentUser.lastPlay === today) return;
    if (currentUser.lastPlay === yesterdayStr()) {
      currentUser.streak = (currentUser.streak || 0) + 1;
    } else {
      currentUser.streak = 1;
      currentUser.streakBonusPaid = 0; // a broken streak starts its rewards again
    }
    currentUser.lastPlay = today;
    persistUser();
  }

  // Streak reward: every STREAK_BONUS_DAYS days in a row earns 1 extra copy on the next monster.
  function streakBonusDays() {
    var n = (typeof STREAK_BONUS_DAYS === "number") ? STREAK_BONUS_DAYS : 7;
    return n > 0 ? Math.floor(n) : 0;
  }

  function pendingStreakBonus() {
    var days = streakBonusDays();
    if (!days) return 0;
    var earned = Math.floor((currentUser.streak || 0) / days);
    return Math.max(0, earned - (currentUser.streakBonusPaid || 0));
  }

  function hashStr(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return h >>> 0;
  }

  // The same monster for everyone on the same day. The first copy collected that day gives 1 extra copy.
  function monsterOfDay() {
    return MONSTERS[hashStr("motd-" + todayStr()) % MONSTERS.length];
  }

  // ---------- Screen helpers ----------
  var screens = ["login-screen", "signup-screen", "teacher-screen", "map-screen", "notebook-screen", "trade-screen", "more-screen", "practice-screen", "backup-screen"];

  function showScreen(id) {
    screens.forEach(function (s) {
      $(s).classList.toggle("hidden", s !== id);
    });
  }

  // ---------- Auth ----------
  var currentUser = null; // the user object from the users JSON

  function showAuth() {
    currentUser = null;
    saveCurrent(null);
    $("login-name").value = "";
    $("login-pass").value = "";
    $("login-error").textContent = "";
    $("signup-name").value = "";
    $("signup-pass").value = "";
    $("signup-pass2").value = "";
    $("signup-error").textContent = "";
    showScreen("login-screen");
  }

  function handleLogin(ev) {
    ev.preventDefault();
    var name = $("login-name").value.trim();
    var pass = $("login-pass").value;
    var err = $("login-error");
    err.textContent = "";

    if (name.length < 2) { err.textContent = "Type your name (at least 2 letters)."; return; }
    if (!/^[A-Za-z0-9]{4,30}$/.test(pass)) {
      err.textContent = "Password needs at least 4 letters or numbers (no spaces or symbols).";
      return;
    }

    var users = loadUsers();
    var key = userKey(name);
    var found = users[key];
    if (!found) {
      err.textContent = "No account with that name. Tap Create an account first.";
      return;
    }
    if (found.password !== pass) {
      err.textContent = "Wrong password. Try again.";
      return;
    }
    currentUser = found;
    saveCurrent(key);
    $("login-pass").value = "";
    afterLogin();
  }

  function handleSignup(ev) {
    ev.preventDefault();
    var name = $("signup-name").value.trim();
    var pass = $("signup-pass").value;
    var pass2 = $("signup-pass2").value;
    var err = $("signup-error");
    err.textContent = "";

    if (name.length < 2) { err.textContent = "Type your name (at least 2 letters)."; return; }
    if (name.length > 20) { err.textContent = "Keep your name to 20 letters or fewer."; return; }
    if (!/^[A-Za-z0-9]{4,30}$/.test(pass)) {
      err.textContent = "Password needs at least 4 letters or numbers (no spaces or symbols).";
      return;
    }
    if (pass !== pass2) { err.textContent = "The two passwords are not the same."; return; }

    var users = loadUsers();
    var key = userKey(name);
    if (users[key]) {
      err.textContent = "That name is already taken. Try another name, or log in.";
      return;
    }
    users[key] = { name: name, password: pass, teacher: null, progress: 0, collected: [], redeemed: [], dupStreak: 0, streak: 0, streakBonusPaid: 0, lastPlay: "", shimmer: [], topicOff: [], review: [], dayCount: 0, dayDate: "", stats: { asked: 0, firstTry: 0, band: {}, topic: {} } };
    saveUsers(users);
    currentUser = users[key];
    saveCurrent(key);
    $("signup-pass").value = "";
    $("signup-pass2").value = "";
    afterLogin();
  }

  function afterLogin() {
    if (currentUser.teacher) showMap();
    else showTeachers();
  }

  function persistUser() {
    if (!currentUser) return;
    var users = loadUsers();
    users[userKey(currentUser.name)] = currentUser;
    saveUsers(users);
  }

  // ---------- Teacher screen ----------
  function showTeachers() {
    var list = $("teacher-list");
    list.innerHTML = "";
    TEACHERS.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "teacher-card";
      btn.style.setProperty("--c1", t.color);
      btn.style.setProperty("--c2", t.color2);
      btn.innerHTML =
        '<span class="avatar">' + escapeHtml(initials(t.name)) + "</span>" +
        '<span class="t-name">' + escapeHtml(t.name) + "</span>";
      btn.addEventListener("click", function () {
        currentUser.teacher = t.id;
        persistUser();
        showMap();
      });
      list.appendChild(btn);
    });
    showScreen("teacher-screen");
  }

  function initials(name) {
    var parts = name.replace(/[^A-Za-z ]/g, " ").trim().split(/\s+/);
    var out = parts.map(function (p) { return p.charAt(0); }).join("").slice(0, 2);
    return out.toUpperCase() || "T";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---------- Monster picking ----------
  // Pick one monster at random. The rarity decides the chance (see RARITY_WEIGHTS in data.js).
  // If onlyRarity is given (for example "common"), pick only from that rarity.
  function pickMonster(onlyRarity) {
    if (onlyRarity) {
      var pool = MONSTERS.filter(function (m) { return m.rarity === onlyRarity; });
      return pool[Math.floor(Math.random() * pool.length)];
    }
    var total = 0;
    var r;
    for (r in RARITY_WEIGHTS) total += RARITY_WEIGHTS[r];
    var roll = Math.random() * total;
    var chosen = "common";
    for (r in RARITY_WEIGHTS) {
      roll -= RARITY_WEIGHTS[r];
      if (roll < 0) { chosen = r; break; }
    }
    var list = MONSTERS.filter(function (m) { return m.rarity === chosen; });
    if (!list.length) list = MONSTERS; // safety if a rarity has no monsters
    return list[Math.floor(Math.random() * list.length)];
  }

  // Monsters the player does not own yet.
  function unownedMonsters() {
    var owned = {};
    collectedList().forEach(function (id) { owned[id] = true; });
    return MONSTERS.filter(function (m) { return !owned[m.id]; });
  }

  // Pick at random from a list, using the rarity weights (only for rarities in the list).
  function pickWeighted(list) {
    var have = {};
    list.forEach(function (m) { have[m.rarity] = true; });
    var total = 0, r;
    for (r in RARITY_WEIGHTS) if (have[r]) total += RARITY_WEIGHTS[r];
    var roll = Math.random() * total;
    var chosen = list[0].rarity;
    for (r in RARITY_WEIGHTS) {
      if (!have[r]) continue;
      roll -= RARITY_WEIGHTS[r];
      if (roll < 0) { chosen = r; break; }
    }
    var pool = list.filter(function (m) { return m.rarity === chosen; });
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Reward for a cleared circle.
  // Normal: random from all 100 by rarity, so copies happen and trading matters.
  // Fairness: the reward is a NEW monster when
  //   - the player got a copy 2 times in a row, or
  //   - the missing monsters are as many as the circles left (so circle 100 always completes).
  // commonOnly = true when the answer came after a hint: Common monsters only.
  // The end-of-road rescue (missing >= circlesLeft) still gives any missing monster, so the
  // notebook always fills by circle 121, even for a player who needs hints often.
  var DUP_STREAK_FOR_NEW = 2;

  function pickReward(commonOnly) {
    var missing = unownedMonsters();
    var commons = MONSTERS.filter(function (m) { return m.rarity === "common"; });
    var pool = commonOnly ? commons : MONSTERS;

    if (!missing.length) return pickWeighted(pool);

    var circlesLeft = ROAD_CIRCLES - activeIndex; // includes this circle
    var mustBeNew = missing.length >= circlesLeft || (!commonOnly && (currentUser.dupStreak || 0) >= DUP_STREAK_FOR_NEW);

    if (mustBeNew) {
      var newPool = pool.filter(function (m) { return missing.indexOf(m) !== -1; });
      if (!newPool.length) newPool = missing; // no Common missing: give any missing monster
      return pickWeighted(newPool);
    }
    return pickWeighted(pool);
  }

  var RARITY_LABEL = { common: "Common", rare: "Rare", ultra: "Ultra Rare", legendary: "Legendary" };

  var BAND_LABEL = { easy: "Level 1 (easy)", medium: "Level 2 (medium)", hard: "Level 3 (hard)" };
  var BAND_LAST_INDEX = { easy: 42, medium: 84, hard: 120 };

  function allTopics() { return Object.keys(TOPIC_LABEL); }

  // Topics the class left ticked. If all are off, use all topics so the game never stops.
  function enabledTopics() {
    var off = currentUser && Array.isArray(currentUser.topicOff) ? currentUser.topicOff : [];
    var on = allTopics().filter(function (t) { return off.indexOf(t) === -1; });
    return on.length ? on : allTopics();
  }

  function questionAllowed(q) {
    return enabledTopics().indexOf(q.topic || "one-step") !== -1;
  }

  // ---------- SVG helpers ----------
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  // ---------- Map ----------
  // One circle for every monster (100 areas). The road is built here.
  var MAP_STEP = 118;
  var MAP_TOP = 110;
  var mapPoints = [];

  function buildMapPoints() {
    mapPoints = [];
    for (var i = 0; i < ROAD_CIRCLES; i++) {
      var x = Math.round(400 + 255 * Math.sin(i * 0.85 + 0.6));
      var y = MAP_TOP + i * MAP_STEP;
      mapPoints.push({ x: x, y: y });
    }
    return MAP_TOP + (ROAD_CIRCLES - 1) * MAP_STEP + 200; // total map height
  }

  function mapPathD() {
    var d = "";
    mapPoints.forEach(function (p, i) { d += (i ? " L " : "M ") + p.x + " " + p.y; });
    return d;
  }

  function setupRoad(height) {
    var d = mapPathD();
    document.querySelectorAll("#map .road-outline, #map .road-color, #map .road-dash").forEach(function (p) {
      p.setAttribute("d", d);
    });
    var sky = document.querySelector("#map > rect");
    if (sky) sky.setAttribute("height", height);
  }

  function drawScenery(height) {
    var g = $("scenery");
    if (!g) return;
    g.innerHTML = "";
    // Sun at the start
    g.appendChild(svgEl("circle", { cx: 700, cy: 80, r: 42, fill: "#fff3a8", opacity: "0.9" }));
    // Clouds along the road
    mapPoints.forEach(function (p, i) {
      if (i % 6 !== 2) return;
      var cx = p.x > 400 ? 150 : 610;
      var cl = svgEl("g", { opacity: "0.85", transform: "translate(" + cx + "," + (p.y - 40) + ") scale(0.9)" });
      cl.appendChild(svgEl("ellipse", { cx: 0, cy: 0, rx: 62, ry: 26, fill: "#ffffff" }));
      cl.appendChild(svgEl("ellipse", { cx: -34, cy: -12, rx: 34, ry: 22, fill: "#ffffff" }));
      cl.appendChild(svgEl("ellipse", { cx: 28, cy: -16, rx: 40, ry: 26, fill: "#ffffff" }));
      g.appendChild(cl);
    });
    // Hills at the bottom (the end of the road)
    g.appendChild(svgEl("path", {
      d: "M 0 " + (height - 150) + " Q 130 " + (height - 230) + " 260 " + (height - 165) + " T 520 " + (height - 170) + " T 800 " + (height - 180) + " L 800 " + height + " L 0 " + height + " Z",
      fill: "#8fe08a", opacity: "0.9"
    }));
    g.appendChild(svgEl("path", {
      d: "M 0 " + (height - 90) + " Q 160 " + (height - 155) + " 330 " + (height - 105) + " T 660 " + (height - 115) + " T 800 " + (height - 120) + " L 800 " + height + " L 0 " + height + " Z",
      fill: "#62c96a", opacity: "0.95"
    }));
  }

  function eyes(s, m, cx, cy, gap, r) {
    gap = gap || 19; r = r || 11;
    [-1, 1].forEach(function (d) {
      s.appendChild(svgEl("circle", { cx: cx + d * gap, cy: cy, r: r, fill: "#ffffff" }));
      s.appendChild(svgEl("circle", { cx: cx + d * gap + 1.5, cy: cy + 1.5, r: r * 0.52, fill: m.dark }));
      s.appendChild(svgEl("circle", { cx: cx + d * gap - r * 0.28, cy: cy - r * 0.35, r: r * 0.22, fill: "#ffffff" }));
    });
  }

  function smile(s, m, cx, cy, w) {
    w = w || 14;
    s.appendChild(svgEl("path", {
      d: "M " + (cx - w) + " " + cy + " Q " + cx + " " + (cy + w * 0.9) + " " + (cx + w) + " " + cy,
      fill: "none", stroke: m.dark, "stroke-width": 4, "stroke-linecap": "round"
    }));
  }

  function blush(s, cx, cy, gap) {
    [-1, 1].forEach(function (d) {
      s.appendChild(svgEl("ellipse", { cx: cx + d * gap, cy: cy, rx: 7, ry: 4.5, fill: "#ff9fc0", opacity: "0.65" }));
    });
  }

  function feet(s, m, y) {
    s.appendChild(svgEl("ellipse", { cx: 82, cy: y || 176, rx: 16, ry: 9, fill: m.dark }));
    s.appendChild(svgEl("ellipse", { cx: 118, cy: y || 176, rx: 16, ry: 9, fill: m.dark }));
  }

  // Each monster type has its own full body shape, not just a head.
  function monsterBody(s, m) {
    var t = m.type || "round";
    if (t === "blob") {
      s.appendChild(topperSvg(m, 100, 82));
      s.appendChild(svgEl("path", { d: "M 40 166 Q 28 146 36 116 Q 46 78 100 74 Q 154 78 164 116 Q 172 146 160 166 Q 150 174 138 166 Q 126 176 114 166 Q 100 176 86 166 Q 74 176 62 166 Q 50 174 40 166 Z", fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 146, rx: 30, ry: 20, fill: m.belly }));
      eyes(s, m, 100, 120, 20, 11); smile(s, m, 100, 134, 13); blush(s, 100, 130, 33);
    } else if (t === "tall") {
      s.appendChild(topperSvg(m, 100, 56));
      feet(s, m);
      s.appendChild(svgEl("rect", { x: 72, y: 52, width: 56, height: 126, rx: 28, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 140, rx: 20, ry: 28, fill: m.belly }));
      eyes(s, m, 100, 98, 14, 9); smile(s, m, 100, 110, 10); blush(s, 100, 106, 23);
    } else if (t === "egg") {
      s.appendChild(topperSvg(m, 100, 52));
      s.appendChild(svgEl("path", { d: "M 100 44 C 140 44 156 100 152 140 C 148 172 126 184 100 184 C 74 184 52 172 48 140 C 44 100 60 44 100 44 Z", fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 150, rx: 26, ry: 28, fill: m.belly }));
      eyes(s, m, 100, 112, 18, 11); smile(s, m, 100, 128, 13); blush(s, 100, 124, 32);
    } else if (t === "ghost") {
      s.appendChild(topperSvg(m, 100, 70));
      s.appendChild(svgEl("ellipse", { cx: 42, cy: 122, rx: 16, ry: 10, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 158, cy: 122, rx: 16, ry: 10, fill: m.color }));
      s.appendChild(svgEl("path", { d: "M 52 170 L 52 104 Q 52 62 100 62 Q 148 62 148 104 L 148 170 Q 138 182 128 170 Q 118 182 108 170 Q 100 180 92 170 Q 82 182 72 170 Q 62 182 52 170 Z", fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 142, rx: 26, ry: 20, fill: m.belly }));
      eyes(s, m, 100, 104, 20, 12); smile(s, m, 100, 119, 13); blush(s, 100, 114, 34);
    } else if (t === "bunny") {
      [-1, 1].forEach(function (d) {
        s.appendChild(svgEl("ellipse", { cx: 100 + d * 18, cy: 44, rx: 13, ry: 34, fill: m.color }));
        s.appendChild(svgEl("ellipse", { cx: 100 + d * 18, cy: 46, rx: 6, ry: 22, fill: m.belly }));
      });
      s.appendChild(svgEl("circle", { cx: 154, cy: 148, r: 11, fill: m.belly }));
      feet(s, m);
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 130, rx: 50, ry: 50, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 146, rx: 28, ry: 24, fill: m.belly }));
      eyes(s, m, 100, 120, 20, 12); smile(s, m, 100, 134, 13); blush(s, 100, 130, 32);
    } else if (t === "cat") {
      s.appendChild(svgEl("path", { d: "M 60 98 L 54 42 L 96 74 Z", fill: m.color }));
      s.appendChild(svgEl("path", { d: "M 140 98 L 146 42 L 104 74 Z", fill: m.color }));
      s.appendChild(svgEl("path", { d: "M 148 150 Q 186 150 182 110", fill: "none", stroke: m.color, "stroke-width": 12, "stroke-linecap": "round" }));
      feet(s, m);
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 128, rx: 52, ry: 52, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 146, rx: 28, ry: 24, fill: m.belly }));
      eyes(s, m, 100, 116, 20, 12); smile(s, m, 100, 132, 12); blush(s, 100, 128, 34);
      [-1, 1].forEach(function (d) {
        [0, 1, 2].forEach(function (k) {
          s.appendChild(svgEl("line", { x1: 100 + d * 36, y1: 128 + k * 6, x2: 100 + d * 62, y2: 122 + k * 8, stroke: m.dark, "stroke-width": 2.5, "stroke-linecap": "round" }));
        });
      });
    } else if (t === "frog") {
      s.appendChild(svgEl("circle", { cx: 72, cy: 90, r: 23, fill: m.color }));
      s.appendChild(svgEl("circle", { cx: 128, cy: 90, r: 23, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 138, rx: 64, ry: 44, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 152, rx: 36, ry: 22, fill: m.belly }));
      feet(s, m, 178);
      [72, 128].forEach(function (x) {
        s.appendChild(svgEl("circle", { cx: x, cy: 90, r: 15, fill: "#ffffff" }));
        s.appendChild(svgEl("circle", { cx: x, cy: 91, r: 7, fill: m.dark }));
        s.appendChild(svgEl("circle", { cx: x - 4, cy: 86, r: 3, fill: "#ffffff" }));
      });
      s.appendChild(svgEl("path", { d: "M 74 134 Q 100 156 126 134", fill: "none", stroke: m.dark, "stroke-width": 5, "stroke-linecap": "round" }));
      blush(s, 100, 130, 44);
    } else if (t === "bird") {
      s.appendChild(svgEl("path", { d: "M 92 68 Q 96 46 100 62 Q 104 42 108 66", fill: "none", stroke: m.dark, "stroke-width": 5, "stroke-linecap": "round" }));
      s.appendChild(svgEl("line", { x1: 88, y1: 172, x2: 84, y2: 188, stroke: "#ff9a1f", "stroke-width": 5, "stroke-linecap": "round" }));
      s.appendChild(svgEl("line", { x1: 112, y1: 172, x2: 116, y2: 188, stroke: "#ff9a1f", "stroke-width": 5, "stroke-linecap": "round" }));
      s.appendChild(svgEl("circle", { cx: 100, cy: 124, r: 52, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 136, cy: 130, rx: 18, ry: 28, fill: m.belly, transform: "rotate(18 136 130)" }));
      s.appendChild(svgEl("ellipse", { cx: 92, cy: 144, rx: 28, ry: 22, fill: m.belly }));
      s.appendChild(svgEl("path", { d: "M 92 126 L 112 126 L 100 142 Z", fill: "#ff9a1f" }));
      eyes(s, m, 100, 112, 16, 11); blush(s, 100, 124, 34);
    } else if (t === "octopus") {
      [44, 72, 100, 128].forEach(function (x) {
        s.appendChild(svgEl("rect", { x: x, y: 122, width: 28, height: 48, rx: 14, fill: m.color }));
      });
      s.appendChild(svgEl("path", { d: "M 44 132 Q 44 62 100 62 Q 156 62 156 132 Z", fill: m.color }));
      eyes(s, m, 100, 104, 19, 12); smile(s, m, 100, 118, 13); blush(s, 100, 113, 32);
    } else if (t === "dino") {
      s.appendChild(svgEl("path", { d: "M 62 146 Q 22 156 20 122 Q 40 138 58 128 Z", fill: m.color }));
      [[70, 92], [86, 78], [104, 76]].forEach(function (p) {
        s.appendChild(svgEl("path", { d: "M " + (p[0] - 10) + " " + (p[1] + 22) + " L " + p[0] + " " + (p[1] - 12) + " L " + (p[0] + 12) + " " + (p[1] + 20) + " Z", fill: m.dark }));
      });
      feet(s, m);
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 130, rx: 48, ry: 46, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 146, rx: 28, ry: 26, fill: m.belly }));
      eyes(s, m, 100, 118, 18, 11); smile(s, m, 100, 132, 13); blush(s, 100, 128, 32);
    } else if (t === "robot") {
      s.appendChild(svgEl("line", { x1: 100, y1: 70, x2: 100, y2: 40, stroke: m.dark, "stroke-width": 5, "stroke-linecap": "round" }));
      s.appendChild(svgEl("circle", { cx: 100, cy: 34, r: 9, fill: m.color, stroke: m.dark, "stroke-width": 4 }));
      s.appendChild(svgEl("circle", { cx: 52, cy: 116, r: 9, fill: m.dark }));
      s.appendChild(svgEl("circle", { cx: 148, cy: 116, r: 9, fill: m.dark }));
      s.appendChild(svgEl("rect", { x: 40, y: 112, width: 16, height: 36, rx: 8, fill: m.color }));
      s.appendChild(svgEl("rect", { x: 144, y: 112, width: 16, height: 36, rx: 8, fill: m.color }));
      s.appendChild(svgEl("rect", { x: 70, y: 170, width: 24, height: 14, rx: 6, fill: m.dark }));
      s.appendChild(svgEl("rect", { x: 106, y: 170, width: 24, height: 14, rx: 6, fill: m.dark }));
      s.appendChild(svgEl("rect", { x: 58, y: 66, width: 84, height: 102, rx: 24, fill: m.color }));
      s.appendChild(svgEl("rect", { x: 76, y: 128, width: 48, height: 28, rx: 12, fill: m.belly }));
      [84, 116].forEach(function (x) {
        s.appendChild(svgEl("circle", { cx: x, cy: 102, r: 12, fill: "#ffffff" }));
        s.appendChild(svgEl("circle", { cx: x, cy: 103, r: 6, fill: m.dark }));
        s.appendChild(svgEl("circle", { cx: x - 3, cy: 99, r: 2.5, fill: "#ffffff" }));
      });
      s.appendChild(svgEl("rect", { x: 88, y: 116, width: 24, height: 6, rx: 3, fill: m.dark }));
      blush(s, 100, 112, 36);
    } else { // round
      s.appendChild(topperSvg(m, 100, 74));
      feet(s, m);
      s.appendChild(svgEl("circle", { cx: 100, cy: 118, r: 58, fill: m.color }));
      s.appendChild(svgEl("ellipse", { cx: 100, cy: 136, rx: 34, ry: 30, fill: m.belly }));
      eyes(s, m, 100, 108, 20, 12); smile(s, m, 100, 124, 14); blush(s, 100, 120, 36);
    }
  }

  function monsterSvg(m) {
    var s = svgEl("svg", { viewBox: "0 0 200 200", "aria-hidden": "true" });
    s.appendChild(svgEl("ellipse", { cx: 100, cy: 182, rx: 54, ry: 9, fill: "rgba(0,0,0,0.12)" }));
    monsterBody(s, m);
    return s;
  }

  // A grey silhouette of the monster shape for the notebook, used before it is collected.
  function silhouetteSvg(m) {
    var s = svgEl("svg", { viewBox: "0 0 200 200", "aria-hidden": "true" });
    monsterBody(s, m);
    var paint = function (el) {
      if (el.getAttribute("fill") && el.getAttribute("fill") !== "none") el.setAttribute("fill", "#aab8c8");
      if (el.getAttribute("stroke") && el.getAttribute("stroke") !== "none") el.setAttribute("stroke", "#aab8c8");
      if (el.getAttribute("opacity")) el.setAttribute("opacity", "1");
      Array.prototype.forEach.call(el.children, paint);
    };
    Array.prototype.forEach.call(s.children, paint);
    return s;
  }

  function topperSvg(m, cx, cy) {
    var g = svgEl("g", {});
    if (m.topper === "horns") {
      g.appendChild(svgEl("path", { d: "M " + (cx - 34) + " " + (cy + 12) + " L " + (cx - 48) + " " + (cy - 30) + " L " + (cx - 14) + " " + (cy - 6) + " Z", fill: m.dark }));
      g.appendChild(svgEl("path", { d: "M " + (cx + 34) + " " + (cy + 12) + " L " + (cx + 48) + " " + (cy - 30) + " L " + (cx + 14) + " " + (cy - 6) + " Z", fill: m.dark }));
    } else if (m.topper === "antennae") {
      g.appendChild(svgEl("path", { d: "M " + (cx - 20) + " " + (cy + 6) + " Q " + (cx - 34) + " " + (cy - 24) + " " + (cx - 44) + " " + (cy - 34), fill: "none", stroke: m.dark, "stroke-width": 6, "stroke-linecap": "round" }));
      g.appendChild(svgEl("path", { d: "M " + (cx + 20) + " " + (cy + 6) + " Q " + (cx + 34) + " " + (cy - 24) + " " + (cx + 44) + " " + (cy - 34), fill: "none", stroke: m.dark, "stroke-width": 6, "stroke-linecap": "round" }));
      g.appendChild(svgEl("circle", { cx: cx - 46, cy: cy - 36, r: 9, fill: m.color }));
      g.appendChild(svgEl("circle", { cx: cx + 46, cy: cy - 36, r: 9, fill: m.color }));
    } else { // ears
      g.appendChild(svgEl("path", { d: "M " + (cx - 46) + " " + (cy + 8) + " Q " + (cx - 64) + " " + (cy - 22) + " " + (cx - 38) + " " + (cy - 26) + " Q " + (cx - 22) + " " + (cy - 8) + " " + (cx - 22) + " " + (cy + 10) + " Z", fill: m.dark }));
      g.appendChild(svgEl("path", { d: "M " + (cx + 46) + " " + (cy + 8) + " Q " + (cx + 64) + " " + (cy - 22) + " " + (cx + 38) + " " + (cy - 26) + " Q " + (cx + 22) + " " + (cy - 8) + " " + (cx + 22) + " " + (cy + 10) + " Z", fill: m.dark }));
    }
    return g;
  }

  // A colorful closed egg. The monster inside is a surprise, so it is not drawn here.
  function eggSvg() {
    var s = svgEl("svg", { viewBox: "0 0 200 250", "aria-hidden": "true", "class": "egg-svg" });
    var defs = svgEl("defs", {});
    var grad = svgEl("linearGradient", { id: "eggGrad", x1: "0", y1: "0", x2: "1", y2: "1" });
    [["0%", "#ffd93d"], ["25%", "#ff9a5c"], ["50%", "#ff7aa8"], ["75%", "#b98cff"], ["100%", "#5cc9e8"]].forEach(function (st) {
      grad.appendChild(svgEl("stop", { offset: st[0], "stop-color": st[1] }));
    });
    defs.appendChild(grad);
    s.appendChild(defs);

    var outLine = "M 46 136 L 58 128 L 72 140 L 86 128 L 100 140 L 114 128 L 128 140 L 142 128 L 154 136 ";
    // Bottom cup
    s.appendChild(svgEl("path", {
      d: outLine + "C 154 190 130 224 100 224 C 70 224 46 190 46 136 Z",
      fill: "url(#eggGrad)", stroke: "#ffffff", "stroke-width": 5, "stroke-linejoin": "round"
    }));
    // Top half (flies off when cracked)
    s.appendChild(svgEl("path", {
      "class": "egg-top",
      d: outLine + "C 154 74 130 32 100 32 C 70 32 46 74 46 136 Z",
      fill: "url(#eggGrad)", stroke: "#ffffff", "stroke-width": 5, "stroke-linejoin": "round"
    }));
    // Cute white spots on the shell
    s.appendChild(svgEl("ellipse", { cx: 78, cy: 72, rx: 14, ry: 10, fill: "#ffffff", opacity: "0.8" }));
    s.appendChild(svgEl("ellipse", { cx: 124, cy: 92, rx: 9, ry: 12, fill: "#ffffff", opacity: "0.7" }));
    s.appendChild(svgEl("ellipse", { cx: 100, cy: 170, rx: 14, ry: 10, fill: "#ffffff", opacity: "0.7" }));
    s.appendChild(svgEl("circle", { cx: 70, cy: 178, r: 6, fill: "#ffffff", opacity: "0.6" }));
    s.appendChild(svgEl("circle", { cx: 130, cy: 176, r: 5, fill: "#ffffff", opacity: "0.6" }));
    return s;
  }

  function drawMap() {
    var nodes = $("nodes");
    nodes.innerHTML = "";
    var height = buildMapPoints();
    setupRoad(height);
    drawScenery(height);
    var mapSvg = $("map");
    mapSvg.setAttribute("viewBox", "0 0 800 " + height);

    var count = ROAD_CIRCLES;
    var progress = Math.min(currentUser.progress || 0, count);
    var uniqueOwned = MONSTERS.length - unownedMonsters().length;

    $("chip-user").textContent = currentUser.name;
    var teacher = TEACHERS.find(function (t) { return t.id === currentUser.teacher; });
    $("chip-teacher").textContent = teacher ? teacher.name : "";
    $("chip-count").textContent = progress + " / " + count;

    var currentY = MAP_TOP;
    for (var i = 0; i < count; i++) {
      var p = mapPoints[i];
      var state = i < progress ? "done" : (i === progress ? "current" : "locked");
      var g = svgEl("g", {
        "class": "node" + (state === "current" ? " current" : ""),
        transform: "translate(" + p.x + "," + p.y + ")"
      });

      if (state === "current") {
        currentY = p.y;
        g.appendChild(svgEl("circle", { "class": "pulse", r: 31, fill: "none", stroke: "#ff7a2f", "stroke-width": 5 }));
      }
      var bonus = i >= MONSTERS.length;
      var baseFill = state === "done" ? (bonus ? "#ffb703" : "#6fdc5c") : (state === "current" ? "#ffffff" : (bonus ? "#ffe9c2" : "#c9d4e0"));
      var strokeCol = state === "done" ? "#ffffff" : (state === "current" ? "#ff7a2f" : (bonus ? "#ffb34d" : "#a9b8c9"));
      g.appendChild(svgEl("circle", { "class": "base", r: 27, fill: baseFill, stroke: strokeCol, "stroke-width": 4 }));
      g.appendChild(svgEl("circle", { r: 27, fill: "none", stroke: "rgba(0,0,0,0.12)", "stroke-width": 3, transform: "translate(0,3)" }));

      var label = svgEl("text", {
        x: 0, y: 7, "text-anchor": "middle",
        "font-size": state === "current" ? 24 : 16, "font-weight": "bold",
        fill: state === "done" ? "#ffffff" : (state === "current" ? "#ff7a2f" : (bonus ? "#d98a1f" : "#6b7a8c")),
        "font-family": "Comic Sans MS, Trebuchet MS, sans-serif"
      });
      label.textContent = state === "done" ? "✓" : (state === "current" ? "?" : (bonus ? "★" : "🔒"));
      g.appendChild(label);

      if (state === "current") {
        (function (index) {
          g.addEventListener("click", function () { openQuestion(index); });
        })(i);
      }
      nodes.appendChild(g);
    }

    $("finish-banner").classList.toggle("hidden", uniqueOwned < MONSTERS.length);
    showStreakChip(); // the gift marker changes after a reward

    var limit = dailyLimit();
    var leftToday = dailyLeft();
    var lb = $("limit-banner");
    if (limit) {
      lb.classList.remove("hidden");
      if (leftToday <= 0) lb.textContent = "You collected all " + limit + " monsters for today! Come back tomorrow. Practice still works.";
      else lb.textContent = "Today: " + collectedToday() + " of " + limit + " collected. " + leftToday + " more for today.";
    } else {
      lb.classList.add("hidden");
    }

    var motd = monsterOfDay();
    $("motd-banner").textContent = "Today's target: " + motd.name + " (" + (RARITY_LABEL[motd.rarity] || motd.rarity) + "). " +
      (currentUser.motdDate === todayStr() ? "Bonus copy claimed today!" : "Get it today for 1 extra copy!");

    // Scroll the map so the open circle is in view.
    var wrap = document.querySelector(".map-wrap");
    if (wrap) {
      var scale = wrap.clientWidth / 800;
      wrap.scrollTop = Math.max(0, currentY * scale - wrap.clientHeight / 2 + 30);
    }
  }

  function showMap() {
    updateStreak();
    showStreakChip();
    showScreen("map-screen");
    drawMap();
  }

  function showStreakChip() {
    var el = $("chip-streak");
    var n = currentUser.streak || 0;
    var days = streakBonusDays();
    var pending = pendingStreakBonus() > 0;
    el.textContent = "\uD83D\uDD25 " + n + (n === 1 ? " day" : " days") + (pending ? " \uD83C\uDF81" : "");
    if (pending) {
      el.title = "Streak reward ready! Your next monster gives 1 extra copy.";
    } else if (days) {
      var toGo = days - (n % days);
      el.title = "Days in a row you played. " + days + " days in a row gives 1 extra copy on your next monster. " + toGo + " more " + (toGo === 1 ? "day" : "days") + " to go.";
    } else {
      el.title = "Days in a row you played";
    }
    el.classList.toggle("hidden", n < 1);
  }

  // ---------- Notebook ----------
  function countOwned() {
    var counts = {};
    collectedList().forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    return counts;
  }

  function showNotebook() {
    var grid = $("notebook-grid");
    grid.innerHTML = "";
    var counts = countOwned();
    var totalCopies = collectedList().length;
    var unique = 0;

    MONSTERS.forEach(function (m) {
      var n = counts[m.id] || 0;
      var has = n > 0;
      if (has) unique++;
      var isShimmer = has && shimmerList().indexOf(m.id) !== -1;
      var card = document.createElement("div");
      card.className = "nb-card" + (has ? "" : " locked") + (n >= 3 ? " shiny" : "") + (isShimmer ? " shimmer" : "");
      if (has) {
        card.appendChild(monsterSvg(m));
        if (isShimmer) {
          var sh = document.createElement("span");
          sh.className = "nb-shimmer";
          sh.textContent = "\u2726";
          sh.title = "Shimmer: a rainbow copy from a trade";
          card.appendChild(sh);
        }
        card.addEventListener("click", function () { showMonsterDetail(m); });
      } else {
        card.appendChild(silhouetteSvg(m));
      }
      if (n > 1) {
        var badge = document.createElement("span");
        badge.className = "nb-copies";
        badge.textContent = "x" + n;
        badge.title = n + " copies";
        card.appendChild(badge);
      }
      if (has) {
        var stars = document.createElement("div");
        stars.className = "nb-stars";
        stars.textContent = n >= 3 ? "★★★" : (n === 2 ? "★★" : "★");
        card.appendChild(stars);
      }
      var name = document.createElement("div");
      name.className = "nb-name";
      name.textContent = has ? m.name : "???";
      card.appendChild(name);

      var tag = document.createElement("span");
      tag.className = "nb-tag " + m.rarity;
      tag.textContent = RARITY_LABEL[m.rarity] || m.rarity;
      card.appendChild(tag);

      grid.appendChild(card);
    });

    var countText = unique + " / " + MONSTERS.length;
    if (totalCopies > unique) countText += " (+" + (totalCopies - unique) + " extra)";
    $("nb-count").textContent = countText;
    // Prize needs at least one of every monster (100 different monsters).
    var hasAll = unique >= MONSTERS.length;
    $("nb-prize").classList.toggle("hidden", !hasAll);
    $("prize-code").textContent = hasAll ? "Teacher code: " + prizeCode(counts) : "";
    renderNotebookStats();
    renderNotebookReview();
    showScreen("notebook-screen");
  }

  // Short code made from the 100 monster ids. The teacher can see it on the screen or on the backup sheet.
  function prizeCode(counts) {
    var ids = Object.keys(counts).sort().join(",");
    var s = hashStr("prize|" + ids).toString(36).toUpperCase();
    while (s.length < 7) s = "0" + s;
    return "SG-" + s.slice(0, 7);
  }

  function renderNotebookStats() {
    var box = $("nb-stats");
    box.innerHTML = "";
    var st = currentUser.stats;
    var out = [];
    if (st.asked) {
      out.push("How you did: first try on " + st.firstTry + " of " + st.asked + " questions.");
      ["easy", "medium", "hard"].forEach(function (b) {
        var x = st.band[b];
        if (x && x.asked) out.push(BAND_LABEL[b] + ": " + x.firstTry + " of " + x.asked + " first try");
      });
      var worst = null;
      allTopics().forEach(function (t) {
        var x = st.topic[t];
        if (!x || !x.asked) return;
        var rate = x.firstTry / x.asked;
        if (!worst || rate < worst.rate) worst = { t: t, rate: rate, x: x };
      });
      if (worst) out.push("Most tricky: " + TOPIC_LABEL[worst.t] + " (" + worst.x.firstTry + " of " + worst.x.asked + " first try)");
    } else {
      out.push("How you did: answer a question to start your progress notes.");
    }
    out.forEach(function (line) {
      var el = document.createElement("p");
      el.textContent = line;
      box.appendChild(el);
    });
  }

  function renderNotebookReview() {
    var box = $("nb-review");
    box.innerHTML = "";
    var h = document.createElement("h3");
    h.textContent = "Try again";
    box.appendChild(h);
    var list = reviewList();
    var byText = {};
    QUESTIONS.forEach(function (q) { byText[q.question] = q; });
    var shown = 0;
    list.forEach(function (text) {
      var q = byText[text];
      if (!q) return;
      shown++;
      var item = document.createElement("div");
      item.className = "review-item";
      var qp = document.createElement("p");
      qp.className = "review-q";
      qp.textContent = q.question;
      item.appendChild(qp);
      var ap = document.createElement("p");
      ap.className = "review-a";
      ap.textContent = "Answer: " + q.options[q.answer];
      item.appendChild(ap);
      var hp = document.createElement("p");
      hp.className = "review-h";
      hp.textContent = "Hint: " + (q.hint || "Try the step in the hint on the map.");
      item.appendChild(hp);
      box.appendChild(item);
    });
    if (!shown) {
      var p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No tricky questions yet. Great job!";
      box.appendChild(p);
    }
  }

  // Tap a monster in the notebook to see its fact, copies and shimmer.
  function showMonsterDetail(m) {
    var counts = countOwned();
    var n = counts[m.id] || 0;
    var holder = $("detail-monster");
    holder.innerHTML = "";
    holder.appendChild(monsterSvg(m));
    $("detail-name").textContent = m.name;
    var r = $("detail-rarity");
    r.className = "rarity " + m.rarity;
    r.textContent = RARITY_LABEL[m.rarity] || m.rarity;
    var copies = n >= 3 ? "You have " + n + " copies. Shiny! (\u2605\u2605\u2605)" : (n === 2 ? "You have 2 copies. (\u2605\u2605)" : "You have 1 copy. (\u2605)");
    if (shimmerList().indexOf(m.id) !== -1) copies += " Shimmer copy from a trade \u2726";
    $("detail-copies").textContent = copies;
    $("detail-fact").textContent = m.fact || "";
    $("detail-overlay").classList.remove("hidden");
  }

  // ---------- Question shuffle by difficulty ----------
  // Easy questions first, then medium, then hard as you move down the map.
  var questionBags = {};

  function shuffleList(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    return list;
  }

  function difficultyForCircle(index) {
    var part = index / ROAD_CIRCLES;
    if (part < 0.35) return "easy";
    if (part < 0.7) return "medium";
    return "hard";
  }

  // Pick the next question for a circle. Each difficulty has its own shuffled bag,
  // so every question in that group shows once before any question repeats.
  function pickQuestion(index) {
    var want = difficultyForCircle(index);
    var order = want === "hard" ? ["hard", "medium", "easy"] :
      (want === "medium" ? ["medium", "easy"] : ["easy"]);
    for (var k = 0; k < order.length; k++) {
      var tier = order[k];
      var pool = QUESTIONS.filter(function (q) { return (q.difficulty || "easy") === tier; });
      if (!pool.length) continue;
      var allowed = pool.filter(questionAllowed);
      if (allowed.length) pool = allowed;
      if (!questionBags[tier] || !questionBags[tier].length) {
        questionBags[tier] = shuffleList(pool.slice());
      }
      return questionBags[tier].shift();
    }
    return QUESTIONS[0];
  }

  // ---------- Question overlay ----------
  var activeIndex = -1;
  var activeQuestion = null;
  var wrongCount = 0;
  var award = null;

  var openingQuestion = false;

  // Wait for the tap sound to end, then show the question screen.
  function openQuestion(index, forcedQuestion) {
    if (index < 0 || index >= ROAD_CIRCLES) return;
    if (openingQuestion) return;
    // Daily limit: no more eggs today. Failed questions never reach this point.
    if (dailyLeft() <= 0) {
      drawMap();
      return;
    }
    openingQuestion = true;
    playSound("tap", function () {
      openingQuestion = false;
      showQuestion(index, forcedQuestion);
    });
  }

  function showQuestion(index, forcedQuestion) {
    activeIndex = index;
    wrongCount = 0;
    award = null;
    var q = forcedQuestion || pickQuestion(index);
    activeQuestion = q;

    $("question-card").classList.remove("hidden");
    $("collected-card").classList.add("hidden");
    $("confetti").innerHTML = "";
    $("feedback").textContent = "";
    $("feedback").classList.remove("good");
    $("new-question").classList.add("hidden");

    var stage = $("egg-stage");
    stage.className = "egg-stage";
    stage.innerHTML = "";
    stage.appendChild(eggSvg());

    $("question-text").textContent = q.question;

    var opts = $("options");
    opts.innerHTML = "";
    q.options.forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.textContent = text;
      b.addEventListener("click", function () { pickAnswer(b, i); });
      opts.appendChild(b);
    });

    $("overlay").classList.remove("hidden");
  }

  function recordMonster(m) {
    // You can collect the same monster more than once. Each copy is added to the list.
    collectedList().push(m.id);
  }

  function pickAnswer(button, optionIndex) {
    var q = activeQuestion;
    var opts = $("options").children;
    var feedback = $("feedback");

    if (optionIndex === q.answer) {
      for (var i = 0; i < opts.length; i++) {
        opts[i].disabled = true;
        if (i === q.answer) opts[i].classList.add("correct");
        else opts[i].classList.add("dim");
      }
      feedback.textContent = "Correct! Crack!";
      feedback.classList.add("good");
      // First try: normal reward. After a hint: Common monsters only.
      award = pickReward(wrongCount > 0);
      playSound("shake");
      $("egg-stage").classList.add("shaking");
      var runIndex = activeIndex;
      setTimeout(function () {
        if (activeIndex !== runIndex) return;
        $("egg-stage").classList.remove("shaking");
        finishArea(q);
      }, 600);
      return;
    }

    // Wrong answer
    button.disabled = true;
    button.classList.add("wrong");
    wrongCount++;

    if (wrongCount >= MAX_WRONG) {
      // Two wrong tries: the egg stays closed. No monster is given and the circle stays locked.
      // The answer and hint show, then the player taps for a new question on the same circle.
      for (var j = 0; j < opts.length; j++) {
        opts[j].disabled = true;
        if (j === q.answer) opts[j].classList.add("correct");
        else opts[j].classList.add("dim");
      }
      addReview(q.question);
      persistUser();
      feedback.textContent = "The answer is " + q.options[q.answer] + ". Hint: " + (q.hint || "") +
        " The egg stays closed. Tap below for a new question. No monster is lost.";
      feedback.classList.remove("good");
      $("new-question").classList.remove("hidden");
      return;
    }

    // After one wrong try, show the hint.
    feedback.textContent = "Not quite. Hint: " + (q.hint || "Try again!") + " (" + wrongCount + " of " + MAX_WRONG + " wrong)";
    feedback.classList.remove("good");
  }

  function addReview(text) {
    var list = reviewList();
    var at = list.indexOf(text);
    if (at !== -1) list.splice(at, 1);
    list.unshift(text);
    while (list.length > 8) list.pop();
  }

  function finishArea(q) {
    // Progress notes, for the player and the teacher.
    var tier = difficultyForCircle(activeIndex);
    var topic = q.topic || "one-step";
    var firstTry = wrongCount === 0;
    var st = currentUser.stats;
    st.asked = (st.asked || 0) + 1;
    if (firstTry) st.firstTry = (st.firstTry || 0) + 1;
    if (!st.band[tier]) st.band[tier] = { asked: 0, firstTry: 0 };
    st.band[tier].asked++;
    if (firstTry) st.band[tier].firstTry++;
    if (!st.topic[topic]) st.topic[topic] = { asked: 0, firstTry: 0 };
    st.topic[topic].asked++;
    if (firstTry) st.topic[topic].firstTry++;
    if (!firstTry) addReview(q.question);

    var isNew = collectedList().indexOf(award.id) === -1;
    // Monster of the day: the first one collected today gives 1 extra copy.
    var motd = monsterOfDay();
    var motdBonus = award.id === motd.id && currentUser.motdDate !== todayStr();
    recordMonster(award);
    if (motdBonus) {
      recordMonster(award);
      currentUser.motdDate = todayStr();
    }
    // Streak reward: 1 extra copy when the streak reached a new multiple of the bonus days.
    var streakBonus = false;
    if (pendingStreakBonus() > 0) {
      currentUser.streakBonusPaid = (currentUser.streakBonusPaid || 0) + 1;
      recordMonster(award);
      streakBonus = true;
    }
    currentUser.dupStreak = isNew ? 0 : (currentUser.dupStreak || 0) + 1;
    currentUser.progress = Math.max(currentUser.progress || 0, activeIndex + 1);
    addDailyCount();
    persistUser();

    $("egg-stage").classList.add("cracked");
    playSound("crack");
    burstConfetti();
    playSound("pop");
    setTimeout(function () { playSound("celebrate"); }, 450);

    var shownIndex = activeIndex;
    var shownMonster = award;
    var copies = 0;
    collectedList().forEach(function (id) { if (id === shownMonster.id) copies++; });
    setTimeout(function () {
      if (activeIndex !== shownIndex) return;
      $("question-card").classList.add("hidden");
      var show = $("monster-show");
      show.innerHTML = "";
      show.appendChild(monsterSvg(shownMonster));
      var extra = "";
      if (!isNew) {
        extra = " You now have " + copies + " " + (copies === 1 ? "copy" : "copies") + ".";
        if (copies >= 2 && copies < 3) extra += " (★★)";
        if (copies >= 3) extra += " Shiny! (★★★)";
      }
      if (motdBonus) extra += " Monster of the day bonus: +1 extra copy!";
      if (streakBonus) extra += " " + currentUser.streak + "-day streak bonus: +1 extra copy!";
      $("monster-name").textContent = "You collected " + shownMonster.name + "!" + extra;
      var r = $("monster-rarity");
      r.className = "rarity " + shownMonster.rarity;
      r.textContent = RARITY_LABEL[shownMonster.rarity] || shownMonster.rarity;

      // How you did on this question, and a small summary when a level ends.
      var lines = [firstTry ? "First try! \u2605" : "You got it with help - Common monster only."];
      var lim = dailyLimit();
      if (lim) lines.push("Today: " + collectedToday() + " of " + lim + "." + (dailyLeft() <= 0 ? " That is all for today - come back tomorrow!" : ""));
      if (activeIndex === BAND_LAST_INDEX[tier]) {
        var band = currentUser.stats.band[tier];
        lines.push(BAND_LABEL[tier] + " done! First try: " + band.firstTry + " of " + band.asked + ".");
      }
      $("result-line").textContent = lines.join(" ");
      $("collected-card").classList.remove("hidden");
    }, 900);
  }

  function closeOverlay() {
    activeIndex = -1;
    activeQuestion = null;
    award = null;
    $("overlay").classList.add("hidden");
  }

  function backToMap() {
    closeOverlay();
    drawMap();
  }

  function burstConfetti() {
    var box = $("confetti");
    box.innerHTML = "";
    var colors = ["#ff5d73", "#ffb703", "#6fdc5c", "#3fa9f5", "#b56bff", "#ff8ad0"];
    for (var i = 0; i < 28; i++) {
      var s = document.createElement("span");
      var angle = Math.random() * Math.PI * 2;
      var dist = 90 + Math.random() * 170;
      s.style.background = colors[i % colors.length];
      s.style.setProperty("--dx", (Math.cos(angle) * dist).toFixed(0) + "px");
      s.style.setProperty("--dy", (Math.sin(angle) * dist - 60).toFixed(0) + "px");
      s.style.setProperty("--rot", (Math.random() * 720 - 360).toFixed(0) + "deg");
      s.style.setProperty("--delay", (Math.random() * 0.15).toFixed(2) + "s");
      box.appendChild(s);
    }
    setTimeout(function () { box.innerHTML = ""; }, 1600);
  }

  // ---------- Trade (codes, no server needed) ----------
  // A trade code holds one monster. Making a code takes the monster out of the
  // giver's notebook. Redeeming a code puts the monster into the friend's notebook.

  // Short trade code: 6 letters and numbers, easy to read aloud and type by hand.
  // Letters that look alike are left out (I, L, O, U).
  // The code holds: 7 bits for the monster number (0-99), 13 random bits (so two
  // trades of the same monster get different codes), and 10 check bits (so a typo
  // is almost always caught: only 1 typo in 1024 could pass).
  var TRADE_CHARS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var TRADE_LEN = 6;

  function tradeCheck(payload) {
    return hashStr("trade|" + payload) & 1023;
  }

  function encodeTradeShort(monsterIndex) {
    var nonce = Math.floor(Math.random() * 8192);
    var payload = nonce * 128 + (monsterIndex & 127); // 20 bits
    var value = tradeCheck(payload) * 1048576 + payload; // 30 bits
    var out = "";
    for (var i = 0; i < TRADE_LEN; i++) {
      out = TRADE_CHARS.charAt(value % 32) + out;
      value = Math.floor(value / 32);
    }
    return out;
  }

  // Accepts small letters, spaces and dashes. Returns { m: monsterId, code: "SG-XXXXXX" } or null.
  function decodeTradeShort(raw) {
    var clean = String(raw || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
    if (clean.length !== TRADE_LEN) return null;
    var value = 0;
    for (var i = 0; i < TRADE_LEN; i++) {
      var d = TRADE_CHARS.indexOf(clean.charAt(i));
      if (d === -1) return null;
      value = value * 32 + d;
    }
    var chk = Math.floor(value / 1048576);
    var payload = value % 1048576;
    if (tradeCheck(payload) !== chk) return null;
    var idx = payload % 128;
    if (idx >= MONSTERS.length) return null;
    return { m: MONSTERS[idx].id, code: "SG-" + clean };
  }

  // Older long codes (SG1....) still redeem, so codes already given out keep working.
  function encodeCode(obj, prefix) {
    prefix = prefix || "SG1.";
    var b64 = btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return prefix + b64;
  }

  function decodeCode(code, prefix) {
    prefix = prefix || "SG1.";
    if (code.indexOf(prefix) !== 0) return null;
    try {
      var b64 = code.slice(prefix.length).replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      return JSON.parse(decodeURIComponent(escape(atob(b64))));
    } catch (e) {
      return null;
    }
  }

  function redeemedList() {
    if (!Array.isArray(currentUser.redeemed)) currentUser.redeemed = [];
    return currentUser.redeemed;
  }

  function findMonster(id) {
    return MONSTERS.find(function (m) { return m.id === id; }) || null;
  }

  function fillTradePick() {
    var owned = collectedList();
    var sel = $("trade-pick");
    sel.innerHTML = "";
    var counts = {};
    owned.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var list = Object.keys(counts).sort();
    if (!list.length) {
      var o = document.createElement("option");
      o.value = "";
      o.textContent = "You have no monsters yet";
      sel.appendChild(o);
      return;
    }
    list.forEach(function (id) {
      var m = findMonster(id);
      if (!m) return;
      var opt = document.createElement("option");
      opt.value = id;
      var label = m.name + " (" + (RARITY_LABEL[m.rarity] || m.rarity) + ")";
      if (counts[id] > 1) label += " - you have " + counts[id];
      if (counts[id] >= 3) label += " (Shiny)";
      opt.textContent = label;
      sel.appendChild(opt);
    });
  }

  function showTrade() {
    fillTradePick();
    $("trade-out").textContent = "";
    $("trade-out").classList.remove("good");
    $("trade-code-out").value = "";
    $("trade-code-out").classList.add("hidden");
    $("trade-copy").classList.add("hidden");
    $("trade-share").classList.add("hidden");
    $("trade-code-in").value = "";
    $("trade-in").textContent = "";
    $("trade-in").classList.remove("good");
    showScreen("trade-screen");
  }

  function makeTradeCode() {
    var id = $("trade-pick").value;
    var out = $("trade-out");
    var m = findMonster(id);
    out.classList.remove("good");
    if (!m) { out.textContent = "Pick a monster first."; return; }

    var owned = collectedList();
    var at = owned.indexOf(id);
    if (at === -1) { out.textContent = "You do not have that monster now."; return; }
    owned.splice(at, 1); // the monster leaves this notebook now
    persistUser();

    var code = encodeTradeShort(MONSTERS.indexOf(m));
    fillTradePick();
    var outEl = $("trade-code-out");
    outEl.value = code;
    outEl.classList.remove("hidden");
    $("trade-copy").classList.remove("hidden");
    $("trade-share").classList.remove("hidden");
    out.textContent = "Code made for " + m.name + ". It is no longer in your notebook. Tap Copy code or Share, or type the 6 letters.";
    out.classList.add("good");
    // Copy the code for the player. If the browser blocks the copy, the buttons still work.
    tryCopy(code, outEl, function (ok) {
      if (ok) {
        out.textContent = "Code made for " + m.name + " and copied! Paste it in a text to your friend. It is no longer in your notebook.";
      } else {
        out.textContent = "Code made for " + m.name + ". It is no longer in your notebook. Tap Copy code or Share, or type the 6 letters.";
      }
      out.classList.add("good");
    });
  }

  function tryCopy(text, sourceEl, cb) {
    var fallback = function () {
      var ok = false;
      try {
        sourceEl.focus();
        sourceEl.select();
        ok = document.execCommand("copy");
      } catch (e) { ok = false; }
      cb(!!ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { cb(true); }, fallback);
    } else {
      fallback();
    }
  }

  // Send the code with the phone's share sheet (Messages, WhatsApp and so on).
  // A laptop has no share sheet, so the SMS app opens with the message ready.
  function shareTradeCode() {
    var code = $("trade-code-out").value;
    var out = $("trade-out");
    if (!code) return;
    var text = "Schoolgame trade code: " + code + " . Open Schoolgame, tap Trade, and type the code in step 2.";
    if (navigator.share) {
      navigator.share({ text: text }).catch(function () { /* the player closed the share sheet */ });
      return;
    }
    try {
      window.location.href = "sms:?body=" + encodeURIComponent(text);
    } catch (e) {
      out.textContent = "Sharing is not available here. Tap Copy code instead.";
      out.classList.remove("good");
    }
  }

  function redeemCode() {
    var msg = $("trade-in");
    msg.classList.remove("good");
    var typed = $("trade-code-in").value;
    if (!typed.replace(/\s+/g, "")) { msg.textContent = "Type a trade code first."; return; }

    var m = null;
    var codeKey = "";
    var short = decodeTradeShort(typed);
    if (short) {
      m = findMonster(short.m);
      codeKey = short.code;
    } else {
      // Older long codes (SG1....) still work.
      var raw = typed.replace(/\s+/g, "");
      var data = decodeCode(raw);
      m = data && data.m ? findMonster(data.m) : null;
      codeKey = raw;
    }
    if (!m) { msg.textContent = "That is not a valid trade code. Check the 6 letters and numbers."; return; }
    if (redeemedList().indexOf(codeKey) !== -1) { msg.textContent = "You already used this code."; return; }
    var owned = collectedList();
    owned.push(m.id); // a second copy is fine; the notebook counts copies
    redeemedList().push(codeKey);
    // A traded monster gets a rainbow Shimmer copy. Shimmer only comes from trades.
    var shimmerNew = false;
    if (shimmerList().indexOf(m.id) === -1) {
      shimmerList().push(m.id);
      shimmerNew = true;
    }
    persistUser();
    $("trade-code-in").value = "";
    msg.textContent = "You got " + m.name + " (" + (RARITY_LABEL[m.rarity] || m.rarity) + ")!" +
      (shimmerNew ? " Shimmer copy unlocked with a rainbow glow \u2726" : "");
    msg.classList.add("good");
  }

  // ---------- Practice (no monsters, no progress) ----------
  var practiceQuestion = null;
  var practiceWrong = 0;

  function nextPractice() {
    var pool = QUESTIONS.filter(questionAllowed);
    if (!pool.length) pool = QUESTIONS.slice();
    if (pool.length > 1 && practiceQuestion) {
      pool = pool.filter(function (q) { return q.question !== practiceQuestion.question; });
    }
    practiceQuestion = pool[Math.floor(Math.random() * pool.length)];
    practiceWrong = 0;
    $("practice-text").textContent = practiceQuestion.question;
    var fb = $("practice-feedback");
    fb.textContent = "";
    fb.className = "feedback";
    $("practice-next").classList.add("hidden");
    var opts = $("practice-options");
    opts.innerHTML = "";
    practiceQuestion.options.forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.textContent = text;
      b.addEventListener("click", function () { practiceAnswer(b, i); });
      opts.appendChild(b);
    });
  }

  function practiceAnswer(button, i) {
    var q = practiceQuestion;
    var opts = $("practice-options").children;
    var fb = $("practice-feedback");
    if (i === q.answer) {
      for (var k = 0; k < opts.length; k++) {
        opts[k].disabled = true;
        if (k === q.answer) opts[k].classList.add("correct");
        else opts[k].classList.add("dim");
      }
      fb.textContent = "Correct! " + (practiceWrong === 0 ? "Nice work." : "Hint: " + q.hint);
      fb.className = "feedback good";
      $("practice-next").classList.remove("hidden");
      return;
    }
    button.disabled = true;
    button.classList.add("wrong");
    practiceWrong++;
    if (practiceWrong >= 2) {
      for (var j = 0; j < opts.length; j++) {
        opts[j].disabled = true;
        if (j === q.answer) opts[j].classList.add("correct");
        else opts[j].classList.add("dim");
      }
      fb.textContent = "The answer is " + q.options[q.answer] + ". Hint: " + q.hint;
      fb.className = "feedback";
      $("practice-next").classList.remove("hidden");
    } else {
      fb.textContent = "Not quite. Hint: " + q.hint;
      fb.className = "feedback";
    }
  }

  function showPractice() {
    showScreen("practice-screen");
    nextPractice();
  }

  // ---------- More screen: class summary and topic settings ----------
  function classSummaryLine() {
    var unique = Object.keys(countOwned()).length;
    var st = currentUser.stats;
    var line = currentUser.name + " | " + unique + " / " + MONSTERS.length + " monsters | circle " +
      (currentUser.progress || 0) + " / " + ROAD_CIRCLES;
    if (st.asked) line += " | first try " + st.firstTry + " / " + st.asked;
    if (unique >= MONSTERS.length) line += " | teacher code " + prizeCode(countOwned());
    return line;
  }

  function copyText(text, sourceEl, msgEl, okText) {
    var done = function (ok) {
      msgEl.textContent = ok ? okText : "Could not copy. Select the text and copy it yourself.";
      msgEl.className = "trade-msg " + (ok ? "good" : "");
    };
    var fallback = function () {
      var ok = false;
      try {
        sourceEl.focus();
        sourceEl.select();
        ok = document.execCommand("copy");
      } catch (e) { ok = false; }
      done(!!ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  function renderTopicList() {
    var box = $("topic-list");
    box.innerHTML = "";
    var on = enabledTopics();
    allTopics().forEach(function (t) {
      var row = document.createElement("label");
      row.className = "topic-row";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = on.indexOf(t) !== -1;
      cb.addEventListener("change", function () {
        var off = currentUser.topicOff;
        if (!Array.isArray(off)) off = currentUser.topicOff = [];
        var at = off.indexOf(t);
        if (cb.checked && at !== -1) off.splice(at, 1);
        if (!cb.checked && at === -1) off.push(t);
        persistUser();
        $("topic-msg").textContent = "Saved. Map questions and practice now use the topics you tick.";
      });
      row.appendChild(cb);
      var span = document.createElement("span");
      span.textContent = TOPIC_LABEL[t];
      row.appendChild(span);
      box.appendChild(row);
    });
  }

  function showMore() {
    $("summary-line").value = classSummaryLine();
    $("summary-msg").textContent = "";
    $("summary-msg").className = "trade-msg";
    $("topic-msg").textContent = "";
    renderTopicList();
    showScreen("more-screen");
  }

  // ---------- Backup sheet (print, save and restore) ----------
  function backupCode() {
    return encodeCode({
      n: currentUser.name,
      pr: currentUser.progress || 0,
      col: collectedList().slice(),
      sh: shimmerList().slice()
    }, "SGB1.");
  }

  function fillPrintArea() {
    var counts = countOwned();
    var ids = Object.keys(counts).sort();
    var unique = ids.length;
    var rows = ids.map(function (id) {
      var m = findMonster(id);
      var n = counts[id];
      return (m ? m.name : id) + " (" + id + ")" + (n > 1 ? " x" + n : "");
    });
    var box = document.getElementById("print-area");
    box.innerHTML = "";
    var add = function (tag, text, cls) {
      var el = document.createElement(tag);
      el.textContent = text;
      if (cls) el.className = cls;
      box.appendChild(el);
    };
    add("h2", "Schoolgame backup sheet");
    add("p", "Name: " + currentUser.name);
    add("p", "Saved on: " + todayStr());
    add("p", "Monsters: " + unique + " / " + MONSTERS.length + " (copies: " + collectedList().length + ")");
    add("p", "Circles done: " + (currentUser.progress || 0) + " / " + ROAD_CIRCLES);
    if (unique >= MONSTERS.length) add("p", "Teacher code: " + prizeCode(counts));
    add("p", "Monsters owned:", "print-head");
    add("p", rows.length ? rows.join(", ") : "(none yet)", "print-list");
    add("p", "Backup code:", "print-head");
    add("p", backupCode(), "print-list");
  }

  function showBackup() {
    $("backup-code").value = backupCode();
    $("backup-restore").value = "";
    $("backup-msg").textContent = "";
    $("backup-msg").className = "trade-msg";
    $("backup-restore-msg").textContent = "";
    $("backup-restore-msg").className = "trade-msg";
    fillPrintArea();
    showScreen("backup-screen");
  }

  function restoreBackup() {
    var msg = $("backup-restore-msg");
    msg.className = "trade-msg";
    var raw = $("backup-restore").value.replace(/\s+/g, "");
    if (!raw) { msg.textContent = "Paste a backup code first."; return; }
    var data = decodeCode(raw, "SGB1.");
    if (!data || !Array.isArray(data.col)) { msg.textContent = "That is not a valid backup code. Check for missing letters."; return; }
    var good = data.col.filter(function (id) { return !!findMonster(id); });
    if (!good.length && data.col.length) { msg.textContent = "That backup code has no monsters the game knows."; return; }
    currentUser.collected = good.slice();
    currentUser.shimmer = Array.isArray(data.sh) ? data.sh.filter(function (id) { return !!findMonster(id); }) : [];
    var pr = Number(data.pr) || 0;
    currentUser.progress = Math.max(0, Math.min(ROAD_CIRCLES, Math.round(pr)));
    persistUser();
    $("backup-restore").value = "";
    msg.textContent = "Restored! You have " + Object.keys(countOwned()).length + " different monsters and " +
      (currentUser.progress >= ROAD_CIRCLES ? "all circles are done." : "circle " + (currentUser.progress + 1) + " is open.");
    msg.className = "trade-msg good";
    fillPrintArea();
  }

  // ---------- Install and offline play ----------
  var installEvent = null;

  function setupInstall() {
    window.addEventListener("beforeinstallprompt", function (ev) {
      ev.preventDefault();
      installEvent = ev;
      var b = $("install-btn");
      if (b) b.classList.remove("hidden");
    });
    window.addEventListener("appinstalled", function () {
      installEvent = null;
      var b = $("install-btn");
      if (b) b.classList.add("hidden");
      var msg = $("install-msg");
      if (msg) { msg.textContent = "Installed! Look for the Schoolgame icon on your home screen."; msg.className = "trade-msg good"; }
    });
    var isApple = /iPad|iPhone|iPod/.test(navigator.userAgent || "");
    var msg = $("install-msg");
    if (msg && isApple) {
      msg.textContent = "On iPhone or iPad: tap Share, then Add to Home Screen.";
    }
  }

  function installApp() {
    if (!installEvent) return;
    installEvent.prompt();
    installEvent.userChoice.then(function (choice) {
      if (choice && choice.outcome === "accepted") {
        var msg = $("install-msg");
        if (msg) { msg.textContent = "Installing..."; msg.className = "trade-msg good"; }
      }
      installEvent = null;
      var b = $("install-btn");
      if (b) b.classList.add("hidden");
    });
  }

  function registerWorker() {
    if (!("serviceWorker" in navigator)) return;
    var ok = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!ok) return;
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline play is not available */ });
  }

  // ---------- Start ----------
  function init() {
    applyCustomQuestions(); // teacher questions saved in this browser (none = use data.js only)
    setupRoad();
    drawScenery();
    preloadSounds();
    loadSoundSetting();
    setupInstall();
    registerWorker();

    $("login-form").addEventListener("submit", handleLogin);
    $("signup-form").addEventListener("submit", handleSignup);
    $("go-signup").addEventListener("click", function () {
      $("signup-error").textContent = "";
      showScreen("signup-screen");
    });
    $("go-login").addEventListener("click", function () {
      $("login-error").textContent = "";
      showScreen("login-screen");
    });
    $("logout-btn").addEventListener("click", showAuth);
    $("close-overlay").addEventListener("click", closeOverlay);
    $("back-to-map").addEventListener("click", backToMap);
    $("new-question").addEventListener("click", function () {
      var idx = activeIndex;
      if (idx < 0) return;
      var failed = activeQuestion ? activeQuestion.question : null;
      var next = pickQuestion(idx);
      var guard = 0;
      while (failed && next.question === failed && guard < 5) { next = pickQuestion(idx); guard++; }
      openQuestion(idx, next);
    });
    $("notebook-btn").addEventListener("click", showNotebook);
    $("notebook-back").addEventListener("click", function () { showMap(); });
    $("trade-btn").addEventListener("click", showTrade);
    $("trade-back").addEventListener("click", showNotebook);
    $("trade-make").addEventListener("click", makeTradeCode);
    $("trade-redeem").addEventListener("click", redeemCode);
    $("trade-copy").addEventListener("click", function () {
      copyText($("trade-code-out").value, $("trade-code-out"), $("trade-out"), "Copied! Paste it in a text to your friend.");
    });
    $("trade-share").addEventListener("click", shareTradeCode);

    $("more-btn").addEventListener("click", showMore);
    $("more-back").addEventListener("click", showMap);
    $("sound-btn").addEventListener("click", toggleSound);
    $("install-btn").addEventListener("click", installApp);
    $("practice-btn").addEventListener("click", showPractice);
    $("practice-back").addEventListener("click", showMore);
    $("practice-next").addEventListener("click", nextPractice);
    $("summary-copy").addEventListener("click", function () {
      copyText($("summary-line").value, $("summary-line"), $("summary-msg"), "Copied! Send it to your teacher.");
    });
    $("backup-btn").addEventListener("click", showBackup);
    $("backup-back").addEventListener("click", showMore);
    $("backup-print").addEventListener("click", function () { window.print(); });
    $("backup-copy").addEventListener("click", function () {
      copyText($("backup-code").value, $("backup-code"), $("backup-msg"), "Copied! Keep the backup code safe.");
    });
    $("backup-restore-btn").addEventListener("click", restoreBackup);
    $("detail-close").addEventListener("click", function () { $("detail-overlay").classList.add("hidden"); });

    // Resume the last account if it still exists.
    var last = loadCurrent();
    if (last) {
      var users = loadUsers();
      if (users[last]) {
        currentUser = ensureUserFields(users[last]); // make sure the newer fields exist for older saves
        collectedList();
        redeemedList();
        afterLogin();
        return;
      }
      saveCurrent(null);
    }
    showScreen("login-screen");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
