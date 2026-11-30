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
    image: "https://images.pexels.com/photos/8335273/pexels-photo-8335273.jpeg?auto=compress&cs=tinysrgb&w=2400",
    alt: "Grey, blush, tan, cream and black handbags in a row on white",
    focus: "50% 75%",
    zoom: 1.6,
    zoomFrom: "60% 100%",
  },
  { category: "Furniture", image: "/images/armchair.jpg", alt: "Wooden armchair with grey cushions" },
  {
    category: "Bedding",
    image: "https://images.pexels.com/photos/12277123/pexels-photo-12277123.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White bed linen and pillows in a bright bedroom",
    focus: "45% 50%",
  },
  { category: "Lighting", image: "/images/lamp.jpg", alt: "White table lamp, switched on", focus: "50% 35%" },
  {
    category: "Kitchen",
    image: "https://images.pexels.com/photos/11065504/pexels-photo-11065504.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White ceramic plate, bowls and mug on white",
    focus: "50% 50%",
  },
  { category: "Makeup", image: "/images/makeup.jpg", alt: "Makeup laid out on a cream background" },
  {
    category: "Skincare",
    image: "https://images.pexels.com/photos/8101513/pexels-photo-8101513.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Plain skincare bottles on neutral linen in soft sunlight",
    focus: "45% 50%",
  },
  { category: "Fragrance", image: "/images/perfume.jpg", alt: "Glass perfume bottle", focus: "50% 60%" },
  {
    category: "Headphones",
    image: "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White wireless headphones on a white background",
  },
  {
    category: "Laptops",
    image: "https://images.pexels.com/photos/8532637/pexels-photo-8532637.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Laptop on a white table in soft daylight",
    focus: "50% 55%",
  },
  {
    category: "TVs",
    image: "https://images.pexels.com/photos/27164969/pexels-photo-27164969.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "Flat-screen TV on a wood-panelled wall in a bright living room",
    focus: "55% 45%",
  },
  {
    category: "Watches",
    image: "https://images.pexels.com/photos/10997648/pexels-photo-10997648.jpeg?auto=compress&cs=tinysrgb&w=1200",
    alt: "White wristwatch on a light grey surface",
    focus: "50% 50%",
  },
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
    focus: "85% 45%",
    zoom: 1.6,
    zoomFrom: "88% 40%",
  },
];

/** The "Everything" tile in Shop by category (all of Discover). */
export const EVERYTHING_PHOTO = {
  image: "https://images.pexels.com/photos/12024975/pexels-photo-12024975.jpeg?auto=compress&cs=tinysrgb&w=1200",
  alt: "Two plain white paper shopping bags",
  focus: "50% 60%",
};
