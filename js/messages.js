// Gentle — Controlled Multilingual Message Library & Copy
// Languages: Natural Hinglish (default), Hindi (हिन्दी), English.
// Boundaries: Never claims to be biological mother, never shames/guilts, never fabricates knowledge of exact feelings.

export const CORE_PROMISE = {
  hinglish: 'Main tumhara phone control nahi karungi. Bas kabhi-kabhi tumhe khud ka khayal rakhna yaad dilaungi.',
  hindi: 'मैं तुम्हारा फ़ोन कंट्रोल नहीं करूँगी। बस कभी-कभी तुम्हें खुद का ख्याल रखना याद दिलाऊँगी।',
  english: "I won't control your phone. I'll just gently remind you to take care of yourself once in a while."
};

export const PERSONALITY_LABELS = {
  affectionate_mother: {
    hinglish: 'Affectionate Mother',
    hindi: 'स्नेही माँ जैसा भाव',
    english: 'Affectionate Mother',
    tone: 'Warm, caring, protective'
  },
  understanding_mother: {
    hinglish: 'Understanding Mother',
    hindi: 'समझदार माँ जैसा भाव',
    english: 'Understanding Mother',
    tone: 'Respectful, modern, zero pressure'
  },
  caring_friend: {
    hinglish: 'Caring Friend',
    hindi: 'ख्याल रखने वाला दोस्त',
    english: 'Caring Friend',
    tone: 'Casual, warm, lighthearted'
  },
  proud_mother: {
    hinglish: 'Proud, Affectionate Mother',
    hindi: 'गर्व महसूस करने वाली स्नेही माँ',
    english: 'Proud, Affectionate Mother',
    tone: 'Celebratory, encouraging'
  },
  supportive_friend: {
    hinglish: 'Supportive Friend',
    hindi: 'सपोर्टिव दोस्त',
    english: 'Supportive Friend',
    tone: 'Gentle, relatable, steady'
  },
  gentle_firm_mother: {
    hinglish: 'Gentle but Firm Mother',
    hindi: 'नरम पर थोड़ी पक्की माँ जैसा भाव',
    english: 'Gentle but Firm Mother',
    tone: 'Honest, kind, never shaming'
  },
  quiet_companion: {
    hinglish: 'Quiet & Respectful Companion',
    hindi: 'शांत और सम्मानजनक साथी',
    english: 'Quiet & Respectful Companion',
    tone: 'Silent when you need focus'
  }
};

export const CATEGORY_LABELS = {
  contextual: { hinglish: 'Contextual care', hindi: 'स्थिति-आधारित ख्याल', english: 'Contextual care', chip: 'chip-clay' },
  spontaneous: { hinglish: 'Spontaneous affection', hindi: 'प्यारा सा हाल-चाल', english: 'Spontaneous affection', chip: 'chip-gold' },
  challenge: { hinglish: 'Tiny challenge', hindi: 'छोटी सी चुनौती', english: 'Tiny challenge', chip: 'chip-sage' },
  encouragement: { hinglish: 'Gentle encouragement', hindi: 'प्यारा प्रोत्साहन', english: 'Gentle encouragement', chip: 'chip-sage' },
  playful: { hinglish: 'Playful reminder', hindi: 'मज़ेदार याद-दिलावा', english: 'Playful reminder', chip: 'chip-rose' },
  celebration: { hinglish: 'Celebration', hindi: 'छोटी सी खुशी', english: 'Celebration', chip: 'chip-gold' }
};

