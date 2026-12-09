import fs from 'fs';
import path from 'path';
import { INDEXABLE_TOOL_SLUGS } from '../src/config/indexableTools';
import { TOP_40_TOOL_CONTENT } from '../src/data/top40ToolContent';
import { TOOLS_DATA, CATEGORIES } from '../src/data/toolsData';
import { BLOG_ARTICLES } from '../src/data/blogArticles';
import { HOMEPAGE_FAQS } from '../src/utils/seoConfig';

const siteUrl = 'https://toolstack-eosin.vercel.app';
const distDir = path.resolve('dist');

if (!fs.existsSync(distDir)) {
  console.log('Dist directory does not exist yet. Run vite build first.');
  process.exit(0);
}

const templatePath = path.join(distDir, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.log('dist/index.html not found. Skipping prerender.');
  process.exit(0);
}

const baseHtml = fs.readFileSync(templatePath, 'utf-8');

function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (m) => {
    switch (m) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#039;';
      default: return m;
    }
  });
}

function writeStaticPage(
  subpath: string, 
  title: string, 
  description: string, 
  canonicalUrl: string, 
  bodyContent: string, 
  jsonLd?: any[],
  indexable: boolean = true
) {
  const targetDir = path.join(distDir, subpath);
  fs.mkdirSync(targetDir, { recursive: true });

  let pageHtml = baseHtml;

  // Replace title tag
  pageHtml = pageHtml.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Replace existing description, og:title, og:description, twitter:title, twitter:description
  pageHtml = pageHtml.replace(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  pageHtml = pageHtml.replace(/<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  pageHtml = pageHtml.replace(/<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  pageHtml = pageHtml.replace(/<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
  pageHtml = pageHtml.replace(/<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`);

  // Inject canonical & robots meta tags
  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  const robotsTag = indexable
    ? `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`
    : `<meta name="robots" content="noindex, follow" />`;

  let headInjections = `${canonicalTag}\n    ${robotsTag}`;

  if (jsonLd && jsonLd.length > 0) {
    for (const schema of jsonLd) {
      headInjections += `\n    <script type="application/ld+json">${JSON.stringify(schema)}</script>`;
    }
  }

  // Ensure clean head injection
  if (pageHtml.includes('</head>')) {
    pageHtml = pageHtml.replace('</head>', `    ${headInjections}\n  </head>`);
  }

  // Pre-render content inside <div id="root"> with white + blue + pink light blend
  pageHtml = pageHtml.replace(
    '<div id="root"></div>',
    `<div id="root"><div style="min-height: 100vh; background: radial-gradient(circle at 12% 10%, rgba(147, 197, 253, 0.34), transparent 45%), radial-gradient(circle at 88% 12%, rgba(249, 168, 212, 0.30), transparent 45%), linear-gradient(135deg, #ffffff 0%, #eff6ff 48%, #fdf2f8 100%);">${bodyContent}</div></div>`
  );

  const outFile = path.join(targetDir, 'index.html');
  fs.writeFileSync(outFile, pageHtml, 'utf-8');

  // Also write direct .html file for Vercel cleanUrls support (e.g. /about -> about.html, /tools/pdf-merge -> tools/pdf-merge.html)
  if (subpath && subpath.trim() !== '') {
    const directHtmlPath = path.join(distDir, `${subpath}.html`);
    const directParent = path.dirname(directHtmlPath);
    if (!fs.existsSync(directParent)) {
      fs.mkdirSync(directParent, { recursive: true });
    }
    fs.writeFileSync(directHtmlPath, pageHtml, 'utf-8');
  }
}

// Global Nav Header HTML
function renderGlobalHeader(): string {
  return `
  <header style="border-bottom: 1px solid #e2e8f0; background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(12px); padding: 12px 24px; position: sticky; top: 0; z-index: 50;">
    <div style="max-width: 1280px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px;">
      <a href="/" style="display: flex; align-items: center; gap: 10px; text-decoration: none; color: #0f172a;">
        <img src="/assets/aistudio/file_00000000a1d88210ae689b8714896387_9dffed8b.png" alt="ToolStack Logo" style="width: 36px; height: 36px; border-radius: 10px; object-fit: cover;" />
        <span style="font-weight: 900; font-size: 19px; letter-spacing: -0.5px;">Tool<span style="color: #4f46e5;">Stack</span></span>
      </a>
      <nav style="display: flex; align-items: center; gap: 18px; font-size: 13px; font-weight: 600;">
        <a href="/" style="color: #475569; text-decoration: none;">Home</a>
        <a href="/category/pdf" style="color: #475569; text-decoration: none;">PDF Tools</a>
        <a href="/category/image" style="color: #475569; text-decoration: none;">Image Tools</a>
        <a href="/category/calculator" style="color: #475569; text-decoration: none;">Calculators</a>
        <a href="/blog" style="color: #475569; text-decoration: none;">Blog</a>
        <a href="/about" style="color: #475569; text-decoration: none;">About</a>
        <a href="/contact" style="color: #475569; text-decoration: none;">Contact</a>
      </nav>
    </div>
  </header>`;
}

// Global Footer HTML
function renderGlobalFooter(): string {
  return `
  <footer style="background: #0f172a; color: #94a3b8; padding: 48px 24px 32px; border-top: 1px solid #1e293b; margin-top: 64px;">
    <div style="max-width: 1280px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 32px; margin-bottom: 40px;">
      <div>
        <div style="display: flex; align-items: center; gap: 10px; color: #ffffff; font-weight: 900; font-size: 20px; margin-bottom: 12px;">
          <img src="/assets/aistudio/file_00000000a1d88210ae689b8714896387_9dffed8b.png" alt="ToolStack Logo" style="width: 36px; height: 36px; border-radius: 10px; object-fit: cover;" />
          <span>ToolStack</span>
        </div>
        <p style="font-size: 13px; line-height: 1.6; color: #94a3b8;">
          Free online utilities for PDF processing, image editing, developer formatting, and financial calculations. Core tools execute locally in your browser; AI and live network diagnostics use encrypted server lookups.
        </p>
      </div>

      <div>
        <h4 style="color: #ffffff; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 14px;">Popular Utilities</h4>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 13px; line-height: 2;">
          <li><a href="/tools/pdf-merge" style="color: #94a3b8; text-decoration: none;">Merge PDF Documents</a></li>
          <li><a href="/tools/pdf-compress" style="color: #94a3b8; text-decoration: none;">Compress PDF Files</a></li>
          <li><a href="/tools/image-compressor" style="color: #94a3b8; text-decoration: none;">Lossless Image Compressor</a></li>
          <li><a href="/calculators/emi-calculator" style="color: #94a3b8; text-decoration: none;">Loan EMI Calculator</a></li>
          <li><a href="/tools/json-formatter" style="color: #94a3b8; text-decoration: none;">JSON Validator &amp; Formatter</a></li>
          <li><a href="/tools/word-counter" style="color: #94a3b8; text-decoration: none;">Word &amp; Character Counter</a></li>
        </ul>
      </div>

      <div>
        <h4 style="color: #ffffff; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 14px;">Tool Categories</h4>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 13px; line-height: 2;">
          <li><a href="/category/pdf" style="color: #94a3b8; text-decoration: none;">PDF Documents</a></li>
          <li><a href="/category/image" style="color: #94a3b8; text-decoration: none;">Image Utilities</a></li>
          <li><a href="/category/developer" style="color: #94a3b8; text-decoration: none;">Developer Tools</a></li>
          <li><a href="/category/text" style="color: #94a3b8; text-decoration: none;">Text &amp; Writing</a></li>
          <li><a href="/category/calculator" style="color: #94a3b8; text-decoration: none;">Calculators</a></li>
          <li><a href="/category/converter" style="color: #94a3b8; text-decoration: none;">Unit Converters</a></li>
        </ul>
      </div>

      <div>
        <h4 style="color: #ffffff; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 14px;">Company &amp; Compliance</h4>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 13px; line-height: 2;">
          <li><a href="/about" style="color: #94a3b8; text-decoration: none;">About ToolStack</a></li>
          <li><a href="/contact" style="color: #94a3b8; text-decoration: none;">Contact Us &amp; Support</a></li>
          <li><a href="/blog" style="color: #94a3b8; text-decoration: none;">Learning Hub &amp; Blog</a></li>
          <li><a href="/privacy-policy" style="color: #94a3b8; text-decoration: none; font-weight: 600;">Privacy Policy</a></li>
          <li><a href="/terms" style="color: #94a3b8; text-decoration: none;">Terms &amp; Conditions</a></li>
          <li><a href="/disclaimer" style="color: #94a3b8; text-decoration: none;">Legal Disclaimer</a></li>
        </ul>
      </div>
    </div>

    <div style="max-width: 1280px; margin: 0 auto; border-top: 1px solid #1e293b; padding-top: 24px; font-size: 12px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;">
      <p style="margin: 0;">&copy; ${new Date().getFullYear()} ToolStack. All rights reserved. Browser-First Web Utilities.</p>
      <div style="display: flex; gap: 16px;">
        <a href="/privacy-policy" style="color: #94a3b8; text-decoration: none;">Privacy</a>
        <a href="/terms" style="color: #94a3b8; text-decoration: none;">Terms</a>
        <a href="/disclaimer" style="color: #94a3b8; text-decoration: none;">Disclaimer</a>
        <a href="/contact" style="color: #94a3b8; text-decoration: none;">Contact</a>
      </div>
    </div>
  </footer>`;
}

console.log('Generating pre-rendered static HTML for all indexable pages...');

// ============================================================================
// 1. HOMEPAGE STATIC PRE-RENDERING
// ============================================================================
console.log('-> Pre-rendering Homepage (dist/index.html)...');
const indexableTools = INDEXABLE_TOOL_SLUGS.map(slug => TOOLS_DATA.find(t => t.slug === slug || t.id === slug)).filter(Boolean) as any[];

let homeToolCardsHtml = '';
for (const tool of indexableTools) {
  const toolUrl = tool.category === 'calculator' ? `/calculators/${tool.slug}` : `/tools/${tool.slug}`;
  const isNetworkTool = ['dns-lookup', 'ssl-checker', 'http-headers'].includes(tool.id);
  const execMode = tool.category === 'ai' ? 'AI Assisted' : isNetworkTool ? 'Live Lookup' : 'Client-Side';
  const execColor = tool.category === 'ai' ? '#4f46e5' : isNetworkTool ? '#0284c7' : '#10b981';
  homeToolCardsHtml += `
    <article style="background: rgba(255, 255, 255, 0.9); border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
          <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; background: #e0e7ff; color: #4338ca; padding: 3px 10px; border-radius: 9999px;">${escapeHtml(tool.category)}</span>
          <span style="font-size: 11px; color: ${execColor}; font-weight: 700;">${execMode}</span>
        </div>
        <h3 style="font-size: 17px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">
          <a href="${toolUrl}" style="color: inherit; text-decoration: none;">${escapeHtml(tool.name)}</a>
        </h3>
        <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0 0 16px 0;">
          ${escapeHtml(tool.description)}
        </p>
      </div>
      <div>
        <a href="${toolUrl}" style="display: inline-block; width: 100%; text-align: center; background: #f8fafc; border: 1px solid #cbd5e1; color: #334155; font-size: 13px; font-weight: 700; padding: 9px 16px; border-radius: 10px; text-decoration: none;">
          Open ${escapeHtml(tool.name)} &rarr;
        </a>
      </div>
    </article>`;
}

let homeCategoriesHtml = '';
for (const cat of CATEGORIES) {
  homeCategoriesHtml += `
    <a href="/category/${cat.id}" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; text-decoration: none; color: #0f172a; display: block; box-shadow: 0 1px 2px rgba(0,0,0,0.04);">
      <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 4px 0;">${escapeHtml(cat.name)}</h3>
      <p style="font-size: 12px; color: #64748b; margin: 0; line-height: 1.4;">${escapeHtml(cat.description)}</p>
    </a>`;
}

let homeFaqsHtml = '';
for (const faq of HOMEPAGE_FAQS) {
  homeFaqsHtml += `
    <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px; box-shadow: 0 1px 2px rgba(0,0,0,0.04);">
      <h3 style="font-size: 16px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">${escapeHtml(faq.question)}</h3>
      <p style="font-size: 13px; color: #475569; line-height: 1.6; margin: 0;">${escapeHtml(faq.answer)}</p>
    </div>`;
}

const homepageBody = `
  ${renderGlobalHeader()}
  <main style="max-width: 1280px; margin: 0 auto; padding: 40px 24px; font-family: system-ui, -apple-system, sans-serif;">
    <!-- Hero Section -->
    <section style="text-align: center; margin-bottom: 48px;">
      <div style="display: inline-block; background: #e0e7ff; color: #4338ca; font-size: 12px; font-weight: 800; padding: 6px 16px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 16px;">
        Free Web Utilities • Browser-First Execution
      </div>
      <h1 style="font-size: clamp(32px, 5vw, 54px); font-weight: 900; letter-spacing: -1px; color: #0f172a; margin: 0 0 16px 0; line-height: 1.15;">
        ToolStack – Free Online PDF, Image, Text &amp; Calculator Tools
      </h1>
      <p style="font-size: 17px; color: #64748b; max-width: 760px; margin: 0 auto 32px auto; line-height: 1.6;">
        Fast, browser-first web utilities. Merge PDFs, compress images, calculate loan EMIs, format JSON, generate QR codes, and convert files directly in your browser without file uploads.
      </p>

      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; font-size: 13px; margin-bottom: 24px;">
        <span style="color: #94a3b8; font-weight: 600; padding: 6px 0;">Popular:</span>
        <a href="/tools/pdf-merge" style="background: #f1f5f9; color: #334155; padding: 6px 14px; border-radius: 9999px; text-decoration: none; font-weight: 600;">PDF Merge</a>
        <a href="/tools/pdf-compress" style="background: #f1f5f9; color: #334155; padding: 6px 14px; border-radius: 9999px; text-decoration: none; font-weight: 600;">PDF Compress</a>
        <a href="/tools/image-compressor" style="background: #f1f5f9; color: #334155; padding: 6px 14px; border-radius: 9999px; text-decoration: none; font-weight: 600;">Image Compressor</a>
        <a href="/calculators/emi-calculator" style="background: #f1f5f9; color: #334155; padding: 6px 14px; border-radius: 9999px; text-decoration: none; font-weight: 600;">Loan EMI Calculator</a>
        <a href="/tools/json-formatter" style="background: #f1f5f9; color: #334155; padding: 6px 14px; border-radius: 9999px; text-decoration: none; font-weight: 600;">JSON Formatter</a>
        <a href="/tools/word-counter" style="background: #f1f5f9; color: #334155; padding: 6px 14px; border-radius: 9999px; text-decoration: none; font-weight: 600;">Word Counter</a>
      </div>
    </section>

    <!-- Featured Popular Online Tools Section -->
    <section style="margin-bottom: 56px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; border-bottom: 2px solid #f1f5f9; padding-bottom: 12px;">
        <div>
          <h2 style="font-size: 26px; font-weight: 900; color: #0f172a; margin: 0 0 4px 0;">Featured ${indexableTools.length} Popular Online Tools</h2>
          <p style="font-size: 14px; color: #64748b; margin: 0;">Explore highlighted browser-first utilities from our ${TOOLS_DATA.length}-tool catalog across ${CATEGORIES.length} categories.</p>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;">
        ${homeToolCardsHtml}
      </div>
    </section>

    <!-- Editorial Explainer Section -->
    <section style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 24px; padding: 36px; box-shadow: 0 2px 4px rgba(0,0,0,0.04); margin-bottom: 56px;">
      <div style="border-bottom: 1px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 28px;">
        <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #4f46e5; letter-spacing: 0.5px;">Comprehensive Utility Platform</span>
        <h2 style="font-size: 28px; font-weight: 900; color: #0f172a; margin: 6px 0 12px 0;">
          About ToolStack – Free Online PDF, Image, Text &amp; Calculator Tools
        </h2>
        <p style="font-size: 15px; color: #475569; line-height: 1.7; margin: 0;">
          ToolStack is a suite of browser utilities built for professionals, students, creators, and everyday internet users. Designed with a browser-first architecture, ToolStack empowers you to merge PDFs, compress images, format JSON code, calculate loan EMIs, convert units, and generate cryptographic hashes without installation or forced watermarks.
        </p>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 28px;">
        <div>
          <h3 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">Browser-First &amp; Transparent</h3>
          <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin: 0;">
            Document and media conversions, code formatters, and calculators execute directly inside your browser using PDF-Lib, HTML5 Canvas, and Web Crypto APIs. Explicitly marked AI and network diagnostic tools perform on-demand queries without storing your files.
          </p>
        </div>

        <div>
          <h3 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">${CATEGORIES.length} Specialized Tool Categories</h3>
          <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin: 0;">
            ToolStack organizes ${TOOLS_DATA.length} active utilities into ${CATEGORIES.length} categories: PDF Tools, Image Tools, Text &amp; Writing, Developer Tools, Financial Calculators, Unit Converters, Security Keys, SEO &amp; Webmaster, Social Media, and AI Utilities.
          </p>
        </div>

        <div>
          <h3 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">Instant Execution in 3 Steps</h3>
          <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin: 0;">
            Using ToolStack is effortless: (1) Pick your desired utility from the top tools list or category directory, (2) Drag and drop your file or enter your data into the workspace, and (3) Click process to receive your output instantly. There are no wait times, queue delays, file size paywalls, or forced email signups.
          </p>
        </div>
      </div>
    </section>

    <!-- Tool Categories Section -->
    <section style="margin-bottom: 56px;">
      <h2 style="font-size: 24px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">Explore All Tool Categories</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">
        ${homeCategoriesHtml}
      </div>
    </section>

    <!-- Homepage FAQs -->
    <section style="margin-bottom: 40px;">
      <h2 style="font-size: 24px; font-weight: 900; color: #0f172a; margin: 0 0 20px 0;">Frequently Asked Questions</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
        ${homeFaqsHtml}
      </div>
    </section>
  </main>
  ${renderGlobalFooter()}
`;

const homeJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ToolStack',
    url: `${siteUrl}/`,
    description: 'Free online tools for PDF merging, image compression, text manipulation, code formatting, and financial calculations. Browser-first utilities with no signup.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/?tool={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ToolStack',
    url: `${siteUrl}/`,
    logo: `${siteUrl}/assets/aistudio/file_00000000a1d88210ae689b8714896387_9dffed8b.png`
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOMEPAGE_FAQS.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  }
];

writeStaticPage(
  '',
  'ToolStack - Free Online PDF, Image, Text & Calculator Tools',
  'Free online tools for PDF merging, image compression, text manipulation, code formatting, and financial calculations. Browser-first utilities with no signup.',
  `${siteUrl}/`,
  homepageBody,
  homeJsonLd
);

// ============================================================================
// 2. TOP 40 INDEXABLE TOOL PAGES (PRE-RENDERED TO /tools/ AND /calculators/)
// ============================================================================
console.log('-> Pre-rendering Top 40 Tool Pages...');
for (const slug of INDEXABLE_TOOL_SLUGS) {
  const tool = TOOLS_DATA.find(t => t.slug === slug || t.id === slug);
  const content = TOP_40_TOOL_CONTENT[slug];
  if (!tool || !content) continue;

  const canonicalSubpath = tool.category === 'calculator' ? `calculators/${tool.slug}` : `tools/${tool.slug}`;
  const canonicalUrl = `${siteUrl}/${canonicalSubpath}`;
  const toolTitle = `${tool.name} – Free Online ${tool.category === 'calculator' ? 'Calculator' : 'Tool'} | ToolStack`;
  const toolDesc = tool.category === 'ai'
    ? `Free online ${tool.name}. ${tool.description} AI-assisted generation over encrypted HTTPS.`
    : `Free online ${tool.name}. ${tool.description} Fast browser-based processing with no installation required.`;

  const relatedToolsHtml = (tool.relatedToolIds || []).slice(0, 4).map(relId => {
    const rel = TOOLS_DATA.find(t => t.id === relId || t.slug === relId);
    if (!rel) return '';
    const relUrl = rel.category === 'calculator' ? `/calculators/${rel.slug}` : `/tools/${rel.slug}`;
    return `<a href="${relUrl}" style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 12px; text-decoration: none; color: #0f172a; display: block;">
      <strong style="display: block; font-size: 14px; margin-bottom: 4px;">${escapeHtml(rel.name)}</strong>
      <span style="font-size: 12px; color: #64748b;">${escapeHtml(rel.description)}</span>
    </a>`;
  }).filter(Boolean).join('');

  const toolBody = `
    ${renderGlobalHeader()}
    <main style="max-width: 960px; margin: 0 auto; padding: 36px 20px; font-family: system-ui, -apple-system, sans-serif;">
      <!-- Breadcrumbs -->
      <nav aria-label="Breadcrumb" style="font-size: 12px; color: #64748b; margin-bottom: 20px;">
        <a href="/" style="color: #64748b; text-decoration: none;">Home</a> &gt; 
        <a href="/category/${tool.category}" style="color: #64748b; text-decoration: none; text-transform: capitalize;">${escapeHtml(tool.category)}</a> &gt; 
        <span style="color: #0f172a; font-weight: 700;">${escapeHtml(tool.name)}</span>
      </nav>

      <!-- Tool Header -->
      <header style="margin-bottom: 28px;">
        <div style="display: inline-block; background: #e0e7ff; color: #4338ca; font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; margin-bottom: 12px;">
          ${escapeHtml(tool.category)} Utility • ${tool.category === 'ai' ? 'Server-Assisted AI' : 'Browser-First Utility'}
        </div>
        <h1 style="font-size: clamp(28px, 4vw, 42px); font-weight: 900; color: #0f172a; margin: 0 0 12px 0;">
          ${escapeHtml(tool.name)}
        </h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6; margin: 0;">
          ${escapeHtml(tool.description)}
        </p>
      </header>

      <!-- Pre-rendered Tool Summary & Interactive Prompt -->
      <section style="background: rgba(255, 255, 255, 0.92); border: 1px solid #cbd5e1; border-radius: 20px; padding: 32px 24px; margin-bottom: 40px; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);">
        <div style="max-width: 720px; margin: 0 auto;">
          <h2 style="font-size: 20px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">${escapeHtml(tool.name)} Workspace Overview</h2>
          <p style="font-size: 14px; color: #475569; margin: 0 0 16px 0; line-height: 1.6;">
            ${escapeHtml(content.inDepthOverview)}
          </p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px; font-size: 13px; color: #334155; text-align: left; line-height: 1.6;">
            <strong>Quick-Start Workflow:</strong>
            <ol style="margin: 8px 0 0 0; padding-left: 18px;">
              ${content.stepByStepGuide.slice(0, 3).map(step => `<li>${escapeHtml(step)}</li>`).join('')}
            </ol>
            <p style="margin: 10px 0 0 0; color: #64748b; font-size: 12px;">
              Enable JavaScript in your browser to use the interactive controls for ${escapeHtml(tool.name)}.
            </p>
          </div>
        </div>
      </section>

      <!-- In-Depth Unique Content (400+ Words Handcrafted) -->
      <article style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 36px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); margin-bottom: 36px; line-height: 1.7;">
        <section style="margin-bottom: 32px;">
          <h2 style="font-size: 22px; font-weight: 900; color: #0f172a; margin: 0 0 12px 0;">About ${escapeHtml(tool.name)}</h2>
          <p style="font-size: 14px; color: #475569; margin-bottom: 16px;">
            ${escapeHtml(content.inDepthOverview)}
          </p>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; font-size: 13px; color: #166534;">
            <strong>Who It Helps:</strong> ${escapeHtml(content.targetAudience)}
          </div>
        </section>

        <section style="margin-bottom: 32px; border-top: 1px solid #f1f5f9; padding-top: 24px;">
          <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 14px 0;">How to Use ${escapeHtml(tool.name)} (Step-by-Step)</h2>
          <ol style="margin: 0; padding-left: 20px; font-size: 14px; color: #475569; line-height: 1.8;">
            ${content.stepByStepGuide.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
          </ol>
        </section>

        <section style="margin-bottom: 32px; border-top: 1px solid #f1f5f9; padding-top: 24px;">
          <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 14px 0;">Key Benefits &amp; Features</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
            ${content.keyBenefits.map(b => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
                <strong style="display: block; font-size: 14px; color: #0f172a; margin-bottom: 4px;">${escapeHtml(b.title)}</strong>
                <span style="font-size: 13px; color: #64748b;">${escapeHtml(b.description)}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section style="margin-bottom: 32px; border-top: 1px solid #f1f5f9; padding-top: 24px;">
          <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 14px 0;">Common Use Cases &amp; Practical Tips</h2>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #475569; line-height: 1.8;">
            ${content.useCases.map(u => `<li><strong>${escapeHtml(u.title)}:</strong> ${escapeHtml(u.description)}</li>`).join('')}
          </ul>
        </section>

        <section style="border-top: 1px solid #f1f5f9; padding-top: 24px;">
          <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">Frequently Asked Questions</h2>
          <div style="display: flex; flex-direction: column; gap: 16px;">
            ${content.faqs.map(f => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0 0 6px 0;">${escapeHtml(f.question)}</h3>
                <p style="font-size: 13px; color: #475569; margin: 0; line-height: 1.6;">${escapeHtml(f.answer)}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </article>

      ${relatedToolsHtml ? `
      <!-- Related Tools Section -->
      <section style="margin-bottom: 32px;">
        <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">Related Utilities</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
          ${relatedToolsHtml}
        </div>
      </section>` : ''}
    </main>
    ${renderGlobalFooter()}
  `;

  const toolJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      operatingSystem: 'All (Web Browser)',
      applicationCategory: 'UtilitiesApplication',
      description: toolDesc,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteUrl}/`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tool.category,
          item: `${siteUrl}/category/${tool.category}`
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tool.name,
          item: canonicalUrl
        }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: content.faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer
        }
      }))
    }
  ];

  // 1. Canonical subpath (e.g. tools/pdf-merge or calculators/emi-calculator)
  writeStaticPage(canonicalSubpath, toolTitle, toolDesc, canonicalUrl, toolBody, toolJsonLd, true);

  // 2. Also write direct slug for backwards compatibility (noindex so search engines consolidate on canonical)
  writeStaticPage(tool.slug, toolTitle, toolDesc, canonicalUrl, toolBody, toolJsonLd, false);

  // 3. If category is calculator, also write tools/slug alias with noindex
  if (tool.category === 'calculator') {
    writeStaticPage(`tools/${tool.slug}`, toolTitle, toolDesc, canonicalUrl, toolBody, toolJsonLd, false);
  }

  // Support loan-emi alias for emi-calculator (noindex so canonical remains /calculators/emi-calculator)
  if (tool.slug === 'emi-calculator') {
    writeStaticPage('calculators/loan-emi', toolTitle, toolDesc, canonicalUrl, toolBody, toolJsonLd, false);
    writeStaticPage('tools/loan-emi', toolTitle, toolDesc, canonicalUrl, toolBody, toolJsonLd, false);
    writeStaticPage('loan-emi', toolTitle, toolDesc, canonicalUrl, toolBody, toolJsonLd, false);
  }
}

// ============================================================================
// 3. CATEGORY HUB PAGES
// ============================================================================
console.log('-> Pre-rendering Category Hub Pages...');
for (const cat of CATEGORIES) {
  const catTools = TOOLS_DATA.filter(t => t.category === cat.id);
  const catUrl = `${siteUrl}/category/${cat.id}`;
  const catTitle = `${cat.name} Online Tools – Free & In-Browser | ToolStack`;
  const catDesc = `Explore free online ${cat.name} utilities on ToolStack. Fast, watermark-free, and browser-accessible without registration.`;

  let catCardsHtml = '';
  for (const t of catTools) {
    const tUrl = t.category === 'calculator' ? `/calculators/${t.slug}` : `/tools/${t.slug}`;
    catCardsHtml += `
      <article style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px; box-shadow: 0 1px 2px rgba(0,0,0,0.04);">
        <h3 style="font-size: 16px; font-weight: 800; color: #0f172a; margin: 0 0 6px 0;">
          <a href="${tUrl}" style="color: inherit; text-decoration: none;">${escapeHtml(t.name)}</a>
        </h3>
        <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0 0 12px 0;">${escapeHtml(t.description)}</p>
        <a href="${tUrl}" style="color: #4f46e5; font-size: 12px; font-weight: 700; text-decoration: none;">Open Tool &rarr;</a>
      </article>`;
  }

  const catBody = `
    ${renderGlobalHeader()}
    <main style="max-width: 1280px; margin: 0 auto; padding: 40px 24px; font-family: system-ui, -apple-system, sans-serif;">
      <nav aria-label="Breadcrumb" style="font-size: 12px; color: #64748b; margin-bottom: 20px;">
        <a href="/" style="color: #64748b; text-decoration: none;">Home</a> &gt; 
        <span style="color: #0f172a; font-weight: 700;">${escapeHtml(cat.name)}</span>
      </nav>

      <header style="margin-bottom: 36px;">
        <h1 style="font-size: 36px; font-weight: 900; color: #0f172a; margin: 0 0 12px 0;">${escapeHtml(cat.name)} Tools &amp; Utilities</h1>
        <p style="font-size: 16px; color: #64748b; max-width: 800px; margin: 0; line-height: 1.6;">
          ${escapeHtml(cat.description)} Built for fast browser access with clear processing disclosures on every tool page.
        </p>
      </header>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 18px;">
        ${catCardsHtml}
      </div>
    </main>
    ${renderGlobalFooter()}
  `;

  const catJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${cat.name} Online Tools`,
      url: catUrl,
      description: catDesc
    }
  ];

  writeStaticPage(`category/${cat.id}`, catTitle, catDesc, catUrl, catBody, catJsonLd);
}

// ============================================================================
// 4. BLOG HUB & 10 MASTERCLASS ARTICLES (800+ WORDS EACH)
// ============================================================================
console.log('-> Pre-rendering Blog Index & 10 Masterclass Articles...');
let blogListHtml = '';
for (const a of BLOG_ARTICLES) {
  blogListHtml += `
    <article style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); margin-bottom: 24px;">
      <div style="display: flex; gap: 12px; align-items: center; font-size: 12px; color: #4f46e5; font-weight: 700; margin-bottom: 8px;">
        <span style="text-transform: uppercase;">${escapeHtml(a.category)}</span>
        <span>•</span>
        <span style="color: #64748b;">${escapeHtml(a.readTime)}</span>
        <span>•</span>
        <span style="color: #64748b;">${escapeHtml(a.publishedDate)}</span>
      </div>
      <h2 style="font-size: 22px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">
        <a href="/blog/${a.slug}" style="color: inherit; text-decoration: none;">${escapeHtml(a.title)}</a>
      </h2>
      <p style="font-size: 14px; color: #64748b; line-height: 1.6; margin: 0 0 14px 0;">${escapeHtml(a.excerpt)}</p>
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px;">
        <span style="color: #475569;">By <strong>${escapeHtml(a.author.name)}</strong></span>
        <a href="/blog/${a.slug}" style="color: #4f46e5; font-weight: 700; text-decoration: none;">Read Masterclass &rarr;</a>
      </div>
    </article>`;
}

const blogIndexBody = `
  ${renderGlobalHeader()}
  <main style="max-width: 960px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif;">
    <nav aria-label="Breadcrumb" style="font-size: 12px; color: #64748b; margin-bottom: 20px;">
      <a href="/" style="color: #64748b; text-decoration: none;">Home</a> &gt; 
      <span style="color: #0f172a; font-weight: 700;">Blog</span>
    </nav>
    <header style="margin-bottom: 36px;">
      <h1 style="font-size: 38px; font-weight: 900; color: #0f172a; margin: 0 0 12px 0;">ToolStack Blog &amp; Knowledge Base</h1>
      <p style="font-size: 16px; color: #64748b; margin: 0;">Comprehensive tutorials, performance analyses, and guides on PDF manipulation, image optimization, developer tooling, and client-side web technology.</p>
    </header>
    <div>
      ${blogListHtml}
    </div>
  </main>
  ${renderGlobalFooter()}
`;

writeStaticPage(
  'blog',
  'ToolStack Blog – In-Depth Technical Guides & Tutorials',
  'Explore comprehensive guides on PDF optimization, lossless image compression, secure client-side cryptography, and financial calculators.',
  `${siteUrl}/blog`,
  blogIndexBody
);

// Individual 10 Blog Posts
for (const a of BLOG_ARTICLES) {
  let articleSectionsHtml = '';
  for (const s of a.sections) {
    articleSectionsHtml += `
      <section style="margin-bottom: 32px;">
        <h2 style="font-size: 24px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">${escapeHtml(s.heading)}</h2>
        ${s.subheading ? `<h3 style="font-size: 16px; font-weight: 700; color: #4f46e5; margin: 0 0 12px 0;">${escapeHtml(s.subheading)}</h3>` : ''}
        ${s.content.map(p => `<p style="font-size: 15px; color: #334155; line-height: 1.75; margin-bottom: 14px;">${escapeHtml(p)}</p>`).join('')}
      </section>`;
  }

  let articleFaqsHtml = '';
  if (a.faqs && a.faqs.length > 0) {
    articleFaqsHtml = `
      <section style="border-top: 1px solid #f1f5f9; padding-top: 32px; margin-top: 32px;">
        <h2 style="font-size: 22px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">Frequently Asked Questions</h2>
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${a.faqs.map(f => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
              <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0 0 6px 0;">${escapeHtml(f.question)}</h3>
              <p style="font-size: 14px; color: #475569; margin: 0; line-height: 1.6;">${escapeHtml(f.answer)}</p>
            </div>
          `).join('')}
        </div>
      </section>`;
  }

  const postBody = `
    ${renderGlobalHeader()}
    <article style="max-width: 860px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif;">
      <nav aria-label="Breadcrumb" style="font-size: 12px; color: #64748b; margin-bottom: 24px;">
        <a href="/" style="color: #64748b; text-decoration: none;">Home</a> &gt; 
        <a href="/blog" style="color: #64748b; text-decoration: none;">Blog</a> &gt; 
        <span style="color: #0f172a; font-weight: 700;">${escapeHtml(a.title)}</span>
      </nav>

      <header style="margin-bottom: 36px; border-bottom: 1px solid #f1f5f9; padding-bottom: 28px;">
        <div style="display: flex; gap: 12px; align-items: center; font-size: 12px; color: #4f46e5; font-weight: 700; margin-bottom: 12px;">
          <span style="text-transform: uppercase;">${escapeHtml(a.category)}</span>
          <span>•</span>
          <span style="color: #64748b;">${escapeHtml(a.readTime)}</span>
          <span>•</span>
          <span style="color: #64748b;">Published: ${escapeHtml(a.publishedDate)}</span>
        </div>
        <h1 style="font-size: clamp(28px, 4vw, 42px); font-weight: 900; color: #0f172a; line-height: 1.2; margin: 0 0 16px 0;">
          ${escapeHtml(a.title)}
        </h1>
        <p style="font-size: 17px; color: #64748b; line-height: 1.6; margin: 0 0 16px 0;">
          ${escapeHtml(a.excerpt)}
        </p>
        <div style="font-size: 13px; color: #475569;">
          Written by <strong>${escapeHtml(a.author.name)}</strong> (${escapeHtml(a.author.role)})
        </div>
      </header>

      <div style="font-size: 16px; color: #334155; line-height: 1.8;">
        ${a.introduction.map(p => `<p style="margin-bottom: 16px;">${escapeHtml(p)}</p>`).join('')}
        ${articleSectionsHtml}
        ${articleFaqsHtml}
        <div style="border-top: 1px solid #f1f5f9; padding-top: 24px; margin-top: 32px;">
          <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">Summary &amp; Next Steps</h2>
          ${a.conclusion.map(p => `<p style="margin-bottom: 14px;">${escapeHtml(p)}</p>`).join('')}
        </div>
      </div>
    </article>
    ${renderGlobalFooter()}
  `;

  const postJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.title,
      description: a.excerpt,
      datePublished: a.publishedDate,
      dateModified: a.updatedDate,
      author: {
        '@type': 'Person',
        name: a.author.name
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: (a.faqs || []).map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer
        }
      }))
    }
  ];

  writeStaticPage(`blog/${a.slug}`, `${a.title} | ToolStack`, a.excerpt, `${siteUrl}/blog/${a.slug}`, postBody, postJsonLd);
}

