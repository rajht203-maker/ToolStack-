import React from 'react';

export const TOOLSTACK_LOGO_SRC =
  '/assets/aistudio/file_00000000a1d88210ae689b8714896387_9dffed8b.png';

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-8 h-8 rounded-lg',
  alt = 'ToolStack Logo',
}) => {
  return (
    <img
      src={TOOLSTACK_LOGO_SRC}
      alt={alt}
      className={`object-cover shrink-0 select-none ${className}`}
      decoding="async"
    />
  );
};
