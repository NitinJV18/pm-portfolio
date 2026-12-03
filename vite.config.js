import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ORIGIN = 'https://nitinjv18.github.io';
const BASE_PATH = '/pm-portfolio/';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRouteHtml(baseHtml, { title, description, url, imageUrl, isDefaultImage }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(url);
  const safeImage = escapeHtml(imageUrl);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${safeUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${safeImage}" />`
    );

  if (!isDefaultImage) {
    html = html
      .replace(/\s*<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/>/, '')
      .replace(/\s*<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/>/, '');
  }

  return html.replace('</head>', `    <link rel="canonical" href="${safeUrl}" />\n  </head>`);
}

function writeStaticRoute(distDir, relSegments, html) {
  const targetDir = path.join(distDir, ...relSegments);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function generateStaticRoutesPlugin() {
  return {
    name: 'generate-static-routes',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf8');
      const portfolioData = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, 'server/portfolioData.json'), 'utf8')
      );
      const siteRoot = `${SITE_ORIGIN}${BASE_PATH}`;
      const defaultImage = `${siteRoot}og-preview.jpg`;
      const ownerName = portfolioData.PROFILE?.name || 'Nitin Jeremiah Vedanand';

      const sectionPages = [
        {
          slug: 'experience',
          title: `Experience & Bio | ${ownerName}`,
          description:
            'Engineering Management, Product, and Software Engineering experience across NC State, Amdocs, and ECBEE Innovations.'
        },
        {
          slug: 'projects',
          title: `Projects & Case Studies | ${ownerName}`,
          description: `Explore ${portfolioData.CASE_STUDIES.length} product, AI, machine learning, PLM, and strategy case studies by ${ownerName}.`
        },
        {
          slug: 'certifications',
          title: `Verified Credentials | ${ownerName}`,
          description:
            'Verified credentials including CSPO®, Aha! Product Management Professional, Shelton Leadership Center, and HRCI®/SHRM®.'
        },
        {
          slug: 'ai-assistant',
          title: `Portfolio AI | ${ownerName}`,
          description: `Chat with ${ownerName}'s interactive Portfolio AI grounded in verified roles, metrics, and case studies.`
        }
      ];

      for (const page of sectionPages) {
        const html = buildRouteHtml(baseHtml, {
          title: page.title,
          description: page.description,
          url: `${siteRoot}${page.slug}`,
          imageUrl: defaultImage,
          isDefaultImage: true
        });
        writeStaticRoute(distDir, [page.slug], html);
      }

      for (const study of portfolioData.CASE_STUDIES) {
        const rawImage = study.visual?.coverSrc || study.visual?.src || '';
        const isRaster = /\.(?:jpe?g|png|webp)$/i.test(rawImage);
        const imageUrl = isRaster ? `${siteRoot}${rawImage.replace(/^\/+/, '')}` : defaultImage;
        const canonicalUrl = `${siteRoot}projects/${study.id}`;
        const html = buildRouteHtml(baseHtml, {
          title: `${study.title} | ${ownerName}`,
          description: `${study.subtitle} (${study.organization}, ${study.date}).`,
          url: canonicalUrl,
          imageUrl,
          isDefaultImage: !isRaster
        });
        writeStaticRoute(distDir, ['projects', study.id], html);

        if (study.id === 'fitseal-pil') {
          writeStaticRoute(distDir, ['projects', 'ocean-view-pil'], html);
        }
      }

      // GitHub Pages SPA fallback for any unmatched sub-path
      fs.writeFileSync(path.join(distDir, '404.html'), baseHtml, 'utf8');
    }
  };
}

export default defineConfig({
  plugins: [react(), generateStaticRoutesPlugin()],
  base: BASE_PATH,
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          if (id.includes('server/portfolioData.json')) {
            return 'portfolio-data';
          }
        }
      }
    }
  }
});