// Controlled Message Library — structured variations, duplicate-prevention friendly
export const MESSAGE_LIBRARY = [
  // 1. Contextual care
  {
    id: 'ctx_1', category: 'contextual', personality: 'affectionate_mother', activity: 'look_outside',
    text: {
      hinglish: 'Beta, kaafi der se screen dekh rahe ho. Thodi der aankhon ko aaram de do na. ❤️',
      hindi: 'बेटा, काफ़ी देर से स्क्रीन देख रहे हो। थोड़ी देर आँखों को आराम दे दो न। ❤️',
      english: 'You have been looking at the screen for a while. Give your eyes a soft little rest? ❤️'
    }
  },
  {
    id: 'ctx_2', category: 'contextual', personality: 'affectionate_mother', activity: 'eyes_closed',
    text: {
      hinglish: 'Bahut der ho gayi phone chalate hue. Bas 30 seconds aankhein band karke baithte hain?',
      hindi: 'बहुत देर हो गई फ़ोन चलाते हुए। बस 30 सेकंड आँखें बंद करके बैठें?',
      english: 'It has been a long stretch on your phone. Want to close your eyes for just 30 seconds?'
    }
  },
  {
    id: 'ctx_3', category: 'contextual', personality: 'understanding_mother', activity: 'breathe',
    text: {
      hinglish: 'Aaj ka din thoda hectic lag raha hai. Agar possible ho toh 2 minute ka break le lo. No pressure.',
      hindi: 'आज का दिन थोड़ा भागदौड़ वाला लग रहा है। अगर मुमकिन हो तो 2 मिनट का ब्रेक ले लो। कोई दबाव नहीं।',
      english: 'Today looks a bit full. If you can spare 2 minutes for a breather, take it. No pressure at all.'
    }
  },
  {
    id: 'ctx_4', category: 'contextual', personality: 'gentle_firm_mother', activity: 'phone_aside',
    text: {
      hinglish: 'Ek-do baar pehle bhi lamba session chala tha aaj. Chalo ab 5 minute phone side mein rakh dein?',
      hindi: 'एक-दो बार पहले भी लंबा सेशन चला था आज। चलो अब 5 मिनट फ़ोन साइड में रख दें?',
      english: 'A couple of long sessions stacked up today. How about setting the phone aside for 5 quiet minutes?'
    }
  },
  {
    id: 'ctx_5', category: 'contextual', personality: 'understanding_mother', activity: 'stretch',
    text: {
      hinglish: 'Kaam ya scrolling, gardan aur kandhon ko thoda stretch pasand aayega. Ek minute loge?',
      hindi: 'काम हो या स्क्रॉलिंग, गर्दन और कंधों को थोड़ा स्ट्रेच पसंद आएगा। एक मिनट लोगे?',
      english: 'Whether it was work or scrolling, your shoulders would love a gentle stretch. Got a minute?'
    }
  },

  // 2. Spontaneous affection
  {
    id: 'spon_1', category: 'spontaneous', personality: 'caring_friend', activity: 'water',
    text: {
      hinglish: 'Paani piya? Thoda hydrate bhi kar lo. 😊',
      hindi: 'पानी पिया? थोड़ा पानी भी पी लो न। 😊',
      english: 'Have you had some water recently? A quick sip always helps. 😊'
    }
  },
  {
    id: 'spon_2', category: 'spontaneous', personality: 'affectionate_mother', activity: null,
    text: {
      hinglish: 'Bas aise hi poochne aayi thi... sab theek chal raha hai na? 😊',
      hindi: 'बस ऐसे ही पूछने आई थी... सब ठीक चल रहा है न? 😊',
      english: 'Just stopped by to check in... is everything going okay today? 😊'
    }
  },
  {
    id: 'spon_3', category: 'spontaneous', personality: 'understanding_mother', activity: 'look_outside',
    text: {
      hinglish: 'Aaj apne liye bhi thoda waqt nikaal lena. Kaam toh chalta rehta hai.',
      hindi: 'आज अपने लिए भी थोड़ा वक़्त निकाल लेना। काम तो चलता रहता है।',
      english: 'Try to keep a tiny pocket of time just for yourself today. Everything else can wait a bit.'
    }
  },
  {
    id: 'spon_4', category: 'spontaneous', personality: 'caring_friend', activity: 'walk',
    text: {
      hinglish: 'Oye, ek chhota sa break ho jaaye? Phone toh yahin hai, kahin bhaag nahi raha. 😄',
      hindi: 'ओए, एक छोटा सा ब्रेक हो जाए? फ़ोन तो यहीं है, कहीं भाग नहीं रहा। 😄',
      english: 'Hey, up for a tiny break? The phone is staying right here, it is not running away. 😄'
    }
  },

  // 3. Tiny challenges
  {
    id: 'chal_1', category: 'challenge', personality: 'caring_friend', activity: 'breathe',
    text: {
      hinglish: 'Chalo, ek minute saath mein breathe karte hain?',
      hindi: 'चलो, एक मिनट साथ में गहरी साँस लेते हैं?',
      english: 'Want to take one calm minute to breathe together?'
    }
  },
  {
    id: 'chal_2', category: 'challenge', personality: 'affectionate_mother', activity: 'eyes_closed',
    text: {
      hinglish: '30 seconds ke liye aankhein band kar lo. Duniya yahin rukegi.',
      hindi: '30 सेकंड के लिए आँखें बंद कर लो। दुनिया यहीं रुकेगी।',
      english: 'Close your eyes for 30 quiet seconds. Everything can pause for half a minute.'
    }
  },
  {
    id: 'chal_3', category: 'challenge', personality: 'caring_friend', activity: 'look_outside',
    text: {
      hinglish: 'Window ke paas jaakar thodi fresh air le aao. Aasman dekha aaj?',
      hindi: 'खिड़की के पास जाकर थोड़ी ताज़ी हवा ले आओ। आज आसमान देखा?',
      english: 'Step by a window for a minute of fresh air. Notice the sky today?'
    }
  },
  {
    id: 'chal_4', category: 'challenge', personality: 'affectionate_mother', activity: 'stretch',
    text: {
      hinglish: 'Chalo, shoulders ko 3 baar dheere-dheere roll karo. Light feel hoga.',
      hindi: 'चलो, कंधों को 3 बार धीरे-धीरे घुमाओ। हल्का महसूस होगा।',
      english: 'Roll your shoulders gently three times. It really loosens things up.'
    }
  },

  // 4. Gentle encouragement
  {
    id: 'enc_1', category: 'encouragement', personality: 'affectionate_mother', activity: null,
    text: {
      hinglish: 'Aaj thoda kam screen time raha. Small steps matter, beta.',
      hindi: 'आज थोड़ा कम स्क्रीन टाइम रहा। छोटे कदम भी बहुत मायने रखते हैं।',
      english: 'A little less screen time today. Small, quiet steps really count.'
    }
  },
  {
    id: 'enc_2', category: 'encouragement', personality: 'supportive_friend', activity: null,
    text: {
      hinglish: 'Perfect hona zaroori nahi. Bas dheere-dheere better hona hai.',
      hindi: 'परफ़ेक्ट होना ज़रूरी नहीं। बस धीरे-धीरे बेहतर होना है।',
      english: 'No need to be perfect. Just drifting gently toward better habits is plenty.'
    }
  },
  {
    id: 'enc_3', category: 'encouragement', personality: 'understanding_mother', activity: 'water',
    text: {
      hinglish: 'Kuch din heavy hote hain, koi baat nahi. Tum apni koshish kar rahe ho, wahi kaafi hai.',
      hindi: 'कुछ दिन भारी होते हैं, कोई बात नहीं। तुम अपनी कोशिश कर रहे हो, वही काफ़ी है।',
      english: 'Some days are heavier than others, and that is okay. Showing up gently is enough.'
    }
  },

  // 5. Playful reminders
  {
    id: 'play_1', category: 'playful', personality: 'caring_friend', activity: 'look_outside',
    text: {
      hinglish: 'Reels ki duniya se thoda bahar bhi aa jao. Asli duniya bhi khoobsurat hai. 😄',
      hindi: 'रील्स की दुनिया से थोड़ा बाहर भी आ जाओ। असली दुनिया भी खूबसूरत है। 😄',
      english: 'Step out of the feed for a minute. The offline world has good lighting too. 😄'
    }
  },
  {
    id: 'play_2', category: 'playful', personality: 'affectionate_mother', activity: 'phone_aside',
    text: {
      hinglish: 'Bas bas, thoda phone ko bhi rest de do! Usko bhi battery saans lene do. 😄',
      hindi: 'बस बस, थोड़ा फ़ोन को भी आराम दे दो! उसकी स्क्रीन को भी चैन लेने दो। 😄',
      english: 'Okay, okay — give your phone a little nap too! Let the screen catch its breath. 😄'
    }
  },
  {
    id: 'play_3', category: 'playful', personality: 'caring_friend', activity: 'walk',
    text: {
      hinglish: 'Ek minute chal ke aao, warna chair se dosti bahut gehri ho jaayegi. 😄',
      hindi: 'एक मिनट चलकर आओ, वरना कुर्सी से दोस्ती बहुत गहरी हो जाएगी। 😄',
      english: 'Take a two-minute stroll before your chair claims you permanently. 😄'
    }
  },

  // 6. Celebration
  {
    id: 'cel_1', category: 'celebration', personality: 'proud_mother', activity: null,
    text: {
      hinglish: 'Wah! Aaj tumne apna focus goal complete kar liya. Proud of you! ❤️',
      hindi: 'वाह! आज तुमने अपना फ़ोकस गोल पूरा कर लिया। बहुत गर्व हुआ! ❤️',
      english: 'Look at that — you finished your focus goal today. So proud of you! ❤️'
    }
  },
  {
    id: 'cel_2', category: 'celebration', personality: 'proud_mother', activity: null,
    text: {
      hinglish: 'Dekha, chhoti-chhoti changes bhi matter karti hain. Aaj khud ke liye achhe breaks liye!',
      hindi: 'देखा, छोटे-छोटे बदलाव भी कितने मायने रखते हैं। आज खुद के लिए अच्छे ब्रेक लिए!',
      english: 'See how the little pauses add up? You gave yourself real breathing room today!'
    }
  },
  {
    id: 'cel_3', category: 'celebration', personality: 'proud_mother', activity: null,
    text: {
      hinglish: 'Bahut badhiya! Pehle se kam scrolling aur zyada sukoon. Keep it light and steady.',
      hindi: 'बहुत बढ़िया! पहले से कम स्क्रॉलिंग और ज़्यादा सुकून। ऐसे ही आराम से आगे बढ़ते रहो।',
      english: 'Lovely progress — fewer long scrolls and a calmer rhythm today. Keep it light and steady.'
    }
  }
];

