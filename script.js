// P01 겨울 방: 사물 · 작업 수첩 만들기, 상단 문구 바꾸기, 휴대폰 두 번 누르기,
// 말풍선(처음 자기소개 + 강아지를 누르면 랜덤 문구), DORA 등록증, 커서를 따라보는 DORA
(function () {
  const scene = document.querySelector('.scene');
  const layer = document.querySelector('.items');
  const banner = document.querySelector('.banner-text');
  const list = document.querySelector('.link-list');
  const DEFAULT_TEXT = banner.textContent;

  let lastPointer = 'mouse'; // 마지막으로 누른 도구: mouse / touch / pen
  let armed = null;          // 휴대폰에서 한 번 눌러 빛나는 중인 사물

  document.addEventListener('pointerdown', function (e) {
    lastPointer = e.pointerType || 'mouse';
  }, true);

  function setBanner(text) { banner.textContent = text; }
  function resetBanner() { if (!armed) setBanner(DEFAULT_TEXT); }

  function disarm() {
    if (armed) armed.classList.remove('is-armed');
    armed = null;
    setBanner(DEFAULT_TEXT);
    hideHint();
  }

  // 휴대폰 첫 누름 안내: 화면 아래 흰 알림이 2.5초 떴다가 사라짐
  const hint = document.querySelector('.tap-hint');
  let hintTimer = null;
  function showHint(text) {
    clearTimeout(hintTimer);
    hint.textContent = text;
    hint.classList.add('is-show');
    hintTimer = setTimeout(hideHint, 2500);
  }
  function hideHint() {
    clearTimeout(hintTimer);
    hint.classList.remove('is-show');
    hintTimer = setTimeout(function () { hint.textContent = ''; }, 300);
  }

  function arm(el, item) {
    if (armed && armed !== el) armed.classList.remove('is-armed');
    armed = el;
    el.classList.add('is-armed');
    setBanner(item.name);
  }

  // 페이지 안에 넣어 둔 그림(template)을 꺼내 씀. 없으면 그림 파일로
  function artFor(item, alt, onlyWide) {
    // 작업 수첩(onlyWide)에는 작은 크기용으로 단순하게 그린 아이콘(icon-…)이 있으면 그걸 씀
    const small = onlyWide && item.art && document.getElementById(item.art.replace('art-', 'icon-'));
    const t = small || (item.art && document.getElementById(item.art));
    if (t) {
      const frag = document.createDocumentFragment();
      t.content.querySelectorAll('svg').forEach(function (src) {
        if (onlyWide && !src.classList.contains('art-wide')) return;
        const svg = src.cloneNode(true);
        if (alt) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', alt); svg.removeAttribute('aria-hidden'); }
        frag.appendChild(svg);
      });
      return frag;
    }
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = alt;
    return img;
  }

  // 사물이 살랑살랑 흔들림 — 사물마다 정해진 박자 하나로 부드럽게 (도중에 바꾸지 않음)
  const SWAY = [[4.2, -0.4], [5.0, -2.1], [4.6, -1.2], [5.4, -3.0]];   // [한 번 흔들리는 시간(초), 시작 위치(초)]
  function wobble(el, i) {
    const sw = SWAY[i % SWAY.length];
    el.style.setProperty('--wob-t', sw[0] + 's');
    el.style.setProperty('--wob-d', sw[1] + 's');
    el.style.setProperty('--glow-d', (i * 2.5) + 's');   // 하나씩 차례로 빛남
  }

  // 1) 방 안 사물 만들기
  ROOM_ITEMS.forEach(function (item, i) {
    const el = document.createElement(item.href ? 'a' : 'button');
    el.className = 'item item-' + item.id;
    if (item.href) {
      el.href = item.href;
      if (item.newTab) { el.target = '_blank'; el.rel = 'noopener'; }
    } else {
      el.type = 'button';
    }
    el.setAttribute('aria-label', item.name + (item.newTab ? ' (새 탭에서 열려요)' : ''));
    const s = el.style;
    s.setProperty('--wx', item.wide.x + '%');
    s.setProperty('--wy', item.wide.y + '%');
    s.setProperty('--ww', item.wide.w + '%');
    s.setProperty('--wh', item.wide.h + '%');
    s.setProperty('--tx', item.tall.x + '%');
    s.setProperty('--ty', item.tall.y + '%');
    s.setProperty('--tw', item.tall.w + '%');
    s.setProperty('--th', item.tall.h + '%');

    el.appendChild(artFor(item, item.alt));
    wobble(el, i);

    el.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') setBanner(item.name);
    });
    el.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') resetBanner();
    });
    el.addEventListener('focus', function () { setBanner(item.name); });
    el.addEventListener('blur', function () { resetBanner(); });

    el.addEventListener('click', function (e) {
      if (!item.href) {           // 선물 상자: 이동할 곳이 없으니 한 번 누르면 바로 안내 창
        e.stopPropagation();
        disarm();
        setBanner(item.name);
        openGift(el);
        return;
      }
      if (lastPointer !== 'mouse' && armed !== el) { // 휴대폰 첫 누름: 빛나고 이름 + 아래 안내
        e.preventDefault();
        e.stopPropagation();
        arm(el, item);
        showHint(item.newTab ? '한 번 더 누르면 블로그가 새 탭에서 열려요!' : '한 번 더 누르면 프로젝트로 이동해요!');
        return;
      }
      hideHint();
      if (item.newTab) disarm(); // 새 탭으로 갈 때는 이 탭을 원래대로
    });

    layer.appendChild(el);
  });

  // 빈 곳을 누르면 빛나던 사물이 꺼짐
  document.addEventListener('click', function (e) {
    if (armed && !armed.contains(e.target)) disarm();
  });

  // 다른 페이지에서 뒤로 돌아왔을 때 처음 상태로
  window.addEventListener('pageshow', function () { disarm(); });

  // 2) 작업 수첩 목록 (선물 상자처럼 group이 없는 사물은 넣지 않음)
  const groups = {};
  ROOM_ITEMS.forEach(function (item) {
    if (!item.group || !item.href) return;
    (groups[item.group] = groups[item.group] || []).push(item);
  });
  Object.keys(groups).forEach(function (name) {
    const section = document.createElement('section');
    section.className = 'link-group';
    const h = document.createElement('h3');
    h.textContent = name;
    const ul = document.createElement('ul');
    groups[name].forEach(function (item) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = item.href;
      const icon = document.createElement('span');
      icon.className = 'icon-tile';
      icon.appendChild(artFor(item, '', true));
      const label = document.createElement('span');
      label.textContent = item.name;
      a.appendChild(icon);
      a.appendChild(label);
      if (item.newTab) {
        a.target = '_blank';
        a.rel = 'noopener';
        const note = document.createElement('span');
        note.className = 'sr-only';
        note.textContent = ' (새 탭에서 열려요)';   // 눈에는 안 보이고 화면 읽기 프로그램만 읽음
        a.appendChild(note);
      }
      li.appendChild(a);
      ul.appendChild(li);
    });
    section.appendChild(h);
    section.appendChild(ul);
    list.appendChild(section);
  });

  // 작업 수첩 열기 · 닫기 (Esc로도 닫힘, 바깥 어두운 곳을 눌러도 닫힘)
  const notebook = document.getElementById('notebook');
  const openBtn = document.querySelector('.notebook-btn');
  openBtn.setAttribute('aria-expanded', 'false');
  openBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    disarm();
    if (notebook.open) return;
    if (idcard.open) idcard.close();
    if (giftcard.open) giftcard.close();
    notebook.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
  });
  notebook.querySelector('.notebook-close').addEventListener('click', function () { notebook.close(); });
  notebook.addEventListener('click', function (e) { if (e.target === notebook) notebook.close(); });
  notebook.addEventListener('close', function () {
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  });

  // DORA 등록증: 왼쪽 위 DORA 버튼으로 열기 · 닫기 (창은 한 번에 하나만 열림)
  const idcard = document.getElementById('idcard');
  const logoBtn = document.querySelector('.logo');
  const LOGO_TEXT = 'DORA 등록증 보기';
  logoBtn.setAttribute('aria-expanded', 'false');
  logoBtn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setBanner(LOGO_TEXT); });
  logoBtn.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') resetBanner(); });
  logoBtn.addEventListener('focus', function () { setBanner(LOGO_TEXT); });
  logoBtn.addEventListener('blur', function () { resetBanner(); });
  logoBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    disarm();
    if (idcard.open) return;          // 여러 번 눌러도 한 장만
    if (notebook.open) notebook.close();
    if (giftcard.open) giftcard.close();
    idcard.showModal();
    logoBtn.setAttribute('aria-expanded', 'true');
  });
  idcard.querySelector('.idcard-close').addEventListener('click', function () { idcard.close(); });
  idcard.addEventListener('click', function (e) { if (e.target === idcard) idcard.close(); });
  idcard.addEventListener('close', function () {
    logoBtn.setAttribute('aria-expanded', 'false');
    logoBtn.focus();
  });

  // 선물 상자 창: 열기 · 닫기 (✕ · Esc · 바깥 누르기), 닫으면 선물 상자로 초점이 돌아감
  const giftcard = document.getElementById('giftcard');
  let giftOpener = null;
  function openGift(opener) {
    if (giftcard.open) return;
    if (notebook.open) notebook.close();
    if (idcard.open) idcard.close();
    giftOpener = opener;
    giftcard.showModal();
  }
  giftcard.querySelector('.giftcard-close').addEventListener('click', function () { giftcard.close(); });
  giftcard.addEventListener('click', function (e) { if (e.target === giftcard) giftcard.close(); });
  giftcard.addEventListener('close', function () {
    resetBanner();
    if (giftOpener) giftOpener.focus();
  });

  // 3) 말풍선: 화면에 들어오면 자기소개 → 사물 반짝임 → 4초 뒤 사라짐
  //    강아지를 누르면 랜덤 문구(직전과 다른 것) → 3초 뒤 사라짐
  const bubble = document.querySelector('.bubble');
  const typed = document.querySelector('.typed');
  const says = document.getElementById('dora-says');   // 화면 읽기 프로그램이 읽는 자리
  const intro = document.querySelector('.bubble-text .sr-only').textContent;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LINES = [
    '원하는 물건을 눌러 보세요!',
    '왼쪽 위 DORA를 누르면 제 등록증이 나와요!',
    '오른쪽 위 작업 수첩에 작업을 모아 뒀어요.',
    '응원봉 속엔 SM 이야기가 들어 있어요.',
    '노트북을 누르면 제 블로그로 가요.',
    '선물 상자는… 곧 열릴 거예요! 🎁',
    '킁킁, 오늘도 좋은 브랜드 경험 찾는 중!',
  ];
  let typingTimer = null, hideTimer = null, lastLine = -1;

  function hideBubble() {
    bubble.classList.remove('is-shown', 'is-popping', 'is-done');
  }

  function say(text, holdMs, onDone) {
    if (text !== '왕왕!') bubble.classList.remove('is-bark');
    clearInterval(typingTimer);
    clearTimeout(hideTimer);
    // 뿅: 애니메이션을 처음부터 다시
    bubble.classList.remove('is-popping', 'is-done');
    void bubble.offsetWidth;
    bubble.classList.add('is-shown', 'is-popping');
    const finish = function () {
      bubble.classList.remove('is-popping');   // 뿅이 끝났으니 사라질 때 부드럽게 줄어들도록
      bubble.classList.add('is-done');
      if (onDone) onDone();
      hideTimer = setTimeout(hideBubble, holdMs);
    };
    if (reduce) { typed.textContent = text; finish(); return; }
    let i = 0;
    typed.textContent = '';
    typingTimer = setInterval(function () {
      i += 1;
      typed.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(typingTimer); finish(); }
    }, 75);
  }

  function sayHello() {
    scene.classList.add('is-hello');
    setTimeout(function () { scene.classList.remove('is-hello'); }, 2200);
  }

  setTimeout(function () { say(intro, 4000, sayHello); }, reduce ? 0 : 400);

  const dora = document.querySelector('.dora');
  const DORA_TEXT = 'DORA에게 말 걸기';
  dora.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setBanner(DORA_TEXT); });
  dora.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') resetBanner(); });
  dora.addEventListener('focus', function () { setBanner(DORA_TEXT); });
  dora.addEventListener('blur', function () { resetBanner(); });
  let taps = [];   // 빠르게 세 번 누르면 왕왕! (이스터에그)
  dora.addEventListener('click', function (e) {
    e.stopPropagation();
    disarm();
    const now = Date.now();
    taps = taps.filter(function (t) { return now - t < 700; });
    taps.push(now);
    if (taps.length >= 3) {
      taps = [];
      says.textContent = '왕왕!';
      bubble.classList.add('is-bark');
      say('왕왕!', 1500);
      dora.classList.remove('is-hop');
      void dora.offsetWidth;
      dora.classList.add('is-hop');
      setTimeout(function () { dora.classList.remove('is-hop'); }, 600);
      return;
    }
    let n;
    do { n = Math.floor(Math.random() * LINES.length); } while (n === lastLine && LINES.length > 1);
    lastLine = n;
    says.textContent = LINES[n];
    say(LINES[n], 3000);
  });

  // 4) 커서를 따라보는 DORA: 눈동자는 눈 테두리 안에서, 몸은 발을 중심으로 2~3도
  const svg = dora.querySelector('.dora-svg');
  const tilt = svg.querySelector('.dora-tilt');
  const eyes = Array.prototype.map.call(svg.querySelectorAll('.eye'), function (g) {
    return { ring: g.querySelector('.eye-ring'), pupil: g.querySelector('.pupil'), x: 0, y: 0 };
  });
  const MAX = 7;          // 눈동자가 움직이는 최대 거리 (그림 단위)
  let target = null;      // 바라볼 화면 좌표 {x, y}, 없으면 정면
  let angle = 0;
  let lastMove = 0;
  let holdUntil = 0;

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    target = { x: e.clientX, y: e.clientY };
    lastMove = Date.now();
  });
  document.addEventListener('mouseleave', function () { target = null; });
  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    target = { x: e.clientX, y: e.clientY };   // 휴대폰: 누른 곳을 잠깐 쳐다봄
    lastMove = Date.now();
    holdUntil = Date.now() + 1500;
  });

  // 가만히 있으면 가끔 두리번거림
  (function idle() {
    setTimeout(function () {
      const quiet = Date.now() - lastMove > 3000 && Date.now() > holdUntil;
      if (quiet) {
        const r = svg.getBoundingClientRect();
        target = Math.random() < 0.3 ? null : {
          x: r.left + r.width * (0.5 + (Math.random() - 0.5) * 3),
          y: r.top + r.height * (0.3 + (Math.random() - 0.5) * 1.2),
        };
      }
      idle();
    }, 2200 + Math.random() * 2600);
  })();

  function frame() {
    eyes.forEach(function (eye) {
      let tx = 0, ty = 0;
      if (target) {
        const r = eye.ring.getBoundingClientRect();
        const dx = target.x - (r.left + r.width / 2);
        const dy = target.y - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(dist / 60, 1) * MAX;
        tx = dx / dist * k;
        ty = dy / dist * k;
      }
      eye.x += (tx - eye.x) * 0.18;
      eye.y += (ty - eye.y) * 0.18;
      eye.pupil.setAttribute('transform', 'translate(' + eye.x.toFixed(2) + ' ' + eye.y.toFixed(2) + ')');
    });
    let a = 0;
    if (target && !reduce) {
      const r = svg.getBoundingClientRect();
      const half = scene.getBoundingClientRect().width / 2;
      a = Math.max(-1, Math.min(1, (target.x - (r.left + r.width / 2)) / half)) * 3;
    }
    angle += (a - angle) * 0.08;
    tilt.setAttribute('transform', 'rotate(' + angle.toFixed(2) + ' 214 530)');
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 가끔 눈 깜빡임
  (function blink() {
    setTimeout(function () {
      svg.classList.add('is-blink');
      setTimeout(function () { svg.classList.remove('is-blink'); }, 140);
      blink();
    }, 2500 + Math.random() * 3500);
  })();
})();
