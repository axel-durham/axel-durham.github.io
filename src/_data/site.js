export default {
  title: 'Axel’s notebook',
  author: 'Axel Durham',
  url: 'https://axeldurham.com',
  github: 'https://github.com/axel-durham',
  description: 'Mostly about AI. Some notes are finished. Most aren’t.',

  // How far along a note is. The key goes in a note's front matter as `stage`.
  stages: { idea: 'Just an idea', growing: 'Still growing', done: 'Done for now' },

  // The "Also here" strip on the home page.
  projects: [
    {
      name: 'Blackjack Trainer',
      url: 'https://blackjack.axeldurham.com',
      blurb: 'For practicing the count without losing money.',
    },
    { name: 'Poker Lab', url: 'https://poker.axeldurham.com', blurb: 'Outs and pot odds, one hand at a time.' },
    { name: 'Award Finder', url: 'https://points.axeldurham.com', blurb: 'Hunts for two seats on points.' },
  ],
};
