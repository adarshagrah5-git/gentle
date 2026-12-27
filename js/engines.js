// Gentle — Core Intelligence Modules
// Module A: Gentle Awareness Engine (local pattern evaluation, never absolute judgments)
// Module B: Motherly Interaction Engine (decision rules, cooldowns, duplicate prevention, dismissal learning)
// Plus: Weekly Gentle Summary generator & Talk to Gentle local companion

import {
  MESSAGE_LIBRARY,
  LITTLE_MOMENTS,
  personalizeMessage,
  t
} from './messages.js';
import { getDay, getDayTotals, todayKey, formatMinutes } from './state.js';

// Time utilities
function parseTimeToMins(hhmm) {
  const [h, m] = (hhmm || '22:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function isInQuietHours(prefs, nowDate = new Date()) {
  if (!prefs.quietHoursEnabled) return false;
  const nowMins = nowDate.getHours() * 60 + nowDate.getMinutes();
  const start = parseTimeToMins(prefs.quietStart);
  const end = parseTimeToMins(prefs.quietEnd);
  if (start <= end) {
    return nowMins >= start && nowMins < end;
  }
  // Overnight quiet hours (e.g. 22:00 - 08:00)
  return nowMins >= start || nowMins < end;
}

export function getProactiveStatsToday(state) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayReminders = (state.reminderHistory || []).filter((r) => r.timestamp >= startOfDay.getTime());
  const contextualCount = todayReminders.filter((r) => ['contextual', 'playful', 'challenge'].includes(r.category)).length;
  const spontaneousCount = todayReminders.filter((r) => r.category === 'spontaneous').length;
  const lastReminder = (state.reminderHistory || [])[0] || null;
  const hoursSinceLast = lastReminder ? (Date.now() - lastReminder.timestamp) / 3600000 : 99;
  return {
    todayCount: todayReminders.length,
    contextualCount,
    spontaneousCount,
    hoursSinceLast,
    lastReminder
  };
}

export function getCompanionPresence(state) {
  const prefs = state.preferences;
  const lang = prefs.language;
  const stats = getProactiveStatsToday(state);
  const now = Date.now();

  if (prefs.busyMode) {
    return {
      state: 'quiet',
      personality: 'quiet_companion',
      title: lang === 'hindi' ? 'शांत और सम्मानजनक' : lang === 'english' ? 'Quiet & respectful' : 'Quiet & respectful',
      reason: lang === 'hindi' ? 'आपने व्यस्त मोड ऑन रखा है — कोई दखल नहीं।' : lang === 'english' ? 'Busy mode is on — staying quietly in the background.' : 'Busy mode on hai — bina disturb kiye chup-chaap saath hoon.'
    };
  }
  if (isInQuietHours(prefs)) {
    return {
      state: 'quiet',
      personality: 'quiet_companion',
      title: lang === 'hindi' ? 'शांत घंटे सक्रिय' : lang === 'english' ? 'Quiet hours active' : 'Quiet hours active',
      reason: `${prefs.quietStart} – ${prefs.quietEnd} • ${lang === 'hindi' ? 'कोई सामान्य रिमाइंडर नहीं।' : lang === 'english' ? 'No ordinary reminders right now.' : 'Abhi koi ordinary reminder nahi bhejungi.'}`
    };
  }
  if (state.snoozeUntil && now < state.snoozeUntil) {
    const minsLeft = Math.ceil((state.snoozeUntil - now) / 60000);
    return {
      state: 'quiet',
      personality: 'understanding_mother',
      title: lang === 'hindi' ? 'आराम से स्नूज़ किया गया' : lang === 'english' ? 'Snoozed gently' : 'Snoozed gently',
      reason: lang === 'hindi' ? `${minsLeft} मिनट बाद ही याद दिलाऊँगी।` : lang === 'english' ? `Giving you ${minsLeft} quiet minutes.` : `${minsLeft} min tak koi reminder nahi. Aaram se kaam karo.`
    };
  }
  if (state.lastBreakAt && now - state.lastBreakAt < 45 * 60000) {
    return {
      state: 'calm',
      personality: 'proud_mother',
      title: lang === 'hindi' ? 'ब्रेक के बाद सुकून' : lang === 'english' ? 'Resting after break' : 'Break cooldown active',
      reason: lang === 'hindi' ? 'आपने अभी ब्रेक लिया है — अगला रिमाइंडर रुका है।' : lang === 'english' ? 'You recently took a break — holding off on reminders.' : 'Abhi-abhi break liya tha, isliye abhi chup hoon.'
    };
  }
  if (stats.todayCount >= prefs.maxContextualPerDay + prefs.maxSpontaneousPerDay) {
    return {
      state: 'calm',
      personality: 'quiet_companion',
      title: lang === 'hindi' ? 'आज के रिमाइंडर पूरे' : lang === 'english' ? 'Daily gentle cap reached' : 'Daily gentle cap reached',
      reason: lang === 'hindi' ? 'आज के लिए पर्याप्त — ज़्यादा मैसेज नहीं।' : lang === 'english' ? 'Enough nudges for today — keeping things peaceful.' : 'Aaj ke liye itna kaafi hai. Overwhelm nahi karna.'
    };
  }
  return {
    state: 'warm',
    personality: 'understanding_mother',
    title: lang === 'hindi' ? 'हल्का ध्यान रख रही हूँ' : lang === 'english' ? 'Gently watching out' : 'Gently watching out',
    reason: lang === 'hindi'
      ? `आज ${stats.todayCount}/${prefs.maxContextualPerDay + prefs.maxSpontaneousPerDay} रिमाइंडर • ${prefs.minGapHours}h अंतराल`
      : lang === 'english'
      ? `${stats.todayCount}/${prefs.maxContextualPerDay + prefs.maxSpontaneousPerDay} today • ${prefs.minGapHours}h min gap`
      : `${stats.todayCount}/${prefs.maxContextualPerDay + prefs.maxSpontaneousPerDay} today • ${prefs.minGapHours}h min gap`
  };
}

