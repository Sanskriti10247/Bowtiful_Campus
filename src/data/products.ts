import { EMOJI_CDN } from '@/constants/bowtiful';

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

export const products: Product[] = [
  // Pretty Pens
  {
    id: 'p1',
    categoryId: 'pretty-pens',
    name: 'Bow Gel Pen Set',
    price: 149,
    quantity: 'Pack of 6',
    image: `${EMOJI_CDN}/Pen/3D/pen_3d.png`,
  },
  {
    id: 'p2',
    categoryId: 'pretty-pens',
    name: 'Strawberry Milk Crayons',
    price: 99,
    quantity: '12 crayons',
    image: `${EMOJI_CDN}/Crayon/3D/crayon_3d.png`,
  },
  {
    id: 'p3',
    categoryId: 'pretty-pens',
    name: 'Pastel Pencil Bundle',
    price: 129,
    quantity: 'Set of 5',
    image: `${EMOJI_CDN}/Pencil/3D/pencil_3d.png`,
  },
  {
    id: 'p4',
    categoryId: 'pretty-pens',
    name: 'Ribbon Fountain Pen',
    price: 299,
    quantity: '1 pen + 2 refills',
    image: `${EMOJI_CDN}/Fountain%20pen/3D/fountain_pen_3d.png`,
  },

  // Sweet Treats
  {
    id: 's1',
    categoryId: 'sweet-treats',
    name: 'Strawberry Shortcake Cup',
    price: 89,
    quantity: '1 slice',
    image: `${EMOJI_CDN}/Shortcake/3D/shortcake_3d.png`,
  },
  {
    id: 's2',
    categoryId: 'sweet-treats',
    name: 'Pink Glaze Donut',
    price: 59,
    quantity: '1 piece',
    image: `${EMOJI_CDN}/Doughnut/3D/doughnut_3d.png`,
  },
  {
    id: 's3',
    categoryId: 'sweet-treats',
    name: 'Swirly Lollipops',
    price: 49,
    quantity: 'Pack of 4',
    image: `${EMOJI_CDN}/Lollipop/3D/lollipop_3d.png`,
  },
  {
    id: 's4',
    categoryId: 'sweet-treats',
    name: 'Butter Cookie Tin',
    price: 179,
    quantity: '200 g',
    image: `${EMOJI_CDN}/Cookie/3D/cookie_3d.png`,
  },
  {
    id: 's5',
    categoryId: 'sweet-treats',
    name: 'Choco Study Bites',
    price: 99,
    quantity: '100 g',
    image: `${EMOJI_CDN}/Chocolate%20bar/3D/chocolate_bar_3d.png`,
  },

  // Desk Cuties
  {
    id: 'd1',
    categoryId: 'desk-cuties',
    name: 'Bow Alarm Clock',
    price: 449,
    quantity: '1 piece',
    image: `${EMOJI_CDN}/Alarm%20clock/3D/alarm_clock_3d.png`,
  },
  {
    id: 'd2',
    categoryId: 'desk-cuties',
    name: 'Blossom Notebook',
    price: 129,
    quantity: 'A5, 120 pages',
    image: `${EMOJI_CDN}/Notebook%20with%20decorative%20cover/3D/notebook_with_decorative_cover_3d.png`,
  },
  {
    id: 'd3',
    categoryId: 'desk-cuties',
    name: 'Heart Paper Clips',
    price: 39,
    quantity: 'Box of 50',
    image: `${EMOJI_CDN}/Paperclip/3D/paperclip_3d.png`,
  },
  {
    id: 'd4',
    categoryId: 'desk-cuties',
    name: 'Sticky Memo Pad',
    price: 59,
    quantity: '100 sheets',
    image: `${EMOJI_CDN}/Memo/3D/memo_3d.png`,
  },
  {
    id: 'd5',
    categoryId: 'desk-cuties',
    name: 'Pastel Scissors',
    price: 79,
    quantity: '1 piece',
    image: `${EMOJI_CDN}/Scissors/3D/scissors_3d.png`,
  },
  {
    id: 'd6',
    categoryId: 'desk-cuties',
    name: 'Mini Ruler',
    price: 25,
    quantity: '15 cm',
    image: `${EMOJI_CDN}/Straight%20ruler/3D/straight_ruler_3d.png`,
  },

  // Sip & Carry
  {
    id: 'b1',
    categoryId: 'sip-carry',
    name: 'Boba Tumbler',
    price: 349,
    quantity: '500 ml',
    image: `${EMOJI_CDN}/Bubble%20tea/3D/bubble_tea_3d.png`,
  },
  {
    id: 'b2',
    categoryId: 'sip-carry',
    name: 'Strawberry Straw Cup',
    price: 299,
    quantity: '450 ml',
    image: `${EMOJI_CDN}/Cup%20with%20straw/3D/cup_with_straw_3d.png`,
  },
  {
    id: 'b3',
    categoryId: 'sip-carry',
    name: 'Bow Teacup',
    price: 199,
    quantity: '250 ml',
    image: `${EMOJI_CDN}/Teacup%20without%20handle/3D/teacup_without_handle_3d.png`,
  },
  {
    id: 'b4',
    categoryId: 'sip-carry',
    name: 'Cocoa Flask',
    price: 399,
    quantity: '350 ml',
    image: `${EMOJI_CDN}/Hot%20beverage/3D/hot_beverage_3d.png`,
  },

  // Cozy Room
  {
    id: 'c1',
    categoryId: 'cozy-room',
    name: 'Snuggle Teddy',
    price: 599,
    quantity: '30 cm',
    image: `${EMOJI_CDN}/Teddy%20bear/3D/teddy_bear_3d.png`,
  },
  {
    id: 'c2',
    categoryId: 'cozy-room',
    name: 'Cherry Blossom Candle',
    price: 249,
    quantity: '120 g',
    image: `${EMOJI_CDN}/Candle/3D/candle_3d.png`,
  },
  {
    id: 'c3',
    categoryId: 'cozy-room',
    name: 'Desk Plant Pal',
    price: 199,
    quantity: '1 pot',
    image: `${EMOJI_CDN}/Potted%20plant/3D/potted_plant_3d.png`,
  },
  {
    id: 'c4',
    categoryId: 'cozy-room',
    name: 'Heart Vanity Mirror',
    price: 349,
    quantity: '1 piece',
    image: `${EMOJI_CDN}/Mirror/3D/mirror_3d.png`,
  },
  {
    id: 'c5',
    categoryId: 'cozy-room',
    name: 'Fairy Night Lamp',
    price: 299,
    quantity: '1 lamp',
    image: `${EMOJI_CDN}/Light%20bulb/3D/light_bulb_3d.png`,
  },
];
