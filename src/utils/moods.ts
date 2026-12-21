// Change this to your name so the copy reads naturally for her.
export const PARTNER = 'him'

export const signals = {
  miss_you: {
    label: 'I miss you',
    symbol: '♡',
    hint: 'She misses you. A simple “miss you too” is plenty.',
  },
  thinking_of_you: {
    label: 'Thinking of you',
    symbol: '✦',
    hint: 'Just a little hello. No big reply needed.',
  },
  no_talk: {
    label: 'Not feeling talkative today',
    symbol: '☾',
    hint: 'Not about you. Skip the questions, send something light or nothing.',
  },
  need_space: {
    label: 'I need a little space',
    symbol: '◌',
    hint: 'She’s recharging. Give her room and don’t take it personally.',
  },
  rough_day: {
    label: 'Rough day. No advice please',
    symbol: '☁',
    hint: 'Just be warm. Listen if she talks, don’t try to fix it.',
  },
  good_day: {
    label: 'Good day',
    symbol: '☀',
    hint: 'She’s doing well. Be happy with her.',
  },
  want_hug: {
    label: 'I need a hug',
    symbol: '❀',
    hint: 'She’d love comfort. If you can, show up or send a long hug.',
  },
  talk_later: {
    label: 'Can we talk later?',
    symbol: '⌛',
    hint: 'She wants to talk, just not right now. Let her pick the time.',
  },
  love_you: {
    label: 'I love you',
    symbol: '❤',
    hint: 'Just love. Say it back if you like.',
  },
  take_care: {
    label: 'I need you to take care of me',
    symbol: '☕',
    hint: 'She needs some looking after. Check what would help.',
  },
  baby_me: {
    label: 'Baby me',
    symbol: '🧸',
    hint: 'She wants to be spoiled and fussed over. Be extra soft.',
  },
  movie_night: {
    label: 'Let’s watch a movie',
    symbol: '🎬',
    hint: 'Movie date. Let her pick, or offer two choices.',
  },
  call_me: {
    label: 'Let’s call',
    symbol: '📞',
    hint: 'She’d love to hear your voice. Call when you can.',
  },
  kiss_me: {
    label: 'I want a kiss',
    symbol: '💋',
    hint: 'Send one now, deliver the real one later.',
  },
  cuddle: {
    label: 'Come cuddle me',
    symbol: '🔥',
    hint: 'She wants you close. Very close.',
  },
  send_pic: {
    label: 'I need a picture of you now',
    symbol: '📸',
    hint: 'Tap Reply, choose Photo, and make her day.',
  },
} as const

export type SignalKey = keyof typeof signals

export const moods = {
  mad: { label: 'Mad', search: 'angry songs rage playlist', help: 'Let it out loud, then come back down.' },
  sad: { label: 'Sad', search: 'sad songs cry playlist', help: 'It’s okay to just feel it.' },
  anxious: { label: 'Anxious', search: 'calming songs anxiety playlist', help: 'Slow and steady.' },
  tired: { label: 'Tired', search: 'soft lofi sleepy playlist', help: 'Soft sounds, no effort.' },
  numb: { label: 'Numb', search: 'dreamy ambient songs playlist', help: 'Something to float with.' },
  happy: { label: 'Happy', search: 'feel good dance songs playlist', help: 'Turn it up.' },
  missing: { label: 'Missing someone', search: 'missing you songs playlist', help: 'Missing is allowed.' },
} as const

export type MoodKey = keyof typeof moods