// Select non-repeating message from the Controlled Message Library
export function pickControlledMessage(state, category, preferredPersonality = null, preferredActivity = null) {
  const recentIds = new Set((state.reminderHistory || []).slice(0, 6).map((r) => r.templateId));
  let candidates = MESSAGE_LIBRARY.filter((m) => m.category === category);
  if (!candidates.length) candidates = MESSAGE_LIBRARY;

  let fresh = candidates.filter((m) => !recentIds.has(m.id));
  if (!fresh.length) fresh = candidates;

  if (preferredPersonality) {
    const byP = fresh.filter((m) => m.personality === preferredPersonality);
    if (byP.length) fresh = byP;
  }

  // Softly favor user's preferred Little Moments if available
  const favs = new Set(state.preferences.favoriteActivities || []);
  const byAct = fresh.filter((m) =>
    preferredActivity ? m.activity === preferredActivity : (m.activity && favs.has(m.activity))
  );
  if (byAct.length && Math.random() < 0.7) {
    fresh = byAct;
  }

  const chosen = fresh[Math.floor(Math.random() * fresh.length)];
  const lang = state.preferences.language || 'hinglish';
  return {
    templateId: chosen.id,
    category: chosen.category,
    personality: chosen.personality,
    suggestedActivity: chosen.activity,
    text: personalizeMessage(t(chosen.text, lang), state.preferences),
    duplicateAvoided: recentIds.size > 0 && !recentIds.has(chosen.id)
  };
}

