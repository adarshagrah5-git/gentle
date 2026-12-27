// Gentle — Home / Today View
import { getDay, getDayTotals, todayKey, formatMinutes } from '../state.js';
import {
  CORE_PROMISE,
  UI_COPY,
  CATEGORY_LABELS,
  PERSONALITY_LABELS,
  LITTLE_MOMENTS,
  t
} from '../messages.js';
import { getCompanionPresence } from '../engines.js';
import { speakGentle } from '../audio.js';

function getTimeBucket() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 21) return 'evening';
  return 'night';
}

export function renderHome(state) {
  const prefs = state.preferences;
  const lang = prefs.language || 'hinglish';
  const day = getDay(state, todayKey(0));
  const totals = getDayTotals(day);
  const presence = getCompanionPresence(state);
  const bucket = getTimeBucket();
  const greetingBase = t(UI_COPY.greetings[bucket], lang);
  const displayName = (prefs.name || '').trim();
  const greetingLine = displayName ? `${greetingBase}, ${displayName}` : greetingBase;

  const screenPct = Math.min(100, Math.round((totals.totalMins / Math.max(1, prefs.dailyScreenGoalMins)) * 100));
  const focusPct = Math.min(100, Math.round((totals.focusMinutes / Math.max(1, prefs.dailyFocusGoalMins)) * 100));
  const waterPct = Math.min(100, Math.round((totals.water / Math.max(1, prefs.dailyWaterGoal)) * 100));

  const focusGoalMet = totals.focusMinutes >= prefs.dailyFocusGoalMins;

  // Active Gentle Whisper card
  const rem = state.activeReminder;
  let whisperHtml = '';
  if (rem) {
    const catMeta = CATEGORY_LABELS[rem.category] || CATEGORY_LABELS.contextual;
    const pMeta = PERSONALITY_LABELS[rem.personality] || PERSONALITY_LABELS.affectionate_mother;
    const act = rem.suggestedActivity ? LITTLE_MOMENTS.find((m) => m.id === rem.suggestedActivity) : null;
    const cardMod = rem.category === 'celebration' ? 'celebration' : rem.category === 'playful' ? 'playful' : '';

    whisperHtml = `
      <section class="whisper-card ${cardMod}" aria-label="Gentle reminder">
        <div class="row-between row-wrap">
          <div class="row-wrap">
            <span class="chip ${catMeta.chip}">${t(catMeta, lang)}</span>
            <span class="whisper-meta">${t(pMeta, lang)}</span>
          </div>
          <button type="button" class="btn-icon" data-speak-text="${rem.text.replace(/"/g, '&quot;')}" title="Listen softly" aria-label="Listen to reminder">🔊</button>
        </div>
        <p class="whisper-quote">“${rem.text}”</p>
        <div class="row-wrap">
          ${act ? `<button type="button" class="btn btn-sage btn-sm" data-rem-break="${act.id}">${act.emoji} ${t(act.title, lang)}</button>` : ''}
          <button type="button" class="btn btn-soft btn-sm" data-rem-helpful>👍 Helpful</button>
          <button type="button" class="btn btn-ghost btn-sm" data-rem-snooze>Snooze 30m</button>
          <button type="button" class="btn btn-ghost btn-sm" data-rem-dismiss>Not now</button>
        </div>
      </section>
    `;
  }

  // Celebration banner when focus goal met
  const celebrationHtml = focusGoalMet && !rem
    ? `
      <section class="whisper-card celebration">
        <div class="row-wrap">
          <span class="chip chip-sage">Small Win ✨</span>
          <span class="whisper-meta">${t(PERSONALITY_LABELS.proud_mother, lang)}</span>
        </div>
        <p class="whisper-quote">“${lang === 'hindi'
          ? 'वाह! आज आपने अपना फ़ोकस गोल पूरा कर लिया। छोटे कदम बहुत मायने रखते हैं। ❤️'
          : lang === 'english'
          ? 'Look at that — you reached your focus intention today. Small steps really count. ❤️'
          : 'Wah! Aaj tumne apna focus intention complete kar liya. Chhoti wins matter karti hain. ❤️'}”</p>
      </section>
    `
    : '';

  return `
    <div class="stack-lg">
      <!-- Hero Presence Card -->
      <section class="hero-card">
        <div class="hero-orb"></div>
        <div class="row-wrap" style="position:relative; margin-bottom:10px;">
          <span class="chip chip-clay">
            <span class="pulse-dot ${presence.state === 'quiet' ? 'quiet' : presence.state === 'warm' ? 'warm' : ''}" style="box-shadow:none;"></span>
            ${presence.title}
          </span>
          ${state.isSampleData ? `<span class="chip chip-gold">Sample week loaded</span>` : ''}
        </div>
        <h1 class="hero-greeting">${greetingLine} ${bucket === 'night' ? '🌙' : '☀️'}</h1>
        <p class="hero-promise">“${CORE_PROMISE[lang]}”</p>
        <div class="hero-footer">
          <span class="text-xs text-secondary">${presence.reason}</span>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary btn-sm" data-open-log>+ Log session</button>
            <button type="button" class="btn btn-soft btn-sm" data-nav="talk">Talk to Gentle</button>
          </div>
        </div>
      </section>

      ${whisperHtml}
      ${celebrationHtml}

      <!-- Today's Gentle Snapshot (weighted by daily check frequency) -->
      <section class="stack-sm reveal reveal-delay-1">
        <div class="row-between">
          <h2 style="font-size:1.28rem;">${lang === 'hindi' ? 'आज की झलक' : lang === 'english' ? "Today's gentle snapshot" : 'Aaj ki gentle snapshot'}</h2>
          <button type="button" class="text-sm" style="color:var(--clay); font-weight:600; white-space:nowrap;" data-nav="wellbeing">See weekly view →</button>
        </div>
        <div class="grid-weighted-home">
          <div class="stat-tile stat-primary">
            <div class="stat-label"><span>Screen time</span><span>📱</span></div>
            <div class="stat-value">${formatMinutes(totals.totalMins)}</div>
            <div class="stat-sub">Soft intention: ${formatMinutes(prefs.dailyScreenGoalMins)}</div>
            <div class="meter"><div class="meter-fill" style="width:${screenPct}%;"></div></div>
          </div>
          <div class="stat-tile stat-primary">
            <div class="stat-label"><span>Focus time</span><span>🎯</span></div>
            <div class="stat-value">${formatMinutes(totals.focusMinutes)}</div>
            <div class="stat-sub">${totals.focusSessions} session${totals.focusSessions === 1 ? '' : 's'} • Goal ${formatMinutes(prefs.dailyFocusGoalMins)}</div>
            <div class="meter"><div class="meter-fill sage" style="width:${focusPct}%;"></div></div>
          </div>
          <div class="stat-tile">
            <div class="stat-label"><span>Breaks</span><span>🌿</span></div>
            <div class="stat-value">${totals.breaksCount}</div>
            <div class="stat-sub">Every pause counts</div>
            <div class="meter"><div class="meter-fill gold" style="width:${Math.min(100, totals.breaksCount * 25)}%;"></div></div>
          </div>
          <div class="stat-tile">
            <div class="stat-label">
              <span>Water</span>
              <button type="button" class="chip chip-sky" style="padding:3px 9px; cursor:pointer;" data-quick-water>+1</button>
            </div>
            <div class="stat-value">${totals.water}<span class="text-sm text-muted"> / ${prefs.dailyWaterGoal}</span></div>
            <div class="stat-sub">${totals.steps.toLocaleString()} steps</div>
            <div class="meter"><div class="meter-fill sky" style="width:${waterPct}%;"></div></div>
          </div>
        </div>
      </section>

      <!-- Quick Care Actions (high-frequency daily taps) -->
      <section class="stack-sm reveal reveal-delay-2">
        <h2 style="font-size:1.22rem;">${lang === 'hindi' ? 'अभी क्या करें?' : lang === 'english' ? 'Gentle shortcuts' : 'Chhote care shortcuts'}</h2>
        <div class="grid-4">
          <button type="button" class="quick-action" data-nav="wellbeing" data-focus-jump="1">
            <div class="quick-icon" style="background:var(--sage-soft);">⏱️</div>
            <div>
              <div class="quick-title">Focus timer</div>
              <div class="quick-desc">Calm, quiet block</div>
            </div>
          </button>
          <button type="button" class="quick-action" data-start-moment="breathe">
            <div class="quick-icon" style="background:var(--sky-soft);">🌬️</div>
            <div>
              <div class="quick-title">1-min breathe</div>
              <div class="quick-desc">Soft mental reset</div>
            </div>
          </button>
          <button type="button" class="quick-action" data-trigger-checkin="1">
            <div class="quick-icon" style="background:var(--marigold-soft);">💌</div>
            <div>
              <div class="quick-title">Ask for care</div>
              <div class="quick-desc">Test a gentle nudge</div>
            </div>
          </button>
          <button type="button" class="quick-action" data-toggle-busy="1">
            <div class="quick-icon" style="background:var(--clay-soft);">${prefs.busyMode ? '🔕' : '🤍'}</div>
            <div>
              <div class="quick-title">${prefs.busyMode ? 'Resume care' : "I'm busy now"}</div>
              <div class="quick-desc">${prefs.busyMode ? 'Quiet mode is ON' : 'Keep Gentle silent'}</div>
            </div>
          </button>
        </div>
      </section>

      <!-- Compact Optional Mood Check-in (lower frequency — sleek horizontal strip) -->
      <section class="card mood-strip reveal reveal-delay-3">
        <div>
          <h3 style="font-size:0.98rem;">${lang === 'hindi' ? 'आज कैसा लग रहा है?' : lang === 'english' ? 'How is today feeling?' : 'Aaj kaisa feel ho raha hai?'}</h3>
          <p class="text-xs text-muted">Optional check-in ${day.mood ? '• Saved ✓' : ''}</p>
        </div>
        <div class="mood-row">
          ${UI_COPY.moods.map((m) => `
            <button type="button" class="mood-btn ${day.mood === m.id ? 'active' : ''}" data-mood="${m.id}">
              <span>${m.emoji}</span>
              <span>${t(m.label, lang)}</span>
            </button>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

export function bindHome(root, handlers) {
  root.querySelectorAll('[data-mood]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.setMood(btn.dataset.mood));
  });
  root.querySelectorAll('[data-quick-water]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.addWater(1));
  });
  root.querySelectorAll('[data-open-log]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.openLogSessionModal());
  });
  root.querySelectorAll('[data-start-moment]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.openMoment(btn.dataset.startMoment, false));
  });
  root.querySelectorAll('[data-trigger-checkin]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.triggerContextualPreview());
  });
  root.querySelectorAll('[data-toggle-busy]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.toggleBusyMode());
  });
  root.querySelectorAll('[data-rem-break]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.handleReminderAction('break_started', btn.dataset.remBreak));
  });
  root.querySelectorAll('[data-rem-helpful]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.handleReminderAction('helpful'));
  });
  root.querySelectorAll('[data-rem-snooze]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.handleReminderAction('snoozed'));
  });
  root.querySelectorAll('[data-rem-dismiss]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.handleReminderAction('dismissed'));
  });
  root.querySelectorAll('[data-speak-text]').forEach((btn) => {
    btn.addEventListener('click', () => speakGentle(btn.dataset.speakText, handlers.getPrefs(), { force: true }));
  });
}
