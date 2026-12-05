/*!
 * 정연엔터테인먼트 · BassAce BGM 위젯
 * 곡: 고백송 ver 2.1.7 (YouTube VQy-iSI10vI)
 * - 우측 상단 고정 바: 제목 / 크레딧 / BGM 멈춤·재생 버튼
 * - 유튜브 플레이어는 화면 밖 1x1px 로 숨김 (음악만 재생)
 * - 끄기 전까지 무한 반복, 로드 시 자동재생 시도 → 차단되면 첫 클릭/터치에서 시작
 */
(function () {
  'use strict';

  var CFG = {
    videoId: 'VQy-iSI10vI',
    title: '고백송 ver 2.1.7',
    credits: '작사: BassAce · 작곡: BassAce · 편곡: BassAce · 노래: BassAce',
    volume: 55,
    rememberOff: true
  };
  var STORE_KEY = 'bassace-bgm-off';

  function css() {
    if (document.getElementById('bb-style')) return;
    var s = document.createElement('style');
    s.id = 'bb-style';
    s.textContent = [
      '#bassace-bgm .bb-panel{',
      'position:fixed;top:18px;right:18px;z-index:2147483000;display:flex;align-items:center;gap:12px;',
      'max-width:min(92vw,480px);padding:11px 13px 11px 15px;border-radius:14px;',
      'background:linear-gradient(160deg,#fffdf8 0%,#f7f1e2 100%);',
      'border:1px solid rgba(184,137,47,.55);',
      'box-shadow:0 10px 28px rgba(21,22,26,.18),inset 0 1px 0 #fff;',
      'color:#15161a;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",Roboto,sans-serif;',
      '}',
      '#bassace-bgm .bb-text{display:flex;flex-direction:column;gap:3px;min-width:0}',
      '#bassace-bgm .bb-title{font-size:14px;font-weight:700;letter-spacing:.01em;color:#8a6a1f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#bassace-bgm .bb-credit{font-size:11px;line-height:1.45;color:#5d6270}',
      '#bassace-bgm .bb-credit b{color:#a5802c;font-weight:600}',
      '#bassace-bgm .bb-btn{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;cursor:pointer;',
      'border:1px solid #b8892f;background:#fff;color:#8a6a1f;font-family:inherit;font-size:12px;font-weight:700;line-height:1;white-space:nowrap;',
      'transition:background .18s ease,color .18s ease}',
      '#bassace-bgm .bb-btn:hover{background:#f6ecd4}',
      '#bassace-bgm .bb-btn[data-state="playing"]{background:#15161a;color:#e9c86a;border-color:#15161a}',
      '#bassace-bgm .bb-dot{width:7px;height:7px;border-radius:50%;background:#b8892f}',
      '#bassace-bgm .bb-btn[data-state="playing"] .bb-dot{background:#e9c86a;animation:bb-pulse 1.8s infinite}',
      '@keyframes bb-pulse{0%{box-shadow:0 0 0 0 rgba(233,200,106,.55)}70%{box-shadow:0 0 0 7px rgba(233,200,106,0)}100%{box-shadow:0 0 0 0 rgba(233,200,106,0)}}',
      '#bassace-bgm .bb-player{position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}',
      '@media (max-width:560px){#bassace-bgm .bb-panel{top:10px;right:10px;left:10px;max-width:none;padding:10px 12px}',
      '#bassace-bgm .bb-title{font-size:13px}#bassace-bgm .bb-credit{font-size:10px}}',
      '@media (prefers-reduced-motion:reduce){#bassace-bgm .bb-btn[data-state="playing"] .bb-dot{animation:none}}'
    ].join('');
    document.head.appendChild(s);
  }

  function build() {
    css();
    var host = document.createElement('div');
    host.id = 'bassace-bgm';

    var panel = document.createElement('div');
    panel.className = 'bb-panel';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'BGM 플레이어 — 고백송 ver 2.1.7');

    var text = document.createElement('div');
    text.className = 'bb-text';
    var h = document.createElement('div');
    h.className = 'bb-title';
    h.textContent = '🎵 ' + CFG.title;
    var c = document.createElement('div');
    c.className = 'bb-credit';
    c.innerHTML = CFG.credits.replace(/(작사|작곡|편곡|노래):/g, '<b>$1</b>:');
    text.appendChild(h);
    text.appendChild(c);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bb-btn';
    btn.setAttribute('data-state', 'paused');
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '<span class="bb-dot"></span><span class="bb-label">BGM 재생</span>';

    var playerBox = document.createElement('div');
    playerBox.className = 'bb-player';

    panel.appendChild(text);
    panel.appendChild(btn);
    host.appendChild(panel);
    host.appendChild(playerBox);
    document.body.appendChild(host);

    return { btn: btn, playerBox: playerBox };
  }

  var els = build();
  var btn = els.btn;
  var wantsPlay = !(CFG.rememberOff && localStorage.getItem(STORE_KEY) === '1');
  var player = null;

  function label(state) {
    btn.setAttribute('data-state', state);
    btn.setAttribute('aria-pressed', state === 'playing' ? 'true' : 'false');
    btn.querySelector('.bb-label').textContent = state === 'playing' ? 'BGM 멈춤' : 'BGM 재생';
  }

  function play() {
    wantsPlay = true;
    if (CFG.rememberOff) localStorage.removeItem(STORE_KEY);
    if (!player || typeof player.playVideo !== 'function') return;
    try { player.unMute(); player.setVolume(CFG.volume); player.playVideo(); } catch (e) {}
  }

  function pause() {
    wantsPlay = false;
    if (CFG.rememberOff) localStorage.setItem(STORE_KEY, '1');
    if (player && typeof player.pauseVideo === 'function') { try { player.pauseVideo(); } catch (e) {} }
    label('paused');
  }

  btn.addEventListener('click', function () {
    if (btn.getAttribute('data-state') === 'playing') pause(); else play();
  });

  /* 브라우저가 소리 있는 자동재생을 막은 경우: 첫 클릭·터치·키 입력에서 시작 */
  function armFirstGesture() {
    function start() {
      if (wantsPlay) play();
      document.removeEventListener('pointerdown', start, true);
      document.removeEventListener('keydown', start, true);
      document.removeEventListener('touchstart', start, true);
    }
    document.addEventListener('pointerdown', start, true);
    document.addEventListener('keydown', start, true);
    document.addEventListener('touchstart', start, true);
  }

  window.onYouTubeIframeAPIReady = function () {
    player = new window.YT.Player(els.playerBox, {
      width: '1',
      height: '1',
      videoId: CFG.videoId,
      playerVars: {
        autoplay: wantsPlay ? 1 : 0,
        loop: 1,
        playlist: CFG.videoId,   /* loop=1 은 playlist 를 함께 지정해야 동작 */
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: function (e) {
          e.target.setVolume(CFG.volume);
          if (wantsPlay) play();
          armFirstGesture();
          setTimeout(function () {
            var s = player && player.getPlayerState ? player.getPlayerState() : -1;
            label(s === 1 ? 'playing' : 'paused');
          }, 1500);
        },
        onStateChange: function (e) {
          var S = window.YT.PlayerState;
          if (e.data === S.PLAYING) label('playing');
          else if (e.data === S.PAUSED) label('paused');
          else if (e.data === S.ENDED) {
            if (wantsPlay) { try { player.seekTo(0); player.playVideo(); } catch (err) {} }
          }
        }
      }
    });

    /* 상태 확인용(콘솔/검증용) */
    window.BassAceBGM = {
      play: play,
      pause: pause,
      seekTo: function (s) { try { player.seekTo(s, true); } catch (e) {} },
      getCurrentTime: function () { try { return player.getCurrentTime(); } catch (e) { return -1; } },
      getDuration: function () { try { return player.getDuration(); } catch (e) { return -1; } },
      getState: function () {
        try { return player && player.getPlayerState ? player.getPlayerState() : -1; } catch (e) { return -1; }
      }
    };
  };

  (function loadApi() {
    if (window.YT && window.YT.Player) { window.onYouTubeIframeAPIReady(); return; }
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    document.head.appendChild(s);
  })();
})();