// Module A + B Combined Evaluation
// Accepts an optional scenario descriptor (from simulator or real logged session)
export function evaluateAwareness(state, signal = {}) {
  const prefs = state.preferences;
  const rules = [];
  const stats = getProactiveStatsToday(state);

  const {
    appName = 'Instagram',
    appCategory = 'leisure', // 'leisure' | 'work' | 'communication'
    isSelectedForAwareness = true,
    sessionMins = 45,
    repeatedOpens = 0,
    lowActivity = false,
    quietHours = isInQuietHours(prefs),
    busyMode = prefs.busyMode,
    recentBreak = state.lastBreakAt ? Date.now() - state.lastBreakAt < 45 * 60000 : false,
    consecutiveDismissals = state.consecutiveDismissals || 0,
    goalAchieved = false,
    isSpontaneousCheck = false,
    ignoreCooldownsForPreview = false
  } = signal;

  // Hard respect rules
  if (goalAchieved && prefs.categories.celebration) {
    rules.push({ pass: true, label: 'Positive moment detected: focus or wellbeing goal completed' });
    const msg = pickControlledMessage(state, 'celebration', 'proud_mother');
    return {
      shouldNotify: true,
      confidence: 0.92,
      category: 'celebration',
      personality: 'proud_mother',
      reason: 'Celebrating a small win with warmth.',
      rules,
      message: msg
    };
  }

  if (quietHours) {
    rules.push({ pass: false, label: `Quiet hours (${prefs.quietStart}–${prefs.quietEnd}) active → stay silent` });
    return { shouldNotify: false, confidence: 0, category: null, personality: 'quiet_companion', reason: 'Quiet hours respected.', rules, message: null };
  }
  if (busyMode) {
    rules.push({ pass: false, label: 'User marked themselves busy → quiet and respectful companion' });
    return { shouldNotify: false, confidence: 0, category: null, personality: 'quiet_companion', reason: 'Busy mode respected.', rules, message: null };
  }
  if (recentBreak && !ignoreCooldownsForPreview) {
    rules.push({ pass: false, label: 'User recently completed a break → avoid another reminder' });
    return { shouldNotify: false, confidence: 0.1, category: null, personality: 'proud_mother', reason: 'Recent break cooldown active.', rules, message: null };
  }

  // Intensity threshold multiplier
  const thresholdShift = prefs.intensity === 'minimal' ? 15 : prefs.intensity === 'warm' ? -10 : 0;

  if (isSpontaneousCheck) {
    if (!prefs.spontaneousEnabled || !prefs.categories.spontaneous) {
      rules.push({ pass: false, label: 'Spontaneous check-ins disabled in Care Preferences' });
      return { shouldNotify: false, confidence: 0, category: null, personality: 'quiet_companion', reason: 'Disabled by preference.', rules, message: null };
    }
    if (!ignoreCooldownsForPreview && stats.spontaneousCount >= prefs.maxSpontaneousPerDay) {
      rules.push({ pass: false, label: `Spontaneous cap reached (${stats.spontaneousCount}/${prefs.maxSpontaneousPerDay})` });
      return { shouldNotify: false, confidence: 0, category: null, personality: 'quiet_companion', reason: 'Spontaneous daily cap respected.', rules, message: null };
    }
    rules.push({ pass: true, label: 'Calm afternoon window with no active distraction pressure' });
    rules.push({ pass: true, label: `Spontaneous quota available (${stats.spontaneousCount}/${prefs.maxSpontaneousPerDay})` });
    const msg = pickControlledMessage(state, 'spontaneous', 'caring_friend');
    return {
      shouldNotify: true,
      confidence: 0.72,
      category: 'spontaneous',
      personality: msg.personality,
      reason: 'Light, affectionate check-in.',
      rules,
      message: msg
    };
  }

  // Dismissal learning (PRD: repeated dismissals reduce frequency & soften tone)
  if (consecutiveDismissals >= 3) {
    rules.push({ pass: false, label: `User dismissed ${consecutiveDismissals} reminders in a row → backing off gently` });
    return {
      shouldNotify: false,
      confidence: 0.25,
      category: null,
      personality: 'understanding_mother',
      reason: 'Respecting repeated dismissals by reducing frequency.',
      rules,
      message: null
    };
  }

  // Work / study protection
  if (appCategory === 'work') {
    rules.push({ pass: false, label: `${appName} is marked as Work/Study → avoid unnecessary interruption` });
    return {
      shouldNotify: false,
      confidence: 0.15,
      category: null,
      personality: 'quiet_companion',
      reason: 'Phones are essential for work and study.',
      rules,
      message: null
    };
  }

  // Communication apps generally respected
  if (appCategory === 'communication' && !isSelectedForAwareness) {
    rules.push({ pass: false, label: `${appName} is communication and not selected for awareness → stay silent` });
    return {
      shouldNotify: false,
      confidence: 0.2,
      category: null,
      personality: 'quiet_companion',
      reason: 'Real human messaging is respected.',
      rules,
      message: null
    };
  }

  // Multi-signal confidence score (never judges on one weak signal alone)
  let score = 0;
  if (sessionMins < 20 + thresholdShift) {
    rules.push({ pass: false, label: `Short session (${sessionMins}m) → ordinary phone use, stay silent` });
  } else if (sessionMins < 40 + thresholdShift) {
    score += 0.3;
    rules.push({ pass: true, label: `Moderate continuous session (${sessionMins}m) on ${appName} (+0.30)` });
  } else {
    score += 0.5;
    rules.push({ pass: true, label: `Sustained session (${sessionMins}m) on ${appName} (+0.50)` });
  }

  if (isSelectedForAwareness) {
    score += 0.2;
    rules.push({ pass: true, label: `${appName} is selected for gentle awareness (+0.20)` });
  } else {
    rules.push({ pass: false, label: `${appName} is not in selected awareness apps (+0.00)` });
  }

  if (repeatedOpens >= 3) {
    score += 0.18;
    rules.push({ pass: true, label: `Repeated app opening (${repeatedOpens}×) detected (+0.18)` });
  }
  if (lowActivity) {
    score += 0.18;
    rules.push({ pass: true, label: 'Low physical activity signal combined with long screen use (+0.18)' });
  }

  const confidence = Math.min(0.98, Number(score.toFixed(2)));
  const minThreshold = prefs.intensity === 'minimal' ? 0.72 : prefs.intensity === 'warm' ? 0.45 : 0.62;

  // Cooldown checks
  if (!ignoreCooldownsForPreview) {
    if (stats.todayCount >= prefs.maxContextualPerDay + prefs.maxSpontaneousPerDay) {
      rules.push({ pass: false, label: `Total daily proactive cap reached (${stats.todayCount})` });
      return { shouldNotify: false, confidence, category: null, personality: 'quiet_companion', reason: 'Daily cap reached.', rules, message: null };
    }
    if (stats.contextualCount >= prefs.maxContextualPerDay) {
      rules.push({ pass: false, label: `Contextual daily cap reached (${stats.contextualCount}/${prefs.maxContextualPerDay})` });
      return { shouldNotify: false, confidence, category: null, personality: 'quiet_companion', reason: 'Contextual cap reached.', rules, message: null };
    }
    if (stats.hoursSinceLast < prefs.minGapHours) {
      rules.push({ pass: false, label: `Minimum gap (${prefs.minGapHours}h) not passed yet` });
      return { shouldNotify: false, confidence, category: null, personality: 'quiet_companion', reason: 'Cooldown gap respected.', rules, message: null };
    }
  }

  if (confidence < minThreshold) {
    rules.push({ pass: false, label: `Combined confidence (${confidence}) below gentle threshold (${minThreshold}) → stay silent` });
    return {
      shouldNotify: false,
      confidence,
      category: null,
      personality: 'quiet_companion',
      reason: 'Not enough combined signals to interrupt.',
      rules,
      message: null
    };
  }

  // Choose category & personality carefully
  let category = 'contextual';
  let personality = 'affectionate_mother';

  if (consecutiveDismissals >= 1) {
    personality = 'understanding_mother';
    rules.push({ pass: true, label: 'Previous dismissal noticed → softened to Understanding Mother' });
  } else if (repeatedOpens >= 4 && prefs.categories.playful) {
    category = 'playful';
    personality = 'caring_friend';
    rules.push({ pass: true, label: 'Playful tone selected for repeated reels/scroll opens' });
  } else if (sessionMins >= 60 && lowActivity) {
    personality = 'gentle_firm_mother';
    rules.push({ pass: true, label: 'Long inactive pattern → Gentle but firm care' });
  } else if (prefs.categories.challenge && Math.random() < 0.3) {
    category = 'challenge';
    personality = 'caring_friend';
  }

  rules.push({ pass: true, label: `Confidence (${confidence}) ≥ threshold (${minThreshold}) → gentle invitation ready` });

  const msg = pickControlledMessage(state, category, personality);
  return {
    shouldNotify: true,
    confidence,
    category,
    personality: msg.personality,
    reason: 'Multiple permitted signals suggest a break might feel good.',
    rules,
    message: msg
  };
}

