// Gentle — Module C: Little Moments (invitations, never compulsory tasks)
import { LITTLE_MOMENTS, t } from '../messages.js';

export function renderMoments(state) {
  const lang = state.preferences.language || 'hinglish';
  const favs = new Set(state.preferences.favoriteActivities || []);

  const favList = state.preferences.favoriteActivities || [];
  const featuredId = favList[0] || 'breathe';
  const sortedMoments = [...LITTLE_MOMENTS].sort((a, b) => {
    if (a.id === featuredId) return -1;
    if (b.id === featuredId) return 1;
    return (favs.has(b.id) ? 1 : 0) - (favs.has(a.id) ? 1 : 0);
  });

  const cardsHtml = sortedMoments.map((m, idx) => {
    const isFav = favs.has(m.id);
    const isFeatured = idx === 0;
    const durLabel = m.durationSec < 60 ? `${m.durationSec}s` : m.mode === 'instant' ? 'Quick sip' : `${m.durationMins} min`;
    return `
      <article class="moment-card ${isFeatured ? 'moment-featured' : ''} reveal ${idx > 1 ? 'reveal-delay-1' : ''}">
        <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav-moment="${m.id}" title="${isFav ? 'Preferred activity' : 'Mark as preferred'}" aria-label="Favorite ${t(m.title, lang)}">
          ${isFav ? '♥' : '♡'}
        </button>
        <div class="row" style="gap:14px;">
          <div class="moment-emoji" style="background:${m.colorBg};">${m.emoji}</div>
          <div>
            ${isFeatured ? `<span class="chip chip-clay" style="font-size:0.68rem; margin-bottom:4px;">Most-used favorite</span>` : ''}
            <h3 class="moment-title">${t(m.title, lang)}</h3>
            <span class="chip mt-1" style="font-size:0.71rem;">${durLabel}</span>
          </div>
        </div>
        <p class="moment-invite">${t(m.invite, lang)}</p>
        <button type="button" class="btn ${isFeatured ? 'btn-primary' : 'btn-soft'} btn-sm" data-start-moment="${m.id}" style="align-self:flex-start;">
          ${m.mode === 'instant' ? 'Done, I sipped 💧' : 'Begin softly →'}
        </button>
      </article>
    `;
  }).join('');

  return `
    <div class="stack-lg">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">Module C • Little Moments</div>
          <h1 class="page-title">${lang === 'hindi' ? 'छोटे से पल' : lang === 'english' ? 'Little moments' : 'Chhote se moments'}</h1>
          <p class="page-subtitle">Gentle invitations — never compulsory tasks. Star (♥) the ones you love so Gentle brings them forward.</p>
        </div>
      </div>

      <div class="moments-grid">
        ${cardsHtml}
      </div>

      <section class="card-soft card-compact row-between row-wrap reveal">
        <div class="text-sm text-secondary">
          🌿 Completing any Little Moment sets a calm 45-minute cooldown so Gentle won't nudge you again right away.
        </div>
      </section>
    </div>
  `;
}

export function bindMoments(root, handlers) {
  root.querySelectorAll('[data-start-moment]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.openMoment(btn.dataset.startMoment, false));
  });
  root.querySelectorAll('[data-fav-moment]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.toggleFavoriteMoment(btn.dataset.favMoment));
  });
}
