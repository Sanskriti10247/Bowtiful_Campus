import { Bow, EMOJI_CDN } from '@/constants/bowtiful';
import type { Category } from '@/types/category';

// TEMPORARY (Assignment 9): Home now loads categories from Supabase, but the category
// screen and Explore still read these local arrays until Assignment 10.
// IDs match the real database IDs so navigation from Home still finds the right shelf.

export const categories: Category[] = [
  {
    id: '5',
    name: 'Pretty Pens',
    image: `${EMOJI_CDN}/Pen/3D/pen_3d.png`,
    color: Bow.blush,
  },
  {
    id: '6',
    name: 'Sweet Treats',
    image: `${EMOJI_CDN}/Shortcake/3D/shortcake_3d.png`,
    color: Bow.butter,
  },
  {
    id: '7',
    name: 'Desk Cuties',
    image: `${EMOJI_CDN}/Alarm%20clock/3D/alarm_clock_3d.png`,
    color: Bow.lavender,
  },
  {
    id: '8',
    name: 'Sip & Carry',
    image: `${EMOJI_CDN}/Bubble%20tea/3D/bubble_tea_3d.png`,
    color: Bow.mint,
  },
  {
    id: '9',
    name: 'Cozy Room',
    image: `${EMOJI_CDN}/Teddy%20bear/3D/teddy_bear_3d.png`,
    color: Bow.peach,
  },
  {
    // A real category with no products yet, used to show the empty state.
    id: '10',
    name: 'Gift Corner',
    image: `${EMOJI_CDN}/Wrapped%20gift/3D/wrapped_gift_3d.png`,
    color: Bow.sky,
  },
];
