// 쇼츠 페이지 공용: 재생, 장면 목록, 내레이션, 녹화. 저장 파일 이름은 <body data-file>.
(() => {
  const { DUR, SCENES, draw, sceneAt } = window.Shorts;
  const cv = document.getElementById("cv"), c = cv.getContext("2d");
  const $ = (id) => document.getElementById(id);
  let t = 0, playing = false, startAt = 0, voice = false, lastScene = -1, recorder = null;

  // 장면 목록
  SCENES.forEach((s, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="ts">${s.t0}초</span><span>${s.cap.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</span>`;
    li.onclick = () => { if (recorder) return; seek(s.t0 + 0.001); if (!playing) render(); };
    $("list").appendChild(li);
  });

  function render() {
    draw(c, t);
    $("time").textContent = `${t.toFixed(1)} / ${DUR.toFixed(1)}초`;
    const i = sceneAt(t);
    document.querySelectorAll("#list li").forEach((li, k) => li.classList.toggle("cur", k === i));
    if (playing && i !== lastScene) { lastScene = i; speak(i); }
  }
  function speak(i) {
    if (!voice || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(SCENES[i].say);
    u.lang = "ko-KR"; u.rate = 1.12;
    const v = speechSynthesis.getVoices().find((v) => v.lang && v.lang.startsWith("ko"));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  function seek(nt) { t = Math.max(0, Math.min(DUR, nt)); startAt = performance.now() - t * 1000; lastScene = -1; if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  function play() { if (t >= DUR - 0.01) seek(0); startAt = performance.now() - t * 1000; playing = true; lastScene = -1; $("play").textContent = "❚❚ 일시정지"; requestAnimationFrame(loop); }
  function pause() { playing = false; $("play").textContent = "▶ 재생"; if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  function loop(now) {
    if (!playing) return;
    t = (now - startAt) / 1000;
    if (t >= DUR) { t = DUR; render(); pause(); if (recorder) recorder.stop(); return; }
    render(); requestAnimationFrame(loop);
  }

  $("play").onclick = () => (playing ? pause() : play());
  cv.onclick = () => { if (!recorder) (playing ? pause() : play()); };
  $("restart").onclick = () => { if (recorder) return; seek(0); render(); play(); };
  $("voice").onclick = () => { voice = !voice; $("voice").textContent = voice ? "내레이션 켜짐" : "내레이션 꺼짐"; $("voice").classList.toggle("on", voice); $("voice").setAttribute("aria-pressed", String(voice)); if (!voice && "speechSynthesis" in window) speechSynthesis.cancel(); };

  // 녹화: 캔버스를 그대로 MediaRecorder에 흘린다
  $("rec").onclick = () => {
    if (recorder || !window.MediaRecorder || !cv.captureStream) { $("status").textContent = "이 브라우저는 캔버스 녹화를 지원하지 않아요."; return; }
    const types = ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
    const type = types.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const ext = type.startsWith("video/mp4") ? "mp4" : "webm", chunks = [];
    recorder = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 12_000_000 });
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = () => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(chunks, { type: type || "video/webm" }));
      a.download = `${document.body.dataset.file}.${ext}`; a.click();
      $("status").textContent = `저장했어요: ${document.body.dataset.file}.${ext}`; recorder = null;
      ["rec", "restart", "play"].forEach((id) => ($(id).disabled = false));
    };
    pause(); seek(0); render();
    ["rec", "restart", "play"].forEach((id) => ($(id).disabled = true));
    $("status").textContent = `녹화 중 (${ext.toUpperCase()}) · 탭을 닫거나 다른 탭으로 옮기지 마세요`;
    recorder.start(1000); play();
  };

  // ?t=초 → 그 순간에서 멈춘 화면 (썸네일·검수용). window.__seek 도 같은 일을 한다.
  window.__seek = (s) => { pause(); seek(s); render(); };
  const q = new URLSearchParams(location.search), qt = parseFloat(q.get("t"));
  const fonts = ["900 100px 'Noto Sans KR'", "800 60px 'Noto Sans KR'", "700 40px 'Noto Sans KR'", "900 100px 'Noto Serif KR'", "700 40px 'Noto Serif KR'"];
  Promise.all(fonts.map((f) => document.fonts.load(f, "가1A"))).catch(() => {}).then(async () => {
    // 한글 글꼴은 글자 묶음별로 나뉘어 있어 처음 그릴 때 받아진다. 전 장면을 한 번 그려 모두 받은 뒤 자막 폭을 다시 잰다
    $("status").textContent = "글꼴 준비 중";
    for (const s of SCENES) for (let k = 0.1; k < 1; k += 0.1) draw(c, s.t0 + (s.t1 - s.t0) * k);
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 8000))]);
    window.Shorts.resetText();
    $("status").textContent = "";
    window.__ready = true;
    // 글꼴이 안 온 채로 녹화하면 기본 글꼴로 저장되니 먼저 알린다
    if (![...document.fonts].some((f) => f.status === "loaded")) $("status").textContent = "글꼴을 불러오지 못했어요. 녹화 전에 새로고침해 주세요.";
    if (Number.isFinite(qt)) { seek(qt); render(); } else { seek(0.0); render(); }
  });
})();
