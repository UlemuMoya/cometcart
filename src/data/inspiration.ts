// Category photos for the home page's "Shop by category" tiles, one per category.
// Style: clean, aesthetic and neutral (light backgrounds, soft light, no brand logos).
// Photos are from Pexels, chosen for plain, neutral backgrounds; see public/images/LICENCES.md.
// Most are saved in public/images; the newer ones are served from Pexels' own image server.
// `focus` is the part of the photo to keep in view when the tile crops it (CSS object-position).

import type { Category } from "@/lib/types";

// `zoom` (optional) enlarges the photo inside its tile, for photos where the subject is small; `zoomFrom` is the point it grows from.
export const INSPIRATION: { category: Category; image: string; alt: string; focus?: string; zoom?: number; zoomFrom?: string }[] = [
  {
    category: "Tops",
    image: "https://images.pexels.com/photos/11671964/pexels-photo-11671964.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Plain white T-shirt on a hanger against a white wall",
    focus: "50% 35%",
  },
  {
    category: "Pants",
    image: "https://images.pexels.com/photos/7880056/pexels-photo-7880056.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White wide-leg trousers against a white wall",
    focus: "50% 35%",
  },
  {
    category: "Shoes",
    image: "https://images.pexels.com/photos/38858587/pexels-photo-38858587.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Cream strappy sandals on soft grey linen",
    focus: "50% 50%",
  },
  {
    category: "Bags",
    image: "https://images.pexels.com/photos/22434782/pexels-photo-22434782.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Beige top-handle handbag on white",
    focus: "60% 55%",
  },
  { category: "Furniture", image: "/images/armchair.jpg", alt: "Wooden armchair with grey cushions" },
  {
    category: "Bedding",
    image: "https://images.pexels.com/photos/12277123/pexels-photo-12277123.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White bed linen and pillows in a bright bedroom",
    focus: "45% 50%",
  },
  { category: "Lighting", image: "/images/lamp.jpg", alt: "White table lamp, switched on", focus: "50% 35%" },
  { category: "Kitchen", image: "/images/dinnerware.jpg", alt: "Cream ceramic tableware", focus: "70% 55%" },
  {
    category: "Makeup",
    image: "https://images.pexels.com/photos/7256094/pexels-photo-7256094.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Nude foundation, concealer and a sponge on white",
    focus: "50% 82%",
  },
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
    image: "https://images.pexels.com/photos/6782368/pexels-photo-6782368.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "TV on a bright white wall with an orchid",
    focus: "30% 55%",
  },
  { category: "Watches", image: "/images/smartwatch.jpg", alt: "Smartwatch with a white strap" },
  {
    category: "Speakers",
    image: "https://images.pexels.com/photos/4132534/pexels-photo-4132534.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Round fabric smart speaker on a white surface",
    focus: "50% 55%",
  },
  {
    category: "Appliances",
    image: "https://images.pexels.com/photos/12689255/pexels-photo-12689255.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White kitchen counter with a blender by the window",
    focus: "72% 45%",
    zoom: 1.6,
    zoomFrom: "74% 42%",
  },
];

/** The "Everything" tile in Shop by category (all of Discover). */
export const EVERYTHING_PHOTO = {
  image: "https://images.pexels.com/photos/12024975/pexels-photo-12024975.jpeg?auto=compress&cs=tinysrgb&w=1200",
  alt: "Two plain white paper shopping bags",
  focus: "50% 60%",
};
