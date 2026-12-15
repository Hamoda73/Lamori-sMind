// src/utils/billboards.ts
// Drop real photos into  public/billboards/  (01.jpg, 02.jpg ...) and edit the lines below.
// Photos that don't exist yet are skipped, so nothing breaks while you collect them.
export type Billboard = { src: string; alt: string; caption: string }

export const billboards: Billboard[] = [
  { src: '/billboards/01.jpg', alt: 'A billboard glowing against the evening sky', caption: 'seen on the way to you' },
  { src: '/billboards/02.jpg', alt: 'A billboard high above a city street', caption: 'big city, soft heart' },
  { src: '/billboards/03.jpg', alt: 'A billboard at golden hour', caption: 'the sky showing off again' },
  { src: '/billboards/04.jpg', alt: 'A billboard lit up at night', caption: 'a little glow for your day' },
  { src: '/billboards/05.jpg', alt: 'A roadside billboard in the sun', caption: 'main character billboard' },
  { src: '/billboards/06.jpg', alt: 'A billboard among the rooftops', caption: 'this one is yours' },
]