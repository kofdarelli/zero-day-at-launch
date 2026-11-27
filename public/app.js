(() => {
  const S = window.STORY;
  const $ = (id) => document.getElementById(id);
  const video = $("video");
  const story = $("story");
  let onSceneDone = null;
  let beats = [], beatIndex = 0;
  let timerId = null;
  let currentScreen = "title";

  // ---------- endings found (saved in this browser only) ----------
  const seen = new Set(read() || []);
  function read() { try { return JSON.parse(localStorage.getItem("zd-seen")); } catch { return null; } }
  function markSeen(id) { seen.add(id); try { localStorage.setItem("zd-seen", JSON.stringify([...seen])); } catch {} }

  // ---------- screens ----------
  function show(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $("screen-" + name).classList.add("active");
    currentScreen = name;
    if (name !== "play") { video.pause(); video.removeAttribute("src"); video.load(); }
    if (name !== "choice") clearInterval(timerId);
    if (name === "title") renderTitle();
  }

  function renderTitle() {
    $("progress").textContent = seen.size ? `Endings found: ${seen.size} / 4` : "";
    $("btn-skip-choice").style.display = seen.size ? "" : "none";
    $("cast-line").textContent = S.cast.map((c) => c.name).join(" • ");
  }

  // ---------- video availability (videos live in R2 under /videos/) ----------
  const available = {};
  async function hasVideo(file) {
    if (file in available) return available[file];
    try {
      const r = await fetch("/videos/" + file, { method: "HEAD" });
      available[file] = r.ok;
    } catch { available[file] = false; }
    return available[file];
  }
  // Warm the check (and the browser's connection) for every video up front.
  [S.intro.video, ...Object.values(S.endings).map((e) => e.video)].forEach(hasVideo);

  // ---------- playing a scene ----------
  async function playScene(scene, done) {
    onSceneDone = done;
    show("play");
    $("hud").innerHTML = "";
    if (await hasVideo(scene.video)) {
      story.style.display = "none";
      video.style.display = "block";
      video.src = "/videos/" + scene.video;
      video.play().catch(() => { video.controls = true; });
    } else {
      video.style.display = "none";
      story.style.display = "block";
      beats = scene.beats; beatIndex = 0;
      renderBeat();
    }
  }

  function finishScene() {
    const fn = onSceneDone; onSceneDone = null;
    if (fn) fn();
  }
  video.addEventListener("ended", finishScene);

  function renderBeat() {
    const b = beats[beatIndex];
    $("story-month").textContent = b.month || "";
    $("story-who").textContent = b.who ? b.who + (b.vo ? " (V.O.)" : "") : "";
    const line = $("story-line");
    line.textContent = b.line || b.stage;
    line.className = "line" + (b.stage ? " stage" : "") + (b.place ? " place" : "");
    (b.hud || []).forEach((t, i) => setTimeout(() => hud(t), 250 + i * 450));
  }
  function nextBeat() {
    if (currentScreen !== "play" || story.style.display === "none") return;
    beatIndex++;
    if (beatIndex >= beats.length) finishScene(); else renderBeat();
  }
  story.addEventListener("click", nextBeat);

  function hud(text) {
    if (currentScreen !== "play") return;
    const box = $("hud");
    while (box.children.length >= 3) box.firstChild.remove();
    const el = document.createElement("div");
    el.className = "hud-item";
    el.textContent = text;
    $("hud").appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }

  // ---------- the choice ----------
  function showChoice() {
    show("choice");
    $("hud").innerHTML = "";
    const cards = $("cards");
    cards.innerHTML = "";
    S.choices.forEach((c) => {
      const btn = document.createElement("button");
      btn.className = "card" + (seen.has(c.id) ? " seen" : "");
      btn.innerHTML = `<b>${c.key}</b>“${c.text}”`;
      btn.onclick = () => choose(c.id);
      cards.appendChild(btn);
    });
    // 10-second amber timer. It doesn't auto-pick: the class votes, then someone clicks.
    const total = 10, start = Date.now();
    const bar = $("timer-bar"), txt = $("timer-text");
    clearInterval(timerId);
    const tick = () => {
      const left = Math.max(0, total - (Date.now() - start) / 1000);
      bar.style.transform = `scaleX(${left / total})`;
      txt.textContent = left > 0 ? Math.ceil(left) : "Time’s up — Mark must decide";
      if (left <= 0) clearInterval(timerId);
    };
    tick();
    timerId = setInterval(tick, 100);
  }

  function choose(id) {
    clearInterval(timerId);
    const e = S.endings[id];
    playScene(e, () => showEnding(id));
  }

  // ---------- ending card ----------
  function showEnding(id) {
    const e = S.endings[id];
    markSeen(id);
    const scr = $("screen-ending");
    scr.style.setProperty("--end", e.color);
    $("end-kicker").textContent = `Ending ${e.number} of 4${e.trueEnding ? " · True ending" : ""}`;
    $("end-title").textContent = e.title;
    $("end-scenario").textContent = `Scenario ${id.toUpperCase()} — “${e.scenario}”`;
    $("end-lessons").innerHTML = e.lessons
      .map(([h, t]) => `<li><strong>${h}</strong>${t}</li>`).join("");
    $("btn-rewind").textContent = e.trueEnding ? "◀◀ Explore other endings" : "◀◀ Rewind to boardroom";
    show("ending");
  }

  // ---------- credits ----------
  function showCredits() {
    $("cast").innerHTML = S.cast
      .map((c) => `<li><span class="n">${c.name}</span><span class="r">${c.role} — ${c.title}</span></li>`).join("");
    show("credits");
  }

  // ---------- wiring ----------
  $("btn-start").onclick = () => playScene(S.intro, showChoice);
  $("btn-skip-choice").onclick = showChoice;
  $("btn-skip").onclick = finishScene;
  $("btn-rewind").onclick = showChoice;
  $("btn-credits").onclick = showCredits;
  $("btn-credits-title").onclick = showCredits;
  $("btn-home").onclick = () => show("title");

  document.addEventListener("keydown", (ev) => {
    if (currentScreen === "play" && (ev.key === " " || ev.key === "Enter" || ev.key === "ArrowRight")) {
      if (story.style.display !== "none") { ev.preventDefault(); nextBeat(); }
    }
    if (currentScreen === "choice") {
      const k = ev.key.toUpperCase();
      const c = S.choices.find((c, i) => c.key === k || String(i + 1) === k);
      if (c) choose(c.id);
    }
  });

  renderTitle();
})();