// ============================================================================
// 5. COMPLIANCE & LEGAL PAGES (ABOUT, CONTACT, PRIVACY, TERMS, DISCLAIMER)
// ============================================================================
console.log('-> Pre-rendering Compliance & Legal Pages...');

// About Us
writeStaticPage(
  'about',
  'About Us – Browser-First Online Tools | ToolStack',
  'Discover ToolStack: browser-first utilities for PDFs, images, code formatting, calculators, and network checks without forced watermarks.',
  `${siteUrl}/about`,
  `
  ${renderGlobalHeader()}
  <main style="max-width: 860px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif; line-height: 1.7;">
    <h1 style="font-size: 38px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">About ToolStack</h1>
    <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
      ToolStack was built around a straightforward principle: routine PDF edits, image adjustments, code formatting, and financial calculations should run right inside your browser without forcing file uploads or paywalls.
    </p>

    <h2 style="font-size: 22px; font-weight: 900; color: #0f172a; margin: 32px 0 12px 0;">Browser-First Architecture</h2>
    <p style="font-size: 14px; color: #475569; margin-bottom: 16px;">
      Core PDF, image, formatting, hashing, and calculator utilities leverage PDF-Lib, HTML5 Canvas, and Web Cryptography so uploaded files stay in browser memory.
    </p>
    <p style="font-size: 14px; color: #475569; margin-bottom: 16px;">
      Explicitly labeled AI tools and live network diagnostics (SSL Certificate Checker, HTTP Header Inspector, and DNS Lookup) perform on-demand queries over encrypted APIs without archiving user files.
    </p>

    <h2 style="font-size: 22px; font-weight: 900; color: #0f172a; margin: 32px 0 12px 0;">Our Core Commitments</h2>
    <ul style="font-size: 14px; color: #475569; padding-left: 20px; line-height: 1.8;">
      <li><strong>Free Core Utilities:</strong> Accessible without mandatory subscriptions or forced watermarks.</li>
      <li><strong>No Watermarks:</strong> Clean outputs across exported PDFs and images.</li>
      <li><strong>No Required Signups:</strong> Core tools work immediately without registration.</li>
      <li><strong>Fast Execution:</strong> Local processing powered directly by your browser hardware.</li>
    </ul>
  </main>
  ${renderGlobalFooter()}
  `
);