// Simulator Scenarios (for Web prototype testing of Android Awareness logic)
export const SIMULATOR_SCENARIOS = [
  {
    id: 'doomscroll',
    title: 'Long Instagram + inactivity',
    desc: '52m continuous, 4× opens, low steps',
    signal: { appName: 'Instagram', appCategory: 'leisure', isSelectedForAwareness: true, sessionMins: 52, repeatedOpens: 4, lowActivity: true, quietHours: false, busyMode: false, recentBreak: false, consecutiveDismissals: 0 }
  },
  {
    id: 'deepwork',
    title: 'Long Notion work session',
    desc: '75m continuous on Work/Study app',
    signal: { appName: 'Notion', appCategory: 'work', isSelectedForAwareness: false, sessionMins: 75, repeatedOpens: 1, lowActivity: true, quietHours: false, busyMode: false, recentBreak: false, consecutiveDismissals: 0 }
  },
  {
    id: 'short_check',
    title: 'Ordinary quick check',
    desc: '12m WhatsApp/Instagram glance',
    signal: { appName: 'Instagram', appCategory: 'leisure', isSelectedForAwareness: true, sessionMins: 12, repeatedOpens: 1, lowActivity: false, quietHours: false, busyMode: false, recentBreak: false, consecutiveDismissals: 0 }
  },
  {
    id: 'dismissed_often',
    title: 'User dismissed 3 reminders',
    desc: 'Dismissal learning backs off',
    signal: { appName: 'YouTube Shorts', appCategory: 'leisure', isSelectedForAwareness: true, sessionMins: 48, repeatedOpens: 3, lowActivity: true, quietHours: false, busyMode: false, recentBreak: false, consecutiveDismissals: 3 }
  },
  {
    id: 'quiet_night',
    title: 'Quiet hours active (11 PM)',
    desc: 'Night protection enabled',
    signal: { appName: 'Instagram', appCategory: 'leisure', isSelectedForAwareness: true, sessionMins: 60, repeatedOpens: 5, lowActivity: true, quietHours: true, busyMode: false, recentBreak: false, consecutiveDismissals: 0 }
  },
  {
    id: 'spontaneous_chai',
    title: 'Calm afternoon check-in',
    desc: 'Spontaneous affection (1/day)',
    signal: { isSpontaneousCheck: true, quietHours: false, busyMode: false, recentBreak: false }
  },
  {
    id: 'goal_win',
    title: 'Focus goal completed',
    desc: 'Proud, affectionate celebration',
    signal: { goalAchieved: true, quietHours: false, busyMode: false }
  }
];

