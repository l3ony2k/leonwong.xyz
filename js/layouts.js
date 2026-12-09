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
  about: 18,
  project: 15,
  writing: 18,
  journal: 15,
  music: 15,
  elsewhere: 21,
  letter: 14,
};

export const LAYOUTS = [
  {
    id: 'wide',
    min: 1440,
    size: [72, 45],
    at: {
      name: [4, 3], theme: [16, 4], quote: [15, 7], status: [56, 3], about: [5, 16],
      'lok-computer': [24, 17], 'blocks-canvas': [34, 3], 'blocks-new-tab': [40, 21], 'blocks-feed': [55, 22],
      writing: [35, 35], journal: [19, 32], elsewhere: [49, 10], letter: [56, 38], music: [4, 31],
    },
    z: {
      name: 3, theme: 3, quote: 4, status: 2, about: 2,
      'lok-computer': 5, 'blocks-canvas': 3, 'blocks-new-tab': 4, 'blocks-feed': 6,
      writing: 6, journal: 8, elsewhere: 7, letter: 3, music: 4,
    },
  },
  {
    id: 'medium',
    min: 1024,
    size: [51, 51],
    at: {
      name: [2, 2], theme: [14, 3], status: [36, 2], quote: [2, 6], about: [2, 15],
      'lok-computer': [23, 8], 'blocks-canvas': [25, 10], 'blocks-new-tab': [27, 12], 'blocks-feed': [29, 14],
      writing: [17, 30], journal: [2, 29], letter: [2, 41], elsewhere: [17, 40], music: [35, 29],
    },
    z: {
      name: 3, theme: 3, status: 2, quote: 4, about: 2,
      'lok-computer': 3, 'blocks-canvas': 4, 'blocks-new-tab': 5, 'blocks-feed': 6,
      writing: 7, journal: 6, letter: 8, elsewhere: 5, music: 6,
    },
  },
  {
    id: 'tablet',
    min: 760,
    size: [38, 57],
    at: {
      name: [1, 2], theme: [12, 3], status: [24, 2], quote: [1, 6], about: [20, 8],
      'lok-computer': [1, 16], 'blocks-canvas': [3, 18], 'blocks-new-tab': [5, 20], 'blocks-feed': [7, 22],
      writing: [17, 47], elsewhere: [1, 37], journal: [22, 22], letter: [2, 47], music: [22, 34],
    },
    z: {
      name: 3, theme: 3, status: 2, quote: 3, about: 4,
      'lok-computer': 3, 'blocks-canvas': 4, 'blocks-new-tab': 5, 'blocks-feed': 6,
      writing: 7, elsewhere: 4, journal: 6, letter: 8, music: 5,
    },
  },
  { id: 'column', min: 0 },
];
