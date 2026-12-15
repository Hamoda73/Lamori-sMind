/* ADD these three entries inside `signals` in moods.ts:

  pause: { label: 'Pause. I’m overwhelmed', symbol: '‖', hint: 'She needs to stop the conversation. Stop kindly, right now, and let her come back to it.' },
  not_mad: { label: 'I’m not mad, just overwhelmed', symbol: '☂', hint: 'It isn’t anger at you. Stay calm and don’t push.' },
  talk_not_yet: { label: 'I want to talk, just not yet', symbol: '⏳', hint: 'She does want to talk. Wait for her.' },
*/

export const statuses = {
  open: 'Open to chatting',
  good: 'Feeling good',
  low: 'Low battery',
  quiet: 'Need quiet',
} as const
export type StatusKey = keyof typeof statuses

export const replies = {
  got_it: 'Got it, I’m here',
  take_time: 'Take all the time you need',
  love_you: 'Love you. No reply needed',
  hug: 'Sending a hug',
} as const
export type ReplyKey = keyof typeof replies

export const letterCategories = {
  miss_me: 'Open when you miss me',
  sad: 'Open when you’re sad',
  cant_sleep: 'Open when you can’t sleep',
  mad: 'Open when you’re mad at me',
  happy: 'Open when you’re happy',
  anytime: 'Open anytime',
} as const
export type LetterCategory = keyof typeof letterCategories