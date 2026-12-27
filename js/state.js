// Gentle — Local-First State Management & Sample Data Generator
// All data lives strictly on the user's device (localStorage). Zero external uploads.

export const STORAGE_KEY = 'gentle_wellbeing_v1';

export function todayKey(offsetDays = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatMinutes(mins) {
  const n = Math.max(0, Math.round(mins || 0));
  const h = Math.floor(n / 60);
  const m = n % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export const DEFAULT_APPS = [
  { id: 'instagram', name: 'Instagram', category: 'leisure', selectedForAwareness: true, icon: '📸' },
  { id: 'youtube', name: 'YouTube Shorts', category: 'leisure', selectedForAwareness: true, icon: '▶️' },
  { id: 'x', name: 'X / Twitter', category: 'leisure', selectedForAwareness: true, icon: '🐦' },
  { id: 'reddit', name: 'Reddit', category: 'leisure', selectedForAwareness: false, icon: '💬' },
  { id: 'whatsapp', name: 'WhatsApp', category: 'communication', selectedForAwareness: false, icon: '💚' },
  { id: 'notion', name: 'Notion', category: 'work', selectedForAwareness: false, icon: '📝' },
  { id: 'docs', name: 'Google Docs', category: 'work', selectedForAwareness: false, icon: '📄' },
  { id: 'vscode', name: 'VS Code / Study', category: 'work', selectedForAwareness: false, icon: '💻' },
  { id: 'netflix', name: 'Netflix / OTT', category: 'leisure', selectedForAwareness: false, icon: '🎬' }
];

export function createDefaultPreferences() {
  return {
    name: '',
    language: 'hinglish', // 'hinglish' | 'hindi' | 'english'
    allowBeta: true, // Occasional affectionate "beta" (never forced into every message)
    theme: 'light', // 'light' | 'dark'
    voiceMode: 'silent', // 'silent' | 'soft' | 'interactive'
    dailyScreenGoalMins: 210, // Soft intention: 3h 30m
    dailyFocusGoalMins: 50,
    dailyWaterGoal: 8,
    quietHoursEnabled: true,
    quietStart: '22:00',
    quietEnd: '08:00',
    busyMode: false,
    maxContextualPerDay: 2,
    maxSpontaneousPerDay: 1,
    minGapHours: 3,
    intensity: 'balanced', // 'minimal' | 'balanced' | 'warm'
    spontaneousEnabled: true,
    categories: {
      contextual: true,
      spontaneous: true,
      challenge: true,
      encouragement: true,
      playful: true,
      celebration: true
    },
    favoriteActivities: ['breathe', 'water', 'look_outside']
  };
}

export function createEmptyDay(dateKey) {
  return {
    date: dateKey,
    sessions: [], // { id, appId, appName, category, minutes, timestamp, mindful: 'mindful'|'scrolling'|'neutral' }
    focusMinutes: 0,
    focusSessions: 0,
    breaks: [], // { id, activityId, title, minutes, timestamp, fromReminder }
    water: 0,
    steps: 0,
    mood: null, // 'good' | 'tired' | 'busy' | 'overwhelmed'
    note: ''
  };
}

export function createSampleDays() {
  const days = {};
  const plan = [
    { offset: -6, ig: 65, yt: 45, wa: 30, notion: 95, docs: 40, focus: 25, fCount: 1, breaks: 2, water: 6, steps: 4200, scrollingLong: 2 },
    { offset: -5, ig: 72, yt: 50, wa: 25, notion: 80, docs: 30, focus: 35, fCount: 1, breaks: 2, water: 5, steps: 3900, scrollingLong: 2 },
    { offset: -4, ig: 50, yt: 35, wa: 28, notion: 110, docs: 45, focus: 50, fCount: 2, breaks: 3, water: 7, steps: 5600, scrollingLong: 1 },
    { offset: -3, ig: 58, yt: 28, wa: 22, notion: 90, docs: 35, focus: 45, fCount: 2, breaks: 4, water: 7, steps: 6100, scrollingLong: 1 },
    { offset: -2, ig: 42, yt: 25, wa: 20, notion: 105, docs: 40, focus: 55, fCount: 2, breaks: 4, water: 8, steps: 6800, scrollingLong: 1 },
    { offset: -1, ig: 38, yt: 22, wa: 18, notion: 85, docs: 50, focus: 50, fCount: 2, breaks: 5, water: 7, steps: 7200, scrollingLong: 0 },
    { offset: 0,  ig: 46, yt: 18, wa: 16, notion: 52, docs: 24, focus: 25, fCount: 1, breaks: 2, water: 4, steps: 3850, scrollingLong: 1 }
  ];

  plan.forEach((p, idx) => {
    const key = todayKey(p.offset);
    const day = createEmptyDay(key);
    const baseTime = new Date(key + 'T09:30:00').getTime();
    day.sessions = [
      { id: `s-${idx}-1`, appId: 'instagram', appName: 'Instagram', category: 'leisure', minutes: p.ig, timestamp: baseTime + 3600000, mindful: p.ig >= 50 ? 'scrolling' : 'neutral' },
      { id: `s-${idx}-2`, appId: 'youtube', appName: 'YouTube Shorts', category: 'leisure', minutes: p.yt, timestamp: baseTime + 7200000, mindful: p.yt >= 40 ? 'scrolling' : 'neutral' },
      { id: `s-${idx}-3`, appId: 'whatsapp', appName: 'WhatsApp', category: 'communication', minutes: p.wa, timestamp: baseTime + 10800000, mindful: 'mindful' },
      { id: `s-${idx}-4`, appId: 'notion', appName: 'Notion', category: 'work', minutes: p.notion, timestamp: baseTime + 14400000, mindful: 'mindful' },
      { id: `s-${idx}-5`, appId: 'docs', appName: 'Google Docs', category: 'work', minutes: p.docs, timestamp: baseTime + 18000000, mindful: 'mindful' }
    ];
    day.focusMinutes = p.focus;
    day.focusSessions = p.fCount;
    day.water = p.water;
    day.steps = p.steps;
    day.mood = p.offset === 0 ? null : (p.breaks >= 4 ? 'good' : 'busy');
    const actIds = ['breathe', 'water', 'look_outside', 'stretch', 'walk'];
    for (let b = 0; b < p.breaks; b++) {
      day.breaks.push({
        id: `b-${idx}-${b}`,
        activityId: actIds[b % actIds.length],
        title: actIds[b % actIds.length],
        minutes: b % 2 === 0 ? 1 : 2,
        timestamp: baseTime + (b + 1) * 4200000,
        fromReminder: b === 0
      });
    }
    days[key] = day;
  });
  return days;
}

export function createInitialState({ withSample = true, onboarded = false } = {}) {
  const now = Date.now();
  return {
    version: 1,
    onboarded,
    isSampleData: withSample,
    preferences: createDefaultPreferences(),
    apps: DEFAULT_APPS.map((a) => ({ ...a })),
    days: withSample ? createSampleDays() : { [todayKey(0)]: createEmptyDay(todayKey(0)) },
    reminderHistory: withSample
      ? [
          {
            id: 'r-hist-1',
            category: 'contextual',
            personality: 'affectionate_mother',
            templateId: 'ctx_1',
            text: 'Beta, kaafi der se screen dekh rahe ho. Thodi der aankhon ko aaram de do na. ❤️',
            timestamp: now - 1000 * 60 * 60 * 24,
            status: 'helpful', // 'pending' | 'helpful' | 'break_started' | 'snoozed' | 'dismissed'
            suggestedActivity: 'look_outside'
          },
          {
            id: 'r-hist-2',
            category: 'spontaneous',
            personality: 'caring_friend',
            templateId: 'spon_1',
            text: 'Paani piya? Thoda hydrate bhi kar lo. 😊',
            timestamp: now - 1000 * 60 * 60 * 18,
            status: 'break_started',
            suggestedActivity: 'water'
          },
          {
            id: 'r-hist-3',
            category: 'celebration',
            personality: 'proud_mother',
            templateId: 'cel_1',
            text: 'Wah! Aaj tumne apna focus goal complete kar liya. Proud of you! ❤️',
            timestamp: now - 1000 * 60 * 60 * 15,
            status: 'helpful',
            suggestedActivity: null
          }
        ]
      : [],
    activeReminder: null,
    snoozeUntil: null,
    lastBreakAt: null,
    consecutiveDismissals: 0,
    chats: [],
    lastFocusCompletedAt: null
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState({ withSample: true, onboarded: false });
    const parsed = JSON.parse(raw);
    const base = createInitialState({ withSample: false, onboarded: false });
    return {
      ...base,
      ...parsed,
      preferences: {
        ...base.preferences,
        ...(parsed.preferences || {}),
        categories: {
          ...base.preferences.categories,
          ...((parsed.preferences && parsed.preferences.categories) || {})
        }
      },
      apps: Array.isArray(parsed.apps) && parsed.apps.length ? parsed.apps : base.apps,
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : { [todayKey(0)]: createEmptyDay(todayKey(0)) }
    };
  } catch {
    return createInitialState({ withSample: true, onboarded: false });
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful fallback if storage quota is full
  }
}

export function getDay(state, key = todayKey(0)) {
  if (!state.days[key]) {
    state.days[key] = createEmptyDay(key);
  }
  return state.days[key];
}

export function getDayTotals(day) {
  const sessions = day?.sessions || [];
  let totalMins = 0;
  let workMins = 0;
  let leisureMins = 0;
  let commMins = 0;
  let longScrollingSessions = 0;
  const byApp = {};

  for (const s of sessions) {
    const m = Number(s.minutes) || 0;
    totalMins += m;
    if (s.category === 'work') workMins += m;
    else if (s.category === 'communication') commMins += m;
    else leisureMins += m;

    if (s.category === 'leisure' && (m >= 45 || s.mindful === 'scrolling')) {
      longScrollingSessions += 1;
    }
    if (!byApp[s.appId]) {
      byApp[s.appId] = { appId: s.appId, appName: s.appName, category: s.category, minutes: 0 };
    }
    byApp[s.appId].minutes += m;
  }

  const appsSorted = Object.values(byApp).sort((a, b) => b.minutes - a.minutes);
  return {
    totalMins,
    workMins,
    leisureMins,
    commMins,
    longScrollingSessions,
    focusMinutes: day?.focusMinutes || 0,
    focusSessions: day?.focusSessions || 0,
    breaksCount: (day?.breaks || []).length,
    water: day?.water || 0,
    steps: day?.steps || 0,
    appsSorted
  };
}

export function exportStateJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gentle-wellbeing-data-${todayKey(0)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
