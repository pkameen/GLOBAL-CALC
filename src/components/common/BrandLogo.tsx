import globalCalcLogo from '../../assets/Global Finance Calculator Icon.png';

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

/** Official GLOBAL CALC brand logo image with clipped rounded corners. */
export const BrandLogo = ({
  className = 'w-9 h-9 rounded-xl',
  alt = 'GLOBAL CALC Official Logo',
}: BrandLogoProps) => {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden bg-[#01102B] shrink-0 select-none ${className}`}
    >
      <img
        src={globalCalcLogo}
        alt={alt}
        className="w-full h-full object-cover scale-[1.03]"
        draggable={false}
      />
    </span>
  );
};