// Weekly Summary Generator (FR-13) — warm, guilt-free narrative in user's chosen language
export function generateWeeklySummary(state) {
  const lang = state.preferences.language || 'hinglish';
  const keys = [-6, -5, -4, -3, -2, -1, 0].map((o) => todayKey(o));
  const days = keys.map((k) => getDayTotals(getDay(state, k)));

  const totalScreen = days.reduce((s, d) => s + d.totalMins, 0);
  const totalBreaks = days.reduce((s, d) => s + d.breaksCount, 0);
  const totalFocus = days.reduce((s, d) => s + d.focusMinutes, 0);
  const firstHalfScroll = days.slice(0, 3).reduce((s, d) => s + d.longScrollingSessions, 0);
  const secondHalfScroll = days.slice(4, 7).reduce((s, d) => s + d.longScrollingSessions, 0);
  const avgScreen = Math.round(totalScreen / 7);

  if (lang === 'hindi') {
    const trend = secondHalfScroll < firstHalfScroll
      ? 'हफ़्ते के आख़िर तक लंबे स्क्रॉलिंग सेशन पहले से कम हुए हैं — यह छोटा बदलाव बहुत प्यारा है।'
      : 'कुछ दिन ज़्यादा स्क्रीन वाले रहे, और यह बिल्कुल सामान्य है।';
    return `पिछले 7 दिनों में आपका औसत स्क्रीन टाइम ${formatMinutes(avgScreen)} रहा। आपने ${totalBreaks} छोटे ब्रेक लिए और ${formatMinutes(totalFocus)} का फ़ोकस समय निकाला। ${trend}`;
  }
  if (lang === 'english') {
    const trend = secondHalfScroll < firstHalfScroll
      ? 'Long scrolling sessions gently eased down in the second half of the week — small shifts really do matter.'
      : 'Some days leaned heavier on screens, and that is completely okay — consistency grows softly.';
    return `Over the last 7 days, your average screen time was ${formatMinutes(avgScreen)}. You gifted yourself ${totalBreaks} little breaks and ${formatMinutes(totalFocus)} of calm focus. ${trend}`;
  }
  const trend = secondHalfScroll < firstHalfScroll
    ? 'Week ke second half mein lambe scrolling sessions kam hue hain — dekha, chhote steps kitna farq daalte hain.'
    : 'Kuch din thode heavy rahe screen pe, koi baat nahi. Perfect hona zaroori nahi hai.';
  return `Pichle 7 din mein tumhara average screen time ${formatMinutes(avgScreen)} raha. Tumne ${totalBreaks} chhote breaks liye aur ${formatMinutes(totalFocus)} ka focus time nikala. ${trend}`;
}

