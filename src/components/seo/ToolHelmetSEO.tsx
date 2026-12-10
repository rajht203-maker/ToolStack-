import React, { useEffect, useMemo } from 'react';
import { ToolItem } from '../../types';
import { getCompleteToolSEO } from '../../utils/toolSEOData';
import { getSiteOrigin } from '../../utils/seoConfig';
import { isToolIndexable } from '../../config/indexableTools';
import { getTopToolContent } from '../../data/top40ToolContent';

interface ToolHelmetSEOProps {
  tool: ToolItem;
  allTools: ToolItem[];
}

function upsertMetaTag(attributeName: 'name' | 'property', attributeValue: string, content: string) {
  if (typeof document === 'undefined') return;
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

export const ToolHelmetSEO: React.FC<ToolHelmetSEOProps> = ({ tool, allTools }) => {
  const headData = useMemo(() => {
    const origin = getSiteOrigin();
    const seo = getCompleteToolSEO(tool, allTools, origin);
    const ogImage = `${origin}/assets/aistudio/file_00000000a1d88210ae689b8714896387_9dffed8b.png`;
    const isIndexable = isToolIndexable(tool.slug) || isToolIndexable(tool.id);
    const customContent = getTopToolContent(tool.slug) || getTopToolContent(tool.id);

    const robotsDirective = isIndexable
      ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      : 'noindex, follow';

    const softwareAppSchema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      operatingSystem: 'All (Web Browser)',
      applicationCategory: tool.category === 'calculator' ? 'FinanceApplication' : 'UtilitiesApplication',
      description: seo.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      },
      url: seo.canonicalUrl
    };

    const activeFaqs = customContent?.faqs || seo.faqs;
    const faqSchema = activeFaqs && activeFaqs.length > 0 ? {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: activeFaqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer
        }
      }))
    } : null;

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${origin}/`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tool.category.toUpperCase(),
          item: `${origin}/category/${tool.category}`
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tool.name,
          item: seo.canonicalUrl
        }
      ]
    };

    const schemas = [breadcrumbSchema, softwareAppSchema, ...(faqSchema ? [faqSchema] : [])];

    return {
      seo,
      ogImage,
      robotsDirective,
      schemas
    };
  }, [tool, allTools]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const { seo, ogImage, robotsDirective, schemas } = headData;

    document.title = seo.title;

    upsertMetaTag('name', 'description', seo.description);
    upsertLinkTag('canonical', seo.canonicalUrl);
    upsertMetaTag('name', 'robots', robotsDirective);
    upsertMetaTag('name', 'googlebot', robotsDirective);

    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'ToolStack');
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('property', 'og:url', seo.canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:image:width', '1200');
    upsertMetaTag('property', 'og:image:height', '630');

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);
    upsertMetaTag('name', 'twitter:image', ogImage);

    document.querySelectorAll('script[data-schema="toolstack-tool-seo"]').forEach(el => el.remove());

    schemas.forEach((schemaObj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-schema', 'toolstack-tool-seo');
      script.textContent = JSON.stringify(schemaObj).replace(/</g, '\\u003c');
      document.head.appendChild(script);
    });

    return () => {
      document.querySelectorAll('script[data-schema="toolstack-tool-seo"]').forEach(el => el.remove());
    };
  }, [headData]);

  return null;
};
