// ===================== State =====================
let currentLang = "en";
let combinedResult = null; // { key, conf, votesCount }
const slotResults = { leaf: null, stem: null, fruit: null }; // per-slot {key, conf}

// ===================== Multi-photo diagnosis =====================
const SLOT_IDS = ["leaf", "stem", "fruit"];

SLOT_IDS.forEach(slot => {
  const box = document.getElementById(`slot-${slot}`);
  const input = document.getElementById(`input-${slot}`);
  box.addEventListener('click', () => input.click());
  box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('drag'); });
  box.addEventListener('dragleave', () => box.classList.remove('drag'));
  box.addEventListener('drop', e => {
    e.preventDefault(); box.classList.remove('drag');
    if (e.dataTransfer.files[0]) handleSlotFile(slot, e.dataTransfer.files[0]);
  });
  input.addEventListener('change', e => { if (e.target.files[0]) handleSlotFile(slot, e.target.files[0]); });
});

function handleSlotFile(slot, file) {
  const reader = new FileReader();
  reader.onload = ev => {
    const box = document.getElementById(`slot-${slot}`);
    const img = box.querySelector('img');
    const placeholder = box.querySelector('.slot-placeholder');
    img.src = ev.target.result;
    img.style.display = 'block';
    placeholder.style.display = 'none';
    box.classList.add('filled');
    runSlotScan(slot, ev.target.result);
  };
  reader.readAsDataURL(file);
}

function runSlotScan(slot, dataUrl) {
  const line = document.getElementById(`scanline-${slot}`);
  line.classList.add('on');
  const consoleBox = document.getElementById('console');
  consoleBox.textContent = `> analysing ${slot} photo...`;
  analyzeImage(dataUrl, (key, conf) => {
    line.classList.remove('on');
    slotResults[slot] = { key, conf };
    updateCombinedResult();
  });
}

function analyzeImage(dataUrl, callback) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const size = 120;
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    let green = 0, brown = 0, yellow = 0, white = 0, dark = 0, total = 0;
    for (let p = 0; p < data.length; p += 4) {
      const r = data[p], g = data[p + 1], b = data[p + 2];
      total++;
      const brightness = (r + g + b) / 3;
      if (r > 140 && g > 140 && b > 140) white++;
      else if (brightness < 55) dark++;
      else if (g > r * 1.08 && g > b * 1.08) green++;
      else if (r > g * 1.05 && r > b * 1.3 && g > b) {
        if (g > r * 0.75) yellow++; else brown++;
      }
    }
    const ratio = n => n / total;
    const gR = ratio(green), bR = ratio(brown), yR = ratio(yellow), wR = ratio(white), dR = ratio(dark);

    let key, conf;
    if (dR > 0.10) { key = 'spot'; conf = 68 + Math.min(20, dR * 90); }
    else if (wR > 0.12) { key = 'mildew'; conf = 70 + Math.min(20, wR * 70); }
    else if (bR > 0.16) { key = 'blight'; conf = 70 + Math.min(22, bR * 60); }
    else if (yR > 0.22) { key = 'chlorosis'; conf = 62 + Math.min(20, yR * 50); }
    else if (gR > 0.55) { key = 'healthy'; conf = 82 + Math.min(14, gR * 15); }
    else { key = 'blight'; conf = 61; }

    callback(key, Math.min(96, Math.round(conf)));
  };
  img.src = dataUrl;
}

function updateCombinedResult() {
  const filled = SLOT_IDS.map(s => slotResults[s]).filter(Boolean);
  if (filled.length === 0) { combinedResult = null; renderEmptyResult(); return; }

  // majority vote on disease key, tie-broken by summed confidence
  const tally = {};
  filled.forEach(r => {
    if (!tally[r.key]) tally[r.key] = { count: 0, sum: 0 };
    tally[r.key].count++;
    tally[r.key].sum += r.conf;
  });
  let winner = null;
  Object.entries(tally).forEach(([key, v]) => {
    if (!winner || v.count > tally[winner].count ||
      (v.count === tally[winner].count && v.sum > tally[winner].sum)) {
      winner = key;
    }
  });
  const votes = tally[winner];
  let avgConf = Math.round(votes.sum / votes.count);
  // corroboration bonus: extra matching photos raise confidence
  const bonus = (votes.count - 1) * 4;
  const finalConf = Math.min(97, avgConf + bonus);

  combinedResult = { key: winner, conf: finalConf, photoCount: filled.length };
  renderResult(combinedResult.key, combinedResult.conf, combinedResult.photoCount);
}

