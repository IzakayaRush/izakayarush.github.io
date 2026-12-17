// Izakaya Rush! 公式サイト: のれん・お品書き・生ビールの腕だめし。外部への通信はしない。
// 日本語・英語で同じファイルを使う(<html lang> で切り替える)。
(function () {
  'use strict';

  var EN = document.documentElement.lang === 'en';
  var BASE = document.currentScript.src.replace(/[^\/]*$/, ''); // このファイルのある場所(英語ページからも映像を読めるように)
  function t(ja, en) { return EN ? en : ja; }

  // ---- 開いたときのお知らせ(ダウンロード記念)。1回の訪問につき1回だけ出す ----
  // 中身はページ内の #goal を写すので、数字を直すのは HTML の1か所でよい
  function showGoalPopup() {
    var goal = document.getElementById('goal');
    if (!goal) return;
    try { if (sessionStorage.getItem('goalPopup') === '1') return; sessionStorage.setItem('goalPopup', '1'); } catch (e) {}
    function el(tag, cls, text) { var n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; }
    var pop = el('div', 'popup');
    var card = el('div', 'popup-card goal');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', t('ダウンロード記念', 'Download goals'));
    var x = el('button', 'popup-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('閉じる', 'Close'));
    card.appendChild(x);
    ['h2', '.sub', '.goals'].forEach(function (s) { card.appendChild(goal.querySelector(s).cloneNode(true)); });
    card.appendChild(el('p', 'note', t('届いた分は、その後のアップデートで全員にお配りします。', 'Gifts go to all players in a later update.')));
    var store = el('a', 'btn popup-store', t('App Store でダウンロード', 'Download on the App Store'));
    store.href = 'https://apps.apple.com/app/id6843237343';
    card.appendChild(store);
    var ok = el('button', 'btn ghost', t('閉じる', 'Close'));
    ok.type = 'button';
    card.appendChild(ok);
    pop.appendChild(card);
    function close() {
      pop.remove();
      document.body.classList.remove('popup-open');
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    x.addEventListener('click', close);
    ok.addEventListener('click', close);
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    document.addEventListener('keydown', onKey);
    document.body.classList.add('popup-open');
    document.body.appendChild(pop);
    x.focus({ preventScroll: true });
  }

  // ---- のれん ----
  var noren = document.getElementById('noren');
  var seen = false;
  try { seen = sessionStorage.getItem('noren') === '1'; } catch (e) {}
  function openNoren() {
    if (noren.classList.contains('open')) return;
    showGoalPopup(); // のれんの向こうに、先にお知らせを置いておく
    noren.classList.add('open');
    try { sessionStorage.setItem('noren', '1'); } catch (e) {}
    setTimeout(function () { noren.hidden = true; }, 1900);
  }
  if (seen) { noren.hidden = true; showGoalPopup(); }
  else {
    noren.addEventListener('click', openNoren);
    setTimeout(openNoren, 2200);
  }

  // ---- マルチプレイの映像: 画面に入ったら音なしで流し、出たら止める ----
  var mv = document.getElementById('multiVideo');
  var sound = document.getElementById('multiSound');
  if (mv && sound) {
    var stopped = false; // 画面の外に出たので止めた(人が自分で止めた場合は、勝手に再生しない)
    var started = false;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var run = function () { var p = mv.play(); if (p) p.catch(function () {}); };
    if (window.IntersectionObserver && !calm) new IntersectionObserver(function (list) {
      var seenNow = list[list.length - 1].intersectionRatio >= 0.5;
      if (seenNow && (!started || stopped)) { started = true; stopped = false; run(); }
      else if (!seenNow && !mv.paused) { stopped = true; mv.pause(); }
    }, { threshold: [0, 0.5] }).observe(mv);
    sound.addEventListener('click', function () { mv.muted = false; mv.currentTime = 0; started = true; stopped = false; run(); });
    mv.addEventListener('volumechange', function () { sound.hidden = !mv.muted; });
  }

  // ---- お品書き ----
  // start / end = 録画の中で、料理の場面が映っている秒(最初の説明と最後の画面を外す)
  var DISHES = {
    beer:     { ja: ['生ビール', 'レバーを下げて注ぎ、戻して泡をのせる。'], en: ['Draft beer', 'Pull the lever to pour, push it back for foam.'], start: 2.2, end: 7.1 },
    yakitori: { ja: ['焼き鳥', '出ている番号の順に、串をタップ。'], en: ['Yakitori', 'Tap the skewers in the order shown.'], start: 2.2, end: 7.9 },
    karaage:  { ja: ['からあげ', '「いまだ!」で、上にスワイプして引き上げる。'], en: ['Fried chicken', 'Swipe up to lift it out at just the right moment.'], start: 2.2, end: 8.5 },
    takoyaki: { ja: ['たこ焼き', '生地とタコを入れて、きつね色でひっくり返す。'], en: ['Takoyaki', 'Add batter and octopus, then flip when golden.'], start: 2.2, end: 12.1 },
    gyoza:    { ja: ['餃子', '餃子をドラッグして、フライパンに並べる。'], en: ['Gyoza', 'Drag the dumplings into the pan.'], start: 2.2, end: 11.1 },
    sashimi:  { ja: ['お刺身', '包丁で切って、お皿に盛りつける。'], en: ['Sashimi', 'Slice the fish and arrange it on the plate.'], start: 2.2, end: 14.9 },
    edamame:  { ja: ['枝豆', '出てきた枝豆を、ぜんぶタップ。'], en: ['Edamame', 'Tap every bean.'], start: 2.2, end: 7.1 },
    onigiri:  { ja: ['おにぎり', '長押しでにぎって、のりを巻く。'], en: ['Rice ball', 'Hold to shape it, then wrap the nori.'], start: 2.2, end: 10.3 }
  };
  var video = document.getElementById('dishVideo');
  var idle = document.getElementById('dishIdle');
  var dishText = document.getElementById('dishText');
  var tags = Array.prototype.slice.call(document.querySelectorAll('.tags button'));
  var current = null;

  tags.forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      current = DISHES[b.dataset.dish];
      tags.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      idle.hidden = true;
      var words = current[EN ? 'en' : 'ja'];
      dishText.textContent = words[0] + t(':', ': ') + words[1];
      video.src = BASE + 'videos/' + b.dataset.dish + '.mp4#t=' + current.start;
      document.querySelector('.stage').scrollIntoView({ block: 'nearest' }); // スマホで映像が画面の外にならないように
      var p = video.play();
      if (p) p.catch(function () { idle.hidden = false; idle.textContent = t('もう一度タップしてね', 'Tap again to play'); });
    });
  });
  function rewind() { video.currentTime = current.start; video.play(); }
  (function watch() {
    if (current && !video.paused && video.currentTime >= current.end) rewind();
    requestAnimationFrame(watch);
  })();
  video.addEventListener('ended', function () { if (current) rewind(); });

  // ---- 生ビール ----
  var LIQUID = 0.7, FOAM = 0.3;
  var btn = document.getElementById('pourBtn');
  var msg = document.getElementById('beerMsg');
  var elLiquid = document.getElementById('liquid');
  var elFoam = document.getElementById('foam');
  var stream = document.getElementById('stream');
  var tap = document.getElementById('tap');
  var result = document.getElementById('beerResult');
  var shareBtn = document.getElementById('share');
  var phase, liquid, foam, pouring, speed, held, last, raf, shareText;

  function draw() {
    var l = Math.min(liquid, 1);
    elLiquid.style.height = (l * 100) + '%';
    elFoam.style.bottom = (l * 100) + '%';
    elFoam.style.height = (Math.max(0, Math.min(foam, 1 - l)) * 100) + '%';
  }
  function reset() {
    cancelAnimationFrame(raf);
    phase = 'liquid'; liquid = 0; foam = 0; pouring = false;
    speed = 0.85 + Math.random() * 0.4; // 一杯ごとに勢いが少し変わる
    draw();
    stream.className = 'stream'; tap.className = 'tap';
    result.hidden = true; btn.hidden = false;
    btn.textContent = t('押してビールを注ぐ', 'Hold to pour beer');
    msg.textContent = t('ボタンを押しているあいだ、ビールが注がれます。', 'Beer pours while you hold the button.');
    shareBtn.textContent = t('結果をコピー', 'Copy result');
  }
  function frame(now) {
    if (!pouring) return;
    var dt = Math.min((now - last) / 1000, 0.05); last = now; held += dt;
    var flow = Math.min(1, 0.35 + held * 1.3) * speed; // 出はじめはゆっくり
    if (phase === 'liquid') liquid += 0.27 * flow * dt; else foam += 0.19 * flow * dt;
    draw();
    if (liquid + foam >= 1) { finish(true); return; }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (pouring || phase === 'done') return;
    pouring = true; held = 0; last = performance.now();
    stream.className = 'stream on' + (phase === 'foam' ? ' foamy' : '');
    tap.className = 'tap ' + (phase === 'foam' ? 'up' : 'down');
    msg.textContent = t('ちょうどいい所で、指をはなして!', 'Let go at just the right level!');
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (!pouring) return;
    pouring = false; cancelAnimationFrame(raf);
    stream.className = 'stream'; tap.className = 'tap';
    var longer = t('もう少し長く押してね。', 'Hold a little longer.');
    if (phase === 'liquid') {
      if (liquid < 0.1) { msg.textContent = longer; return; }
      phase = 'foam';
      btn.textContent = t('押して泡をのせる', 'Hold to add foam');
      msg.textContent = t('次は泡! ジョッキのふちまで、あと少し。', 'Now the foam! Fill it to the rim.');
    } else {
      if (foam < 0.02) { msg.textContent = longer; return; }
      finish(false);
    }
  }
  function finish(spilled) {
    pouring = false; phase = 'done'; cancelAnimationFrame(raf);
    stream.className = 'stream'; tap.className = 'tap';
    var err = Math.abs(liquid - LIQUID) + Math.abs(foam - FOAM);
    var score = Math.max(0, Math.round(100 - err * 250 - (spilled && err > 0.05 ? 20 : 0)));
    var rank = score >= 95 ? t('黄金比! 店長も脱帽です', 'The golden ratio! The manager bows to you')
      : score >= 80 ? t('お見事! 看板アルバイト級', 'Great! Star of the shop')
      : score >= 60 ? t('いい感じ! もう一杯で化けます', 'Nice! One more and you have it')
      : spilled ? t('あふれた~!', 'It overflowed!')
      : t('研修中…練習あるのみ!', 'Still in training... keep at it!');
    document.getElementById('score').textContent = score;
    document.getElementById('rank').textContent = rank;
    var total = Math.max(0.01, liquid + foam);
    var beer = (liquid / total * 10).toFixed(1), head = (foam / total * 10).toFixed(1), full = Math.round(Math.min(total, 1) * 100);
    document.getElementById('detail').textContent = t('ビール ' + beer + ' : 泡 ' + head + ' / ジョッキの ' + full + '%(満杯が目標)',
      'Beer ' + beer + ' : foam ' + head + ' / glass ' + full + '% full (aim for 100%)');
    shareText = t('Izakaya Rush! の生ビール腕だめし:' + score + '点(' + rank + ') https://izakayarush.github.io/',
      'Izakaya Rush! beer pouring challenge: ' + score + ' points (' + rank + ') https://izakayarush.github.io/en/');
    msg.textContent = t('できあがり!', 'Done!');
    btn.hidden = true; result.hidden = false;
  }

  btn.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    try { btn.setPointerCapture(e.pointerId); } catch (x) {}
    start();
  });
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stop(); });
  window.addEventListener('blur', stop);
  document.getElementById('again').addEventListener('click', reset);
  shareBtn.addEventListener('click', function () {
    var done = function () { shareBtn.textContent = t('コピーしました', 'Copied'); };
    var fail = function () { shareBtn.textContent = t('コピーできませんでした', 'Could not copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(shareText).then(done, fail); else fail();
  });
  reset();
})();
