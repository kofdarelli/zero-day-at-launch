(() => {
  const S = window.STORY;
  const $ = (id) => document.getElementById(id);
  const video = $("video");
  let afterVideo = null;
  let current = "title";

  function show(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $("screen-" + name).classList.add("active");
    current = name;
    if (name !== "play") { video.pause(); video.removeAttribute("src"); video.load(); }
  }

  function play(file, then) {
    afterVideo = then;
    $("missing").style.display = "none";
    video.style.display = "block";
    show("play");
    video.src = "/videos/" + file;
    video.play().catch(() => {});
  }

  function done() {
    const fn = afterVideo; afterVideo = null;
    if (fn) fn();
  }

  video.addEventListener("ended", done);
  video.addEventListener("error", () => {
    if (!video.getAttribute("src")) return;
    video.style.display = "none";
    $("missing").style.display = "block";
  });

  function showChoice() {
    const cards = $("cards");
    cards.innerHTML = "";
    S.scenarios.forEach((s) => {
      const b = document.createElement("button");
      b.className = "card";
      b.innerHTML = `<b>${s.key}</b>“${s.text}”`;
      b.onclick = () => play(s.file, () => showEnd(s));
      cards.appendChild(b);
    });
    show("choice");
  }

  function showEnd(s) {
    $("end-kicker").textContent = `Scenario ${s.key} — ${s.name}`;
    $("end-title").textContent = s.ending;
    show("end");
  }

  $("map-rows").innerHTML = S.concepts
    .map((r) => "<tr>" + r.map((c) => `<td>${c}</td>`).join("") + "</tr>").join("");
  const map = $("map");
  const openMap = () => { map.hidden = false; $("btn-map-close").focus(); };
  const closeMap = () => { map.hidden = true; };
  $("btn-map").onclick = openMap;
  $("btn-map-2").onclick = openMap;
  $("btn-map-close").onclick = closeMap;
  map.addEventListener("click", (e) => { if (e.target === map) closeMap(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMap(); });
  $("btn-rewind").onclick = showChoice;
  $("btn-restart").onclick = () => show("title");

  $("names").textContent = S.names.join(" • ");
  $("btn-start").onclick = () => play(S.part1, showChoice);
  $("btn-skip").onclick = done;
  $("btn-replay").onclick = () => play(S.part1, showChoice);

  document.addEventListener("keydown", (ev) => {
    if (current !== "choice" || !map.hidden) return;
    const k = ev.key.toUpperCase();
    const s = S.scenarios.find((s, i) => s.key === k || String(i + 1) === k);
    if (s) play(s.file, () => showEnd(s));
  });

  // Warm the connection so Part 1 starts fast.
  fetch("/videos/" + S.part1, { method: "HEAD" }).catch(() => {});
})();
