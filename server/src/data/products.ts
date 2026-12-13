import type { Product } from '../types';

const categories = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports'] as const;

const names: Record<(typeof categories)[number], string[]> = {
  Electronics: [
    'Wireless Earbuds',
    'Smart Watch',
    'Bluetooth Speaker',
    'Power Bank 20000mAh',
    'USB-C Hub',
    'Mechanical Keyboard',
    'Noise Cancelling Headphones',
    'Action Camera',
    'Phone Gimbal',
    'Smart Bulb',
  ],
  Fashion: [
    'Denim Jacket',
    'Running Sneakers',
    'Cotton T-Shirt',
    'Leather Wallet',
    'Aviator Sunglasses',
    'Canvas Backpack',
    'Wool Beanie',
    'Chino Pants',
    'Linen Shirt',
    'Analog Watch',
  ],
  Home: [
    'Ceramic Mug Set',
    'Scented Candle',
    'Throw Blanket',
    'Desk Lamp',
    'Plant Pot',
    'Wall Clock',
    'Bamboo Cutting Board',
    'French Press',
    'Storage Baskets',
    'Cushion Covers',
  ],
  Beauty: [
    'Face Serum',
    'Hair Dryer',
    'Lip Balm Pack',
    'Sunscreen SPF 50',
    'Beard Trimmer',
    'Body Lotion',
    'Perfume 50ml',
    'Makeup Brush Set',
    'Face Wash',
    'Nail Kit',
  ],
  Sports: [
    'Yoga Mat',
    'Dumbbell Pair',
    'Skipping Rope',
    'Football',
    'Cricket Bat',
    'Resistance Bands',
    'Water Bottle',
    'Cycling Gloves',
    'Badminton Racket',
    'Gym Bag',
  ],
};

// Deterministic "random" so prices stay the same between restarts.
const seeded = (n: number) => (Math.sin(n) + 1) / 2;

export const products: Product[] = categories.flatMap((category, ci) =>
  names[category].map((title, i) => {
    const n = ci * 10 + i + 1;
    return {
      id: `p${n}`,
      title,
      category,
      description: `${title} from the ShopEase ${category.toLowerCase()} range. Quality materials, 7-day easy returns and free delivery on orders above ₹999.`,
      price: Math.round(299 + seeded(n) * 4700) * 100,
      image: `https://picsum.photos/seed/shopease${n}/400/400`,
      rating: Math.round((3.5 + seeded(n * 7) * 1.5) * 10) / 10,
      stock: Math.round(seeded(n * 3) * 40),
    };
  }),
);

export const productById = new Map(products.map((p) => [p.id, p]));
export const allCategories = [...categories];