// Adjust affectionate "beta" usage gracefully based on user preference and nickname
export function personalizeMessage(rawText, prefs) {
  let text = rawText;
  const name = (prefs?.name || '').trim();
  if (!prefs?.allowBeta) {
    text = text
      .replace(/\bBeta,\s*/g, name ? `${name}, ` : '')
      .replace(/,\s*beta\./g, name ? `, ${name}.` : '.')
      .replace(/बेटा,\s*/g, name ? `${name}, ` : '');
  } else if (name && Math.random() < 0.35) {
    // Keep "beta" natural and unforced by occasionally swapping with the user's name
    text = text
      .replace(/\bBeta,/g, `${name},`)
      .replace(/,\s*beta\./g, `, ${name}.`);
  }
  return text;
}

// Module C — Little Moments (all 7 PRD activities)
export const LITTLE_MOMENTS = [
  {
    id: 'breathe',
    emoji: '🌬️',
    durationSec: 60,
    durationMins: 1,
    colorBg: 'var(--sage-soft)',
    mode: 'breathing',
    title: {
      hinglish: 'One-minute breathing',
      hindi: 'एक मिनट गहरी साँस',
      english: 'One-minute breathing'
    },
    invite: {
      hinglish: 'Dheere-dheere saans lo aur chhodo. Bas ek minute apne liye.',
      hindi: 'धीरे-धीरे साँस लो और छोड़ो। बस एक मिनट अपने लिए।',
      english: 'Slow inhales, softer exhales. Just one quiet minute for yourself.'
    },
    done: {
      hinglish: 'Bahut achha. Feel hua thoda halka? Bas itna hi kaafi tha.',
      hindi: 'बहुत अच्छा। थोड़ा हल्का लगा? बस इतना ही काफ़ी था।',
      english: 'Lovely. Feel even a tiny bit lighter? That is all you needed.'
    }
  },
  {
    id: 'eyes_closed',
    emoji: '😌',
    durationSec: 30,
    durationMins: 1,
    colorBg: 'var(--clay-soft)',
    mode: 'timer',
    title: {
      hinglish: 'Close eyes — 30 sec',
      hindi: 'आँखें बंद — 30 सेकंड',
      english: 'Close your eyes — 30 sec'
    },
    invite: {
      hinglish: 'Screen ki roshni se 30 seconds ki chhutti. Kaanon ko bhi sukoon milega.',
      hindi: 'स्क्रीन की रोशनी से 30 सेकंड की छुट्टी। आँखों को आराम मिलेगा।',
      english: 'A quick 30-second pause from screen light. Soften your shoulders too.'
    },
    done: {
      hinglish: 'Aankhon ko definitely achha laga hoga. 😊',
      hindi: 'आँखों को ज़रूर अच्छा लगा होगा। 😊',
      english: 'Your eyes definitely appreciated that tiny pause. 😊'
    }
  },
  {
    id: 'look_outside',
    emoji: '🌤️',
    durationSec: 60,
    durationMins: 1,
    colorBg: 'var(--sky-soft)',
    mode: 'timer',
    title: {
      hinglish: 'Look outside — 1 min',
      hindi: 'बाहर देखो — 1 मिनट',
      english: 'Look outside — 1 min'
    },
    invite: {
      hinglish: 'Window ke bahar door kisi cheez ko dekho — ped, aasman, ya road.',
      hindi: 'खिड़की के बाहर दूर किसी चीज़ को देखो — पेड़, आसमान, या सड़क।',
      english: 'Look at something far outside your window — trees, sky, or the street.'
    },
    done: {
      hinglish: 'Natural light ka apna hi sukoon hota hai. Fresh laga?',
      hindi: 'नेचुरल लाइट का अपना ही सुकून होता है। फ्रेश लगा?',
      english: 'Real daylight always resets the mind a little. Feeling fresher?'
    }
  },
  {
    id: 'stretch',
    emoji: '🧘',
    durationSec: 60,
    durationMins: 1,
    colorBg: 'var(--marigold-soft)',
    mode: 'steps',
    steps: [
      { hinglish: 'Kandhon ko kaanon tak upar uthao aur dheere se chhodo (20s)', hindi: 'कंधों को कानों तक उठाओ और धीरे से छोड़ो (20s)', english: 'Lift shoulders toward your ears and drop softly (20s)' },
      { hinglish: 'Gardan ko left aur right gently jhukao (20s)', hindi: 'गर्दन को बाएँ और दाएँ धीरे से झुकाओ (20s)', english: 'Tilt your head gently left and right (20s)' },
      { hinglish: 'Dono haath upar faila kar lambi angdai lo (20s)', hindi: 'दोनों हाथ ऊपर फैलाकर लंबी अंगड़ाई लो (20s)', english: 'Reach both arms up for a soft, tall stretch (20s)' }
    ],
    title: {
      hinglish: 'Stretch your shoulders',
      hindi: 'कंधों को स्ट्रेच करो',
      english: 'Stretch your shoulders'
    },
    invite: {
      hinglish: 'Phone pakadne se jo tightness aayi hai, use dheere se nikaal dein.',
      hindi: 'फ़ोन पकड़ने से जो खिंचाव आया है, उसे धीरे से निकाल दें।',
      english: 'Release the quiet tension from looking down at a screen.'
    },
    done: {
      hinglish: 'Shabash! Body bhi yaad dila rahi thi ki usse move karna hai.',
      hindi: 'शाबाश! शरीर को भी हल्कापन मिला होगा।',
      english: 'Nicely done! Your body definitely felt that little care.'
    }
  },
  {
    id: 'water',
    emoji: '💧',
    durationSec: 15,
    durationMins: 1,
    colorBg: 'var(--sky-soft)',
    mode: 'instant',
    title: {
      hinglish: 'Drink some water',
      hindi: 'थोड़ा पानी पी लो',
      english: 'Drink some water'
    },
    invite: {
      hinglish: 'Ek glass paani dheere-dheere piyo. Koi jaldi nahi.',
      hindi: 'एक गिलास पानी धीरे-धीरे पियो। कोई जल्दी नहीं।',
      english: 'Pour a glass of water and sip it slowly. No rush.'
    },
    done: {
      hinglish: 'Paani pee liya — achha laga na? +1 glass logged.',
      hindi: 'पानी पी लिया — अच्छा लगा न? +1 गिलास जुड़ गया।',
      english: 'Hydrated and cared for. +1 glass gently logged.'
    }
  },
  {
    id: 'walk',
    emoji: '🚶',
    durationSec: 120,
    durationMins: 2,
    colorBg: 'var(--sage-soft)',
    mode: 'timer',
    title: {
      hinglish: 'Walk for 2 minutes',
      hindi: '2 मिनट टहल आओ',
      english: 'Walk for 2 minutes'
    },
    invite: {
      hinglish: 'Bas room mein ya balcony tak thoda chal aao. Energy shift ho jaayegi.',
      hindi: 'बस कमरे में या बालकनी तक थोड़ा चल आओ। मन फ्रेश हो जाएगा।',
      english: 'Take an easy two-minute stroll inside or near your balcony.'
    },
    done: {
      hinglish: 'Do minute ka walk bhi kamaal karta hai. +200 gentle steps!',
      hindi: 'दो मिनट की वॉक भी कमाल करती है। +200 कदम जुड़ गए!',
      english: 'Even two minutes of walking shifts the mood. +200 steps added!'
    }
  },
  {
    id: 'phone_aside',
    emoji: '📵',
    durationSec: 300,
    durationMins: 5,
    colorBg: 'var(--rose-soft)',
    mode: 'timer',
    title: {
      hinglish: 'Phone side mein — 5 min',
      hindi: 'फ़ोन साइड में — 5 मिनट',
      english: 'Phone aside — 5 min'
    },
    invite: {
      hinglish: 'Screen ulti karke 5 minute aise hi baitho. Chai, gaana, ya bas khamoshi.',
      hindi: 'स्क्रीन पलटकर 5 मिनट ऐसे ही बैठो। चाय, संगीत, या बस शांति।',
      english: 'Flip the screen face down for 5 minutes. Tea, music, or quiet.'
    },
    done: {
      hinglish: '5 minute bilkul screen-free! Yeh chhota break bhi jeet hai.',
      hindi: '5 मिनट बिल्कुल स्क्रीन-फ़्री! यह छोटा ब्रेक भी बड़ी जीत है।',
      english: 'Five quiet, screen-free minutes. That is a real win.'
    }
  }
];