// ===================== Result rendering =====================
const resultCard = document.getElementById('resultCard');

function renderEmptyResult() {
  resultCard.innerHTML = `
    <div class="result-empty">
      <i class="ti ti-microscope" aria-hidden="true"></i>
      Upload at least one photo (leaf, stem, or fruit) to see the on-device diagnosis, confidence score and spoken remedy.
    </div>`;
}

function gaugeSvg(conf, tone) {
  const color = tone === 'success' ? '#2F7D4F' : tone === 'danger' ? '#C93A3A' : '#E8622C';
  const r = 27, c = 2 * Math.PI * r, off = c - (conf / 100) * c;
  return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" fill="none" stroke="#EFEDE6" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-dasharray="${c}" stroke-dashoffset="${off}" stroke-linecap="round"/></svg>`;
}

function renderResult(key, conf, photoCount) {
  const d = DISEASES[key];
  currentLang = "en";
  resultCard.innerHTML = `
    <div class="diag-head">
      <div>
        <div class="diag-name">${d.name}</div>
        <div class="diag-sub">Detected from leaf colour and texture pattern</div>
        ${photoCount > 1 ? `<div class="multi-badge"><i class="ti ti-layers-intersect" aria-hidden="true"></i>Combined from ${photoCount} photos</div>` : ``}
      </div>
      <div class="gauge">${gaugeSvg(conf, d.tone)}<span>${conf}%</span></div>
    </div>
    <div class="lang-row" id="langRow"></div>
    <div class="remedy-box" id="remedyBox"></div>
    <div class="listen-row">
      <button class="icon-btn" id="listenBtn"><i class="ti ti-volume" aria-hidden="true"></i>Listen to remedy</button>
    </div>
    <div id="weatherBox"><p class="weather-loading">Checking local rain forecast before advising a spray window…</p></div>
    <p class="conf-note">Prototype heuristic classifier — production version trains a MobileNetV3 CNN on PlantVillage + ICAR regional datasets.</p>
  `;
  const langRow = document.getElementById('langRow');
  Object.keys(LANG_LABEL).forEach(lc => {
    const btn = document.createElement('button');
    btn.className = 'lang-pill' + (lc === 'en' ? ' active' : '');
    btn.textContent = LANG_LABEL[lc];
    btn.onclick = () => setLang(lc, key);
    langRow.appendChild(btn);
  });
  setLang('en', key);
  document.getElementById('listenBtn').onclick = () => speak(DISEASES[key].text[currentLang], LANG_VOICE[currentLang]);

  fetchWeatherAdvisory(key !== 'healthy');
}

function setLang(lc, key) {
  currentLang = lc;
  document.querySelectorAll('.lang-pill').forEach(p => p.classList.toggle('active', p.textContent === LANG_LABEL[lc]));
  const box = document.getElementById('remedyBox');
  box.className = 'remedy-box lang-' + lc;
  box.textContent = DISEASES[key].text[lc];
}

