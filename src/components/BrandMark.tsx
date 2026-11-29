interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" className="fill-blue-600 dark:fill-blue-500" />
      {/* Top-left finder */}
      <rect x="6" y="6" width="8" height="8" rx="2" stroke="white" strokeWidth="2" />
      <rect x="9" y="9" width="2" height="2" rx="0.5" fill="white" />
      {/* Top-right finder */}
      <rect x="18" y="6" width="8" height="8" rx="2" stroke="white" strokeWidth="2" />
      <rect x="21" y="9" width="2" height="2" rx="0.5" fill="white" />
      {/* Bottom-left finder */}
      <rect x="6" y="18" width="8" height="8" rx="2" stroke="white" strokeWidth="2" />
      <rect x="9" y="21" width="2" height="2" rx="0.5" fill="white" />
      {/* Bottom-right data modules */}
      <rect x="18" y="18" width="3" height="3" rx="0.75" fill="white" />
      <rect x="23" y="18" width="3" height="3" rx="0.75" fill="white" fillOpacity="0.7" />
      <rect x="18" y="23" width="3" height="3" rx="0.75" fill="white" fillOpacity="0.7" />
      <rect x="23" y="23" width="3" height="3" rx="0.75" fill="white" />
    </svg>
  );
}
