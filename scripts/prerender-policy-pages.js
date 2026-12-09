import path from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const projectDirectory = process.cwd();
const outputDirectory = path.join(projectDirectory, 'dist');
const staticHeader = '<header class="fixed left-0 right-0 top-0 z-50 bg-black/90 px-6 py-5"><a href="/" class="font-serif-luxury text-xl text-white">Meridin &amp; Co.</a></header>';
const vite = await createServer({
  configFile: path.join(projectDirectory, 'vite.config.ts'),
  server: { middlewareMode: true },
  appType: 'custom',
});

const escapeAttribute = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const replaceMetaContent = (html, key, content) => {
  const pattern = new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(" \\/>)`);
  if (!pattern.test(html)) {
    throw new Error(`Could not find meta tag "${key}" in dist/index.html.`);
  }
  return html.replace(pattern, (_match, prefix, suffix) => (
    `${prefix}${escapeAttribute(content)}${suffix}`
  ));
};

try {
  const { POLICY_PAGES, PolicyPage } = await vite.ssrLoadModule('/components/PolicyPages.tsx');
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');

  for (const policy of POLICY_PAGES) {
    const routeHtml = renderToStaticMarkup(React.createElement(PolicyPage, {
      route: policy.route,
      onNavigate: () => {},
    }));
    const canonicalUrl = `https://meridin.co.in${policy.route}`;
    let html = template.replace(/<title>.*?<\/title>/, `<title>${escapeAttribute(policy.metaTitle)}</title>`);
    html = replaceMetaContent(html, 'description', policy.metaDescription);
    html = replaceMetaContent(html, 'og:title', policy.metaTitle);
    html = replaceMetaContent(html, 'og:description', policy.metaDescription);
    html = replaceMetaContent(html, 'og:url', canonicalUrl);
    html = replaceMetaContent(html, 'twitter:title', policy.metaTitle);
    html = replaceMetaContent(html, 'twitter:description', policy.metaDescription);
    html = html.replace(
      /<link rel="canonical" href="[^"]+" \/>/,
      `<link rel="canonical" href="${escapeAttribute(canonicalUrl)}" />`,
    );

    if (!html.includes('<div id="root"></div>')) {
      throw new Error('Could not find the empty React root in dist/index.html.');
    }

    html = html
      .replace('<div id="root"></div>', `<div id="root">${staticHeader}${routeHtml}</div>`)
      .replace(/\s*<script type="module"[^>]*><\/script>/, '');

    await writeFile(path.join(outputDirectory, `${policy.route.slice(1)}.html`), html);
  }

  console.log(`Pre-rendered ${POLICY_PAGES.length} policy pages.`);
} finally {
  await vite.close();
}
