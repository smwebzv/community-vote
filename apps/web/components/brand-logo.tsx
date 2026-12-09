type Variant = "mark" | "onDark";

type Props = {
  className?: string;
  size?: number;
  variant?: Variant;
  /** Empty when the name "Community Vote" is written right next to it. */
  alt?: string;
};

// Both tiles carry their own rounded corners (logos/export/icon*.svg shapes,
// in the cream & wine palette).
const src: Record<Variant, string> = {
  // Wine tile, cream C, peach tick: on the cream ground
  mark: "/logo.svg",
  // Cream tile, espresso C, wine tick: on the cocoa bands and panels
  onDark: "/logo-rounded-light.svg",
};

/** The brand mark: a C closed by a tick */
export function BrandLogo({
  className = "",
  size = 36,
  variant = "mark",
  alt = "Community Vote",
}: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src[variant]}
      alt={alt}
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
    />
  );
}

/**
 * The mark and the name side by side, for the cocoa header and footer:
 * logos/export/logo-horizontal-white.svg with a cream tile, an espresso C,
 * a wine tick and a cream name. Decorative: the link around it is named.
 */
export function BrandLockup({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo-lockup-cocoa.svg"
      alt=""
      width={208}
      height={36}
      className={`block h-[34px] w-auto sm:h-10 ${className}`}
    />
  );
}
