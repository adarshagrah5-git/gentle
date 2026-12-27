// Gentle — Module D: Your Wellbeing Dashboard + Focus Timer + Weekly Summary
import { getDay, getDayTotals, todayKey, formatMinutes } from '../state.js';
import { generateWeeklySummary, computeWellbeingMetrics } from '../engines.js';
import { renderWeeklyChartSvg, renderProgressRing } from '../charts.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function renderWellbeing(state, ui) {
  const lang = state.preferences.language || 'hinglish';
  const today = getDay(state, todayKey(0));
  const totals = getDayTotals(today);
  const metrics = computeWellbeingMetrics(state);
  const summary = generateWeeklySummary(state);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekData = [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
    const key = todayKey(offset);
    const d = new Date(key + 'T12:00:00');
    return {
      key,
      label: offset === 0 ? 'Today' : dayNames[d.getDay()],
      totals: getDayTotals(getDay(state, key))
    };
  });

  const selIdx = Math.min(6, Math.max(0, ui.selectedDayIdx ?? 6));
  const selDay = weekData[selIdx];

  // Focus timer state
  const f = ui.focus;
  const fProgress = f.totalSec > 0 ? (f.totalSec - f.remainingSec) / f.totalSec : 0;

  // Most-used apps today (horizontal calm bars)
  const maxApp = Math.max(30, ...(totals.appsSorted.map((a) => a.minutes)));
  const appsHtml = totals.appsSorted.length
    ? totals.appsSorted.slice(0, 6).map((a) => {
        const pct = Math.min(100, Math.round((a.minutes / maxApp) * 100));
        const fillClass = a.category === 'work' ? 'sage' : a.category === 'communication' ? 'sky' : '';
        const catLabel = a.category === 'work' ? 'Work/Study' : a.category === 'communication' ? 'Messaging' : 'Leisure';
        return `
          <div class="usage-row">
            <div class="row-between text-sm">
              <span style="font-weight:600;">${a.appName} <span class="text-xs text-muted" style="font-weight:400;">• ${catLabel}</span></span>
              <span class="text-secondary">${formatMinutes(a.minutes)}</span>
            </div>
            <div class="meter"><div class="meter-fill ${fillClass}" style="width:${pct}%;"></div></div>
          </div>
        `;
      }).join('')
    : `<div class="empty-gentle">No sessions logged today yet. Tap “+ Log session” whenever you'd like to track gently.</div>`;

  // Recent breaks today
  const breaksListHtml = (today.breaks || []).length
    ? today.breaks.slice(-4).reverse().map((b) => `
        <div class="row-between text-sm" style="padding:7px 0; border-bottom:1px solid var(--border);">
          <span>🌿 ${b.title || b.activityId} ${b.fromReminder ? `<span class="chip chip-sage" style="font-size:0.68rem;">From reminder</span>` : ''}</span>
          <span class="text-xs text-muted">${b.minutes || 1}m</span>
        </div>
      `).join('')
    : `<div class="text-sm text-muted">No breaks logged yet today — even 30 seconds counts.</div>`;

  return `
    <div class="stack-lg">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">Module D • Your Wellbeing</div>
          <h1 class="page-title">${lang === 'hindi' ? 'सुकून भरा हिसाब' : lang === 'english' ? 'Your wellbeing' : 'Aapka wellbeing'}</h1>
          <p class="page-subtitle">Simple patterns, small achievements, and calm tracking — without overwhelming scores or guilt.</p>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-soft btn-sm" data-edit-steps>Steps: ${totals.steps.toLocaleString()}</button>
          <button type="button" class="btn btn-primary btn-sm" data-open-log>+ Log session</button>
        </div>
      </div>

      <!-- Weekly Gentle Summary (compact strip) -->
      <section class="whisper-card celebration card-compact reveal">
        <div class="row-between row-wrap">
          <span class="chip chip-sage">Weekly Reflection</span>
          <span class="text-xs text-muted">Local summary • Updated live</span>
        </div>
        <p class="whisper-quote" style="font-size:1.02rem; margin:8px 0 0;">${summary}</p>
      </section>

      <!-- Focus Timer + Weekly Pattern Weighted Grid (most-used sections larger) -->
      <div class="grid-weighted-wellbeing reveal reveal-delay-1">
        <!-- Weekly Pattern Chart -->
        <section class="card stack-sm" style="grid-column: span 1;">
          <div class="row-between row-wrap">
            <div>
              <h2 style="font-size:1.18rem;">Weekly pattern</h2>
              <p class="text-xs text-muted mt-1">Tap any day to inspect • Gold dot = breaks taken</p>
            </div>
            <div class="row-wrap text-xs text-muted">
              <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--clay);"></span> Leisure</span>
              <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--sky);"></span> Comm</span>
              <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--sage);"></span> Work</span>
            </div>
          </div>
          <div class="chart-wrap mt-1">
            ${renderWeeklyChartSvg(weekData, selIdx)}
          </div>
          <div class="day-detail">
            <div>
              <strong>${selDay.label}</strong>
              <span class="text-muted"> • ${formatMinutes(selDay.totals.totalMins)} total</span>
            </div>
            <div class="row-wrap text-xs">
              <span class="chip chip-clay">Leisure ${formatMinutes(selDay.totals.leisureMins)}</span>
              <span class="chip chip-sage">Focus ${formatMinutes(selDay.totals.focusMinutes)}</span>
              <span class="chip chip-gold">${selDay.totals.breaksCount} breaks</span>
            </div>
          </div>
        </section>

        <!-- Basic Gentle Focus Timer -->
        <section class="card stack-sm" id="focus-timer-card">
          <div class="row-between">
            <div>
              <h2 style="font-size:1.18rem;">Gentle focus timer</h2>
              <p class="text-xs text-muted mt-1">Quiet &amp; respectful while running</p>
            </div>
            <span class="chip ${f.running ? 'chip-sage' : 'chip-clay'}">${f.running ? 'Focusing' : 'Ready'}</span>
          </div>
          <div class="focus-wrap">
            <div class="ring-box">
              ${renderProgressRing(fProgress, 'var(--sage)')}
              <div class="ring-center">
                <div class="ring-time" id="focus-clock">${formatClock(f.remainingSec)}</div>
                <div class="ring-label">${f.running ? 'Stay soft & steady' : `${Math.round(f.totalSec / 60)} min block`}</div>
              </div>
            </div>
            <div class="row-wrap" style="justify-content:center;">
              ${[15, 25, 45].map((m) => `
                <button type="button" class="select-pill btn-sm ${Math.round(f.totalSec / 60) === m ? 'selected' : ''}" data-focus-preset="${m}" ${f.running ? 'disabled' : ''}>${m}m</button>
              `).join('')}
            </div>
            <div class="row-wrap" style="justify-content:center;">
              <button type="button" class="btn ${f.running ? 'btn-soft' : 'btn-sage'}" data-focus-toggle>${f.running ? 'Pause' : f.remainingSec < f.totalSec ? 'Resume' : 'Start focus'}</button>
              ${f.remainingSec < f.totalSec ? `<button type="button" class="btn btn-primary btn-sm" data-focus-finish>Finish early ✓</button>` : ''}
              <button type="button" class="btn btn-ghost btn-sm" data-focus-reset>Reset</button>
            </div>
          </div>
        </section>
      </div>

      <!-- Most-Used Apps + Breaks Today -->
      <div class="grid-2 reveal reveal-delay-2">
        <section class="card stack-sm">
          <div class="row-between">
            <h2 style="font-size:1.15rem;">Today's apps</h2>
            <span class="text-xs text-muted">${formatMinutes(totals.totalMins)} logged</span>
          </div>
          ${appsHtml}
        </section>

        <section class="card stack-sm">
          <div class="row-between">
            <h2 style="font-size:1.15rem;">Breaks &amp; hydration</h2>
            <button type="button" class="btn btn-soft btn-sm" data-nav="moments">Take a moment</button>
          </div>
          <div class="row-between card-soft" style="padding:12px 14px;">
            <div>
              <div style="font-weight:600; font-size:0.9rem;">💧 Water today</div>
              <div class="text-xs text-muted">${totals.water} of ${state.preferences.dailyWaterGoal} glasses</div>
            </div>
            <div class="row">
              <button type="button" class="btn btn-ghost btn-sm" data-water-delta="-1">−</button>
              <button type="button" class="btn btn-sage btn-sm" data-water-delta="1">+1 glass</button>
            </div>
          </div>
          <div class="mt-1">${breaksListHtml}</div>
        </section>
      </div>

      <!-- Gentle Growth Signals (PRD Section 10 Success Metrics — compact row) -->
      <section class="card card-compact stack-sm reveal reveal-delay-3">
        <div>
          <h2 style="font-size:1.15rem;">Small achievements &amp; healthy signals</h2>
          <p class="text-xs text-muted mt-1">We measure healthier rhythms — never time spent inside Gentle.</p>
        </div>
        <div class="grid-4 mt-1">
          <div class="card-soft">
            <div class="text-xs text-muted">Helpful reminders</div>
            <div class="stat-value" style="font-size:1.45rem; color:var(--sage-deep);">${metrics.helpfulRate}%</div>
            <div class="text-xs text-secondary">Marked warm or useful</div>
          </div>
          <div class="card-soft">
            <div class="text-xs text-muted">Breaks from nudges</div>
            <div class="stat-value" style="font-size:1.45rem; color:var(--clay);">${metrics.breakFromReminder}</div>
            <div class="text-xs text-secondary">Voluntarily started</div>
          </div>
          <div class="card-soft">
            <div class="text-xs text-muted">Long scroll trend</div>
            <div class="stat-value" style="font-size:1.45rem; color:var(--marigold);">${metrics.scrollReductionPct >= 0 ? `−${metrics.scrollReductionPct}%` : `+${Math.abs(metrics.scrollReductionPct)}%`}</div>
            <div class="text-xs text-secondary">vs start of week</div>
          </div>
          <div class="card-soft">
            <div class="text-xs text-muted">Gentle break streak</div>
            <div class="stat-value" style="font-size:1.45rem; color:var(--sky);">${metrics.breakStreak}d</div>
            <div class="text-xs text-secondary">No pressure if missed</div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function bindWellbeing(root, handlers) {
  root.querySelectorAll('[data-day-idx]').forEach((g) => {
    const pick = () => handlers.selectDay(Number(g.dataset.dayIdx));
    g.addEventListener('click', pick);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
  });

  root.querySelectorAll('[data-focus-preset]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.setFocusPreset(Number(btn.dataset.focusPreset)));
  });
  const toggleBtn = root.querySelector('[data-focus-toggle]');
  if (toggleBtn) toggleBtn.addEventListener('click', () => handlers.toggleFocus());
  const finishBtn = root.querySelector('[data-focus-finish]');
  if (finishBtn) finishBtn.addEventListener('click', () => handlers.finishFocusEarly());
  const resetBtn = root.querySelector('[data-focus-reset]');
  if (resetBtn) resetBtn.addEventListener('click', () => handlers.resetFocus());

  root.querySelectorAll('[data-open-log]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.openLogSessionModal());
  });
  root.querySelectorAll('[data-edit-steps]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.openStepsModal());
  });
  root.querySelectorAll('[data-water-delta]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.addWater(Number(btn.dataset.waterDelta)));
  });
}
