// Gentle — Module E: Talk to Gentle (warm local companion chat)
import { PERSONALITY_LABELS, t } from '../messages.js';
import { speakGentle } from '../audio.js';

const STARTERS = [
  { hinglish: 'Aaj din hectic tha', hindi: 'आज दिन भारी था', english: 'Today felt hectic' },
  { hinglish: 'Chhota break suggest karo', hindi: 'छोटा ब्रेक सुझाओ', english: 'Suggest a quick break' },
  { hinglish: 'Scrolling ruk nahi rahi', hindi: 'स्क्रॉलिंग रुक नहीं रही', english: 'Cannot stop scrolling' },
  { hinglish: 'Mera aaj ka time kaisa hai?', hindi: 'आज का समय कैसा है?', english: 'How is my day looking?' },
  { hinglish: 'Thoda encourage kar do', hindi: 'थोड़ा प्रोत्साहन दो', english: 'Give me encouragement' },
  { hinglish: 'Preferences badalni hain', hindi: 'सेटिंग्स बदलनी हैं', english: 'Change preferences' }
];

function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function renderTalk(state) {
  const lang = state.preferences.language || 'hinglish';
  const chats = state.chats || [];

  const welcomeMsg = {
    role: 'gentle',
    personality: 'caring_friend',
    timestamp: Date.now(),
    text: lang === 'hindi'
      ? 'नमस्ते! कैसे हो? चाहो तो बताओ आज का दिन कैसा गया, कोई छोटा ब्रेक लें, या फ़ोन की आदतों पर आराम से बात करें। 🙂'
      : lang === 'english'
      ? 'Hey there! How is your day unfolding? Tell me how things are going, ask for a tiny break, or chat about phone habits anytime. 🙂'
      : 'Hey! Aaj din kaisa ja raha hai? Chaho toh batao kaisa feel ho raha hai, koi chhota sa break activity lein, ya phone habits par aaram se baat karein. 🙂'
  };

  const list = chats.length ? chats : [welcomeMsg];

  const messagesHtml = list.map((m) => {
    const pMeta = m.personality ? PERSONALITY_LABELS[m.personality] : null;
    const actionBtn = m.action
      ? m.action.type === 'moment'
        ? `<button type="button" class="btn btn-sage btn-sm mt-1" data-start-moment="${m.action.activityId}" style="align-self:flex-start;">Try: ${m.action.label} →</button>`
        : `<button type="button" class="btn btn-soft btn-sm mt-1" data-nav="${m.action.route}" style="align-self:flex-start;">${m.action.label} →</button>`
      : '';

    return `
      <div class="msg ${m.role}">
        <div class="msg-bubble">${escapeHtml(m.text)}</div>
        ${actionBtn}
        <div class="msg-meta">
          ${m.role === 'gentle' && pMeta ? `<span>${t(pMeta, lang)}</span><span>•</span>` : ''}
          <span>${fmtTime(m.timestamp)}</span>
          ${m.role === 'gentle' ? `<button type="button" data-speak-text="${m.text.replace(/"/g, '&quot;')}" title="Listen softly" aria-label="Listen" style="padding:0 3px;">🔊</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="stack-md">
      <div class="row-between row-wrap">
        <div>
          <div class="page-eyebrow">Module E • Talk to Gentle</div>
          <h1 class="page-title">${lang === 'hindi' ? 'Gentle से बात करो' : lang === 'english' ? 'Talk to Gentle' : 'Talk to Gentle'}</h1>
        </div>
        <span class="chip chip-sage">🔒 Local-only • No cloud AI upload</span>
      </div>

      <section class="chat-shell" aria-label="Conversation with Gentle">
        <div class="chat-top">
          <div class="row">
            <img src="./assets/icon.svg" alt="Gentle" style="width:34px; height:34px; border-radius:11px;" />
            <div>
              <div style="font-weight:600; font-size:0.92rem;">Gentle</div>
              <div class="text-xs text-muted">AI wellbeing companion • Motherly warmth, honest boundaries</div>
            </div>
          </div>
          ${chats.length ? `<button type="button" class="btn btn-ghost btn-sm" data-clear-chat>Clear chat</button>` : ''}
        </div>

        <div class="chat-messages" id="chat-messages">
          ${messagesHtml}
        </div>

        <div class="chat-starters">
          ${STARTERS.map((s) => `<button type="button" class="select-pill btn-sm" style="white-space:nowrap;" data-chat-starter="${t(s, lang).replace(/"/g, '&quot;')}">${t(s, lang)}</button>`).join('')}
        </div>

        <form class="chat-composer" id="chat-form">
          <input id="chat-input" class="input" type="text" placeholder="${lang === 'hindi' ? 'कुछ भी लिखें...' : lang === 'english' ? 'Share how your day went...' : 'Aaj ka din kaisa raha, likh do...'}" autocomplete="off" />
          <button type="submit" class="btn btn-primary">Send</button>
        </form>
      </section>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function bindTalk(root, handlers) {
  const scroller = root.querySelector('#chat-messages');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;

  const form = root.querySelector('#chat-form');
  const input = root.querySelector('#chat-input');
  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      handlers.sendChat(val);
    });
  }

  root.querySelectorAll('[data-chat-starter]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.sendChat(btn.dataset.chatStarter));
  });

  root.querySelectorAll('[data-start-moment]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.openMoment(btn.dataset.startMoment, false));
  });

  const clearBtn = root.querySelector('[data-clear-chat]');
  if (clearBtn) clearBtn.addEventListener('click', () => handlers.clearChat());

  root.querySelectorAll('[data-speak-text]').forEach((btn) => {
    btn.addEventListener('click', () => speakGentle(btn.dataset.speakText, handlers.getPrefs(), { force: true }));
  });
}
