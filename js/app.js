// Gentle — Main Application Orchestrator
import {
  loadState,
  saveState,
  createInitialState,
  getDay,
  todayKey,
  exportStateJson,
  clearAllData
} from './state.js';
import { LITTLE_MOMENTS, UI_COPY, CATEGORY_LABELS, t } from './messages.js';
import {
  getCompanionPresence,
  evaluateAwareness,
  SIMULATOR_SCENARIOS,
  generateGentleReply,
  pickControlledMessage
} from './engines.js';
import { playSoftBell, speakGentle } from './audio.js';
import { renderOnboarding, bindOnboarding } from './views/onboarding.js';
import { renderHome, bindHome } from './views/home.js';
import { renderWellbeing, bindWellbeing } from './views/wellbeing.js';
import { renderMoments, bindMoments } from './views/moments.js';
import { renderTalk, bindTalk } from './views/talk.js';
import { renderCare, bindCare } from './views/care.js';

const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5M5.5 9.5V20a1 1 0 0 0 1 1h4.2v-5.5a1.3 1.3 0 0 1 2.6 0V21h4.2a1 1 0 0 0 1-1V9.5"/></svg>`,
  wellbeing: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4 19h16M7 15v-4M12 15V7M17 15v-2.5"/></svg>`,
  moments: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3c4.5 3.5 7 7 7 10.5a7 7 0 1 1-14 0C5 10 7.5 6.5 12 3Z"/></svg>`,
  talk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.8A8 8 0 1 1 21 12Z"/></svg>`,
  care: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/></svg>`
};

let state = loadState();
let focusTimerId = null;
let activityTimerId = null;

const ui = {
  route: 'home', // 'home' | 'wellbeing' | 'moments' | 'talk' | 'care'
  careTab: 'preferences',
  onboardingStep: 0,
  selectedDayIdx: 6,
  simScenarioId: 'doomscroll',
  simResult: null,
  focus: {
    totalSec: 25 * 60,
    remainingSec: 25 * 60,
    running: false
  }
};

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.preferences.theme === 'dark' ? 'dark' : 'light');
  document.documentElement.setAttribute('lang', state.preferences.language === 'hindi' ? 'hi-IN' : 'en-IN');
}

// Smooth scroll reveal observer + subtle scroll progress & orb parallax
let revealObserver = null;
function initScrollAnimations() {
  if (revealObserver) revealObserver.disconnect();
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('in-view'));
    return;
  }
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );
  els.forEach((el) => revealObserver.observe(el));
}

function handleScrollEffects() {
  const bar = document.getElementById('scroll-progress');
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
  if (bar) bar.style.width = `${pct}%`;

  const orb = document.querySelector('.hero-orb');
  if (orb) {
    const shift = Math.min(28, window.scrollY * 0.14);
    orb.style.setProperty('--orb-shift', `${shift.toFixed(1)}px`);
  }
}

window.addEventListener('scroll', handleScrollEffects, { passive: true });

function persist() {
  saveState(state);
}

// Gentle Toast Banner (in-app notifications that never jolt the user)
function showToast(text, { category = null, actionLabel = null, onAction = null, duration = 5200 } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const card = document.createElement('div');
  card.className = 'toast-card';
  const catMeta = category ? CATEGORY_LABELS[category] : null;
  card.innerHTML = `
    <div class="row-between">
      <span class="chip ${catMeta ? catMeta.chip : 'chip-clay'}" style="font-size:0.7rem;">${catMeta ? t(catMeta, state.preferences.language) : 'Gentle'}</span>
      <button type="button" class="text-xs text-muted" data-close aria-label="Close">✕</button>
    </div>
    <div class="toast-text">${text}</div>
    ${actionLabel ? `<div class="row-wrap"><button type="button" class="btn btn-sage btn-sm" data-act>${actionLabel}</button></div>` : ''}
  `;
  root.appendChild(card);

  const dismiss = () => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(-8px)';
    card.style.transition = 'all 0.22s ease';
    setTimeout(() => card.remove(), 220);
  };
  card.querySelector('[data-close]').addEventListener('click', dismiss);
  if (actionLabel && onAction) {
    card.querySelector('[data-act]').addEventListener('click', () => {
      onAction();
      dismiss();
    });
  }
  setTimeout(dismiss, duration);
}

// Optional Browser Notification API (only when explicitly enabled)
function maybeSendBrowserNotif(title, body) {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, { body, icon: './assets/icon.svg' });
    }
  } catch {
    // ignore
  }
}

function deliverReminder(reminderObj) {
  const entry = {
    id: `rem-${Date.now()}`,
    category: reminderObj.category,
    personality: reminderObj.personality,
    templateId: reminderObj.templateId,
    text: reminderObj.text,
    suggestedActivity: reminderObj.suggestedActivity || null,
    timestamp: Date.now(),
    status: 'pending'
  };
  state.activeReminder = entry;
  state.reminderHistory = [entry, ...(state.reminderHistory || [])].slice(0, 40);
  persist();

  if (state.preferences.voiceMode !== 'silent') {
    playSoftBell(state.preferences);
    speakGentle(entry.text, state.preferences);
  }
  maybeSendBrowserNotif('Gentle', entry.text);

  const act = entry.suggestedActivity ? LITTLE_MOMENTS.find((m) => m.id === entry.suggestedActivity) : null;
  showToast(entry.text, {
    category: entry.category,
    actionLabel: act ? `${act.emoji} ${t(act.title, state.preferences.language)}` : 'Open Home',
    onAction: () => {
      if (act) openMomentModal(act.id, true);
      else navigate('home');
    },
    duration: 8000
  });
  render();
}

function updatePrefs(patch, shouldRender = false) {
  state.preferences = { ...state.preferences, ...patch };
  applyTheme();
  persist();
  if (shouldRender) render();
}

function navigate(route) {
  ui.route = route;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Focus Timer Logic
function startFocusInterval() {
  stopFocusInterval();
  focusTimerId = setInterval(() => {
    if (!ui.focus.running) return;
    ui.focus.remainingSec -= 1;
    const clockEl = document.getElementById('focus-clock');
    if (clockEl) {
      const s = Math.max(0, ui.focus.remainingSec);
      clockEl.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }
    const ringCircle = document.querySelector('#focus-timer-card .ring-box svg circle:nth-child(2)');
    if (ringCircle && ui.focus.totalSec > 0) {
      const c = parseFloat(ringCircle.getAttribute('stroke-dasharray')) || 0;
      const prog = Math.max(0, Math.min(1, (ui.focus.totalSec - ui.focus.remainingSec) / ui.focus.totalSec));
      ringCircle.setAttribute('stroke-dashoffset', String(c * (1 - prog)));
    }
    if (ui.focus.remainingSec <= 0) {
      completeFocusSession(Math.round(ui.focus.totalSec / 60));
    }
  }, 1000);
}

function stopFocusInterval() {
  if (focusTimerId) {
    clearInterval(focusTimerId);
    focusTimerId = null;
  }
}

function completeFocusSession(minutesLogged) {
  stopFocusInterval();
  ui.focus.running = false;
  ui.focus.remainingSec = ui.focus.totalSec;
  const mins = Math.max(1, minutesLogged);
  const day = getDay(state, todayKey(0));
  day.focusMinutes += mins;
  day.focusSessions += 1;
  state.lastFocusCompletedAt = Date.now();
  persist();

  playSoftBell(state.preferences);
  const msg = pickControlledMessage(state, 'celebration', 'proud_mother');
  deliverReminder(msg);
}

// Modals
function closeModal() {
  if (activityTimerId) {
    clearInterval(activityTimerId);
    activityTimerId = null;
  }
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

function openLogSessionModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const appsOptions = (state.apps || []).map((a) => `<option value="${a.id}">${a.icon || '📱'} ${a.name} (${a.category})</option>`).join('');
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Log phone session">
      <div class="modal-card stack-md">
        <div class="row-between">
          <div>
            <div class="page-eyebrow">Manual tracking</div>
            <h2 style="font-size:1.38rem;">Log a phone session</h2>
          </div>
          <button type="button" class="btn-icon" data-modal-close aria-label="Close">✕</button>
        </div>
        <p class="text-xs text-muted">On Android, Gentle reads Usage Access optionally. On the web, log any session gently below to see how Gentle responds.</p>
        <form id="log-session-form" class="stack-sm">
          <div class="field">
            <label for="log-app">App</label>
            <select id="log-app" class="select">${appsOptions}</select>
          </div>
          <div class="field">
            <label for="log-mins">Duration (minutes)</label>
            <input id="log-mins" class="input" type="number" min="5" max="240" step="5" value="45" />
          </div>
          <div class="field">
            <label>How did it feel?</label>
            <div class="row-wrap">
              <label class="select-pill btn-sm"><input type="radio" name="feel" value="mindful" style="margin-right:5px;" />Mindful / work</label>
              <label class="select-pill btn-sm"><input type="radio" name="feel" value="neutral" checked style="margin-right:5px;" />Neutral</label>
              <label class="select-pill btn-sm"><input type="radio" name="feel" value="scrolling" style="margin-right:5px;" />Unwanted scroll</label>
            </div>
          </div>
          <div class="row-between mt-2">
            <button type="button" class="btn btn-ghost" data-modal-close>Cancel</button>
            <button type="submit" class="btn btn-primary">Save session</button>
          </div>
        </form>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', closeModal));
  root.querySelector('.modal-backdrop').addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) closeModal();
  });

  root.querySelector('#log-session-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const appId = root.querySelector('#log-app').value;
    const mins = Math.max(1, Number(root.querySelector('#log-mins').value) || 20);
    const feel = root.querySelector('input[name="feel"]:checked')?.value || 'neutral';
    const app = state.apps.find((a) => a.id === appId) || state.apps[0];

    const day = getDay(state, todayKey(0));
    day.sessions.push({
      id: `s-${Date.now()}`,
      appId: app.id,
      appName: app.name,
      category: app.category,
      minutes: mins,
      timestamp: Date.now(),
      mindful: feel
    });
    persist();
    closeModal();

    // Run real local Awareness Engine on the logged session!
    const evaluation = evaluateAwareness(state, {
      appName: app.name,
      appCategory: app.category,
      isSelectedForAwareness: app.selectedForAwareness,
      sessionMins: mins,
      repeatedOpens: feel === 'scrolling' ? 4 : 1,
      lowActivity: feel === 'scrolling'
    });

    if (evaluation.shouldNotify && evaluation.message) {
      deliverReminder(evaluation.message);
    } else {
      showToast(`Logged ${mins}m on ${app.name}. (${evaluation.reason})`);
      render();
    }
  });
}

function openStepsModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const day = getDay(state, todayKey(0));
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Update steps">
      <div class="modal-card stack-md">
        <div class="row-between">
          <h2 style="font-size:1.3rem;">Today's steps</h2>
          <button type="button" class="btn-icon" data-modal-close aria-label="Close">✕</button>
        </div>
        <p class="text-xs text-muted">Optional on Web. On Android, Gentle can connect to Health Connect if you permit it.</p>
        <div class="field">
          <label for="steps-input">Steps walked today</label>
          <input id="steps-input" class="input" type="number" min="0" max="50000" step="100" value="${day.steps || 0}" />
        </div>
        <div class="row-between">
          <button type="button" class="btn btn-ghost" data-modal-close>Cancel</button>
          <button type="button" class="btn btn-sage" id="save-steps-btn">Save steps</button>
        </div>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', closeModal));
  root.querySelector('#save-steps-btn').addEventListener('click', () => {
    day.steps = Math.max(0, Number(root.querySelector('#steps-input').value) || 0);
    persist();
    closeModal();
    render();
  });
}

function completeMoment(moment, fromReminder = false) {
  const lang = state.preferences.language || 'hinglish';
  const day = getDay(state, todayKey(0));
  day.breaks.push({
    id: `b-${Date.now()}`,
    activityId: moment.id,
    title: t(moment.title, lang),
    minutes: moment.durationMins || 1,
    timestamp: Date.now(),
    fromReminder
  });
  if (moment.id === 'water') day.water += 1;
  if (moment.id === 'walk') day.steps = (day.steps || 0) + 200;
  state.lastBreakAt = Date.now();
  state.consecutiveDismissals = 0;
  persist();
  playSoftBell(state.preferences);
  showToast(t(moment.done, lang), { category: 'encouragement', duration: 4800 });
  render();
}

function openMomentModal(activityId, fromReminder = false) {
  const moment = LITTLE_MOMENTS.find((m) => m.id === activityId);
  if (!moment) return;
  const lang = state.preferences.language || 'hinglish';

  if (moment.mode === 'instant') {
    completeMoment(moment, fromReminder);
    return;
  }

  const root = document.getElementById('modal-root');
  if (!root) return;

  let remaining = moment.durationSec;
  const renderStage = () => {
    const breathPhase = remaining % 16;
    let phaseClass = 'inhale';
    let phaseText = lang === 'hindi' ? 'साँस लो' : 'Breathe in';
    if (breathPhase >= 8 && breathPhase < 12) {
      phaseClass = 'hold';
      phaseText = lang === 'hindi' ? 'रोको' : 'Hold softly';
    } else if (breathPhase < 8 && breathPhase >= 2) {
      phaseClass = 'exhale';
      phaseText = lang === 'hindi' ? 'साँस छोड़ो' : 'Breathe out';
    } else if (breathPhase < 2) {
      phaseClass = 'rest';
      phaseText = lang === 'hindi' ? 'रुक जाओ' : 'Rest';
    }

    let stepGuide = '';
    if (moment.mode === 'steps' && moment.steps) {
      const elapsed = moment.durationSec - remaining;
      const idx = Math.min(moment.steps.length - 1, Math.floor(elapsed / 20));
      stepGuide = `<p class="font-display" style="font-size:1.1rem; max-width:34ch;">${t(moment.steps[idx], lang)}</p>`;
    }

    const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
    const ss = String(remaining % 60).padStart(2, '0');

    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${t(moment.title, lang)}">
        <div class="modal-card">
          <div class="row-between">
            <span class="chip chip-sage">${moment.emoji} ${t(moment.title, lang)}</span>
            <button type="button" class="btn-icon" data-modal-close aria-label="Close">✕</button>
          </div>
          <div class="activity-stage">
            ${moment.mode === 'breathing'
              ? `<div class="breath-orb ${phaseClass}" id="breath-orb">${phaseText}</div>`
              : `<div style="font-size:3.2rem; padding:10px;">${moment.emoji}</div>`
            }
            ${stepGuide || `<p class="text-secondary text-sm" style="max-width:38ch;">${t(moment.invite, lang)}</p>`}
            <div class="ring-time" id="moment-clock">${mm}:${ss}</div>
            <div class="row-wrap" style="justify-content:center;">
              <button type="button" class="btn btn-sage" id="moment-done-early">Done early — still counts ✓</button>
              <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Close</button>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', closeModal));
    root.querySelector('#moment-done-early').addEventListener('click', () => {
      closeModal();
      completeMoment(moment, fromReminder);
    });
  };

  renderStage();
  if (activityTimerId) clearInterval(activityTimerId);
  activityTimerId = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      closeModal();
      completeMoment(moment, fromReminder);
      return;
    }
    const clock = document.getElementById('moment-clock');
    if (clock) {
      clock.textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
    }
    if (moment.mode === 'breathing') {
      const orb = document.getElementById('breath-orb');
      if (orb) {
        const bp = remaining % 16;
        if (bp >= 12) { orb.className = 'breath-orb inhale'; orb.textContent = lang === 'hindi' ? 'साँस लो' : 'Breathe in'; }
        else if (bp >= 8) { orb.className = 'breath-orb hold'; orb.textContent = lang === 'hindi' ? 'रोको' : 'Hold softly'; }
        else if (bp >= 2) { orb.className = 'breath-orb exhale'; orb.textContent = lang === 'hindi' ? 'साँस छोड़ो' : 'Breathe out'; }
        else { orb.className = 'breath-orb rest'; orb.textContent = lang === 'hindi' ? 'रुक जाओ' : 'Rest'; }
      }
    } else if (moment.mode === 'steps') {
      renderStage();
    }
  }, 1000);
}

// Handlers shared across views
const handlers = {
  getPrefs: () => state.preferences,
  updatePrefs,
  openLogSessionModal,
  openStepsModal,
  openMoment: openMomentModal,

  setMood: (moodId) => {
    const day = getDay(state, todayKey(0));
    day.mood = moodId;
    persist();
    if (moodId === 'overwhelmed' || moodId === 'tired') {
      const enc = pickControlledMessage(state, 'encouragement', 'supportive_friend');
      showToast(enc.text, { category: 'encouragement', duration: 5800 });
    }
    render();
  },

  addWater: (delta) => {
    const day = getDay(state, todayKey(0));
    day.water = Math.max(0, (day.water || 0) + delta);
    persist();
    if (delta > 0) showToast('💧 +1 glass logged. Hydrate rehna zaroori hai!');
    render();
  },

  toggleBusyMode: () => {
    updatePrefs({ busyMode: !state.preferences.busyMode }, true);
    showToast(state.preferences.busyMode ? 'Okay, main ab chup-chaap saath hoon. No reminders.' : 'Wapas gentle mode on hai. 😊');
  },

  triggerContextualPreview: () => {
    const res = evaluateAwareness(state, {
      appName: 'Instagram',
      appCategory: 'leisure',
      isSelectedForAwareness: true,
      sessionMins: 48,
      repeatedOpens: 3,
      lowActivity: true,
      ignoreCooldownsForPreview: true
    });
    if (res.shouldNotify && res.message) {
      deliverReminder(res.message);
    } else {
      showToast(res.reason || 'Staying quiet respectfully right now.');
    }
  },

  handleReminderAction: (action, activityId = null) => {
    const rem = state.activeReminder;
    if (rem) {
      const histItem = (state.reminderHistory || []).find((r) => r.id === rem.id);
      if (histItem) histItem.status = action;
    }

    if (action === 'dismissed') {
      state.consecutiveDismissals = (state.consecutiveDismissals || 0) + 1;
      state.activeReminder = null;
      showToast(
        state.preferences.language === 'hindi'
          ? 'कोई बात नहीं। जब ज़रूरत हो तभी मिलूँगी।'
          : state.preferences.language === 'english'
          ? 'No worries at all. I will respect your space.'
          : 'Koi baat nahi, beta. Jab zaroorat ho tabhi aaungi.'
      );
    } else if (action === 'snoozed') {
      state.snoozeUntil = Date.now() + 30 * 60000;
      state.activeReminder = null;
      showToast('Snoozed for 30 peaceful minutes.');
    } else if (action === 'helpful') {
      state.consecutiveDismissals = 0;
      state.activeReminder = null;
      showToast('Shukriya batane ke liye! ❤️');
    } else if (action === 'break_started') {
      state.consecutiveDismissals = 0;
      state.activeReminder = null;
      if (activityId) {
        persist();
        openMomentModal(activityId, true);
        return;
      }
    }
    persist();
    render();
  },

  selectDay: (idx) => {
    ui.selectedDayIdx = idx;
    render();
  },

  setFocusPreset: (mins) => {
    stopFocusInterval();
    ui.focus.running = false;
    ui.focus.totalSec = mins * 60;
    ui.focus.remainingSec = mins * 60;
    render();
  },

  toggleFocus: () => {
    if (ui.focus.running) {
      ui.focus.running = false;
      stopFocusInterval();
    } else {
      ui.focus.running = true;
      startFocusInterval();
    }
    render();
  },

  finishFocusEarly: () => {
    const elapsedMins = Math.max(1, Math.round((ui.focus.totalSec - ui.focus.remainingSec) / 60));
    completeFocusSession(elapsedMins);
  },

  resetFocus: () => {
    stopFocusInterval();
    ui.focus.running = false;
    ui.focus.remainingSec = ui.focus.totalSec;
    render();
  },

  toggleFavoriteMoment: (id) => {
    const cur = new Set(state.preferences.favoriteActivities || []);
    if (cur.has(id)) cur.delete(id);
    else cur.add(id);
    updatePrefs({ favoriteActivities: Array.from(cur) }, true);
  },

  sendChat: (text) => {
    const userMsg = { role: 'user', text, timestamp: Date.now() };
    const reply = generateGentleReply(text, state);
    const gentleMsg = {
      role: 'gentle',
      text: reply.text,
      personality: reply.personality,
      action: reply.action,
      timestamp: Date.now() + 100
    };
    state.chats = [...(state.chats || []), userMsg, gentleMsg].slice(-60);
    persist();
    if (state.preferences.voiceMode === 'interactive') {
      speakGentle(gentleMsg.text, state.preferences);
    }
    render();
  },

  clearChat: () => {
    state.chats = [];
    persist();
    render();
  },

  setCareTab: (tab) => {
    ui.careTab = tab;
    render();
  },

  toggleCategory: (catId, enabled) => {
    state.preferences.categories = { ...state.preferences.categories, [catId]: enabled };
    persist();
  },

  toggleAppAwareness: (appId, selected) => {
    state.apps = state.apps.map((a) => (a.id === appId ? { ...a, selectedForAwareness: selected } : a));
    persist();
  },

  runSimScenario: (id) => {
    ui.simScenarioId = id;
    const sc = SIMULATOR_SCENARIOS.find((s) => s.id === id);
    ui.simResult = sc ? evaluateAwareness(state, { ...sc.signal, ignoreCooldownsForPreview: true }) : null;
    render();
  },

  fireSimReminder: () => {
    const sc = SIMULATOR_SCENARIOS.find((s) => s.id === ui.simScenarioId) || SIMULATOR_SCENARIOS[0];
    const res = ui.simResult || evaluateAwareness(state, { ...sc.signal, ignoreCooldownsForPreview: true });
    if (res.shouldNotify && res.message) {
      deliverReminder(res.message);
      ui.simResult = null;
    }
  },

  exportData: () => {
    exportStateJson(state);
    showToast('Downloaded your local Gentle wellbeing JSON.');
  },

  replayOnboarding: () => {
    state.onboarded = false;
    ui.onboardingStep = 0;
    persist();
    render();
  },

  resetSampleData: () => {
    const prefs = state.preferences;
    state = createInitialState({ withSample: true, onboarded: true });
    state.preferences = prefs;
    persist();
    showToast('Sample week restored gently.');
    render();
  },

  deleteAllData: () => {
    if (!confirm('Delete all local Gentle data (sessions, chats, reminders, preferences)? This stays strictly on your device and cannot be undone.')) return;
    clearAllData();
    state = createInitialState({ withSample: false, onboarded: true });
    persist();
    showToast('All local data cleared. Starting fresh & clean.');
    render();
  },

  requestBrowserNotif: async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications are not supported here — in-app gentle cards always work.');
      return;
    }
    const perm = await Notification.requestPermission();
    showToast(perm === 'granted' ? 'Gentle browser notifications enabled ✓' : 'No problem — in-app gentle cards will still work.');
    render();
  }
};

function renderShell() {
  const lang = state.preferences.language || 'hinglish';
  const presence = getCompanionPresence(state);
  const hasReminder = Boolean(state.activeReminder);

  const navDefs = [
    { id: 'home', icon: ICONS.home, label: t(UI_COPY.nav.home, lang), dot: hasReminder },
    { id: 'moments', icon: ICONS.moments, label: t(UI_COPY.nav.moments, lang) },
    { id: 'wellbeing', icon: ICONS.wellbeing, label: t(UI_COPY.nav.wellbeing, lang) },
    { id: 'talk', icon: ICONS.talk, label: t(UI_COPY.nav.talk, lang) },
    { id: 'care', icon: ICONS.care, label: t(UI_COPY.nav.care, lang), secondary: true }
  ];

  let viewHtml = '';
  if (ui.route === 'home') viewHtml = renderHome(state);
  else if (ui.route === 'wellbeing') viewHtml = renderWellbeing(state, ui);
  else if (ui.route === 'moments') viewHtml = renderMoments(state);
  else if (ui.route === 'talk') viewHtml = renderTalk(state);
  else viewHtml = renderCare(state, ui);

  return `
    <div class="app-shell">
      <aside class="sidebar" aria-label="Primary navigation">
        <button type="button" class="brand" data-nav="home" aria-label="Go to Gentle Home">
          <img src="./assets/icon.svg" alt="Gentle logo" class="brand-mark" />
          <div>
            <div class="brand-title">Gentle</div>
            <div class="brand-tagline">A little care, digitally</div>
          </div>
        </button>

        <nav class="side-nav" aria-label="Main sections">
          ${navDefs.map((n) => `
            <button type="button" class="nav-item ${n.secondary ? 'nav-secondary' : ''} ${ui.route === n.id ? 'active' : ''}" data-nav="${n.id}" ${ui.route === n.id ? 'aria-current="page"' : ''}>
              ${n.icon}
              <span>${n.label}</span>
              ${n.dot ? '<span class="nav-dot"></span>' : ''}
            </button>
          `).join('')}
        </nav>

        <div class="sidebar-footer">
          <div class="status-mini">
            <div class="status-mini-row">
              <span class="pulse-dot ${presence.state === 'quiet' ? 'quiet' : presence.state === 'warm' ? 'warm' : ''}"></span>
              <span>${presence.title}</span>
            </div>
            <div class="text-xs text-muted">${state.preferences.voiceMode === 'silent' ? 'Silent mode • Text only' : `Voice: ${state.preferences.voiceMode}`}</div>
          </div>
          <div class="privacy-pill">🔒 Local-only &amp; private</div>
        </div>
      </aside>

      <header class="mobile-header">
        <button type="button" class="brand" data-nav="home" aria-label="Go to Gentle Home">
          <img src="./assets/icon.svg" alt="Gentle logo" class="brand-mark" />
          <div>
            <div class="brand-title" style="font-size:1.15rem;">Gentle</div>
          </div>
        </button>
        <button type="button" class="chip ${presence.state === 'quiet' ? 'chip-sky' : 'chip-clay'}" data-nav="care">
          <span class="pulse-dot ${presence.state === 'quiet' ? 'quiet' : presence.state === 'warm' ? 'warm' : ''}" style="box-shadow:none;"></span>
          ${presence.state === 'quiet' ? 'Quiet' : 'Care'}
        </button>
      </header>

      <main class="main-area">
        <div class="view-container">
          ${viewHtml}
        </div>
      </main>

      <nav class="bottom-nav" aria-label="Bottom navigation">
        ${navDefs.map((n) => `
          <button type="button" class="bottom-nav-item ${ui.route === n.id ? 'active' : ''}" data-nav="${n.id}">
            ${n.icon}
            <span>${n.label}</span>
            ${n.dot ? '<span class="nav-dot"></span>' : ''}
          </button>
        `).join('')}
      </nav>
    </div>
  `;
}

function render() {
  applyTheme();
  const appRoot = document.getElementById('app');
  const obRoot = document.getElementById('onboarding-root');

  appRoot.innerHTML = renderShell();

  appRoot.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.nav));
  });

  if (ui.route === 'home') bindHome(appRoot, handlers);
  else if (ui.route === 'wellbeing') bindWellbeing(appRoot, handlers);
  else if (ui.route === 'moments') bindMoments(appRoot, handlers);
  else if (ui.route === 'talk') bindTalk(appRoot, handlers);
  else bindCare(appRoot, handlers);

  if (!state.onboarded) {
    const obCtx = {
      state,
      step: ui.onboardingStep,
      setStep: (s) => { ui.onboardingStep = Math.max(0, Math.min(3, s)); render(); },
      updatePrefs,
      completeOnboarding: (useSample) => {
        if (!useSample && state.isSampleData) {
          const prefs = state.preferences;
          state = createInitialState({ withSample: false, onboarded: true });
          state.preferences = prefs;
        } else {
          state.onboarded = true;
        }
        persist();
        render();
        showToast(
          state.preferences.language === 'hindi'
            ? 'स्वागत है! आराम से शुरू करते हैं। 🌿'
            : state.preferences.language === 'english'
            ? 'Welcome! Taking things gently from here. 🌿'
            : 'Swagat hai! Aaram se shuru karte hain. 🌿'
        );
      }
    };
    obRoot.innerHTML = renderOnboarding(obCtx);
    bindOnboarding(obRoot, obCtx);
  } else {
    obRoot.innerHTML = '';
  }

  initScrollAnimations();
  handleScrollEffects();
}

// Register offline service worker (graceful if served over http/https)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Initial render
render();