export const UI_COPY = {
  nav: {
    home: { hinglish: 'Home', hindi: 'होम', english: 'Home' },
    wellbeing: { hinglish: 'Wellbeing', hindi: 'वेलबीइंग', english: 'Wellbeing' },
    moments: { hinglish: 'Moments', hindi: 'पल', english: 'Moments' },
    talk: { hinglish: 'Talk', hindi: 'बातचीत', english: 'Talk' },
    care: { hinglish: 'Care', hindi: 'केयर', english: 'Care' }
  },
  greetings: {
    morning: {
      hinglish: 'Good morning',
      hindi: 'सुप्रभात',
      english: 'Good morning'
    },
    afternoon: {
      hinglish: 'Dopahar ka salaam',
      hindi: 'नमस्ते',
      english: 'Good afternoon'
    },
    evening: {
      hinglish: 'Shaam mubarak',
      hindi: 'शुभ संध्या',
      english: 'Good evening'
    },
    night: {
      hinglish: 'Shubh raatri',
      hindi: 'शुभ रात्रि',
      english: 'Quiet night'
    }
  },
  moods: [
    { id: 'good', emoji: '😊', label: { hinglish: 'Acha lag raha', hindi: 'अच्छा लग रहा', english: 'Feeling good' } },
    { id: 'tired', emoji: '😴', label: { hinglish: 'Thoda thaka', hindi: 'थोड़ा थका हुआ', english: 'A bit tired' } },
    { id: 'busy', emoji: '💼', label: { hinglish: 'Busy din', hindi: 'व्यस्त दिन', english: 'Busy day' } },
    { id: 'overwhelmed', emoji: '☁️', label: { hinglish: 'Thoda heavy', hindi: 'थोड़ा भारी मन', english: 'A bit heavy' } }
  ]
};

export function t(obj, lang = 'hinglish') {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.hinglish || obj.english || '';
}