// Compute PRD Section 10 Success Metrics (healthy behavior, not time inside Gentle)
export function computeWellbeingMetrics(state) {
  const history = state.reminderHistory || [];
  const responded = history.filter((r) => r.status && r.status !== 'pending');
  const helpful = history.filter((r) => r.status === 'helpful' || r.status === 'break_started').length;
  const breakFromReminder = history.filter((r) => r.status === 'break_started').length;
  const dismissed = history.filter((r) => r.status === 'dismissed').length;

  const keys = [-6, -5, -4, -3, -2, -1, 0].map((o) => todayKey(o));
  const days = keys.map((k) => getDayTotals(getDay(state, k)));
  const earlyScroll = days.slice(0, 3).reduce((s, d) => s + d.longScrollingSessions, 0);
  const lateScroll = days.slice(4, 7).reduce((s, d) => s + d.longScrollingSessions, 0);
  const scrollDelta = earlyScroll > 0 ? Math.round(((earlyScroll - lateScroll) / earlyScroll) * 100) : 0;

  let breakStreak = 0;
  for (let i = 0; i < 7; i++) {
    const dt = getDayTotals(getDay(state, todayKey(-i)));
    if (dt.breaksCount > 0) breakStreak++;
    else break;
  }

  return {
    helpfulRate: responded.length ? Math.round((helpful / responded.length) * 100) : 100,
    breakFromReminder,
    dismissRate: responded.length ? Math.round((dismissed / responded.length) * 100) : 0,
    scrollReductionPct: scrollDelta,
    breakStreak,
    remindersSentCount: history.length
  };
}

