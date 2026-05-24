import { Helmet } from 'react-helmet';
import APP_CONFIG from '../../config/app.config';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

export default function SEO({
  title,
  description,
  image,
  url,
  type = 'website',
  noIndex = false,
}: SEOProps) {
  const seoTitle = title 
    ? `${title} | ${APP_CONFIG.APP_METADATA.NAME}` 
    : `${APP_CONFIG.APP_METADATA.NAME} - ${APP_CONFIG.APP_METADATA.TAGLINE}`;
  
  const seoDescription = description || APP_CONFIG.APP_METADATA.DESCRIPTION;
  const seoImage = image || '/og-image.png';
  const seoUrl = url || window.location.href;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <meta name="keywords" content="STEM, forum, collaboration, computer science, engineering, chemistry, mathematics, physics, biology" />
      <meta name="author" content={APP_CONFIG.APP_METADATA.NAME} />

      {/* Favicon */}
      <link rel="icon" href="/favicon.ico" />

      {/* Open Graph (Facebook, LinkedIn) */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:image" content={seoImage} />
      <meta property="og:url" content={seoUrl} />
      <meta property="og:site_name" content={APP_CONFIG.APP_METADATA.NAME} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />
      <meta name="twitter:image" content={seoImage} />

      {/* No Index */}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Viewport and Mobile */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#000000" />
    </Helmet>
  );
}
