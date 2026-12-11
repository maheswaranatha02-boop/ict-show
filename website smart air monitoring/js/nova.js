(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA_NUMBER = '6282243493544';

  var METRICS = {
    suhu: { label: 'Suhu · DHT22', unit: '°C', color: 'var(--amber)', decimals: 1, okLabel: 'Nyaman' },
    humid: { label: 'Kelembapan · DHT22', unit: '%', color: 'var(--sky)', decimals: 0, okLabel: 'Nyaman' },
    mq135: { label: 'MQ-135', unit: 'ppm', color: 'var(--monitor-lime)', decimals: 0, okLabel: 'Bersih' },
    mq7: { label: 'MQ-7 · CO', unit: 'ppm', color: 'var(--coral)', decimals: 0, okLabel: 'Rendah' }
  };

  var SCENARIOS = {
    bersih: {
      label: 'Ruang bersih',
      values: { suhu: 26.0, humid: 58, mq135: 210, mq7: 4 },
      log: 'Udara bersih. Nilai MQ-135 di bawah 400, LED hijau menyala.'
    },
    ramai: {
      label: 'Ruang ramai',
      values: { suhu: 29.0, humid: 68, mq135: 360, mq7: 9 },
      log: 'Suhu dan kelembapan naik. MQ-135 masih di bawah ambang.'
    },
    kompor: {
      label: 'Kompor menyala',
      values: { suhu: 31.0, humid: 55, mq135: 520, mq7: 22 },
      log: 'MQ-135 melewati 400. Udara tercemar, LED merah menyala.'
    },
    asap: {
      label: 'Asap rokok',
      values: { suhu: 27.0, humid: 50, mq135: 680, mq7: 48 },
      log: 'Polusi umum dan CO tinggi. LED merah tetap menyala.'
    }
  };

  var STEPS = [
    {
      num: '01',
      title: 'Pemanasan',
      text: 'Saat dinyalakan, MQ-135 dan MQ-7 melakukan pemanasan awal sekitar 3 detik. Setelah elemen sensor cukup panas, pembacaan mulai stabil dan bisa ditampilkan.',
      facts: [['Waktu', 'Sekitar 3 detik'], ['Sensor', 'MQ-135 dan MQ-7']],
      children: [
        ['Pemanasan sensor', 'Elemen sensor gas perlu panas sebelum angkanya dipercaya.'],
        ['DHT22', 'Suhu dan kelembapan bisa dibaca lebih cepat dari sensor gas.'],
        ['OLED', 'Layar menyala dan siap menampilkan angka pertama.']
      ]
    },
    {
      num: '02',
      title: 'Membaca',
      text: 'Setiap 2 detik Arduino Nano membaca suhu dan kelembapan dari DHT22, nilai polusi umum MQ-135 di pin A0, dan karbon monoksida MQ-7 di pin A1.',
      facts: [['Interval', 'Setiap 2 detik'], ['Masukan', 'DHT22, MQ-135, MQ-7']],
      children: [
        ['DHT22 di pin D2', 'Membaca suhu dalam Celsius dan kelembapan dalam persen.'],
        ['MQ-135 di pin A0', 'Membaca polusi umum seperti asap, amonia, dan karbon dioksida.'],
        ['MQ-7 di pin A1', 'Membaca kadar karbon monoksida dari pembakaran.']
      ]
    },
    {
      num: '03',
      title: 'Memproses',
      text: 'Arduino Nano mengolah sinyal mentah menjadi angka yang bisa dibaca, lalu menyusun teks untuk layar dan menentukan status udara.',
      facts: [['Otak sistem', 'Arduino Nano'], ['Perangkat lunak', 'Arduino IDE']],
      children: [
        ['Konversi sinyal', 'Nilai analog dan data DHT22 diubah menjadi angka sensor.'],
        ['Penyusunan tampilan', 'Empat angka disiapkan untuk OLED 0.96 inci.'],
        ['Penentuan status', 'Nilai MQ-135 disiapkan untuk dibandingkan dengan ambang.']
      ]
    },
    {
      num: '04',
      title: 'Menampilkan',
      text: 'OLED 0.96 inci I2C di pin A4 dan A5 menampilkan keempat angka terbaru terus-menerus, jadi pengguna tidak perlu membuka komputer.',
      facts: [['Layar', 'OLED 0.96 inci I2C'], ['Pin', 'A4 (SDA) dan A5 (SCL)']],
      children: [
        ['Suhu dan kelembapan', 'Dua angka pertama dari DHT22.'],
        ['Polusi umum', 'Angka MQ-135 dalam ppm.'],
        ['Karbon monoksida', 'Angka MQ-7 dalam ppm.']
      ]
    },
    {
      num: '05',
      title: 'Menilai',
      text: 'Nilai MQ-135 dibandingkan dengan ambang 400. Jika di bawah 400, LED hijau menyala. Jika 400 atau lebih, LED merah menyala sebagai peringatan.',
      facts: [['Ambang', '400'], ['LED', 'Hijau pin D4, merah pin D5']],
      children: [
        ['LED hijau', 'Menyala saat MQ-135 di bawah 400, udara dinilai bersih.'],
        ['LED merah', 'Menyala saat MQ-135 400 atau lebih, udara dinilai tercemar.'],
        ['Resistor 220 Ohm', 'Membatasi arus pada masing-masing LED.']
      ]
    }
  ];

  var DOC_FLOW = [
    { num: '01', title: 'Pemanasan', text: 'MQ-135 dan MQ-7 melakukan pemanasan awal sekitar 3 detik sebelum pembacaan dimulai.', facts: [['Waktu', 'Sekitar 3 detik'], ['Sensor', 'MQ-135 dan MQ-7']] },
    { num: '02', title: 'Membaca', text: 'Setiap 2 detik Arduino membaca suhu, kelembapan, polusi umum, dan karbon monoksida.', facts: [['Interval', 'Setiap 2 detik'], ['Masukan', 'DHT22, MQ-135, MQ-7']] },
    { num: '03', title: 'Memproses', text: 'Arduino Nano mengolah sinyal sensor menjadi angka dan menyiapkan teks untuk layar.', facts: [['Otak', 'Arduino Nano'], ['Perangkat lunak', 'Arduino IDE']] },
    { num: '04', title: 'Menampilkan', text: 'OLED 0.96 inci menampilkan keempat angka terbaru secara terus-menerus.', facts: [['Layar', 'OLED 0.96 inci'], ['Pin', 'A4 dan A5']] },
    { num: '05', title: 'Menilai', text: 'Ambang 400 menentukan LED: hijau untuk udara bersih, merah untuk udara tercemar.', facts: [['Ambang', '400'], ['LED', 'Hijau D4, merah D5']] }
  ];

  var MODELS = [
    { id: 'aq1', name: 'Taman diorama', room: 'Rumput sintetis, kerikil hias, dan pohon mini', sensors: 'DHT22, MQ-135, MQ-7', control: 'Arduino Nano + OLED 0.96"', link: 'Breadboard 400 titik, jumper M-M & M-F' },
    { id: 'aq2', name: 'Area sensor', room: 'Ketiga sensor di dalam akrilik berventilasi', sensors: 'DHT22, MQ-135, MQ-7', control: 'Arduino Nano + OLED 0.96"', link: 'Ventilasi udara dan jaring sensor' },
    { id: 'aq3', name: 'Panel kontrol', room: 'OLED 0.96" dan dua LED indikator', sensors: 'DHT22, MQ-135, MQ-7', control: 'Arduino Nano + OLED 0.96"', link: 'LED hijau D4 dan LED merah D5' }
  ];

  function byId(id) { return document.getElementById(id); }
  function all(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

  function formatValue(key, value) {
    var meta = METRICS[key];
    var text = meta.decimals ? value.toFixed(1).replace('.', ',') : String(Math.round(value));
    return text + ' ' + meta.unit;
  }

  function statusFor(key, value) {
    var meta = METRICS[key];
    if (key === 'mq135') return value < mq135Threshold ? ['ok', 'Bersih'] : ['bad', 'Tercemar'];
    if (key === 'mq7') {
      if (value <= 9) return ['ok', 'Rendah'];
      if (value <= 35) return ['warn', 'Sedang'];
      return ['bad', 'Tinggi'];
    }
    if (key === 'suhu') {
      if (value < 24) return ['warn', 'Sejuk'];
      if (value <= 30) return ['ok', 'Nyaman'];
      if (value < 33) return ['warn', 'Hangat'];
      return ['bad', 'Panas'];
    }
    if (key === 'humid') {
      if (value < 40) return ['warn', 'Kering'];
      if (value <= 70) return ['ok', 'Nyaman'];
      if (value <= 80) return ['warn', 'Lembap'];
      return ['bad', 'Sangat lembap'];
    }
    return ['ok', meta.okLabel];
  }

  function makeSeries(target, seed) {
    var offsets = [0.35, -0.22, 0.16, -0.38, 0.24, -0.12, 0.08, -0.3, 0.42, -0.18, 0.26, -0.09, 0.14, 0];
    return offsets.map(function (offset, index) {
      var drift = target * offset * 0.13;
      if (seed === 'empty') drift *= 0.5;
      return Math.max(0, target + drift + Math.sin(index * 1.7) * target * 0.008);
    });
  }

  var mq135Threshold = 400;
  var series = {};
  Object.keys(METRICS).forEach(function (key) {
    series[key] = makeSeries(SCENARIOS.bersih.values[key], 'bersih');
  });
  var activeMetric = 'suhu';
  var activeScenario = 'bersih';
  var chartFrame = 0;
  var toastTimer = 0;

  function toast(message) {
    var node = byId('nova-toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-shown');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { node.classList.remove('is-shown'); }, 3200);
  }

  function initHeader() {
    var header = byId('site-header');
    var nav = byId('site-nav');
    var progress = byId('nova-progress');
    if (header) {
      var pending = false;
      function update() {
        header.classList.toggle('is-scrolled', window.scrollY > 10);
        if (progress) {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          progress.style.setProperty('--progress', max > 0 ? String(clamp(window.scrollY / max, 0, 1)) : '0');
        }
        pending = false;
      }
      window.addEventListener('scroll', function () {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(update);
      }, { passive: true });
      update();
    }

    all('[data-nav-toggle]').forEach(function (toggle) {
      toggle.addEventListener('click', function () {
        var open = !nav.classList.contains('is-open');
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Tutup' : 'Menu';
      });
      document.addEventListener('click', function (event) {
        if (nav.contains(event.target) || toggle.contains(event.target)) return;
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          nav.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.textContent = 'Menu';
        }
      });
    });
  }

  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var groups = new Map();
    var items = all('.reveal');
    items.forEach(function (item) {
      var key = item.parentElement;
      var count = groups.get(key) || 0;
      groups.set(key, count + 1);
      item.style.setProperty('--reveal-delay', Math.min(count * 70, 280) + 'ms');
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    items.forEach(function (item) { observer.observe(item); });
  }

  function linePath(points) {
    if (!points.length) return '';
    var d = 'M' + points[0].x.toFixed(1) + ',' + points[0].y.toFixed(1);
    for (var i = 1; i < points.length; i += 1) {
      var prev = points[i - 1];
      var cur = points[i];
      var mid = (prev.x + cur.x) / 2;
      d += ' C' + mid.toFixed(1) + ',' + prev.y.toFixed(1) + ' ' + mid.toFixed(1) + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1);
    }
    return d;
  }

  function chartPoints(values) {
    var width = 600;
    var height = 150;
    var pad = 10;
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min || 1;
    return values.map(function (value, index) {
      return {
        x: pad + (index / Math.max(values.length - 1, 1)) * (width - pad * 2),
        y: height - pad - ((value - min) / span) * (height - pad * 2)
      };
    });
  }

  function renderChart(values) {
    var svg = byId('nova-chart');
    if (!svg) return;
    var points = chartPoints(values);
    var path = linePath(points);
    var line = svg.querySelector('.chart__line');
    var area = svg.querySelector('.chart__area');
    var meta = METRICS[activeMetric];
    if (line) line.setAttribute('d', path);
    if (area) area.setAttribute('d', path + ' L600,150 L0,150 Z');
    svg.style.setProperty('--chart-color', meta.color);

    var box = svg.closest('.chart-box');
    if (box) {
      box.style.setProperty('--chart-color', meta.color);
      var title = box.querySelector('.chart-box__title');
      var range = box.querySelector('.chart-box__range');
      if (title) title.textContent = 'Garis ' + meta.label + ' · 14 sampel terakhir';
      if (range) range.textContent = formatValue(activeMetric, values[values.length - 1]);
    }
    svg._points = points;
  }

  function renderBars(values) {
    var wrap = byId('nova-bars');
    if (!wrap) return;
    if (!wrap.children.length) {
      for (var i = 0; i < 28; i += 1) wrap.appendChild(document.createElement('span'));
    }
    var bars = wrap.children;
    Array.prototype.forEach.call(bars, function (bar, index) {
      var value = values[Math.floor(index / bars.length * values.length)] || 0;
      var ratio = clamp(value / 800, 0.08, 1);
      bar.style.height = Math.round(ratio * 100) + '%';
      bar.classList.toggle('is-hot', value > mq135Threshold);
    });
  }

  function renderAlert() {
    var node = byId('nova-status');
    var last = series.mq135[series.mq135.length - 1];
    var bad = last >= mq135Threshold;
    if (node) {
      node.textContent = bad ? 'PERINGATAN' : 'NORMAL';
      node.classList.toggle('is-on', bad);
    }
    var green = document.querySelector('[data-led="green"]');
    var red = document.querySelector('[data-led="red"]');
    if (green) green.classList.toggle('is-on', !bad);
    if (red) red.classList.toggle('is-on', bad);
  }

  function renderMonitor() {
    Object.keys(METRICS).forEach(function (key) {
      var value = series[key][series[key].length - 1];
      var node = document.querySelector('[data-readout="' + key + '"]');
      if (node) node.textContent = formatValue(key, value);
      var item = node ? node.closest('.metric') : null;
      if (item) {
        var result = statusFor(key, value);
        item.dataset.status = result[0];
        var label = item.querySelector('.metric__label-status');
        if (label) label.textContent = result[1];
      }
    });
    renderChart(series[activeMetric]);
    renderBars(series.mq135);
    renderAlert();
    var slider = byId('nova-threshold');
    if (slider) slider.style.setProperty('--fill', ((slider.value - slider.min) / (slider.max - slider.min) * 100) + '%');
    var thresholdText = byId('nova-threshold-value');
    if (thresholdText) thresholdText.textContent = mq135Threshold + ' ppm';
  }

  function animateSeries(target) {
    window.cancelAnimationFrame(chartFrame);
    if (reduceMotion) {
      Object.keys(target).forEach(function (key) { series[key] = target[key].slice(); });
      renderMonitor();
      return;
    }
    var from = {};
    Object.keys(target).forEach(function (key) { from[key] = series[key].slice(); });
    var start = performance.now();
    function tick(now) {
      var t = clamp((now - start) / 680, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      Object.keys(target).forEach(function (key) {
        series[key] = target[key].map(function (value, index) {
          return from[key][index] + (value - from[key][index]) * eased;
        });
      });
      renderMonitor();
      if (t < 1) chartFrame = window.requestAnimationFrame(tick);
    }
    chartFrame = window.requestAnimationFrame(tick);
  }

  function selectScenario(name) {
    var scenario = SCENARIOS[name];
    if (!scenario) return;
    activeScenario = name;
    all('[data-scenario]').forEach(function (button) {
      var active = button.dataset.scenario === name;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    var target = {};
    Object.keys(METRICS).forEach(function (key) { target[key] = makeSeries(scenario.values[key], name); });
    animateSeries(target);
    var log = byId('nova-log');
    if (log) {
      var time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      log.innerHTML = '<b>' + time + '</b> · ' + scenario.log;
    }
    var signal = byId('nova-signal-label');
    if (signal) signal.textContent = scenario.label;
  }

  function initMonitor() {
    if (!byId('nova-chart')) return;

    all('[data-metric]').forEach(function (button) {
      button.addEventListener('click', function () {
        activeMetric = button.dataset.metric;
        all('[data-metric]').forEach(function (other) {
          var active = other === button;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        renderMonitor();
      });
    });

    all('[data-scenario]').forEach(function (button) {
      button.addEventListener('click', function () { selectScenario(button.dataset.scenario); });
    });

    var slider = byId('nova-threshold');
    if (slider) {
      mq135Threshold = Number(slider.value);
      slider.addEventListener('input', function () {
        mq135Threshold = Number(slider.value);
        renderMonitor();
      });
    }

    var chart = byId('nova-chart');
    var tip = byId('nova-tip');
    var cursor = byId('nova-cursor');
    var point = byId('nova-point');
    function move(event) {
      var points = chart._points;
      if (!points || !points.length) return;
      var rect = chart.getBoundingClientRect();
      var ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      var index = Math.round(ratio * (points.length - 1));
      var selected = points[index];
      chart.classList.add('is-hover');
      if (cursor) {
        cursor.setAttribute('x1', selected.x);
        cursor.setAttribute('x2', selected.x);
      }
      if (point) {
        point.setAttribute('cx', selected.x);
        point.setAttribute('cy', selected.y);
      }
      if (tip) {
        tip.textContent = formatValue(activeMetric, series[activeMetric][index]);
        tip.style.left = clamp(selected.x / 600 * 100, 8, 92) + '%';
      }
    }
    chart.addEventListener('pointermove', move);
    chart.addEventListener('pointerdown', move);
    chart.addEventListener('pointerleave', function () { chart.classList.remove('is-hover'); });

    var pauseButton = byId('nova-pause');
    var stateLabel = byId('nova-state-label');
    var paused = false;
    function drift() {
      if (paused || document.hidden) return;
      var target = {};
      Object.keys(METRICS).forEach(function (key) {
        var current = series[key];
        var last = current[current.length - 1];
        var step = key === 'mq135' ? 7 : key === 'mq7' ? 1.4 : key === 'suhu' ? 0.3 : 1.4;
        var next = Math.max(0, last + (Math.random() - 0.5) * step);
        target[key] = current.slice(1).concat(next);
      });
      animateSeries(target);
    }
    if (pauseButton) {
      pauseButton.addEventListener('click', function () {
        paused = !paused;
        pauseButton.setAttribute('aria-pressed', String(paused));
        pauseButton.textContent = paused ? 'Lanjutkan pembacaan' : 'Jeda pembacaan';
        if (stateLabel) stateLabel.textContent = paused ? 'Simulasi dijeda' : 'Simulasi aktif';
      });
      window.setInterval(drift, 4400);
    }

    renderMonitor();
    selectScenario('bersih');
  }

  function initTimeline() {
    var detail = byId('nova-step-detail');
    if (!detail) return;
    var buttons = all('[data-step]');
    function show(index) {
      var step = STEPS[index];
      if (!step) return;
      buttons.forEach(function (button) {
        var active = Number(button.dataset.step) === index;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      detail.innerHTML =
        '<span class="step-detail__label">Tahap ' + step.num + '</span>' +
        '<h3>' + step.title + '</h3>' +
        '<p>' + step.text + '</p>';
      var facts = byId('nova-step-facts');
      if (facts) {
        facts.innerHTML = step.facts.map(function (fact) {
          return '<div class="fact"><span>' + fact[0] + '</span><strong>' + fact[1] + '</strong></div>';
        }).join('');
      }
      all('[data-path-node]').forEach(function (node, nodeIndex) {
        node.classList.toggle('is-lit', nodeIndex <= index);
      });
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () { show(Number(button.dataset.step)); });
    });
    show(0);
  }

  function initShowcase() {
    var panels = all('[data-showcase]');
    if (!panels.length) return;
    var tabs = all('[data-tab-model]');
    function show(id) {
      panels.forEach(function (panel) { panel.hidden = panel.dataset.showcase !== id; });
      tabs.forEach(function (tab) {
        var active = tab.dataset.tabModel === id;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { show(tab.dataset.tabModel); });
      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        var index = tabs.indexOf(tab);
        var next = tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        show(next.dataset.tabModel);
      });
    });
    show('aq1');
  }

  function initDialog() {
    var dialog = byId('contact-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var form = byId('contact-form');
    var context = byId('dialog-context');
    var status = byId('form-status');
    var modelInput = byId('contact-model');
    var lastTrigger = null;

    function open(model, trigger) {
      lastTrigger = trigger || null;
      if (context) {
        context.textContent = model
          ? 'Pertanyaan akan disiapkan untuk ' + model + '. Isi data di bawah, lalu pesan dibuka di WhatsApp.'
          : 'Ceritakan luas ruangan dan kondisi udaranya. Pesan dibuka di WhatsApp setelah dikirim.';
      }
      if (modelInput && model) modelInput.value = model;
      if (status) status.hidden = true;
      dialog.showModal();
      window.setTimeout(function () { byId('contact-name') && byId('contact-name').focus(); }, 40);
    }

    all('[data-open-dialog]').forEach(function (button) {
      button.addEventListener('click', function () { open('', button); });
    });
    all('[data-ask-model]').forEach(function (button) {
      button.addEventListener('click', function () {
        var card = button.closest('[data-model]');
        var model = button.dataset.askModel || (card && card.dataset.model) || '';
        open(model, button);
        all('[data-model]').forEach(function (item) { item.classList.toggle('is-picked', item === card); });
      });
    });
    all('[data-dialog-close]').forEach(function (button) {
      button.addEventListener('click', function () { dialog.close(); });
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      all('[data-model]').forEach(function (item) { item.classList.remove('is-picked'); });
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    });
    dialog.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;
      var focusable = all('button, input, select, textarea, a[href]', dialog).filter(function (node) {
        return !node.disabled && node.offsetParent !== null;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    var fields = [
      { id: 'contact-name', error: 'name-error', validate: function (value) { return value.trim() ? '' : 'Isi nama supaya kami bisa menyapa kembali.'; } },
      { id: 'contact-email', error: 'email-error', validate: function (value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Tulis email seperti nama@contoh.com.'; } },
      { id: 'contact-model', error: 'model-error', validate: function (value) { return value ? '' : 'Pilih salah satu model.'; } },
      { id: 'contact-message', error: 'message-error', validate: function (value) { return value.trim().length >= 10 ? '' : 'Tulis minimal 10 karakter, misalnya luas ruangan dan sensor.'; } }
    ];

    function validateField(field) {
      var input = byId(field.id);
      var error = byId(field.error);
      if (!input) return true;
      var message = field.validate(input.value);
      if (error) {
        error.textContent = message;
        error.hidden = !message;
      }
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      return !message;
    }

    fields.forEach(function (field) {
      var input = byId(field.id);
      if (!input) return;
      input.addEventListener('input', function () { validateField(field); });
      input.addEventListener('change', function () { validateField(field); });
    });

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var ok = fields.map(validateField).every(Boolean);
        if (!ok) {
          var firstInvalid = form.querySelector('[aria-invalid="true"]');
          if (firstInvalid) firstInvalid.focus();
          return;
        }
        var name = byId('contact-name').value.trim();
        var email = byId('contact-email').value.trim();
        var model = byId('contact-model').value;
        var message = byId('contact-message').value.trim();
        var text = 'Halo, saya ' + name + ' (' + email + '). Saya ingin bertanya tentang ' + model + '. ' + message;
        if (status) {
          status.textContent = 'Pesan siap. WhatsApp akan dibuka dengan pertanyaanmu.';
          status.hidden = false;
        }
        window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      });
    }
  }

  function initCompare() {
    var table = byId('compare-table');
    if (!table) return;

    var rows = all('tbody tr', table);
    rows.forEach(function (row) {
      var cells = all('td', row);
      var values = cells.map(function (cell) { return cell.textContent.trim().toLowerCase(); });
      cells.forEach(function (cell, index) {
        cell.classList.add(values.every(function (value) { return value === values[index]; }) ? 'is-same' : 'is-different');
      });
    });

    all('[data-diff]').forEach(function (button) {
      button.addEventListener('click', function () {
        var on = table.classList.toggle('is-diff');
        button.setAttribute('aria-pressed', String(on));
        button.classList.toggle('is-active', on);
      });
    });

    all('[data-col]').forEach(function (button) {
      button.addEventListener('click', function () {
        var column = button.dataset.col;
        var active = button.getAttribute('aria-pressed') === 'true';
        all('[data-col]').forEach(function (other) { other.setAttribute('aria-pressed', 'false'); other.classList.remove('is-active'); });
        if (!active) {
          button.setAttribute('aria-pressed', 'true');
          button.classList.add('is-active');
        }
        [1, 2, 3].forEach(function (number) { table.classList.toggle('is-col-' + number, !active && number === Number(column)); });
      });
    });
  }

  function initCart() {
    var list = byId('cart-items');
    if (!list) return;
    var loading = byId('cart-loading');
    var empty = byId('cart-empty');
    var error = byId('cart-error');
    var modelsCount = byId('cart-models');
    var unitsCount = byId('cart-units');
    var clearButton = document.querySelector('[data-cart-clear]');
    var orderButton = document.querySelector('[data-cart-order]');
    var orderStatus = byId('cart-order-status');
    var storageKey = 'smart-air-cart';
    var allowed = MODELS.map(function (model) { return model.name; });
    var storageFailed = false;
    var cart = {};

    function sanitize(raw) {
      var clean = {};
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
      MODELS.forEach(function (model) {
        var value = Number(raw[model.name]);
        if (isFinite(value) && value >= 1) clean[model.name] = Math.min(99, Math.floor(value));
      });
      return clean;
    }

    function read() {
      var saved = null;
      try {
        saved = window.localStorage.getItem(storageKey);
      } catch (exception) {
        storageFailed = true;
        cart = {};
        return;
      }
      try {
        cart = sanitize(saved ? JSON.parse(saved) : {});
      } catch (exception) {
        cart = {};
      }
    }

    function save() {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(cart));
      } catch (exception) {
        storageFailed = true;
      }
    }

    function quantityButton(label, action, model) {
      var node = document.createElement('button');
      node.type = 'button';
      node.className = 'cart__qty-button';
      node.textContent = label;
      node.setAttribute('aria-label', (action === 'plus' ? 'Tambah jumlah ' : 'Kurangi jumlah ') + model);
      node.dataset.cartAction = action;
      node.dataset.model = model;
      return node;
    }

    function setQuantity(name, quantity) {
      if (allowed.indexOf(name) === -1) return;
      if (quantity <= 0) delete cart[name];
      else cart[name] = Math.min(99, quantity);
      save();
    }

    function render(focusModel, focusAction) {
      if (loading) loading.hidden = true;
      if (error) error.hidden = !storageFailed;
      list.textContent = '';

      var entries = MODELS.filter(function (model) { return cart[model.name] > 0; });
      var units = entries.reduce(function (sum, model) { return sum + cart[model.name]; }, 0);

      if (empty) empty.hidden = entries.length > 0;
      if (clearButton) clearButton.hidden = entries.length === 0;
      if (orderButton) orderButton.disabled = entries.length === 0;
      if (modelsCount) modelsCount.textContent = String(entries.length);
      if (unitsCount) unitsCount.textContent = String(units);
      if (orderStatus) orderStatus.hidden = true;

      entries.forEach(function (model) {
        var item = document.createElement('li');
        item.className = 'cart__item';

        var info = document.createElement('div');
        var name = document.createElement('p');
        name.className = 'cart__item-name';
        name.textContent = model.name;
        var meta = document.createElement('p');
        meta.className = 'cart__item-meta';
        meta.textContent = model.room;
        info.appendChild(name);
        info.appendChild(meta);

        var controls = document.createElement('div');
        controls.className = 'cart__controls';
        var qty = document.createElement('div');
        qty.className = 'cart__qty';
        var value = document.createElement('output');
        value.className = 'cart__qty-value';
        value.textContent = String(cart[model.name]);
        value.setAttribute('aria-label', 'Jumlah ' + model.name + ': ' + cart[model.name]);
        qty.appendChild(quantityButton('-', 'minus', model.name));
        qty.appendChild(value);
        qty.appendChild(quantityButton('+', 'plus', model.name));

        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'cart__remove';
        remove.textContent = 'Hapus';
        remove.setAttribute('aria-label', 'Hapus ' + model.name + ' dari keranjang');
        remove.dataset.cartAction = 'remove';
        remove.dataset.model = model.name;

        controls.appendChild(qty);
        controls.appendChild(remove);
        item.appendChild(info);
        item.appendChild(controls);
        list.appendChild(item);
      });

      if (focusModel) {
        var selector = '[data-model="' + focusModel + '"][data-cart-action="' + focusAction + '"]';
        var target = list.querySelector(selector) || list.querySelector('[data-cart-action="plus"]');
        if (!target) target = clearButton && !clearButton.hidden ? clearButton : document.querySelector('[data-add-cart]');
        if (target && !target.hidden && !target.disabled && typeof target.focus === 'function') target.focus();
      }
    }

    all('[data-add-cart]').forEach(function (buttonNode) {
      buttonNode.addEventListener('click', function () {
        var name = buttonNode.dataset.addCart;
        if ((cart[name] || 0) >= 99) {
          toast('Maksimal 99 unit per model.');
          return;
        }
        setQuantity(name, (cart[name] || 0) + 1);
        render();
        toast(name + ' masuk keranjang.');
      });
    });

    list.addEventListener('click', function (event) {
      var control = event.target.closest('button[data-cart-action]');
      if (!control || !list.contains(control)) return;
      var name = control.dataset.model;
      var action = control.dataset.cartAction;
      var current = cart[name] || 0;
      if (action === 'plus') {
        if (current >= 99) {
          toast('Maksimal 99 unit per model.');
          return;
        }
        setQuantity(name, current + 1);
      } else if (action === 'minus') {
        setQuantity(name, current - 1);
      } else if (action === 'remove') {
        setQuantity(name, 0);
      } else {
        return;
      }
      render(name, action === 'minus' || action === 'remove' ? 'plus' : action);
    });

    if (clearButton) {
      clearButton.addEventListener('click', function () {
        if (!window.confirm('Kosongkan semua isi keranjang?')) return;
        cart = {};
        save();
        render();
        toast('Keranjang dikosongkan.');
      });
    }

    if (orderButton) {
      orderButton.addEventListener('click', function () {
        var entries = MODELS.filter(function (model) { return cart[model.name] > 0; });
        if (!entries.length) return;
        var lines = entries.map(function (model) {
          return model.name + ': ' + cart[model.name] + ' unit (' + model.room + ')';
        });
        var text = 'Halo, saya ingin memesan:\n' + lines.join('\n') + '\n\nMohon info harga dan cara pemesannya.';
        if (orderStatus) {
          orderStatus.textContent = 'Daftar pesanan siap dibuka di WhatsApp.';
          orderStatus.hidden = false;
        }
        window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      });
    }

    read();
    render();
  }

  function initGuide() {
    var panel = byId('guide-panel');
    if (!panel) return;
    var buttons = all('[data-guide]');
    var index = 0;

    function show(next) {
      index = (next + STEPS.length) % STEPS.length;
      var step = STEPS[index];
      buttons.forEach(function (button) {
        var active = Number(button.dataset.guide) === index;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      byId('guide-eyebrow').textContent = 'Tahap ' + step.num + ' dari 05';
      byId('guide-title').textContent = step.title;
      byId('guide-text').textContent = step.text;
      byId('guide-facts').innerHTML = step.facts.map(function (fact) {
        return '<div class="fact"><span>' + fact[0] + '</span><strong>' + fact[1] + '</strong></div>';
      }).join('');
      byId('guide-children').innerHTML = step.children.map(function (child) {
        return '<div class="guide__child"><div><strong>' + child[0] + '</strong><span>' + child[1] + '</span></div></div>';
      }).join('');
      byId('guide-counter').textContent = String(index + 1).padStart(2, '0') + ' / 05';
      all('[data-path-node]').forEach(function (node, nodeIndex) { node.classList.toggle('is-lit', nodeIndex <= index); });
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () { show(Number(button.dataset.guide)); });
      button.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        var next = index + (event.key === 'ArrowDown' ? 1 : -1);
        show(next);
        buttons.filter(function (button) { return Number(button.dataset.guide) === index; })[0].focus();
      });
    });
    byId('guide-prev') && byId('guide-prev').addEventListener('click', function () { show(index - 1); });
    byId('guide-next') && byId('guide-next').addEventListener('click', function () { show(index + 1); });
    show(0);
  }

  function initNavIndicator() {
    var wraps = all('.nav__links');
    if (!wraps.length) return;

    function place() {
      wraps.forEach(function (wrap) {
        var indicator = wrap.querySelector('.nav__indicator');
        if (!indicator || window.innerWidth <= 960) return;
        var active = wrap.querySelector('a[aria-current="page"]') || wrap.querySelector('a');
        if (!active) return;
        var wrapRect = wrap.getBoundingClientRect();
        var rect = active.getBoundingClientRect();
        indicator.style.setProperty('--indicator-x', Math.round(rect.left - wrapRect.left) + 'px');
        indicator.style.setProperty('--indicator-w', Math.round(rect.width) + 'px');
      });
    }

    window.requestAnimationFrame(place);
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  }

  function initDocIndex() {
    var links = all('.doc-index a[href^="#"]');
    if (!links.length) return;
    var sections = links.map(function (link) {
      return document.getElementById(link.getAttribute('href').slice(1));
    }).filter(Boolean);
    var pending = false;

    function update() {
      var marker = 180;
      var activeId = sections.length ? sections[0].id : '';
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= marker) activeId = section.id;
      });
      links.forEach(function (link) {
        var active = link.getAttribute('href') === '#' + activeId;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      pending = false;
    }

    window.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initPartFilter() {
    var grid = document.querySelector('.parts-grid');
    var buttons = all('[data-part-filter]');
    var status = byId('part-filter-status');
    if (!grid || !buttons.length) return;
    var cards = all('.part-card', grid);

    function apply(category) {
      var count = 0;
      var label = 'Semua';
      cards.forEach(function (card) {
        var match = category === 'all' || card.getAttribute('data-part-category') === category;
        card.hidden = !match;
        if (match) count += 1;
      });
      buttons.forEach(function (button) {
        var active = button.getAttribute('data-part-filter') === category;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
        if (active) label = button.textContent.trim();
      });
      if (status) {
        status.textContent = label === 'Semua'
          ? 'Menampilkan ' + count + ' komponen.'
          : 'Menampilkan ' + count + ' komponen pada kategori ' + label.toLowerCase() + '.';
      }
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () { apply(button.getAttribute('data-part-filter')); });
    });
    apply('all');
  }

  function initBuildSteps() {
    var items = all('.build-step');
    if (!items.length) return;
    var status = byId('build-status');

    function update() {
      var open = items.filter(function (item) { return item.open; });
      items.forEach(function (item) { item.classList.toggle('is-open', item.open); });
      if (status && open.length) {
        var position = items.indexOf(open[0]) + 1;
        status.textContent = 'Langkah ' + String(position).padStart(2, '0') + ' dari ' + String(items.length).padStart(2, '0') + ' dibuka.';
      }
    }

    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (item.open) {
          items.forEach(function (other) {
            if (other !== item) other.open = false;
          });
        }
        update();
      });
    });
    update();
  }

  function initDocFlow() {
    var buttons = all('[data-flow-step]');
    var label = byId('flow-detail-label');
    var title = byId('flow-detail-title');
    var text = byId('flow-detail-text');
    var facts = byId('flow-detail-facts');
    if (!buttons.length || !title || !text || !facts) return;
    var index = 0;

    function show(next) {
      index = (next + DOC_FLOW.length) % DOC_FLOW.length;
      var step = DOC_FLOW[index];
      buttons.forEach(function (button) {
        var active = Number(button.getAttribute('data-flow-step')) === index;
        var item = button.closest('li');
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
        if (item) item.classList.toggle('is-active', active);
      });
      if (label) label.textContent = 'Tahap ' + step.num + ' dari 05';
      title.textContent = step.title;
      text.textContent = step.text;
      facts.innerHTML = step.facts.map(function (fact) {
        return '<div class="flow-detail__fact"><span>' + fact[0] + '</span><strong>' + fact[1] + '</strong></div>';
      }).join('');
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () { show(Number(button.getAttribute('data-flow-step'))); });
      button.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        show(index + (event.key === 'ArrowRight' ? 1 : -1));
        buttons.filter(function (item) { return Number(item.getAttribute('data-flow-step')) === index; })[0].focus();
      });
    });
    show(0);
  }

  function initPalette() {
    var palette = byId('nova-palette');
    if (!palette) return;
    var input = byId('palette-input');
    var results = byId('palette-results');
    var cursor = 0;
    var items = [];

    all('.nav__links a').forEach(function (link) {
      items.push({ label: link.textContent.trim(), hint: 'Halaman', href: link.getAttribute('href') });
    });
    all('.doc-index a').forEach(function (link) {
      items.push({ label: link.textContent.trim() + ' dokumentasi', hint: 'Bagian dokumentasi', hash: link.getAttribute('href') });
    });
    if (byId('nova-chart')) {
      items.push({ label: 'Jeda / lanjutkan simulasi udara', hint: 'Aksi', action: 'pause' });
    }

    function render() {
      var query = input.value.trim().toLowerCase();
      var matches = items.filter(function (item) { return item.label.toLowerCase().indexOf(query) !== -1; });
      cursor = clamp(cursor, 0, Math.max(matches.length - 1, 0));
      if (!matches.length) {
        results.innerHTML = '<p class="palette__empty">Tidak ada hasil untuk "' + query + '".</p>';
        return;
      }
      results.innerHTML = matches.map(function (item, index) {
        return '<button class="palette__item' + (index === cursor ? ' is-cursor' : '') + '" type="button" data-index="' + index + '"><span>' + item.label + '</span><small>' + item.hint + '</small></button>';
      }).join('');
      all('.palette__item', results).forEach(function (button) {
        button.addEventListener('mouseenter', function () { cursor = Number(button.dataset.index); paintCursor(); });
      });
    }

    function paintCursor() {
      all('.palette__item', results).forEach(function (button, index) {
        button.classList.toggle('is-cursor', index === cursor);
      });
    }

    function run(index) {
      var item = items.filter(function (entry) { return entry.label.toLowerCase().indexOf(input.value.trim().toLowerCase()) !== -1; })[index];
      if (!item) return;
      close();
      if (item.href) { window.location.href = item.href; return; }
      if (item.hash) {
        var target = document.querySelector(item.hash);
        if (target) {
          target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          history.replaceState(null, '', item.hash);
        }
        return;
      }
      if (item.action === 'pause') {
        var pause = byId('nova-pause');
        if (pause) pause.click();
      }
    }

    function open() {
      palette.classList.add('is-open');
      input.value = '';
      cursor = 0;
      render();
      window.setTimeout(function () { input.focus(); }, 20);
    }

    function close() { palette.classList.remove('is-open'); }

    all('[data-palette-open]').forEach(function (button) { button.addEventListener('click', open); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        cursor += event.key === 'ArrowDown' ? 1 : -1;
        var count = all('.palette__item', results).length;
        cursor = (cursor + count) % Math.max(count, 1);
        paintCursor();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        run(cursor);
      }
    });
    results.addEventListener('click', function (event) {
      var button = event.target.closest('.palette__item');
      if (button) run(Number(button.dataset.index));
    });
    palette.addEventListener('click', function (event) { if (event.target === palette) close(); });
    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        palette.classList.contains('is-open') ? close() : open();
      } else if (event.key === 'Escape' && palette.classList.contains('is-open')) {
        close();
      }
    });
  }

  initHeader();
  initReveal();
  initMonitor();
  initTimeline();
  initShowcase();
  initDialog();
  initCompare();
  initCart();
  initGuide();
  initNavIndicator();
  initDocIndex();
  initPartFilter();
  initBuildSteps();
  initDocFlow();
  initPalette();
})();
