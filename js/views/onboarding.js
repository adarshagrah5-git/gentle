// Gentle — Motherly Onboarding (4 unhurried steps)
import { CORE_PROMISE } from '../messages.js';

export function renderOnboarding(ctx) {
  const { state, step, setStep, updatePrefs, completeOnboarding } = ctx;
  const prefs = state.preferences;
  const lang = prefs.language || 'hinglish';

  const dots = [0, 1, 2, 3].map((i) => `<span class="step-dot ${i === step ? 'active' : ''}"></span>`).join('');

  let bodyHtml = '';
  if (step === 0) {
    bodyHtml = `
      <div class="stack-md" style="text-align:center; align-items:center;">
        <img src="./assets/icon.svg" alt="Gentle" style="width:74px; height:74px; border-radius:22px; box-shadow:var(--shadow-md);" />
        <div class="chip chip-clay">Digital Wellbeing Companion</div>
        <h1 style="font-size:2.1rem;">Namaste, main Gentle hoon.</h1>
        <p class="font-display" style="font-size:1.18rem; color:var(--clay-deep); max-width:34ch; line-height:1.45;">
          “${CORE_PROMISE[lang]}”
        </p>
        <p class="text-secondary text-sm" style="max-width:44ch;">
          No app blocking, no guilt trips, no noisy scores. Just a calm, caring presence inspired by motherly warmth — here when you need a tiny breather.
        </p>
        <div class="row-wrap" style="justify-content:center; margin-top:4px;">
          <span class="chip chip-sage">Care before control</span>
          <span class="chip chip-sage">Privacy by default</span>
          <span class="chip chip-sage">Progress without guilt</span>
        </div>
      </div>
    `;
  } else if (step === 1) {
    bodyHtml = `
      <div class="stack-md">
        <div>
          <div class="page-eyebrow">Step 2 of 4</div>
          <h2 style="font-size:1.6rem;">Kaise baat karein?</h2>
          <p class="text-secondary text-sm mt-1">Choose the language and warmth that feels most natural to you.</p>
        </div>

        <div class="field">
          <label>Preferred language</label>
          <div class="row-wrap">
            ${[
              { id: 'hinglish', label: 'Hinglish (Default)' },
              { id: 'hindi', label: 'हिन्दी (Hindi)' },
              { id: 'english', label: 'English' }
            ].map((l) => `<button type="button" class="select-pill ${lang === l.id ? 'selected' : ''}" data-ob-lang="${l.id}">${l.label}</button>`).join('')}
          </div>
        </div>

        <div class="field">
          <label for="ob-name">What should Gentle call you? (Optional)</label>
          <input id="ob-name" class="input" type="text" maxlength="28" placeholder="e.g. Aarav, Priya, Ananya..." value="${(prefs.name || '').replace(/"/g, '&quot;')}" />
        </div>

        <div class="pref-row" style="padding:10px 0 0; border-bottom:none;">
          <div>
            <div class="pref-title">Occasional affectionate “beta”</div>
            <div class="pref-desc">Softly used only sometimes — never forced into every message.</div>
          </div>
          <label class="toggle">
            <input type="checkbox" id="ob-beta" ${prefs.allowBeta ? 'checked' : ''} />
            <span class="toggle-track"></span>
          </label>
        </div>
      </div>
    `;
  } else if (step === 2) {
    bodyHtml = `
      <div class="stack-md">
        <div>
          <div class="page-eyebrow">Step 3 of 4</div>
          <h2 style="font-size:1.6rem;">Tumhara calm rhythm</h2>
          <p class="text-secondary text-sm mt-1">Soft intentions, never strict limits. You can change everything anytime.</p>
        </div>

        <div class="field">
          <label>Daily screen-time intention: <span style="color:var(--clay);">${Math.floor(prefs.dailyScreenGoalMins / 60)}h ${prefs.dailyScreenGoalMins % 60}m</span></label>
          <input id="ob-screen-goal" class="range-input" type="range" min="90" max="420" step="15" value="${prefs.dailyScreenGoalMins}" />
        </div>

        <div class="field">
          <label>Daily focus intention: <span style="color:var(--sage-deep);">${prefs.dailyFocusGoalMins} min</span></label>
          <input id="ob-focus-goal" class="range-input" type="range" min="15" max="180" step="5" value="${prefs.dailyFocusGoalMins}" />
        </div>

        <div class="grid-2">
          <div class="field">
            <label for="ob-qstart">Quiet hours start</label>
            <input id="ob-qstart" class="input" type="time" value="${prefs.quietStart}" />
          </div>
          <div class="field">
            <label for="ob-qend">Quiet hours end</label>
            <input id="ob-qend" class="input" type="time" value="${prefs.quietEnd}" />
          </div>
        </div>

        <div class="card-soft text-xs text-secondary">
          Default gentle caps: max <strong>2 contextual</strong> + <strong>1 spontaneous</strong> check-in per day, with at least <strong>${prefs.minGapHours} hours</strong> gap.
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="stack-md">
        <div>
          <div class="page-eyebrow">Step 4 of 4</div>
          <h2 style="font-size:1.6rem;">Privacy by default</h2>
          <p class="text-secondary text-sm mt-1">You should always know what Gentle can observe — and what it cannot.</p>
        </div>

        <div class="card-soft stack-sm text-sm">
          <div class="row"><span>🔒</span><span><strong>Local-only mode:</strong> Everything stays in your browser/device. Nothing is uploaded.</span></div>
          <div class="row"><span>📱</span><span><strong>No app blocking:</strong> Gentle never locks apps or slows down other software.</span></div>
          <div class="row"><span>🧭</span><span><strong>Android-ready design:</strong> Usage Access &amp; Health Connect will be strictly optional later.</span></div>
          <div class="row"><span>🤖</span><span><strong>Honest AI:</strong> A warm, motherly-inspired companion — never a replacement for real relationships.</span></div>
        </div>

        <div class="pref-row" style="padding:4px 0 0; border-bottom:none;">
          <div>
            <div class="pref-title">Start with sample week data</div>
            <div class="pref-desc">Explore charts &amp; summaries immediately (you can clear or reset anytime).</div>
          </div>
          <label class="toggle">
            <input type="checkbox" id="ob-sample" ${state.isSampleData ? 'checked' : ''} />
            <span class="toggle-track"></span>
          </label>
        </div>
      </div>
    `;
  }

  return `
    <div class="onboarding-backdrop" role="dialog" aria-modal="true" aria-label="Welcome to Gentle">
      <div class="onboarding-card">
        ${bodyHtml}
        <div class="step-dots">${dots}</div>
        <div class="row-between">
          ${step > 0 ? `<button type="button" class="btn btn-ghost" data-ob-prev>Back</button>` : `<button type="button" class="btn btn-ghost btn-sm" data-ob-skip>Skip setup</button>`}
          ${step < 3
            ? `<button type="button" class="btn btn-primary" data-ob-next>Continue</button>`
            : `<button type="button" class="btn btn-sage" data-ob-finish>Begin softly →</button>`
          }
        </div>
      </div>
    </div>
  `;
}

