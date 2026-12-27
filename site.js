(() => {
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  root.classList.add('js');
  const header = get('header');
  const hero = get('.hero');
  const scene = get('.scene');
  const theme = get('#theme');
  const language = get('#language');
  const playback = get('.playback');
  const menu = get('#menu');
  const nav = get('nav');
  const links = all('nav a');
  const targets = links.map(link => get(link.hash));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');

  function save(key, value) {
    try { localStorage.setItem('jerry.' + key, value); } catch {}
  }
  function setTheme(value) {
    root.dataset.theme = value;
    theme.setAttribute('aria-pressed', value === 'dark');
  }
  setTheme(root.dataset.theme);
  theme.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(preference);
    save('theme', preference);
  });
  systemTheme.addEventListener('change', e => {
    if (!preference) setTheme(e.matches ? 'dark' : 'light');
  });

  // Normal anchors preserve history and the site still works without JS.
  let current = links[0];
  current.setAttribute('aria-current', 'location');
  function indicator(link) {
    const left = link.offsetLeft + link.offsetWidth / 2 - 10;
    nav.style.setProperty('--pos', left + 'px');
  }
  function setOpen(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setOpen(open);
    if (open) links[0].focus({ preventScroll: true });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  function dismiss(e) {
    if (nav.classList.contains('open') && !header.contains(e.target)) setOpen(false);
  }
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  header.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false);
  });
  links.forEach(link => {
    link.addEventListener('pointerenter', () => { if (mouse.matches) indicator(link); });
    link.addEventListener('focus', () => indicator(link));
  });
  nav.addEventListener('pointerleave', () => indicator(current));
  nav.addEventListener('focusout', () => indicator(current));
  mobile.addEventListener('change', () => setOpen(false));

  let scheduled = false;
  function update() {
    scheduled = false;
    const offset = header.offsetHeight;
    const atEnd = innerHeight + scrollY >= root.scrollHeight - 4;
    let index = 0;
    targets.forEach((section, i) => {
      if (section.getBoundingClientRect().top < offset + 30) index = i;
    });
    // On tall screens two anchors can share the same maximum scroll position.
    const requested = links.findIndex(link => link.hash === location.hash);
    if (atEnd && scrollY > 0) {
      index = requested > 0 && targets[requested].getBoundingClientRect().top >= offset - 4
        ? requested : links.length - 1;
    }
    const next = links[index];
    if (next !== current) {
      current.removeAttribute('aria-current');
      current = next;
      current.setAttribute('aria-current', 'location');
      indicator(current);
    }
    header.classList.toggle('scrolled', scrollY > 3);
    const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    hero.classList.toggle('offscreen', progress >= 1 || document.hidden);
    const amount = motion.matches || mobile.matches || hero.classList.contains('stopped') ? 0 : progress;
    scene.style.setProperty('--zoom', 1 + .075 * amount);
    scene.style.setProperty('--drift', amount * 10 + 'px');
  }
  function scheduleUpdate() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('hashchange', scheduleUpdate);
  addEventListener('resize', scheduleUpdate);
  document.addEventListener('visibilitychange', scheduleUpdate);
  new ResizeObserver(() => { indicator(current); scheduleUpdate(); }).observe(header);
  document.fonts.ready.then(() => {
    indicator(current);
    requestAnimationFrame(() => nav.classList.add('ready'));
  });

  const isChinese = () => root.lang === 'zh-Hans';
  function setPaused(paused) {
    hero.classList.toggle('stopped', paused);
    const label = isChinese()
      ? (paused ? '信号模拟，播放' : '信号模拟，暂停')
      : (paused ? 'Signal simulation, play' : 'Signal simulation, pause');
    playback.setAttribute('aria-label', label);
    playback.title = label;
    scheduleUpdate();
  }
  playback.addEventListener('click', () => setPaused(!hero.classList.contains('stopped')));
  motion.addEventListener('change', () => setPaused(motion.matches));
  setPaused(motion.matches);

  const translations = [
    ...all('[data-zh]').map(el => [el, 'textContent', el.textContent, el.dataset.zh]),
    ...all('[data-label]').map(el => [el, 'ariaLabel', el.ariaLabel, el.dataset.label]),
    ...all('[data-alt]').map(el => [el, 'alt', el.alt, el.dataset.alt])
  ];
  const title = document.title;
  function translate(zh) {
    root.lang = zh ? 'zh-Hans' : 'en';
    language.querySelector('span').lang = zh ? 'en' : 'zh-Hans';
    document.title = zh ? 'Jerry Zhang — 嵌入式系统与 AI 工具' : title;
    translations.forEach(([el, key, english, chinese]) => {
      el[key] = zh ? chinese : english;
    });
    setPaused(hero.classList.contains('stopped'));
    indicator(current);
    scheduleUpdate();
  }
  let saved;
  try { saved = localStorage.getItem('jerry.lang'); } catch {}
  if (saved === 'zh-Hans') translate(true);
  language.addEventListener('click', () => {
    translate(!isChinese());
    save('lang', root.lang);
  });

  // Each step is a crop of the original project screenshot, in percent.
  const tours = {
    simlab: [
      [1, 0, 0, 'Overview', '全景', 'Follow the blink demo from the STM32 board to the pin trace and serial output.', '跟着 LED 闪烁示例，从开发板看到引脚波形和串口输出。'],
      [1.64, 16, 23, 'Board', '开发板', 'The STM32F103 drives the onboard LED through pin PC13.', 'STM32F103 通过 PC13 引脚控制板载 LED。'],
      [3.61, 72, 24, 'PC13', '引脚', 'The LED is active low. When the trace jumps back to 1, the LED turns off.', 'LED 由低电平点亮。波形回到高电平 1 时，灯就灭了。'],
      [3.75, 73.3, 45, 'Serial', '串口', 'The serial monitor shows the two messages sent by the firmware, “LED ON” and “LED OFF”.', '串口监视器显示了固件发出的两条消息，“LED ON”和“LED OFF”。']
    ],
    readmezoom: [
      [1, 0, 0, 'Overview', '全景', 'See how a terminal screenshot becomes an animated README tour.', '看看怎样把一张终端截图做成 README 演示动画。'],
      [1.36, 0, 22, 'Input', '截图', 'Add up to four screenshots. Here the terminal output is the starting point.', '最多可以添加四张截图。这个示例从一张终端截图开始。'],
      [3, 66.6, 34, 'Focus', '焦点', 'Local OCR finds text in the screenshot. Select the suggestions you want to zoom in on.', '本地 OCR 会识别截图里的文字。勾选建议项，就能设置要放大的区域。'],
      [3.6, 72.2, 0, 'Export', '导出', 'After editing the captions, use Export to save the tour as a GIF, MP4 or SVG.', '编辑好字幕后，点右上角的 Export，导出 GIF、MP4 或 SVG。']
    ]
  };
  const dialog = get('dialog');
  const steps = get('.steps');
  const detail = get('.viewport img');
  function showTour(link) {
    const image = link.querySelector('img');
    detail.src = image.src;
    detail.alt = image.alt;
    get('#caption').textContent = link.parentNode.querySelector('h3').textContent;
    steps.replaceChildren();
    const offset = isChinese() ? 1 : 0;
    const tour = tours[link.dataset.project];
    function select(index) {
      const step = tour[index];
      const [scale, x, y] = step;
      detail.style.transform = 'scale(' + scale + ') translate(-' + x + '%, -' + y + '%)';
      all('.steps button').forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
      get('#explanation').textContent = step[5 + offset];
    }
    tour.forEach((step, index) => {
      if (index) {
        const line = document.createElement('span');
        line.className = 'step-line';
        steps.append(line);
      }
      const btn = document.createElement('button');
      btn.className = 'glass';
      btn.textContent = step[3 + offset];
      btn.addEventListener('click', () => select(index));
      steps.append(btn);
    });
    select(0);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const controls = all('.steps button');
    const index = controls.indexOf(get('.steps [aria-pressed=true]'));
    const next = (index + (e.key === 'ArrowLeft' ? -1 : 1) + controls.length) % controls.length;
    controls[next].click();
    controls[next].focus();
  });
  all('.preview').forEach(link => {
    link.addEventListener('pointermove', e => {
      if (!mouse.matches || motion.matches) return;
      const bounds = link.getBoundingClientRect();
      link.style.setProperty('--rx', ((e.clientX - bounds.left) / bounds.width - .5) * 7 + 'deg');
      link.style.setProperty('--ry', (.5 - (e.clientY - bounds.top) / bounds.height) * 7 + 'deg');
    });
    link.addEventListener('click', e => {
      if (!dialog.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      showTour(link);
    });
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('.icon-btn')) dialog.close();
  });
  get('.primary').addEventListener('pointerdown', e => {
    if (motion.matches || e.button !== 0) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const dot = document.createElement('i');
    dot.className = 'ripple';
    dot.style.left = e.clientX - bounds.left + 'px';
    dot.style.top = e.clientY - bounds.top + 'px';
    e.currentTarget.append(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
  });

  // Liquid-glass highlights follow a pointer without changing layout.
  all('.glass').forEach(panel => {
    panel.addEventListener('pointermove', event => {
      if (!mouse.matches || motion.matches) return;
      const bounds = panel.getBoundingClientRect();
      panel.style.setProperty('--glass-x', ((event.clientX - bounds.left) / bounds.width * 100).toFixed(1) + '%');
      panel.style.setProperty('--glass-y', ((event.clientY - bounds.top) / bounds.height * 100).toFixed(1) + '%');
    });
    panel.addEventListener('pointerleave', () => {
      panel.style.removeProperty('--glass-x');
      panel.style.removeProperty('--glass-y');
    });
  });
  update();
})();
