import { Bow, EMOJI_CDN } from '@/constants/bowtiful';

export type Category = {
  id: string;
  name: string;
  image: string;
  color: string;
};

export const categories: Category[] = [
  {
    id: 'pretty-pens',
    name: 'Pretty Pens',
    image: `${EMOJI_CDN}/Pen/3D/pen_3d.png`,
    color: Bow.blush,
  },
  {
    id: 'sweet-treats',
    name: 'Sweet Treats',
    image: `${EMOJI_CDN}/Shortcake/3D/shortcake_3d.png`,
    color: Bow.butter,
  },
  {
    id: 'desk-cuties',
    name: 'Desk Cuties',
    image: `${EMOJI_CDN}/Alarm%20clock/3D/alarm_clock_3d.png`,
    color: Bow.lavender,
  },
  {
    id: 'sip-carry',
    name: 'Sip & Carry',
    image: `${EMOJI_CDN}/Bubble%20tea/3D/bubble_tea_3d.png`,
    color: Bow.mint,
  },
  {
    id: 'cozy-room',
    name: 'Cozy Room',
    image: `${EMOJI_CDN}/Teddy%20bear/3D/teddy_bear_3d.png`,
    color: Bow.peach,
  },
  {
    // A real category with no products yet, used to show the empty state.
    id: 'gift-corner',
    name: 'Gift Corner',
    image: `${EMOJI_CDN}/Wrapped%20gift/3D/wrapped_gift_3d.png`,
    color: Bow.sky,
  },
];
