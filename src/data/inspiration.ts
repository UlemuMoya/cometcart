// Hand-picked inspiration tiles for the home screen, one per category.
// Photos are from Pexels, chosen for plain, neutral backgrounds; see public/images/LICENCES.md.
// Most are saved in public/images; the newer ones are served from Pexels' own image server.
// `focus` is the part of the photo to keep in view when the tile crops it (CSS object-position).

import type { Category } from "@/lib/types";

// `zoom` (optional) enlarges the photo inside its tile, for photos where the subject is small; `zoomFrom` is the point it grows from.
export const INSPIRATION: { category: Category; image: string; alt: string; focus?: string; zoom?: number; zoomFrom?: string }[] = [
  { category: "Tops", image: "/images/top.jpg", alt: "Plain white crew-neck T-shirt" },
  {
    category: "Pants",
    image: "https://images.pexels.com/photos/7880056/pexels-photo-7880056.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White wide-leg trousers against a white wall",
    focus: "50% 35%",
  },
  { category: "Shoes", image: "/images/sneakers.jpg", alt: "Cream leather sneakers", focus: "50% 10%" },
  {
    category: "Bags",
    image: "https://images.pexels.com/photos/8335273/pexels-photo-8335273.jpeg?auto=compress&cs=tinysrgb&w=2400",
    alt: "Grey, blush, tan, cream and black handbags in a row on white",
    focus: "50% 75%",
    zoom: 1.6,
    zoomFrom: "60% 100%",
  },
  { category: "Furniture", image: "/images/armchair.jpg", alt: "Wooden armchair with grey cushions" },
  { category: "Bedding", image: "/images/bedding.jpg", alt: "White bed linen" },
  { category: "Lighting", image: "/images/lamp.jpg", alt: "White table lamp, switched on", focus: "50% 35%" },
  { category: "Kitchen", image: "/images/dinnerware.jpg", alt: "Cream ceramic tableware", focus: "70% 55%" },
  { category: "Makeup", image: "/images/makeup.jpg", alt: "Makeup laid out on a cream background" },
  { category: "Skincare", image: "/images/skincare.jpg", alt: "Plain skincare tubes on linen" },
  { category: "Fragrance", image: "/images/perfume.jpg", alt: "Glass perfume bottle", focus: "50% 60%" },
  {
    category: "Headphones",
    image: "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White wireless headphones on a white background",
  },
  { category: "Laptops", image: "/images/laptop.jpg", alt: "Laptop on a white desk", focus: "50% 65%" },
  {
    category: "TVs",
    image: "https://images.pexels.com/photos/27164969/pexels-photo-27164969.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Flat-screen TV on a wood-panelled wall in a bright living room",
    focus: "55% 45%",
  },
  { category: "Watches", image: "/images/smartwatch.jpg", alt: "Smartwatch with a white strap" },
  {
    category: "Speakers",
    image: "https://images.pexels.com/photos/4132534/pexels-photo-4132534.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Round fabric smart speaker on a white surface",
    focus: "50% 55%",
  },
  // The coffee machine, not the air fryer: no plain-background air fryer photo was available.
  {
    category: "Appliances",
    image: "/images/coffee-machine.jpg",
    alt: "Espresso machine on a white counter",
    focus: "75% 40%",
  },
];

/** The 8 shown on the home page: two strong photos from each group (Fashion, Home, Beauty, Tech),
 *  so Inspiration reads as a mood board rather than a second list of every category. */
const HOME_PICKS: Category[] = ["Bags", "Furniture", "Makeup", "Headphones", "Pants", "Lighting", "Fragrance", "TVs"];
export const HOME_INSPIRATION = HOME_PICKS.map((c) => INSPIRATION.find((t) => t.category === c)!);

/** The "Everything" tile in Shop by category (all of Discover). */
export const EVERYTHING_PHOTO = {
  image: "https://images.pexels.com/photos/12024975/pexels-photo-12024975.jpeg?auto=compress&cs=tinysrgb&w=1200",
  alt: "Two plain white paper shopping bags",
  focus: "50% 60%",
};
