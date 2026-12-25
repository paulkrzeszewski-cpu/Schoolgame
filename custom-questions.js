// Custom questions from the teacher editor (editor.html).
// The editor saves changes in this browser's localStorage.
// The game calls applyCustomQuestions() at start.
// With no saved changes, the game uses only the questions in data.js.

var CUSTOM_KEY = "schoolgame-custom-questions";

function loadCustomData() {
  try {
    var raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return null;
    var d = JSON.parse(raw);
    if (!d || typeof d !== "object" || Array.isArray(d)) return null;
    return d;
  } catch (e) {
    return null;
  }
}

function customIsEmpty(d) {
  if (!d) return true;
  return !(d.removed && d.removed.length) &&
    !(d.added && d.added.length) &&
    !(d.changed && Object.keys(d.changed).length);
}

function saveCustomData(d) {
  try {
    if (customIsEmpty(d)) localStorage.removeItem(CUSTOM_KEY);
    else localStorage.setItem(CUSTOM_KEY, JSON.stringify(d));
    return true;
  } catch (e) {
    return false;
  }
}

// A plain copy of a question with only the fields the game uses.
function cleanQuestion(q) {
  q = q || {};
  var opts = [];
  for (var i = 0; i < 4; i++) {
    var o = q.options && q.options[i] != null ? q.options[i] : "";
    opts.push(String(o).trim());
  }
  var ans = Number(q.answer);
  if (!(ans >= 0 && ans <= 3)) ans = 0;
  var diff = (q.difficulty === "medium" || q.difficulty === "hard") ? q.difficulty : "easy";
  var topic = (typeof TOPIC_LABEL !== "undefined" && TOPIC_LABEL[q.topic]) ? q.topic : "one-step";
  return {
    difficulty: diff,
    topic: topic,
    question: String(q.question || "").trim(),
    options: opts,
    answer: ans,
    hint: String(q.hint || "").trim()
  };
}

// A question the game can use: text, 4 different options and a hint.
function questionIsComplete(q) {
  if (!q || !q.question || !q.hint) return false;
  for (var i = 0; i < 4; i++) {
    if (!q.options[i]) return false;
    for (var j = i + 1; j < 4; j++) {
      if (q.options[i] === q.options[j]) return false;
    }
  }
  return true;
}

// Merge saved changes into QUESTIONS. Returns true when changes were used.
function applyCustomQuestions() {
  var data = loadCustomData();
  if (customIsEmpty(data)) return false;
  var changed = data.changed || {};
  var removed = data.removed || [];
  var out = [];
  QUESTIONS.forEach(function (q) {
    if (removed.indexOf(q.question) !== -1) return;
    if (Object.prototype.hasOwnProperty.call(changed, q.question)) {
      out.push(cleanQuestion(changed[q.question]));
    } else {
      out.push(q);
    }
  });
  (data.added || []).forEach(function (q) {
    var c = cleanQuestion(q);
    if (questionIsComplete(c)) out.push(c);
  });
  if (!out.length) return false;
  QUESTIONS.length = 0;
  Array.prototype.push.apply(QUESTIONS, out);
  return true;
}
