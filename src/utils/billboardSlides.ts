// src/utils/billboardSlides.ts
// What plays on the billboard, in order. Mix quotes and photos however you like.
// Photos: save them in  public/billboards/  (01.jpg, 02.jpg ...). Missing ones are skipped.

export type Tone = 'pink' | 'butter' | 'sky' | 'mint' | 'lilac' | 'peach'

export type Slide =
  | { kind: 'quote'; text: string; by?: string; tone: Tone; highlight?: string }
  | { kind: 'photo'; src: string; alt: string; caption?: string }

export const slides: Slide[] = [
  { kind: 'quote', text: 'Lamori, you’re a whole vibe.', by: 'from me', tone: 'pink', highlight: 'vibe' },
  { kind: 'photo', src: '/billboards/01.jpg', alt: 'A photo for Lamori', caption: 'seen on the way to you' },
  { kind: 'quote', text: 'Soft is not weak.', tone: 'butter', highlight: 'Soft' },
  { kind: 'photo', src: '/billboards/02.jpg', alt: 'A photo for Lamori', caption: 'big city, soft heart' },
  { kind: 'quote', text: 'No pressure. Just love.', by: 'always', tone: 'lilac', highlight: 'love' },
  { kind: 'photo', src: '/billboards/03.jpg', alt: 'A photo for Lamori', caption: 'the sky showing off again' },
  { kind: 'quote', text: 'Take the long way today.', tone: 'mint', highlight: 'long way' },
  { kind: 'photo', src: '/billboards/04.jpg', alt: 'A photo for Lamori', caption: 'a little glow for your day' },
  { kind: 'quote', text: 'Be gentle with yourself. You’re doing better than you think.', by: 'from me', tone: 'sky', highlight: 'gentle' },
  { kind: 'quote', text: 'Nobody does you better.', tone: 'peach', highlight: 'you' },
]