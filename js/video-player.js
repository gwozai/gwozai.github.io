(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let catalog = [];
  let local = [];
  let current = null;
  let video = null;
  let stream = null;
  let timeout;
  let hlsLibrary;

  const queue = () => [...local, ...catalog];
  const enabled = id => $(id).getAttribute('aria-pressed') === 'true';

  function status(text, error = false) {
    $('status').textContent = text;
    $('status').classList.toggle('error', error);
  }

  function duration(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }

  function updateSummary(entries) {
    const total = entries.reduce((sum, item) => sum + (item.duration || 0), 0);
    const complete = entries.length && entries.every(item => item.duration);
    $('summary').textContent = entries.length + ' 个视频' + (complete ? ' · ' + duration(total) : '');
  }

  const probes = new WeakMap();
  const observe = new IntersectionObserver(changes => {
    for (const {target, isIntersecting} of changes) {
      if (!isIntersecting || !target.isConnected) continue;
      observe.unobserve(target);
      const {item, update} = probes.get(target);
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        if (!target.isConnected || !Number.isFinite(probe.duration)) return;
        item.duration = probe.duration;
        item.resolution = probe.videoWidth + '×' + probe.videoHeight;
        update();
        updateSummary(queue());
      };
      probe.src = item.url;
    }
  });

  function render() {
    const entries = queue();
    $('prev').disabled = $('next').disabled = !entries.length;
    $('list').replaceChildren();
    observe.disconnect();
    updateSummary(entries);
    entries.forEach((item, index) => {
      const button = document.createElement('button');
      button.dataset.number = String(index + 1).padStart(2, '0');
      button.setAttribute('aria-current', String(current?.url === item.url));
      const title = document.createElement('span');
      title.textContent = item.name;
      const meta = document.createElement('small');
      const update = () => {
        meta.textContent = [item.local ? '本地' : '站内', (item.bytes / 1048576).toFixed(1) + ' MB',
          item.duration && duration(item.duration), item.resolution].filter(Boolean).join(' · ');
      };
      update();
      if (!item.duration) {
        probes.set(button, {item, update});
        observe.observe(button);
      }
      title.append(meta);
      button.append(title);
      button.onclick = () => play(item);
      $('list').append(button);
    });
  }

  async function refresh() {
    $('refresh').disabled = true;
    $('notice').textContent = '';
    try {
      const response = await fetch('../../videos/index.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error();
      const data = await response.json();
      catalog = data.map(({file, bytes}) => ({
        name: file, bytes, url: new URL('../../videos/' + encodeURIComponent(file), location.href).href
      }));
      render();
    } catch {
      $('notice').textContent = '站内列表加载失败，请刷新重试。仍可打开本地视频或在线链接。';
    } finally {
      $('refresh').disabled = false;
    }
  }

  function dispose() {
    clearTimeout(timeout);
    const old = video;
    video = null;
    current = null;
    stream?.destroy();
    stream = null;
    if (old) {
      old.pause();
      old.removeAttribute('src');
      old.load();
      old.remove();
    }
    $('download').hidden = true;
    $('download').removeAttribute('href');
  }

  function clear() {
    dispose();
    for (const item of local) URL.revokeObjectURL(item.url);
    local = [];
    $('empty').hidden = false;
    $('name').textContent = '未选择视频';
    $('clear').disabled = true;
    $('url').value = '';
    status('准备就绪');
    render();
  }

  function loadHls() {
    if (!hlsLibrary) {
      hlsLibrary = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.6.13/dist/hls.min.js';
        script.onload = () => resolve(window.Hls);
        script.onerror = () => {
          hlsLibrary = null;
          reject(new Error('HLS unavailable'));
        };
        document.head.append(script);
      });
    }
    return hlsLibrary;
  }

  async function resume(el) {
    try {
      await el.play();
    } catch (error) {
      if (el !== video || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        clearTimeout(timeout);
        status('请点击画面中的播放按钮');
      } else {
        fail(el);
      }
    }
  }

  function fail(el, message = '播放失败，请检查文件、视频直链或编码格式') {
    if (el !== video) return;
    dispose();
    $('empty').hidden = false;
    status(message, true);
    render();
  }

  async function play(item) {
    const volume = video?.volume ?? 1;
    const muted = video?.muted ?? false;
    dispose();
    current = item;
    // A separate element isolates pending events from previous sources.
    const el = document.createElement('video');
    video = el;
    el.controls = true;
    el.playsInline = true;
    el.loop = enabled('loop');
    el.volume = volume;
    el.muted = muted;
    $('stage').append(el);
    $('empty').hidden = true;
    $('name').textContent = item.name;
    $('clear').disabled = false;
    const hls = /\.m3u8$/i.test(new URL(item.url).pathname);
    if (!hls) {
      const link = $('download');
      link.href = item.url;
      link.download = item.name;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = new URL(item.url).origin === location.origin ? '下载' : '打开原视频';
      link.hidden = false;
    }
    render();
    function waiting(message) {
      clearTimeout(timeout);
      status(message);
      timeout = setTimeout(() => fail(el, '加载超时，请检查网络后重试'), 30000);
    }
    waiting('正在加载…');
    el.onwaiting = () => {
      if (video === el && !el.paused) waiting('正在缓冲…');
    };
    el.onplaying = () => {
      if (video !== el) return;
      clearTimeout(timeout);
      status('正在播放');
    };
    el.onpause = () => {
      if (video !== el || el.ended) return;
      clearTimeout(timeout);
      status('已暂停');
    };
    el.onended = () => {
      if (video !== el) return;
      const group = item.local ? local : catalog;
      if (!item.online && group.some(entry => entry.url === item.url)) step(1, group);
      else status('播放结束');
    };
    el.onerror = () => fail(el);
    try {
      if (hls && !el.canPlayType('application/vnd.apple.mpegurl')) {
        const Hls = await loadHls();
        if (video !== el) return;
        if (!Hls.isSupported()) return fail(el, '当前浏览器不支持 HLS 播放');
        stream = new Hls();
        stream.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) fail(el, '流媒体加载失败，请检查地址和跨域权限');
        });
        stream.loadSource(item.url);
        stream.attachMedia(el);
      } else {
        el.src = item.url;
      }
      if (video === el) resume(el);
    } catch {
      fail(el, '无法加载播放组件，请检查网络后重试');
    }
  }

  function step(direction, entries = queue()) {
    if (!entries.length) return;
    const index = entries.findIndex(item => item.url === current?.url);
    const next = index < 0 ? (direction > 0 ? 0 : entries.length - 1)
      : (index + direction + entries.length) % entries.length;
    if (enabled('shuffle') && entries.length > 1) {
      const choices = entries.filter(item => item.url !== current?.url);
      play(choices[Math.floor(Math.random() * choices.length)]);
    } else {
      play(entries[next]);
    }
  }

  function openFiles(files) {
    const valid = Array.from(files).filter(file => file.type.startsWith('video/') ||
      /\.(mp4|webm|mov|m4v|ogv|mkv|avi)$/i.test(file.name));
    if (!valid.length) {
      $('notice').textContent = '请选择视频文件';
      return;
    }
    $('notice').textContent = '';
    const previous = local;
    local = valid.map(file => ({
      local: true, name: file.name, bytes: file.size, url: URL.createObjectURL(file)
    }));
    play(local[0]);
    previous.forEach(item => URL.revokeObjectURL(item.url));
  }

  $('open').onclick = () => $('file').click();
  $('file').onchange = event => {
    openFiles(event.target.files);
    event.target.value = '';
  };
  $('stage').ondragover = event => {
    event.preventDefault();
    $('stage').classList.add('over');
  };
  $('stage').ondragleave = () => $('stage').classList.remove('over');
  $('stage').ondrop = event => {
    event.preventDefault();
    $('stage').classList.remove('over');
    openFiles(event.dataTransfer.files);
  };
  $('source').onsubmit = event => {
    event.preventDefault();
    const input = $('url');
    let url;
    try { url = new URL(input.value.trim()); } catch {}
    if (!url || !['http:', 'https:'].includes(url.protocol)) {
      input.setCustomValidity('请输入 HTTP 或 HTTPS 视频地址');
      input.reportValidity();
      return;
    }
    play({online: true, name: url.pathname.split('/').pop() || url.hostname, url: url.href});
  };
  $('url').oninput = () => $('url').setCustomValidity('');
  $('clear').onclick = clear;
  $('refresh').onclick = refresh;
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  for (const id of ['shuffle', 'loop']) {
    $(id).onclick = () => {
      $(id).setAttribute('aria-pressed', String(!enabled(id)));
      if (video) video.loop = enabled('loop');
    };
  }
  document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.target.closest('input,textarea,select,[contenteditable]')) return;
    const key = event.key.toLowerCase();
    if (key === ' ' && event.target.closest('button,a,summary,video')) return;
    if (key === ' ' && video) video.paused ? resume(video) : video.pause();
    else if (key === 'arrowleft' || key === 'arrowright') {
      const direction = key === 'arrowleft' ? -1 : 1;
      if (event.shiftKey) step(direction);
      else if (video && event.target !== video && Number.isFinite(video.duration)) {
        video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + direction * 5));
      } else return;
    } else if (key === 's') $('shuffle').click();
    else if (key === 'l') $('loop').click();
    else return;
    event.preventDefault();
  });

  refresh();
})();