function speak(text, lang) {
  if (!('speechSynthesis' in window)) { alert('Speech output is not supported in this browser.'); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

// ===================== Weather-aware advisory (live) =====================
// Uses the free Open-Meteo API (no key required). Falls back to a default
// location (New Delhi) if the browser denies geolocation.
function fetchWeatherAdvisory(needsTreatment) {
  const box = document.getElementById('weatherBox');
  const useCoords = (lat, lon, place) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=precipitation_probability&forecast_days=2&timezone=auto`;
    fetch(url).then(r => r.json()).then(data => {
      const probs = (data.hourly && data.hourly.precipitation_probability) ? data.hourly.precipitation_probability.slice(0, 24) : [];
      const maxProb = probs.length ? Math.max(...probs) : null;
      if (maxProb === null) { renderWeatherFallback(box); return; }
      if (!needsTreatment) {
        box.innerHTML = `<div class="weather-box go"><div class="weather-icon">🌤️</div><div class="weather-text"><b>No treatment needed</b><br>Rain chance near ${place} peaks at ${maxProb}% in the next 24h — no spraying required either way.</div></div>`;
        return;
      }
      if (maxProb >= 55) {
        box.innerHTML = `<div class="weather-box wait"><div class="weather-icon">🌧️</div><div class="weather-text"><b>Delay spraying</b><br>Rain chance near ${place} reaches ${maxProb}% in the next 24h — spray will wash off. Wait for a drier window.</div></div>`;
      } else {
        box.innerHTML = `<div class="weather-box go"><div class="weather-icon">☀️</div><div class="weather-text"><b>Good window to spray</b><br>Rain chance near ${place} stays at or below ${maxProb}% for the next 24h.</div></div>`;
      }
    }).catch(() => renderWeatherFallback(box));
  };

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => useCoords(pos.coords.latitude.toFixed(2), pos.coords.longitude.toFixed(2), "your location"),
      () => useCoords(28.61, 77.21, "New Delhi (default — allow location for a local forecast)"),
      { timeout: 4000 }
    );
  } else {
    useCoords(28.61, 77.21, "New Delhi (default — allow location for a local forecast)");
  }
}

function renderWeatherFallback(box) {
  box.innerHTML = `<div class="weather-box"><div class="weather-icon">📡</div><div class="weather-text"><b>Forecast unavailable</b><br>Couldn't reach the live weather service right now — check your local forecast before spraying.</div></div>`;
}

// ===================== IVR playback =====================
document.getElementById('playIvr').addEventListener('click', () => {
  speak("Welcome to AgriVaani advisory line. This matches early blight. Spray a copper based fungicide within two days. An S M S with the remedy has been sent.", "en-IN");
});

// ===================== Nearby push alerts (demo) =====================
const alertsList = document.getElementById('alertsList');
const ALERT_ICON = { blight: '🟠', mildew: '🟣', spot: '🔴' };
SAMPLE_ALERTS.forEach(a => {
  const card = document.createElement('div');
  card.className = 'alert-card';
  card.innerHTML = `<i class="ti ti-bell-ringing" aria-hidden="true"></i>
    <div><h3>${ALERT_ICON[a.disease] || '⚪'} ${a.title}</h3><p>${a.detail}</p><div class="when">${a.when}</div></div>`;
  alertsList.appendChild(card);
});

document.getElementById('enableAlertsBtn').addEventListener('click', () => {
  const statusEl = document.getElementById('notifStatus');
  if (!('Notification' in window)) {
    statusEl.textContent = "This browser does not support push notifications.";
    statusEl.classList.add('on');
    return;
  }
  Notification.requestPermission().then(perm => {
    if (perm === 'granted') {
      statusEl.textContent = "Alerts enabled for your block — you'll be notified of nearby outbreaks.";
      statusEl.classList.add('on');
      setTimeout(() => {
        new Notification("AgriVaani Alert (demo)", {
          body: SAMPLE_ALERTS[0].title + " — " + SAMPLE_ALERTS[0].detail
        });
      }, 1500);
    } else {
      statusEl.textContent = "Notifications were not granted — you can still see alerts in the list below.";
      statusEl.classList.add('on');
    }
  });
});

// ===================== Outbreak map =====================
const map = L.map('mapview', { scrollWheelZoom: false }).setView([20.9, 78.6], 4.6);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 12 }).addTo(map);
const colors = { blight: '#E8622C', mildew: '#6E2FA8', spot: '#C93A3A', healthy: '#2F7D4F' };
SAMPLE_OUTBREAKS.forEach(s => {
  const marker = L.circleMarker([s.lat, s.lng], {
    radius: 8 + Math.min(10, s.n / 4), color: colors[s.d], fillColor: colors[s.d], fillOpacity: 0.55, weight: 2
  }).addTo(map);
  marker.bindPopup(`<b>${s.name}</b><br>${s.crop} · ${DISEASES[s.d].name}${s.n ? `<br>${s.n} confirmed detections this week` : '<br>No active alerts'}`);
});
