// Gentle — Module F: Care Preferences + Awareness Lab Simulator + Privacy & Android Readiness
import { CATEGORY_LABELS, PERSONALITY_LABELS, t } from '../messages.js';
import { SIMULATOR_SCENARIOS, evaluateAwareness } from '../engines.js';
import { speakGentle } from '../audio.js';

export function renderCare(state, ui) {
  const prefs = state.preferences;
  const lang = prefs.language || 'hinglish';
  const tab = ui.careTab || 'preferences'; // 'preferences' | 'awareness' | 'privacy'

  const tabsHtml = `
    <div class="seg-tabs" role="tablist">
      <button type="button" class="seg-tab ${tab === 'preferences' ? 'active' : ''}" data-care-tab="preferences">Preferences</button>
      <button type="button" class="seg-tab ${tab === 'awareness' ? 'active' : ''}" data-care-tab="awareness">Awareness Lab</button>
      <button type="button" class="seg-tab ${tab === 'privacy' ? 'active' : ''}" data-care-tab="privacy">Privacy &amp; Android</button>
    </div>
  `;

  let bodyHtml = '';

  if (tab === 'preferences') {
    const appsHtml = (state.apps || []).map((a) => `
      <div class="pref-row">
        <div class="row">
          <span style="font-size:1.25rem;">${a.icon || '📱'}</span>
          <div>
            <div class="pref-title">${a.name}</div>
            <div class="pref-desc">${a.category === 'work' ? 'Work / Study — avoided by default' : a.category === 'communication' ? 'Messaging — respected by default' : 'Leisure / Social'}</div>
          </div>
        </div>
        <label class="toggle">
          <input type="checkbox" data-app-toggle="${a.id}" ${a.selectedForAwareness ? 'checked' : ''} />
          <span class="toggle-track"></span>
        </label>
      </div>
    `).join('');

    bodyHtml = `
      <div class="grid-weighted-care reveal">
        <!-- Language, Personality & Theme -->
        <section class="card stack-sm">
          <h2 style="font-size:1.18rem;">Language, voice &amp; tone</h2>

          <div class="field mt-1">
            <label>Language</label>
            <div class="row-wrap">
              ${[
                { id: 'hinglish', label: 'Hinglish' },
                { id: 'hindi', label: 'हिन्दी' },
                { id: 'english', label: 'English' }
              ].map((l) => `<button type="button" class="select-pill btn-sm ${lang === l.id ? 'selected' : ''}" data-pref-lang="${l.id}">${l.label}</button>`).join('')}
            </div>
          </div>

          <div class="field mt-1">
            <label for="pref-name">Your name (optional)</label>
            <input id="pref-name" class="input" type="text" maxlength="28" value="${(prefs.name || '').replace(/"/g, '&quot;')}" placeholder="How should Gentle address you?" />
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-title">Occasional “beta”</div>
              <div class="pref-desc">Softly sprinkled — never every message</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="pref-beta" ${prefs.allowBeta ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>

          <div class="field mt-1">
            <label>Voice playback mode</label>
            <div class="row-wrap">
              ${[
                { id: 'silent', label: 'Silent (text only)' },
                { id: 'soft', label: 'Soft voice' },
                { id: 'interactive', label: 'Interactive' }
              ].map((v) => `<button type="button" class="select-pill btn-sm ${prefs.voiceMode === v.id ? 'selected' : ''}" data-pref-voice="${v.id}">${v.label}</button>`).join('')}
            </div>
            <button type="button" class="btn btn-soft btn-sm mt-1" id="preview-voice-btn" style="align-self:flex-start;">🔊 Preview Gentle's voice</button>
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-title">Warm Evening (Dark) theme</div>
              <div class="pref-desc">Soft sepia night mode for resting eyes</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="pref-theme" ${prefs.theme === 'dark' ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>
        </section>

        <!-- Reminders & Quiet Hours -->
        <section class="card stack-sm">
          <h2 style="font-size:1.18rem;">Reminders &amp; quiet hours</h2>

          <div class="field mt-1">
            <label>Notification intensity</label>
            <div class="row-wrap">
              ${[
                { id: 'minimal', label: 'Minimal' },
                { id: 'balanced', label: 'Balanced' },
                { id: 'warm', label: 'Warm' }
              ].map((i) => `<button type="button" class="select-pill btn-sm ${prefs.intensity === i.id ? 'selected' : ''}" data-pref-intensity="${i.id}">${i.label}</button>`).join('')}
            </div>
          </div>

          <div class="grid-2 mt-1">
            <div class="field">
              <label for="pref-max-ctx">Max contextual / day</label>
              <select id="pref-max-ctx" class="select">
                ${[0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${prefs.maxContextualPerDay === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="pref-max-spon">Max spontaneous / day</label>
              <select id="pref-max-spon" class="select">
                ${[0, 1, 2].map((n) => `<option value="${n}" ${prefs.maxSpontaneousPerDay === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="field mt-1">
            <label>Minimum gap between reminders: <span style="color:var(--clay);">${prefs.minGapHours}h</span></label>
            <input id="pref-gap" class="range-input" type="range" min="1" max="6" step="1" value="${prefs.minGapHours}" />
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-title">Quiet hours</div>
              <div class="pref-desc">No ordinary proactive reminders</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="pref-quiet-on" ${prefs.quietHoursEnabled ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="pref-qstart">Start</label>
              <input id="pref-qstart" class="input" type="time" value="${prefs.quietStart}" />
            </div>
            <div class="field">
              <label for="pref-qend">End</label>
              <input id="pref-qend" class="input" type="time" value="${prefs.quietEnd}" />
            </div>
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-title">Spontaneous check-ins</div>
              <div class="pref-desc">Occasional “paani piya?” or warm hellos</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="pref-spon-on" ${prefs.spontaneousEnabled ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-title">Busy mode (quiet companion)</div>
              <div class="pref-desc">Pause all proactive nudges immediately</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="pref-busy" ${prefs.busyMode ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>
        </section>
      </div>

      <!-- Notification Categories + Goals -->
      <div class="grid-2 reveal reveal-delay-1">
        <section class="card stack-sm">
          <h2 style="font-size:1.15rem;">Notification categories</h2>
          <p class="text-xs text-muted">Choose which gentle nudges you enjoy.</p>
          ${Object.keys(CATEGORY_LABELS).map((catId) => `
            <div class="pref-row">
              <div class="pref-title">${t(CATEGORY_LABELS[catId], lang)}</div>
              <label class="toggle">
                <input type="checkbox" data-cat-toggle="${catId}" ${prefs.categories[catId] ? 'checked' : ''} />
                <span class="toggle-track"></span>
              </label>
            </div>
          `).join('')}
        </section>

        <section class="card stack-sm">
          <h2 style="font-size:1.15rem;">Apps for gentle awareness</h2>
          <p class="text-xs text-muted">Work/study &amp; messaging apps stay untouched unless you choose otherwise.</p>
          ${appsHtml}
        </section>
      </div>

      <!-- Soft Intentions -->
      <section class="card card-compact reveal reveal-delay-2">
        <h2 style="font-size:1.15rem;">Daily soft intentions</h2>
        <p class="text-xs text-muted mt-1">Never strict limits — just a friendly compass.</p>
        <div class="grid-3 mt-2">
          <div class="field">
            <label>Screen time: <span style="color:var(--clay);">${Math.floor(prefs.dailyScreenGoalMins / 60)}h ${prefs.dailyScreenGoalMins % 60}m</span></label>
            <input id="pref-goal-screen" class="range-input" type="range" min="90" max="420" step="15" value="${prefs.dailyScreenGoalMins}" />
          </div>
          <div class="field">
            <label>Focus time: <span style="color:var(--sage-deep);">${prefs.dailyFocusGoalMins}m</span></label>
            <input id="pref-goal-focus" class="range-input" type="range" min="15" max="180" step="5" value="${prefs.dailyFocusGoalMins}" />
          </div>
          <div class="field">
            <label>Water glasses: <span style="color:var(--sky);">${prefs.dailyWaterGoal}</span></label>
            <input id="pref-goal-water" class="range-input" type="range" min="4" max="14" step="1" value="${prefs.dailyWaterGoal}" />
          </div>
        </div>
      </section>
    `;
  } else if (tab === 'awareness') {
    const selectedScenarioId = ui.simScenarioId || 'doomscroll';
    const scenario = SIMULATOR_SCENARIOS.find((s) => s.id === selectedScenarioId) || SIMULATOR_SCENARIOS[0];
    const evalRes = ui.simResult || evaluateAwareness(state, { ...scenario.signal, ignoreCooldownsForPreview: true });
    const pMeta = PERSONALITY_LABELS[evalRes.personality] || PERSONALITY_LABELS.quiet_companion;

    const historyHtml = (state.reminderHistory || []).slice(0, 6).map((r) => {
      const cat = CATEGORY_LABELS[r.category] || CATEGORY_LABELS.contextual;
      return `
        <div class="row-between" style="padding:10px 0; border-bottom:1px solid var(--border); gap:12px; flex-wrap:wrap;">
          <div style="flex:1; min-width:200px;">
            <div class="row-wrap">
              <span class="chip ${cat.chip}" style="font-size:0.7rem;">${t(cat, lang)}</span>
              <span class="text-xs text-muted">${r.templateId} • ${new Date(r.timestamp).toLocaleDateString()}</span>
            </div>
            <div class="text-sm mt-1">“${r.text}”</div>
          </div>
          <span class="chip ${r.status === 'dismissed' ? 'chip-rose' : r.status === 'break_started' || r.status === 'helpful' ? 'chip-sage' : ''}" style="font-size:0.7rem;">
            ${r.status || 'pending'}
          </span>
        </div>
      `;
    }).join('') || `<div class="text-sm text-muted">No reminders sent yet.</div>`;

    bodyHtml = `
      <section class="card stack-md">
        <div>
          <span class="chip chip-gold">Modules A &amp; B • Transparent Decision Engine</span>
          <h2 style="font-size:1.3rem; margin-top:8px;">Test Gentle's Awareness</h2>
          <p class="text-sm text-secondary mt-1">
            Because web browsers cannot access Android <code>UsageStatsManager</code>, pick any realistic usage scenario below to see how Gentle's <strong>local decision engine</strong> evaluates signals, enforces quiet rules, and picks a non-repeating message.
          </p>
        </div>

        <div class="grid-3">
          ${SIMULATOR_SCENARIOS.map((s) => `
            <button type="button" class="quick-action" data-sim-pick="${s.id}" style="border-color:${s.id === selectedScenarioId ? 'var(--clay)' : 'var(--border)'}; background:${s.id === selectedScenarioId ? 'var(--clay-soft)' : 'var(--surface)'};">
              <div>
                <div class="quick-title">${s.title}</div>
                <div class="quick-desc">${s.desc}</div>
              </div>
            </button>
          `).join('')}
        </div>

        <div class="sim-result">
          <div class="row-between row-wrap">
            <div class="row-wrap">
              <span class="chip ${evalRes.shouldNotify ? 'chip-sage' : 'chip-sky'}">
                ${evalRes.shouldNotify ? '✓ Gentle Invitation Ready' : '🔕 Stay Silent'}
              </span>
              <span class="chip">${t(pMeta, lang)}</span>
              <span class="text-xs text-muted">Confidence: <strong>${Math.round(evalRes.confidence * 100)}%</strong></span>
            </div>
            ${evalRes.shouldNotify && evalRes.message
              ? `<button type="button" class="btn btn-primary btn-sm" id="sim-fire-btn">Deliver reminder live →</button>`
              : ''}
          </div>

          <div class="rule-list">
            ${evalRes.rules.map((r) => `
              <div class="rule-item">
                <span>${r.pass ? '🟢' : '⚪'}</span>
                <span>${r.label}</span>
              </div>
            `).join('')}
          </div>

          ${evalRes.message ? `
            <div class="card" style="padding:14px 16px;">
              <div class="text-xs text-muted">Selected from Controlled Message Library • Template <code>${evalRes.message.templateId}</code> ${evalRes.message.duplicateAvoided ? '• Duplicate avoided ✓' : ''}</div>
              <p class="font-display mt-1" style="font-size:1.12rem;">“${evalRes.message.text}”</p>
            </div>
          ` : `<div class="text-sm text-secondary"><em>${evalRes.reason}</em></div>`}
        </div>
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <h2 style="font-size:1.15rem;">Recent reminder history &amp; dismissal learning</h2>
          <span class="chip">${state.consecutiveDismissals || 0} consecutive dismissals</span>
        </div>
        <p class="text-xs text-muted">Gentle uses this local history to avoid repeating the same lines and to back off automatically when you dismiss reminders.</p>
        ${historyHtml}
      </section>
    `;
  } else {
    const dayCount = Object.keys(state.days || {}).length;
    const sessionCount = Object.values(state.days || {}).reduce((s, d) => s + (d.sessions?.length || 0), 0);
    const chatCount = (state.chats || []).length;

    bodyHtml = `
      <div class="grid-weighted-care reveal">
        <!-- Privacy & Data Controls (FR-12) -->
        <section class="card stack-sm">
          <h2 style="font-size:1.18rem;">Your local data</h2>
          <p class="text-sm text-secondary">Gentle is privacy-by-default. All records live strictly inside this device's <code>localStorage</code>.</p>
          <div class="grid-3 mt-1">
            <div class="card-soft" style="padding:12px;">
              <div class="text-xs text-muted">Days</div>
              <div class="stat-value" style="font-size:1.35rem;">${dayCount}</div>
            </div>
            <div class="card-soft" style="padding:12px;">
              <div class="text-xs text-muted">Sessions</div>
              <div class="stat-value" style="font-size:1.35rem;">${sessionCount}</div>
            </div>
            <div class="card-soft" style="padding:12px;">
              <div class="text-xs text-muted">Chats</div>
              <div class="stat-value" style="font-size:1.35rem;">${chatCount}</div>
            </div>
          </div>
          <div class="row-wrap mt-2">
            <button type="button" class="btn btn-soft btn-sm" id="export-data-btn">Download JSON</button>
            <button type="button" class="btn btn-ghost btn-sm" id="replay-ob-btn">Replay onboarding</button>
          </div>
          <div class="row-wrap mt-1">
            <button type="button" class="btn btn-ghost btn-sm" id="reset-sample-btn">Reset to sample week</button>
            <button type="button" class="btn btn-danger-soft btn-sm" id="delete-all-btn">Delete all my data</button>
          </div>
        </section>

        <!-- Android Strategy & Constraints -->
        <section class="card stack-sm">
          <h2 style="font-size:1.18rem;">Web first → Android roadmap</h2>
          <p class="text-sm text-secondary">Clear permission transparency for the upcoming Android build:</p>
          <div class="card-soft stack-sm text-sm mt-1">
            <div class="row-between">
              <span><strong>Usage Access</strong> (<code>UsageStatsManager</code>)</span>
              <span class="chip">Optional on Android</span>
            </div>
            <div class="row-between">
              <span><strong>Health Connect</strong> (steps/activity)</span>
              <span class="chip">Optional on Android</span>
            </div>
            <div class="row-between">
              <span><strong>Browser Notifications</strong></span>
              <button type="button" class="btn btn-soft btn-sm" id="req-notif-btn">
                ${typeof Notification !== 'undefined' && Notification.permission === 'granted' ? 'Enabled ✓' : 'Enable optional'}
              </button>
            </div>
          </div>
          <div class="text-xs text-muted mt-1" style="line-height:1.55;">
            <strong>What Gentle will never do:</strong> no app blocking, no accessibility-service hacks, no continuous background gyroscope monitoring, no selling behavioral data, and no raw app history sent to cloud AI by default.
          </div>
        </section>
      </div>
    `;
  }

  return `
    <div class="stack-lg">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">Module F • Care Preferences</div>
          <h1 class="page-title">${lang === 'hindi' ? 'अपनी पसंद से सँवारें' : lang === 'english' ? 'Care preferences' : 'Care preferences'}</h1>
          <p class="page-subtitle">You are always in control — language, voice, frequency, quiet hours, awareness apps, and privacy.</p>
        </div>
      </div>

      ${tabsHtml}
      ${bodyHtml}
    </div>
  `;
}

export function bindCare(root, handlers) {
  root.querySelectorAll('[data-care-tab]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.setCareTab(btn.dataset.careTab));
  });

  // Preferences
  root.querySelectorAll('[data-pref-lang]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.updatePrefs({ language: btn.dataset.prefLang }, true));
  });
  root.querySelectorAll('[data-pref-voice]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.updatePrefs({ voiceMode: btn.dataset.prefVoice }, true));
  });
  root.querySelectorAll('[data-pref-intensity]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.updatePrefs({ intensity: btn.dataset.prefIntensity }, true));
  });

  const nameEl = root.querySelector('#pref-name');
  if (nameEl) nameEl.addEventListener('input', () => handlers.updatePrefs({ name: nameEl.value }, false));

  const betaEl = root.querySelector('#pref-beta');
  if (betaEl) betaEl.addEventListener('change', () => handlers.updatePrefs({ allowBeta: betaEl.checked }, false));

  const themeEl = root.querySelector('#pref-theme');
  if (themeEl) themeEl.addEventListener('change', () => handlers.updatePrefs({ theme: themeEl.checked ? 'dark' : 'light' }, true));

  const maxCtx = root.querySelector('#pref-max-ctx');
  if (maxCtx) maxCtx.addEventListener('change', () => handlers.updatePrefs({ maxContextualPerDay: Number(maxCtx.value) }, false));

  const maxSpon = root.querySelector('#pref-max-spon');
  if (maxSpon) maxSpon.addEventListener('change', () => handlers.updatePrefs({ maxSpontaneousPerDay: Number(maxSpon.value) }, false));

  const gapEl = root.querySelector('#pref-gap');
  if (gapEl) {
    gapEl.addEventListener('input', () => {
      const val = Number(gapEl.value);
      handlers.updatePrefs({ minGapHours: val }, false);
      const span = gapEl.previousElementSibling.querySelector('span');
      if (span) span.textContent = `${val}h`;
    });
  }

  const quietOn = root.querySelector('#pref-quiet-on');
  if (quietOn) quietOn.addEventListener('change', () => handlers.updatePrefs({ quietHoursEnabled: quietOn.checked }, true));

  const qs = root.querySelector('#pref-qstart');
  if (qs) qs.addEventListener('change', () => handlers.updatePrefs({ quietStart: qs.value }, true));

  const qe = root.querySelector('#pref-qend');
  if (qe) qe.addEventListener('change', () => handlers.updatePrefs({ quietEnd: qe.value }, true));

  const sponOn = root.querySelector('#pref-spon-on');
  if (sponOn) sponOn.addEventListener('change', () => handlers.updatePrefs({ spontaneousEnabled: sponOn.checked }, false));

  const busyEl = root.querySelector('#pref-busy');
  if (busyEl) busyEl.addEventListener('change', () => handlers.updatePrefs({ busyMode: busyEl.checked }, true));

  root.querySelectorAll('[data-cat-toggle]').forEach((el) => {
    el.addEventListener('change', () => handlers.toggleCategory(el.dataset.catToggle, el.checked));
  });

  root.querySelectorAll('[data-app-toggle]').forEach((el) => {
    el.addEventListener('change', () => handlers.toggleAppAwareness(el.dataset.appToggle, el.checked));
  });

  const gs = root.querySelector('#pref-goal-screen');
  if (gs) {
    gs.addEventListener('input', () => {
      const val = Number(gs.value);
      handlers.updatePrefs({ dailyScreenGoalMins: val }, false);
      const span = gs.previousElementSibling.querySelector('span');
      if (span) span.textContent = `${Math.floor(val / 60)}h ${val % 60}m`;
    });
  }
  const gf = root.querySelector('#pref-goal-focus');
  if (gf) {
    gf.addEventListener('input', () => {
      const val = Number(gf.value);
      handlers.updatePrefs({ dailyFocusGoalMins: val }, false);
      const span = gf.previousElementSibling.querySelector('span');
      if (span) span.textContent = `${val}m`;
    });
  }
  const gw = root.querySelector('#pref-goal-water');
  if (gw) {
    gw.addEventListener('input', () => {
      const val = Number(gw.value);
      handlers.updatePrefs({ dailyWaterGoal: val }, false);
      const span = gw.previousElementSibling.querySelector('span');
      if (span) span.textContent = `${val}`;
    });
  }

  const previewBtn = root.querySelector('#preview-voice-btn');
  if (previewBtn) {
    previewBtn.addEventListener('click', () => {
      const prefs = handlers.getPrefs();
      const sample = prefs.language === 'hindi'
        ? 'नमस्ते, मैं Gentle हूँ। बस थोड़ी देर आँखों को आराम दे दो न।'
        : prefs.language === 'english'
        ? 'Hi, I am Gentle. Just a tiny reminder to take care of yourself today.'
        : 'Namaste, main Gentle hoon. Bas do minute phone side mein rakh ke thoda rest kar lo na.';
      speakGentle(sample, prefs, { force: true });
    });
  }

  // Simulator
  root.querySelectorAll('[data-sim-pick]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.runSimScenario(btn.dataset.simPick));
  });
  const fireBtn = root.querySelector('#sim-fire-btn');
  if (fireBtn) fireBtn.addEventListener('click', () => handlers.fireSimReminder());

  // Privacy & Android
  const exportBtn = root.querySelector('#export-data-btn');
  if (exportBtn) exportBtn.addEventListener('click', () => handlers.exportData());
  const obBtn = root.querySelector('#replay-ob-btn');
  if (obBtn) obBtn.addEventListener('click', () => handlers.replayOnboarding());
  const resetBtn = root.querySelector('#reset-sample-btn');
  if (resetBtn) resetBtn.addEventListener('click', () => handlers.resetSampleData());
  const delBtn = root.querySelector('#delete-all-btn');
  if (delBtn) delBtn.addEventListener('click', () => handlers.deleteAllData());
  const notifBtn = root.querySelector('#req-notif-btn');
  if (notifBtn) notifBtn.addEventListener('click', () => handlers.requestBrowserNotif());
}
