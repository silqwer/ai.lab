// BPM으로 노트를 자동 생성하는 페이지(A·C·D) 공통 흐름: 불러오기 → 박자 찍기/메트로놈 → 시작/멈춤 → 결과
(function (global) {
  'use strict';
  const { TubePlayer, bindInput, bindOneButton, runLoop, mountSettings, showResults, setPlaying, parseVideoId, hashStr } = global.TubeStep;

  // 탭한 시각들로 BPM과 첫 박 위치를 구한다 (간격 중앙값으로 박 번호를 매기고 선형회귀)
  function estimateTempo(ts) {
    if (ts.length < 4) return null;
    const diffs = [];
    for (let i = 1; i < ts.length; i++) {
      const d = ts[i] - ts[i - 1];
      if (d > 0.2 && d < 2) diffs.push(d);
    }
    if (diffs.length < 3) return null;
    diffs.sort((a, b) => a - b);
    const median = diffs[Math.floor(diffs.length / 2)];
    const idx = ts.map((t) => Math.round((t - ts[0]) / median));
    const n = ts.length;
    const mi = idx.reduce((a, b) => a + b, 0) / n;
    const mt = ts.reduce((a, b) => a + b, 0) / n;
    let cov = 0;
    let varI = 0;
    for (let i = 0; i < n; i++) { cov += (idx[i] - mi) * (ts[i] - mt); varI += (idx[i] - mi) ** 2; }
    const beat = cov / varI;
    const a = mt - beat * mi;
    let phase = a % beat;
    if (phase < 0) phase += beat;
    return { bpm: 60 / beat, phase };
  }

  // game: StepGame(또는 상속), generateChart({ bpm, phase, duration, level, seed }), oneButton: 원버튼 입력 여부
  function mountBpmPage({ game, generateChart, oneButton = false }) {
    const $ = (id) => document.getElementById(id);
    const player = new TubePlayer($('video'));
    const status = (msg, isError = false) => { $('status').textContent = msg; $('status').classList.toggle('error', isError); };
    mountSettings($('settings'), game);
    game.message = '유튜브 링크를 불러오세요';

    // ---------- 박자 찍기 ----------
    let tapping = false;
    let taps = [];

    function addTap() {
      taps.push(player.precise());
      const est = estimateTempo(taps);
      $('tapInfo').textContent = est
        ? `${taps.length}번 · BPM ${est.bpm.toFixed(1)} · 첫 박 ${est.phase.toFixed(3)}초`
        : `${taps.length}번 찍었어요. 4번 이상 필요해요.`;
    }

    $('tapBtn').addEventListener('click', () => {
      $('tapBtn').blur();
      if (!tapping) {
        tapping = true;
        taps = [];
        game.stop();
        game.message = '노래에 맞춰 Space를 누르세요 (모바일: 화면 탭)';
        $('tapBtn').textContent = '박자 찍기 끝';
        $('tapInfo').textContent = '찍는 중...';
        setPlaying(true);
        player.play();
        return;
      }
      tapping = false;
      game.message = '';
      $('tapBtn').textContent = '박자 찍기 시작';
      setPlaying(false);
      player.pause();
      const est = estimateTempo(taps);
      if (!est) { $('tapInfo').textContent = '탭이 부족하거나 간격이 고르지 않아요. 다시 해주세요.'; return; }
      $('bpm').value = est.bpm.toFixed(1);
      $('phase').value = est.phase.toFixed(3);
      $('tapInfo').textContent = `BPM ${est.bpm.toFixed(1)} · 첫 박 ${est.phase.toFixed(3)}초 로 설정했어요. 메트로놈으로 맞는지 확인해보세요.`;
    });

    // ---------- 메트로놈 ----------
    let audioCtx = null;
    let lastBeat = null;
    function click(accent) {
      if (!audioCtx) return;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = accent ? 1500 : 1000;
      g.gain.setValueAtTime(0.25, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      o.connect(g).connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.06);
    }
    $('metro').addEventListener('change', () => {
      if ($('metro').checked && !audioCtx) audioCtx = new AudioContext();
      lastBeat = null;
    });

    function metronomeTick(t) {
      if (!$('metro').checked || !player.playing) { lastBeat = null; return; }
      const bpm = parseFloat($('bpm').value);
      const phase = parseFloat($('phase').value) || 0;
      if (!(bpm >= 40 && bpm <= 300)) return;
      const beat = 60 / bpm;
      const k = Math.floor((t - phase) / beat);
      if (lastBeat !== null && k !== lastBeat && k >= 0) click(k % 4 === 0);
      lastBeat = k;
    }

    // ---------- 불러오기 / 시작 ----------
    $('loadForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = parseVideoId($('url').value);
      if (!id) { status('유튜브 링크를 인식하지 못했어요.', true); return; }
      status('불러오는 중...');
      try {
        await player.load(id);
        status('준비 완료. BPM을 정하고 시작하세요.');
        game.message = '';
        $('tapBtn').disabled = false;
        $('startBtn').disabled = false;
      } catch (err) {
        status(err.message, true);
      }
    });

    player.on('error', (msg) => status(msg, true));

    function start() {
      const bpm = parseFloat($('bpm').value);
      const phase = parseFloat($('phase').value) || 0;
      if (!(bpm >= 40 && bpm <= 300)) { status('BPM을 40~300 사이로 입력하거나 박자를 찍어주세요.', true); return; }
      const duration = player.duration();
      if (!duration) { status('영상 길이를 알 수 없어요(라이브 영상은 안 돼요). 영상을 한 번 재생해보고 다시 시도하세요.', true); return; }
      if (tapping) $('tapBtn').click();
      const level = $('level').value;
      const chart = generateChart({ bpm, phase, duration, level, seed: hashStr(`${player.videoId}|${level}|${bpm}`) });
      game.beatGrid = { bpm, phase };
      game.setChart(chart);
      $('overlay').hidden = true;
      status(`노트 ${chart.length}개 생성`);
      setPlaying(true);
      player.seek(0);
      player.play();
      game.startPlay();
      document.activeElement.blur();
    }

    $('startBtn').addEventListener('click', start);
    function stopAll() {
      game.stop();
      game.message = '';
      player.pause();
      setPlaying(false);
    }
    $('stopBtn').addEventListener('click', () => { $('stopBtn').blur(); stopAll(); });
    $('stageStop').addEventListener('click', () => { if (tapping) $('tapBtn').click(); else stopAll(); });

    player.on('state', (s) => {
      if (game.mode !== 'play') return;
      if (s === 0) {
        game.stop();
        showResults($('overlay'), game.results(), { onRetry: start, onClose: () => setPlaying(false) });
      }
      game.message = s === 2 ? '일시정지 — 영상을 재생하면 이어져요' : s === 3 ? '버퍼링 중...' : '';
    });

    const hooks = {
      onKey(e) {
        if (e.code !== 'Space' || !tapping) return false;
        e.preventDefault();
        if (!e.repeat) addTap();
        return true;
      },
      onPointer() {
        if (!tapping) return false;
        addTap();
        return true;
      },
    };
    const poll = oneButton ? bindOneButton(game, player, hooks) : bindInput(game, player, hooks);
    runLoop(player, game, poll, metronomeTick);
    global.TubeStep.debug = { game, player }; // 콘솔 확인용
    return { player, start };
  }

  global.TubeStep.mountBpmPage = mountBpmPage;
})(window);