// Contact Us
writeStaticPage(
  'contact',
  'Contact Us – Support & Feedback | ToolStack',
  'Report bugs, suggest new tools, or share feedback with the ToolStack team.',
  `${siteUrl}/contact`,
  `
  ${renderGlobalHeader()}
  <main style="max-width: 860px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif; line-height: 1.7;">
    <h1 style="font-size: 38px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">Contact ToolStack Support</h1>
    <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
      Use our interactive feedback form to report a broken tool, suggest a utility, or share feedback about ToolStack.
    </p>

    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; margin-bottom: 32px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 12px 0;">Support &amp; Feedback Channel</h2>
      <p style="font-size: 14px; color: #475569; margin-bottom: 8px;">
        <strong>In-App Feedback Form:</strong> Submit bug reports, new tool suggestions, and general inquiries directly on this page without providing an email address.
      </p>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        <strong>Bug Reports &amp; Feature Requests:</strong> Please include your browser name, operating system, and any error message encountered.
      </p>
    </div>

    <h2 style="font-size: 22px; font-weight: 900; color: #0f172a; margin: 32px 0 12px 0;">Frequently Asked Questions</h2>
    <div style="display: flex; flex-direction: column; gap: 14px;">
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
        <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0 0 4px 0;">Are core tools free?</h3>
        <p style="font-size: 13px; color: #64748b; margin: 0;">Yes, public utilities on ToolStack are free to use without trial fees or watermarks.</p>
      </div>
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
        <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0 0 4px 0;">Do you store my uploaded documents?</h3>
        <p style="font-size: 13px; color: #64748b; margin: 0;">No. PDF and image utilities run in-memory inside your browser. AI tools send only submitted prompt text to our API proxy for response generation.</p>
      </div>
    </div>
  </main>
  ${renderGlobalFooter()}
  `
);

