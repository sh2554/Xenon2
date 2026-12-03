/**
 * Lightweight inline SVG icon adapter matching the props of HugeiconsIcon.
 */
export const Tick02Icon = "tick";
export const ArrowDown01Icon = "arrowDown";
export const ArrowLeft01Icon = "arrowLeft";
export const ArrowRight01Icon = "arrowRight";
export const Cancel01Icon = "cancel";
export const CommandLineIcon = "terminal";
export const File02Icon = "file";
export const PencilEdit01Icon = "edit";
export const RefreshIcon = "refresh";
export const Search01Icon = "search";
export const SparklesIcon = "sparkles";

export function HugeiconsIcon({ icon, size = 16, strokeWidth = 2, className = "" }) {
  const dimension = typeof size === "number" ? size : size;
  return (
    <svg
      viewBox="0 0 24 24"
      width={dimension}
      height={dimension}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icon === Tick02Icon && <path d="M5 13l4 4L19 7" />}
      {icon === ArrowDown01Icon && <path d="M6 9l6 6 6-6" />}
      {icon === ArrowLeft01Icon && <path d="M15 6l-6 6 6 6" />}
      {icon === ArrowRight01Icon && <path d="M9 6l6 6-6 6" />}
      {icon === Cancel01Icon && <path d="M18 6L6 18M6 6l12 12" />}
      {icon === CommandLineIcon && (
        <>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M7 9l3 3-3 3M13 15h4" />
        </>
      )}
      {icon === File02Icon && (
        <>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
        </>
      )}
      {icon === PencilEdit01Icon && (
        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
      )}
      {icon === RefreshIcon && (
        <>
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M3 21v-5h5M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
        </>
      )}
      {icon === Search01Icon && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </>
      )}
      {icon === SparklesIcon && (
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      )}
    </svg>
  );
}
