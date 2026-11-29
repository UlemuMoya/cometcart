// A simple line icon per category, shown when a product has no photo yet (instead of a
// stock photo that might not be the actual product). Icons: Lucide (ISC licence).
import {
  Armchair,
  BedDouble,
  Brush,
  CookingPot,
  Droplets,
  Footprints,
  Handbag,
  Headphones,
  Lamp,
  Speaker,
  Laptop,
  type LucideProps,
  Microwave,
  Shirt,
  SprayCan,
  Tv,
  Watch,
} from "lucide-react";
import type { ComponentType } from "react";
import type { Category } from "@/lib/types";

/** Lucide has no trousers icon, so this one is drawn in the same style. */
function Pants(props: LucideProps) {
  const { size = 24, strokeWidth = 2, ...rest } = props;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <path d="M7 2h10l1.5 20h-4.5l-2-12-2 12H5.5L7 2z" />
      <path d="M7 6h10" />
    </svg>
  );
}

const ICONS: Record<Category, ComponentType<LucideProps>> = {
  Tops: Shirt,
  Pants,
  Shoes: Footprints,
  Bags: Handbag,
  Furniture: Armchair,
  Bedding: BedDouble,
  Lighting: Lamp,
  Kitchen: CookingPot,
  Makeup: Brush,
  Skincare: Droplets,
  Fragrance: SprayCan,
  Headphones,
  Speakers: Speaker,
  Laptops: Laptop,
  TVs: Tv,
  Watches: Watch,
  Appliances: Microwave,
};

/** The gradient tile with the category's icon and name, filling its (relative) parent. */
export function CategoryTile({ category, size = "large" }: { category: Category; size?: "large" | "small" }) {
  const Icon = ICONS[category] ?? Shirt;
  if (size === "small") return <Icon aria-hidden="true" className="h-5 w-5 text-white/85" strokeWidth={1.5} />;
  return (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-white/85">
      <Icon aria-hidden="true" className="h-14 w-14" strokeWidth={1.25} />
      <span className="font-display text-xl">{category}</span>
    </span>
  );
}

const WASH: Record<string, string> = {
  fashion: "linear-gradient(135deg,#1e3a8a,#3b82f6)", // electric blue
  home: "linear-gradient(135deg,#2f2480,#7c4de0)", // violet
  beauty: "linear-gradient(135deg,#6b2470,#c04fc2)", // pink
  tech: "linear-gradient(135deg,#0b5f4a,#16a679)", // teal-green
};
const GROUP: Record<Category, keyof typeof WASH> = {
  Tops: "fashion", Pants: "fashion", Shoes: "fashion", Bags: "fashion", Watches: "tech",
  Furniture: "home", Bedding: "home", Lighting: "home", Kitchen: "home", Appliances: "home",
  Makeup: "beauty", Skincare: "beauty", Fragrance: "beauty",
  Headphones: "tech", Speakers: "tech", Laptops: "tech", TVs: "tech",
};

/**
 * The site's colour order for rows of tiles and cards: green, violet, teal, pink, then again.
 * Used by Shop by budget, Discover, the home page and wishlists, so every row reads the same way
 * and no two neighbours share a colour.
 */
export const COLOUR_CYCLE: [string, string][] = [
  ["#0b5f4a", "#16a679"],
  ["#2f2480", "#7c4de0"],
  ["#0a4f63", "#1aa7bd"],
  ["#6b2470", "#c04fc2"],
];

/** The gradient for the card at position `i` in a row or grid. */
export function washAt(i: number): string {
  const [from, to] = COLOUR_CYCLE[((i % COLOUR_CYCLE.length) + COLOUR_CYCLE.length) % COLOUR_CYCLE.length];
  return `linear-gradient(135deg,${from},${to})`;
}

/** One colour per group (Fashion, Home, Beauty, Tech), all from the theme palette, so photo-less cards don't all look the same. */
export function categoryWash(category: Category): string {
  return WASH[GROUP[category] ?? "tech"];
}