// Privacy Policy
writeStaticPage(
  'privacy-policy',
  'ToolStack Privacy Policy – Architecture & Cookies Disclosure',
  'Read how ToolStack handles browser-local file tools, server-assisted AI/network checks, Firebase sync, cookies, and Google AdSense disclosures.',
  `${siteUrl}/privacy-policy`,
  `
  ${renderGlobalHeader()}
  <main style="max-width: 860px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif; line-height: 1.7;">
    <h1 style="font-size: 38px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">ToolStack Privacy Policy</h1>
    <p style="font-size: 14px; color: #64748b; margin-bottom: 24px;">Last updated: October 2026</p>

    <section style="margin-bottom: 28px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">1. Browser-First &amp; Server-Assisted Data Handling</h2>
      <p style="font-size: 14px; color: #475569; margin-bottom: 12px;">
        Core PDF, image, developer formatting, cryptographic hashing, and calculator tools execute directly inside your web browser without uploading files to our servers. Explicitly labeled AI tools transmit only the prompt you submit via <code>/api/gemini/generate</code>, and live network diagnostics inspect the public hostnames or URLs you enter on demand.
      </p>
    </section>

    <section style="margin-bottom: 28px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">2. Google AdSense &amp; Third-Party Advertising</h2>
      <p style="font-size: 14px; color: #475569; margin-bottom: 12px;">
        ToolStack displays advertisements served by <strong>Google AdSense</strong>. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet.
      </p>
      <p style="font-size: 14px; color: #475569; margin-bottom: 12px;">
        Google's use of advertising cookies enables it and its partners to serve personalized ads to users based on their visit to our sites and/or other sites on the Internet.
      </p>
      <p style="font-size: 14px; color: #475569; margin-bottom: 12px;">
        <strong>How to Opt Out:</strong> Users may opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style="color: #4f46e5; text-decoration: underline;">Google Ads Settings</a> or by visiting <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" style="color: #4f46e5; text-decoration: underline;">www.aboutads.info</a>.
      </p>
    </section>

    <section style="margin-bottom: 28px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">3. Cookies &amp; Local Storage</h2>
      <p style="font-size: 14px; color: #475569; margin-bottom: 12px;">
        We use browser Local Storage to remember your client-side preferences (such as dark mode and your favorite tools list). This data remains strictly on your device and is never synchronized to our servers without your explicit action.
      </p>
    </section>

    <section style="margin-bottom: 28px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">4. Contact Us Regarding Privacy</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        If you have questions about our privacy practices, please reach out through our <a href="/contact" style="color: #4f46e5; text-decoration: none; font-weight: 700;">Contact Us page</a>.
      </p>
    </section>
  </main>
  ${renderGlobalFooter()}
  `
);

