// Two palettes, measured from museum images of two O'Keeffe paintings.
// Day: Untitled (Red and Yellow Cliffs), 1940. Night: Light Coming on the Plains No. II, 1917.
export const THEMES = {
  day: {
    // Each color three ways: rich in the shade, itself, and pale in the light.
    ramps: [
      ['#bd6647', '#ce7d5e', '#e3ab8c'], // 0 coral
      ['#c27c5a', '#d59a79', '#ecc7ab'], // 1 clay
      ['#d0a05a', '#e3bb7b', '#f2dcae'], // 2 yellow
      ['#a39f6c', '#bfb98a', '#dcd7b4'], // 3 sage
      ['#d9bf92', '#eed5a8', '#f7ead0'], // 4 cream
      ['#c5ab80', '#d8c39b', '#ebddc0'], // 5 sand
      ['#c0b184', '#d0c49b', '#e5dcbd'], // 6 straw
      ['#b09a6c', '#c6b184', '#dfd0a9'], // 7 tan
      ['#a9553a', '#c06a4c', '#dc9a7b'], // 8 deep coral
    ],
    // How often each crop is planted: [color, share].
    mix: [
      [0, 0.25],
      [1, 0.16],
      [2, 0.25],
      [3, 0.07],
      [4, 0.16],
      [7, 0.05],
      [8, 0.06],
    ],
    // Ground that sets off each crop: the color, then how light, so 3.85 is a light 3.
    ground: {
      0: [5.85, 4.75, 6.92, 3.9],
      1: [5.4, 4.6, 6.9, 3.8],
      2: [4.75, 1.85, 6.92, 3.88],
      3: [5.85, 1.85, 4.8, 5.4],
      4: [5.35, 1.55, 2.85, 3.5],
      7: [5.8, 1.85, 4.7, 6.92],
      8: [5.8, 4.7, 1.85, 6.92],
    },
    // The neighbor each crop may fade toward.
    fade: [1, 2, 1, 2, 1, 0, 0, 3, 0],
    hills: [0, 1, 0],
    stage: { idea: 3, growing: 2, done: 0 },
    feature: 8, // the field with the house in the patch figure
    gap: '#fdfbf6',
    water: '#5b9fb6',
    shallows: '#a9cdd0',
    bank: '#a3a06e',
    road: '#fbf1da',
    bale: '#fffaf0',
    roofs: ['#fbf3e4', '#d6805f', '#a5b0b4'],
    blade: '#fffdf6',
    bladeShade: '#e9dcc6',
    shadow: 'rgba(120,50,30,.55)',
  },
  night: {
    // Each color three ways: rich in the shade, itself, and pale in the light.
    ramps: [
      ['#8f6b3e', '#b6945c', '#cbbc94'], // 0 gold
      ['#2e5461', '#4d747a', '#8ca89f'], // 1 teal
      ['#77918c', '#9fb09d', '#c8cab4'], // 2 dawn
      ['#1d3c50', '#2a4f61', '#4e747f'], // 3 deep green
      ['#1f3b63', '#2e507b', '#61819e'], // 4 blue
      ['#1a274d', '#22315c', '#384f78'], // 5 indigo
      ['#162142', '#1d2a50', '#293e67'], // 6 navy
      ['#3d6283', '#5e819b', '#99b0b9'], // 7 pale blue
      ['#7b5a37', '#9d7748', '#bca174'], // 8 amber
    ],
    // How often each crop is planted: [color, share].
    mix: [
      [0, 0.12],
      [1, 0.2],
      [2, 0.1],
      [3, 0.17],
      [4, 0.25],
      [7, 0.12],
      [8, 0.04],
    ],
    // Ground that sets off each crop: the color, then how light, so 3.85 is a light 3.
    ground: {
      0: [5.4, 6.3, 3.3, 4.12],
      1: [6.2, 5.3, 6.6, 5.6],
      2: [5.4, 3.3, 4.15, 6.4],
      3: [6.2, 5.7, 5.3, 6.6],
      4: [6.15, 3.1, 5.12, 6.4],
      7: [5.4, 6.3, 3.3, 5.6],
      8: [6.3, 5.4, 3.25, 5.6],
    },
    // The neighbor each crop may fade toward.
    fade: [2, 2, 0, 1, 1, 0, 0, 2, 0],
    hills: [4, 1, 4],
    stage: { idea: 4, growing: 1, done: 0 },
    feature: 3, // the field with the house in the patch figure
    gap: '#181a39',
    water: '#d9b478',
    shallows: '#fbe6b0',
    bank: '#3b7478',
    road: '#a9c2bb',
    bale: '#f3d9a0',
    roofs: ['#6f9cc0', '#4b838a', '#2f5a93'],
    blade: '#fff3d4',
    bladeShade: '#d9c698',
    shadow: 'rgba(5,8,34,.85)',
    lights: true,
  },
};
// The page colors that go with these are the custom properties at the top of site.css.