export function bindOnboarding(root, ctx) {
  const { setStep, updatePrefs, completeOnboarding, step } = ctx;

  root.querySelectorAll('[data-ob-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updatePrefs({ language: btn.dataset.obLang }, true);
    });
  });

  const nameInput = root.querySelector('#ob-name');
  if (nameInput) {
    nameInput.addEventListener('input', () => updatePrefs({ name: nameInput.value }, false));
  }
  const betaToggle = root.querySelector('#ob-beta');
  if (betaToggle) {
    betaToggle.addEventListener('change', () => updatePrefs({ allowBeta: betaToggle.checked }, false));
  }
  const sg = root.querySelector('#ob-screen-goal');
  if (sg) {
    sg.addEventListener('input', () => {
      const val = Number(sg.value);
      updatePrefs({ dailyScreenGoalMins: val }, false);
      const lbl = sg.previousElementSibling.querySelector('span');
      if (lbl) lbl.textContent = `${Math.floor(val / 60)}h ${val % 60}m`;
    });
  }
  const fg = root.querySelector('#ob-focus-goal');
  if (fg) {
    fg.addEventListener('input', () => {
      const val = Number(fg.value);
      updatePrefs({ dailyFocusGoalMins: val }, false);
      const lbl = fg.previousElementSibling.querySelector('span');
      if (lbl) lbl.textContent = `${val} min`;
    });
  }
  const qs = root.querySelector('#ob-qstart');
  if (qs) qs.addEventListener('change', () => updatePrefs({ quietStart: qs.value }, false));
  const qe = root.querySelector('#ob-qend');
  if (qe) qe.addEventListener('change', () => updatePrefs({ quietEnd: qe.value }, false));

  const prevBtn = root.querySelector('[data-ob-prev]');
  if (prevBtn) prevBtn.addEventListener('click', () => setStep(step - 1));

  const nextBtn = root.querySelector('[data-ob-next]');
  if (nextBtn) nextBtn.addEventListener('click', () => setStep(step + 1));

  const skipBtn = root.querySelector('[data-ob-skip]');
  if (skipBtn) skipBtn.addEventListener('click', () => completeOnboarding(true));

  const finishBtn = root.querySelector('[data-ob-finish]');
  if (finishBtn) {
    finishBtn.addEventListener('click', () => {
      const sampleEl = root.querySelector('#ob-sample');
      const useSample = sampleEl ? sampleEl.checked : true;
      completeOnboarding(useSample);
    });
  }
}