// Terms & Conditions
writeStaticPage(
  'terms',
  'Terms & Conditions | ToolStack',
  'Read the official Terms and Conditions of service for using ToolStack online tools, calculators, and client-side utilities.',
  `${siteUrl}/terms`,
  `
  ${renderGlobalHeader()}
  <main style="max-width: 860px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif; line-height: 1.7;">
    <h1 style="font-size: 38px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">Terms &amp; Conditions</h1>
    <p style="font-size: 14px; color: #64748b; margin-bottom: 24px;">Last updated: October 2026</p>

    <section style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0;">1. Acceptance of Terms</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        By accessing or using ToolStack, you agree to be bound by these Terms and Conditions. If you do not agree with any part, please discontinue use of the platform.
      </p>
    </section>

    <section style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0;">2. Use License &amp; Utility Usage</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        All utilities are provided free of charge for personal, professional, and commercial use. You agree not to attempt to reverse engineer, disrupt, or launch denial of service attacks against the platform infrastructure.
      </p>
    </section>

    <section style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0;">3. Disclaimer of Warranties</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        ToolStack utilities are provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind, whether express or implied.
      </p>
    </section>
  </main>
  ${renderGlobalFooter()}
  `
);

// Disclaimer
writeStaticPage(
  'disclaimer',
  'Disclaimer & Disclosures | ToolStack',
  'Read the ToolStack general utility, financial calculator, and advertising disclosures. Transparent terms for free in-browser tools.',
  `${siteUrl}/disclaimer`,
  `
  ${renderGlobalHeader()}
  <main style="max-width: 860px; margin: 0 auto; padding: 40px 20px; font-family: system-ui, -apple-system, sans-serif; line-height: 1.7;">
    <h1 style="font-size: 38px; font-weight: 900; color: #0f172a; margin: 0 0 16px 0;">ToolStack Legal Disclaimer</h1>
    <p style="font-size: 14px; color: #64748b; margin-bottom: 24px;">Last updated: October 2026</p>

    <section style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0;">1. General Utility Disclaimer</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        All information and calculation outputs generated by ToolStack are provided for educational and estimation purposes only. While we strive for extreme mathematical and procedural accuracy, you should independently verify critical financial, tax, or legal calculations before making significant commitments.
      </p>
    </section>

    <section style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0;">2. No Professional Advice</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        The calculators and tools provided on this site do not constitute financial, legal, tax, or accounting advice. Always consult with a licensed professional for advice tailored to your individual circumstances.
      </p>
    </section>

    <section style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0;">3. External Links Disclaimer</h2>
      <p style="font-size: 14px; color: #475569; margin: 0;">
        ToolStack may contain links to external websites that are not operated by us. We have no control over the content and practices of these external sites and cannot accept responsibility or liability for their respective policies.
      </p>
    </section>
  </main>
  ${renderGlobalFooter()}
  `
);

console.log('✓ Successfully pre-rendered static HTML for all indexable pages in dist/');
