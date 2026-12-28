// Where each card sits, per screen size. All numbers are grid cells (one
// cell = --grid, 20px), so every edge lands on a dot of the background.
//
// A layout is chosen by the desk's width: the first one whose `min` fits.
// `size` is the area the layout was drawn for; on bigger screens it's centered.
// `at` is [column, row] for each card id; `z` is the starting stacking order.
// A layout without `at` stacks the cards in one column and turns dragging off.
// A card missing from `at` is placed below the others, so adding a card never breaks a layout.

// Card widths in cells, by kind. Shared by every layout.
export const WIDTH = {
  name: 11,
  theme: 10,
  quote: 19,
  status: 13,
  about: 19,
  project: 15,
  writing: 18,
  journal: 15,
  music: 15,
  elsewhere: 21,
  letter: 14,
};

export const LAYOUTS = [
  // Wide and medium fit a window about 780px tall, so the default view doesn't
  // scroll on a laptop. The five projects are a cascade with ex.st in front.
  {
    id: 'wide',
    min: 1440,
    size: [72, 38],
    at: {
      name: [1, 1], theme: [61, 34], quote: [0, 5], about: [0, 13], music: [1, 26],
      exst: [36, 9], 'lok-computer': [32, 7], 'blocks-canvas': [28, 5], 'blocks-new-tab': [24, 3], 'blocks-feed': [20, 1],
      status: [58, 1], elsewhere: [50, 7], journal: [56, 17], writing: [17, 29], letter: [38, 32],
    },
    z: {
      name: 1, status: 2, journal: 3, theme: 4, quote: 5, about: 6, writing: 7, music: 8,
      'blocks-feed': 9, 'blocks-new-tab': 10, letter: 11, 'blocks-canvas': 12, 'lok-computer': 13, exst: 14, elsewhere: 15,
    },
  },
  {
    id: 'medium',
    min: 1140,
    size: [57, 38],
    at: {
      name: [6, 0], theme: [47, 26], quote: [0, 4], about: [0, 12], music: [2, 25],
      exst: [24, 8], 'lok-computer': [23, 6], 'blocks-canvas': [22, 4], 'blocks-new-tab': [21, 2], 'blocks-feed': [20, 0],
      status: [40, 0], letter: [43, 6], journal: [42, 11], writing: [16, 29], elsewhere: [36, 29],
    },
    z: {
      quote: 1, music: 2, status: 3, journal: 4, letter: 5, theme: 6,
      'blocks-feed': 7, 'blocks-new-tab': 8, 'blocks-canvas': 9, 'lok-computer': 10, exst: 11,
      elsewhere: 12, writing: 13, about: 14, name: 15,
    },
  },
  // Square-ish windows around 1024px: everything fits a 1024 x 1024 window. The
  // cascade runs down to the left, so the journal can sit over its lower right.
  {
    id: 'square',
    min: 960,
    size: [48, 48],
    at: {
      name: [1, 0], quote: [0, 4], about: [0, 12], music: [1, 25],
      letter: [20, 0], status: [35, 0],
      'blocks-feed': [33, 6], 'blocks-new-tab': [30, 8], 'blocks-canvas': [27, 10], 'lok-computer': [23, 12], exst: [19, 14],
      journal: [33, 20], elsewhere: [0, 37], writing: [22, 37], theme: [38, 46],
    },
    z: {
      name: 1, quote: 2, about: 3, music: 4, letter: 5, status: 6, elsewhere: 7, writing: 8, theme: 9,
      'blocks-feed': 10, 'blocks-new-tab': 11, 'blocks-canvas': 12, 'lok-computer': 13, exst: 14, journal: 15,
    },
  },
  // Tablets and narrow windows: taller than a screen, so this one scrolls.
  {
    id: 'tablet',
    min: 760,
    size: [38, 66],
    at: {
      name: [2, 1], theme: [14, 1], status: [25, 1], quote: [0, 5], about: [19, 7],
      exst: [7, 32], 'lok-computer': [6, 27], 'blocks-canvas': [4, 23], 'blocks-new-tab': [2, 18], 'blocks-feed': [0, 13],
      journal: [22, 29], writing: [20, 20], music: [23, 46], elsewhere: [0, 54], letter: [22, 58],
    },
    z: {
      elsewhere: 1, quote: 2, about: 3, name: 4, theme: 5, status: 6,
      'blocks-feed': 7, 'blocks-new-tab': 8, 'blocks-canvas': 9, 'lok-computer': 10, exst: 11,
      writing: 12, journal: 13, music: 14, letter: 15,
    },
  },
  { id: 'column', min: 0 },
];
