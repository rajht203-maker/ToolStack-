import React from 'react';
import { SEOHead } from './SEOHead';
import { getHomeSEOConfig } from '../../utils/seoConfig';

interface HomeHelmetSEOProps {
  toolCount: number;
}

export const HomeHelmetSEO: React.FC<HomeHelmetSEOProps> = () => {
  return <SEOHead config={getHomeSEOConfig()} />;
};
