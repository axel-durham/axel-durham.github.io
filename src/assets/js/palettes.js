// Two palettes, measured from museum images of two O'Keeffe paintings.
// Day: Untitled (Red and Yellow Cliffs), 1940. Night: Light Coming on the Plains No. II, 1917.
export const THEMES = {
  day: {
    // Each color three ways: rich in the shade, itself, and pale in the light.
    ramps: [
      ['#b04e35', '#cf7350', '#eab495'], // 0 coral
      ['#cd8770', '#e4ab95', '#f5dccb'], // 1 pink
      ['#c5852f', '#e0ae58', '#f4dea6'], // 2 yellow
      ['#7f8a52', '#abb27c', '#dde0be'], // 3 sage
      ['#b3a795', '#dcd2bf', '#f6efe1'], // 4 chalk
      ['#c9ab76', '#ddc797', '#f1e6c8'], // 5 sand
      ['#a9a56f', '#c5bf91', '#e4dcba'], // 6 straw
      ['#57602f', '#7a7f45', '#aeb077'], // 7 olive
      ['#7e3022', '#9d4432', '#cf7f62'], // 8 rust
    ],
    // How often each crop is planted: [color, share].
    mix: [
      [0, 0.25],
      [1, 0.16],
      [2, 0.25],
      [3, 0.07],
      [4, 0.11],
      [7, 0.05],
      [8, 0.11],
    ],
    // Ground that sets off each crop: the color, then how light, so 3.85 is a light sage.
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
    water: '#3b83a6',
    shallows: '#93c4cf',
    bank: '#6d7f48',
    road: '#fbf1da',
    bale: '#fffaf0',
    roofs: ['#fbf3e4', '#d6805f', '#a5b0b4'],
    blade: '#fffdf6',
    bladeShade: '#e9dcc6',
    shadow: 'rgba(104,28,18,.72)',
  },
  night: {
    // Each color three ways: rich in the shade, itself, and pale in the light.
    ramps: [
      ['#a87434', '#d8a759', '#f3daa0'], // 0 gold
      ['#2f5860', '#55807f', '#a4c0ad'], // 1 teal
      ['#8aa495', '#bccbab', '#efebc8'], // 2 dawn
      ['#19394a', '#2a5160', '#578085'], // 3 deep green
      ['#1c3862', '#2f5380', '#6e90ac'], // 4 blue
      ['#161f47', '#202c59', '#3b517d'], // 5 indigo
      ['#111839', '#19234a', '#283c67'], // 6 navy
      ['#41698a', '#6a90a8', '#b4cace'], // 7 pale blue
      ['#8f5f2b', '#b98340', '#e0b877'], // 8 amber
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
    // Ground that sets off each crop: the color, then how light, so 3.85 is a light sage.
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
    gap: '#0b0f2a',
    water: '#e2ad5c',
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
