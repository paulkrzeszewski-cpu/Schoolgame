// Teacher question editor.
// Shows the built-in questions from data.js and the saved changes.
// Changes are saved in this browser through custom-questions.js.
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  function copyQ(q) {
    return {
      difficulty: q.difficulty,
      topic: q.topic,
      question: q.question,
      options: q.options.slice(),
      answer: q.answer,
      hint: q.hint
    };
  }

  function sameQ(a, b) {
    return a.difficulty === b.difficulty && a.topic === b.topic &&
      a.question === b.question && a.answer === b.answer &&
      a.hint === b.hint && a.options.join("\u0001") === b.options.join("\u0001");
  }

  var LEVEL_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" };

  // The built-in list from data.js, untouched.
  var builtIn = QUESTIONS.map(function (q) { return cleanQuestion(q); });

  // Working list. Each item:
  //   key  = text of the built-in question it comes from (null for a new question)
  //   base = the built-in question (null for a new question)
  //   q    = the question as it now is
  var items = [];
  var editingIndex = -1;
  var filter = "all";

  function buildItems() {
    var saved = loadCustomData() || {};
    var removed = Array.isArray(saved.removed) ? saved.removed : [];
    var changed = (saved.changed && typeof saved.changed === "object") ? saved.changed : {};
    items = [];
    builtIn.forEach(function (b) {
      if (removed.indexOf(b.question) !== -1) return;
      var q = Object.prototype.hasOwnProperty.call(changed, b.question)
        ? cleanQuestion(changed[b.question])
        : copyQ(b);
      items.push({ key: b.question, base: b, q: q });
    });
    (Array.isArray(saved.added) ? saved.added : []).forEach(function (a) {
      var q = cleanQuestion(a);
      if (questionIsComplete(q)) items.push({ key: null, base: null, q: q });
    });
  }

  // Save the difference between the working list and the built-in list.
  function saveAll() {
    var removed = [];
    var changed = {};
    var added = [];
    var present = {};
    items.forEach(function (it) { if (it.key !== null) present[it.key] = true; });
    builtIn.forEach(function (b) { if (!present[b.question]) removed.push(b.question); });
    items.forEach(function (it) {
      if (it.key !== null) {
        if (!sameQ(it.q, it.base)) changed[it.key] = copyQ(it.q);
      } else {
        added.push(copyQ(it.q));
      }
    });
    return saveCustomData({ removed: removed, changed: changed, added: added });
  }

  function changesCount() {
    var added = 0, changed = 0, removed = 0;
    var present = {};
    items.forEach(function (it) {
      if (it.key === null) added++;
      else {
        present[it.key] = true;
        if (!sameQ(it.q, it.base)) changed++;
      }
    });
    builtIn.forEach(function (b) { if (!present[b.question]) removed++; });
    return { added: added, changed: changed, removed: removed };
  }

  function isCustomItem(it) {
    return it.key === null || !sameQ(it.q, it.base);
  }

  function msg(text, good) {
    var el = $("editor-msg");
    el.textContent = text || "";
    el.className = "trade-msg" + (good ? " good" : "");
  }

  function packMsg(text, good) {
    var el = $("pack-msg");
    el.textContent = text || "";
    el.className = "trade-msg" + (good ? " good" : "");
  }

  function formError(text) {
    $("form-error").textContent = text || "";
  }

  function fillTopics() {
    var sel = $("f-topic");
    sel.innerHTML = "";
    Object.keys(TOPIC_LABEL).forEach(function (key) {
      var o = document.createElement("option");
      o.value = key;
      o.textContent = TOPIC_LABEL[key];
      sel.appendChild(o);
    });
  }

  function setForm(q) {
    $("f-question").value = q ? q.question : "";
    for (var i = 0; i < 4; i++) {
      $("f-opt" + (i + 1)).value = q ? q.options[i] : "";
    }
    $("f-answer").value = q ? String(q.answer) : "0";
    $("f-hint").value = q ? q.hint : "";
    $("f-difficulty").value = q ? q.difficulty : "easy";
    $("f-topic").value = q ? q.topic : Object.keys(TOPIC_LABEL)[0];
  }

  function resetForm() {
    editingIndex = -1;
    setForm(null);
    formError("");
    $("form-title").textContent = "Add a question";
    $("f-save").textContent = "Add question";
    $("f-cancel").classList.add("hidden");
  }

  function startEdit(index) {
    if (index < 0 || index >= items.length) return;
    editingIndex = index;
    setForm(items[index].q);
    formError("");
    $("form-title").textContent = "Edit question";
    $("f-save").textContent = "Save changes";
    $("f-cancel").classList.remove("hidden");
    $("form-card").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function findDuplicate(text, skipIndex) {
    var low = text.toLowerCase();
    for (var i = 0; i < items.length; i++) {
      if (i === skipIndex) continue;
      if (items[i].q.question.toLowerCase() === low) return true;
    }
    return false;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    var text = $("f-question").value.trim();
    var opts = [];
    for (var i = 1; i <= 4; i++) opts.push($("f-opt" + i).value.trim());
    var ans = Number($("f-answer").value);
    var hint = $("f-hint").value.trim();
    var diff = $("f-difficulty").value;
    var topic = $("f-topic").value;

    if (!text) { formError("Type the question."); return; }
    for (var k = 0; k < 4; k++) {
      if (!opts[k]) { formError("Fill in all 4 options."); return; }
    }
    for (var a = 0; a < 4; a++) {
      for (var b = a + 1; b < 4; b++) {
        if (opts[a] === opts[b]) { formError("The 4 options must be different."); return; }
      }
    }
    if (!(ans >= 0 && ans <= 3)) { formError("Pick the right answer."); return; }
    if (!hint) { formError("Type a hint."); return; }
    if (findDuplicate(text, editingIndex)) { formError("A question with this text is already in the list."); return; }

    var q = cleanQuestion({
      difficulty: diff,
      topic: topic,
      question: text,
      options: opts,
      answer: ans,
      hint: hint
    });

    var wasEditing = editingIndex >= 0;
    if (wasEditing) items[editingIndex].q = q;
    else items.push({ key: null, base: null, q: q });

    resetForm();
    render();
    if (saveAll()) {
      refreshPack();
      msg(wasEditing ? "Saved. The question is changed." : "Saved. The new question is added.", true);
    } else {
      msg("Could not save in this browser. Storage may be full or blocked.", false);
    }
  }

  function handleDelete(index) {
    if (index < 0 || index >= items.length) return;
    var text = items[index].q.question;
    if (!window.confirm("Delete this question?\n\n" + text)) return;
    items.splice(index, 1);
    if (editingIndex === index) resetForm();
    else if (editingIndex > index) editingIndex--;
    render();
    if (saveAll()) {
      refreshPack();
      msg("Deleted. The question is removed from the game.", true);
    } else {
      msg("Could not save in this browser. Storage may be full or blocked.", false);
    }
  }

  function displayIndexes() {
    var list = [];
    items.forEach(function (it, i) {
      if (filter === "custom") {
        if (!isCustomItem(it)) return;
      } else if (filter !== "all") {
        if (it.q.difficulty !== filter) return;
      }
      list.push(i);
    });
    return list;
  }

  function renderList() {
    var box = $("q-list");
    box.innerHTML = "";
    var list = displayIndexes();
    $("q-count").textContent = String(items.length);
    var c = changesCount();
    $("q-stats").textContent = c.added + " new, " + c.changed + " changed, " + c.removed +
      " removed. Tap Edit to change a question. Tap Delete to remove it from the game.";

    if (!list.length) {
      var none = document.createElement("p");
      none.className = "muted";
      none.textContent = filter === "custom" ? "No changes yet." : "No questions here.";
      box.appendChild(none);
      return;
    }

    list.forEach(function (idx) {
      var it = items[idx];
      var q = it.q;
      var card = document.createElement("div");
      card.className = "q-item";

      var head = document.createElement("p");
      head.className = "q-item-text";
      head.textContent = q.question;
      if (it.key === null) {
        var tagNew = document.createElement("span");
        tagNew.className = "tag";
        tagNew.textContent = "New";
        head.appendChild(tagNew);
      } else if (!sameQ(q, it.base)) {
        var tagCh = document.createElement("span");
        tagCh.className = "tag changed";
        tagCh.textContent = "Changed";
        head.appendChild(tagCh);
      }
      card.appendChild(head);

      var meta = document.createElement("p");
      meta.className = "q-item-meta";
      meta.textContent = (LEVEL_LABEL[q.difficulty] || q.difficulty) + " | " +
        (TOPIC_LABEL[q.topic] || q.topic);
      card.appendChild(meta);

      var ansLine = document.createElement("p");
      ansLine.className = "q-item-ans";
      ansLine.textContent = "Answer: " + q.options[q.answer];
      card.appendChild(ansLine);

      var actions = document.createElement("div");
      actions.className = "q-item-actions";
      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn small ghost";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", function () { startEdit(idx); });
      actions.appendChild(editBtn);
      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn small ghost danger";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", function () { handleDelete(idx); });
      actions.appendChild(delBtn);
      card.appendChild(actions);

      box.appendChild(card);
    });
  }

  function render() { renderList(); }

  function refreshPack() {
    var d = loadCustomData();
    $("pack-code").value = customIsEmpty(d) ? "" : JSON.stringify(d);
  }

  function copyText(text, sourceEl, msgEl, okText, emptyText) {
    if (!text) {
      msgEl.textContent = emptyText;
      msgEl.className = "trade-msg";
      return;
    }
    var done = function (ok) {
      msgEl.textContent = ok ? okText : "Could not copy. Select the code and copy it yourself.";
      msgEl.className = "trade-msg" + (ok ? " good" : "");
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

  function loadPack() {
    var raw = $("pack-in").value.trim();
    if (!raw) { packMsg("Paste a saved code first.", false); return; }
    var d;
    try {
      d = JSON.parse(raw);
    } catch (e) {
      packMsg("That code is not valid. Copy the whole code again.", false);
      return;
    }
    if (!d || typeof d !== "object" || Array.isArray(d)) {
      packMsg("That code is not valid. Copy the whole code again.", false);
      return;
    }
    var clean = { removed: [], changed: {}, added: [] };
    if (Array.isArray(d.removed)) {
      clean.removed = d.removed.filter(function (t) { return typeof t === "string"; });
    }
    if (Array.isArray(d.added)) {
      d.added.forEach(function (x) {
        var q = cleanQuestion(x);
        if (questionIsComplete(q)) clean.added.push(q);
      });
    }
    if (d.changed && typeof d.changed === "object" && !Array.isArray(d.changed)) {
      Object.keys(d.changed).forEach(function (k) {
        var q = cleanQuestion(d.changed[k]);
        if (questionIsComplete(q)) clean.changed[k] = q;
      });
    }
    saveCustomData(clean);
    buildItems();
    resetForm();
    render();
    refreshPack();
    $("pack-in").value = "";
    packMsg("Loaded. The game now uses these questions.", true);
  }

  function resetAll() {
    if (!window.confirm("Remove all your changes?\n\nThe game goes back to its own 65 questions.")) return;
    try { localStorage.removeItem(CUSTOM_KEY); } catch (e) { /* ignore */ }
    buildItems();
    resetForm();
    render();
    refreshPack();
    msg("All changes removed. The game uses its own questions again.", true);
    packMsg("", false);
  }

  function init() {
    fillTopics();
    buildItems();
    resetForm();
    render();
    refreshPack();

    $("q-form").addEventListener("submit", handleSubmit);
    $("f-cancel").addEventListener("click", function () { resetForm(); });
    $("f-filter").addEventListener("change", function () {
      filter = $("f-filter").value;
      render();
    });
    $("pack-copy").addEventListener("click", function () {
      copyText($("pack-code").value, $("pack-code"), $("pack-msg"),
        "Copied! Keep the code safe.", "There are no changes to copy yet.");
    });
    $("pack-load").addEventListener("click", loadPack);
    $("pack-reset").addEventListener("click", resetAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
