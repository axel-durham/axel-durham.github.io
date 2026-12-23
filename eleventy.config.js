import { feedPlugin } from '@11ty/eleventy-plugin-rss';
import syntaxHighlight from '@11ty/eleventy-plugin-syntaxhighlight';
import { figure } from '@mdit/plugin-figure';
import katex from '@vscode/markdown-it-katex';
import markdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import footnote from 'markdown-it-footnote';
import site from './src/_data/site.js';

// Drafts show up while you write (`npm start`) and stay out of what gets deployed.
// SHOW_DRAFTS=1 npm run build includes them in a one-off build.
const hideDrafts = process.env.ELEVENTY_RUN_MODE === 'build' && !process.env.SHOW_DRAFTS;

export default function (config) {
  config.addPreprocessor('drafts', '*', (data) => (data.draft && hideDrafts ? false : undefined));

  const md = markdownIt({ html: true, linkify: true, typographer: true })
    .use(anchor, { level: [2, 3] })
    .use(footnote)
    .use(figure) // ![alt](picture.png "caption") on its own line becomes a captioned figure
    .use(katex.default ?? katex, { throwOnError: true }); // $inline$ and $$display$$ maths
  md.renderer.rules.table_open = () => '<div class="table"><table>';
  md.renderer.rules.table_close = () => '</table></div>';
  config.setLibrary('md', md);
  config.addPlugin(syntaxHighlight);

  config.addPassthroughCopy('src/assets');
  config.addPassthroughCopy('src/notes/**/*.{png,jpg,jpeg,gif,webp,svg,mp4}');
  config.addPassthroughCopy({
    'node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2':
      'assets/fonts/cormorant-garamond-latin-wght-normal.woff2',
    'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-*.woff2': 'assets/fonts',
    'node_modules/katex/dist/katex.min.css': 'assets/katex/katex.min.css',
    'node_modules/katex/dist/fonts/*.woff2': 'assets/katex/fonts',
  });

  config.addCollection('notes', (api) => api.getFilteredByTag('note').reverse());

  config.addFilter('month', (d) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }));
  config.addFilter('iso', (d) => d.toISOString().slice(0, 10));
  config.addFilter('stage', (key) => {
    if (!site.stages[key])
      throw new Error(`Unknown stage "${key}". Use one of: ${Object.keys(site.stages).join(', ')}`);
    return site.stages[key];
  });
  // Every note grows its own field from its file name, unless it sets `field` itself.
  config.addFilter(
    'field',
    (page, chosen) => chosen ?? [...page.fileSlug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7),
  );

  config.addPlugin(feedPlugin, {
    type: 'atom',
    outputPath: '/feed.xml',
    collection: { name: 'note', limit: 20 },
    metadata: {
      language: 'en',
      title: site.title,
      subtitle: site.description,
      base: site.url,
      author: { name: site.author },
    },
  });

  return { dir: { input: 'src', output: '_site' }, markdownTemplateEngine: false, htmlTemplateEngine: 'njk' };
}