// Module E — Talk to Gentle Local Companion Engine
// Strictly follows personality boundaries: supportive, grounded, honest AI companion.
export function generateGentleReply(userText, state) {
  const lang = state.preferences.language || 'hinglish';
  const raw = (userText || '').toLowerCase().trim();
  const day = getDay(state, todayKey(0));
  const totals = getDayTotals(day);
  const prefs = state.preferences;

  const pick = (h, hi, e) => (lang === 'hindi' ? hi : lang === 'english' ? e : h);

  // Check if user wants a break or breathing
  if (/break|breathe|saans|thak|tired|aankh|eye|stretch|paani|water|rest|aaram|relax/.test(raw)) {
    const chosen = /paani|water|hydrate/.test(raw)
      ? LITTLE_MOMENTS.find((m) => m.id === 'water')
      : /aankh|eye/.test(raw)
      ? LITTLE_MOMENTS.find((m) => m.id === 'eyes_closed')
      : /stretch|kandha|gardan|shoulder|neck/.test(raw)
      ? LITTLE_MOMENTS.find((m) => m.id === 'stretch')
      : /walk|chalu|tehal/.test(raw)
      ? LITTLE_MOMENTS.find((m) => m.id === 'walk')
      : LITTLE_MOMENTS.find((m) => m.id === 'breathe');

    return {
      text: personalizeMessage(
        pick(
          `Bilkul! Ek chhota sa pause lena hamesha achha idea hai. ${t(chosen.invite, lang)} Chaho toh neeche se seedha start kar lo.`,
          `बिल्कुल! एक छोटा सा ब्रेक लेना हमेशा अच्छा होता है। ${t(chosen.invite, lang)} चाहो तो नीचे से शुरू कर लो।`,
          `Of course. A tiny pause can reset so much. ${t(chosen.invite, lang)} You can start it right below.`
        ),
        prefs
      ),
      action: { type: 'moment', activityId: chosen.id, label: t(chosen.title, lang) },
      personality: 'affectionate_mother'
    };
  }

  // Scrolling / phone habit talk
  if (/scroll|reel|instagram|youtube|addict|ruk nahi|phone|screen|habit/.test(raw)) {
    const leisureTxt = formatMinutes(totals.leisureMins);
    return {
      text: personalizeMessage(
        pick(
          `Aaj leisure apps par lagbhag ${leisureTxt} raha — aur yeh judge karne ki baat nahi hai. Scrolling habit dhire-dhire banti hai, aur dhire-dhire hi halka hoti hai. Abhi 5 minute phone side mein rakh ke dekhein?`,
          `आज मनोरंजन ऐप्स पर लगभग ${leisureTxt} रहा — इसमें खुद को दोष देने की कोई बात नहीं। बस थोड़ा-थोड़ा रुकने की आदत बनानी है। अभी 5 मिनट फ़ोन दूर रखकर देखें?`,
          `Leisure apps are around ${leisureTxt} today — and that is data, not judgment. Unwinding a scroll loop happens softly. Want to try setting the phone aside for 5 minutes?`
        ),
        prefs
      ),
      action: { type: 'moment', activityId: 'phone_aside', label: t(LITTLE_MOMENTS[6].title, lang) },
      personality: 'understanding_mother'
    };
  }

  // Stats / screen time query
  if (/stat|kitna|time|summary|report|today|aaj ka|kaisa/.test(raw)) {
    return {
      text: personalizeMessage(
        pick(
          `Aaj tumhara total screen time ${formatMinutes(totals.totalMins)} hai (work/study: ${formatMinutes(totals.workMins)}, leisure: ${formatMinutes(totals.leisureMins)}). Focus: ${formatMinutes(totals.focusMinutes)}, Breaks: ${totals.breaksCount}, Water: ${totals.water} glass. Kaafi balanced ja raha hai!`,
          `आज आपका कुल स्क्रीन टाइम ${formatMinutes(totals.totalMins)} है (काम/पढ़ाई: ${formatMinutes(totals.workMins)}, मनोरंजन: ${formatMinutes(totals.leisureMins)})। फ़ोकस: ${formatMinutes(totals.focusMinutes)}, ब्रेक: ${totals.breaksCount}, पानी: ${totals.water} गिलास।`,
          `So far today: ${formatMinutes(totals.totalMins)} total (${formatMinutes(totals.workMins)} work/study, ${formatMinutes(totals.leisureMins)} leisure). Focus: ${formatMinutes(totals.focusMinutes)}, breaks: ${totals.breaksCount}, water: ${totals.water} glasses.`
        ),
        prefs
      ),
      action: { type: 'nav', route: 'wellbeing', label: pick('View Wellbeing', 'वेलबीइंग देखें', 'View Wellbeing') },
      personality: 'caring_friend'
    };
  }

  // Preference change shortcuts
  if (/quiet|silent|mute|disturb|kam reminder|stop|preference|setting|badal|voice|awaz/.test(raw)) {
    return {
      text: personalizeMessage(
        pick(
          'Bilkul, tumhara comfort sabse pehle hai. Tum Care Preferences mein jaakar frequency, quiet hours, language aur voice sab apne hisaab se set kar sakte ho — ya seedha neeche tap karo.',
          'बिल्कुल, आपका आराम सबसे पहले है। आप केयर सेटिंग्स में जाकर रिमाइंडर की संख्या, शांत घंटे, भाषा और आवाज़ सब बदल सकते हैं।',
          'Your comfort always comes first. You can adjust reminder frequency, quiet hours, language, and voice anytime in Care Preferences.'
        ),
        prefs
      ),
      action: { type: 'nav', route: 'care', label: pick('Open Care Preferences', 'केयर सेटिंग्स खोलें', 'Open Care Preferences') },
      personality: 'understanding_mother'
    };
  }

  // Stress / heavy / hectic day
  if (/hectic|stress|bura|heavy|low|sad|overwhelm|busy|hard|difficult|mushkil|pareshan|mood/.test(raw)) {
    return {
      text: personalizeMessage(
        pick(
          'Sun kar lagta hai aaj ka din kaafi bhaari ja raha hai. Main bilkul exact toh nahi jaan sakti ki tum kaisa feel kar rahe ho, par itna yaad rakhna — aaj perfect hona zaroori nahi hai. Thoda paani piyo, aur jab ready ho tab 1 minute saans lena.',
          'सुनकर लग रहा है आज का दिन भारी है। मैं ठीक-ठीक तो नहीं जान सकती कि तुम कैसा महसूस कर रहे हो, पर याद रखना — हर दिन परफ़ेक्ट होना ज़रूरी नहीं। थोड़ा पानी पी लो और खुद के साथ नरम रहो।',
          'It sounds like today has been carrying a lot. I cannot claim to know exactly how you feel, but I hope you give yourself room to go easy today. Maybe a sip of water and a slow minute whenever you are ready.'
        ),
        prefs
      ),
      action: { type: 'moment', activityId: 'breathe', label: t(LITTLE_MOMENTS[0].title, lang) },
      personality: 'supportive_friend'
    };
  }

  // Focus request
  if (/focus|padhai|study|kaam|work|timer/.test(raw)) {
    return {
      text: personalizeMessage(
        pick(
          'Chalo! Ek shaant sa focus block lagate hain. Beech mein main bilkul disturb nahi karungi.',
          'चलो! एक शांत फ़ोकस सेशन शुरू करते हैं। बीच में मैं बिल्कुल दखल नहीं दूँगी।',
          'Let us start a calm focus session. I will stay completely quiet until you are done.'
        ),
        prefs
      ),
      action: { type: 'nav', route: 'wellbeing', label: pick('Open Focus Timer', 'फ़ोकस टाइमर खोलें', 'Open Focus Timer') },
      personality: 'understanding_mother'
    };
  }

  // Encouragement / proud / praise
  if (/encourage|motivate|proud|good|achha|badiya|win|happy|khush|thanks|thank|shukriya/.test(raw)) {
    return {
      text: personalizeMessage(
        pick(
          'Shukriya share karne ke liye! ❤️ Chhoti-chhoti koshishein hi real progress hoti hain. Tum apni pace pe achha kar rahe ho.',
          'बात साझा करने के लिए शुक्रिया! ❤️ छोटी-छोटी कोशिशें ही असली तरक़्क़ी होती हैं। तुम अपनी रफ़्तार से अच्छा कर रहे हो।',
          'Thank you for sharing that! ❤️ Small, honest efforts are what lasting wellbeing is built from. Keep going at your own pace.'
        ),
        prefs
      ),
      action: null,
      personality: 'proud_mother'
    };
  }

  // Honesty / identity boundary check
  if (/real mom|asli maa|mother|biological|human|insaan|who are you|kaun ho/.test(raw)) {
    return {
      text: personalizeMessage(
        pick(
          'Main tumhari asli maa nahi hoon aur na hi kisi insaan ki jagah lena chahti hoon. Main ek AI wellbeing companion hoon — bas motherly warmth ke saath tumhe apna khayal rakhna yaad dilane ke liye. 🙂',
          'मैं आपकी असली माँ नहीं हूँ और न ही किसी इंसान के रिश्ते की जगह लेना चाहती हूँ। मैं बस एक AI वेलबीइंग साथी हूँ जो प्यार से आपको खुद का ख्याल रखना याद दिलाती है। 🙂',
          'I am not your real mother, and I never want to replace human relationships. I am simply an AI wellbeing companion inspired by motherly warmth, here to gently remind you to care for yourself. 🙂'
        ),
        prefs
      ),
      action: null,
      personality: 'understanding_mother'
    };
  }

  // Default warm conversational response
  return {
    text: personalizeMessage(
      pick(
        'Main sun rahi hoon. Chaho toh batao aaj din kaisa gaya, koi chhota sa break activity try karein, ya apni screen habits ke baare mein baat karein. No rush. 😊',
        'मैं सुन रही हूँ। चाहो तो बताओ आज का दिन कैसा गया, कोई छोटा ब्रेक लें, या फ़ोन की आदतों पर बात करें। कोई जल्दी नहीं। 😊',
        'I am listening. Feel free to tell me how your day went, ask for a tiny break activity, or chat about your phone habits. No rush. 😊'
      ),
      prefs
    ),
    action: null,
    personality: 'caring_friend'
  };
}
