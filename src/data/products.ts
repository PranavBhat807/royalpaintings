export interface Product {
  id: number;
  title: string;
  category: "nature" | "landscape" | "abstract" | "floral" | "modern";
  price: number;
  image: string;
  alt: string;
}

export const PRODUCTS: Product[] = [
  { id: 1, title: "Whispering Woods", category: "nature", price: 2499, image: "/paint1.png", alt: "Whispering Woods painting" },
  { id: 2, title: "Sunset Reverie", category: "landscape", price: 3299, image: "/paint2.jpg", alt: "Sunset Reverie painting" },
  { id: 3, title: "Blue Serenity", category: "abstract", price: 2799, image: "/paint3.jpg", alt: "Blue Serenity painting" },
  { id: 4, title: "Blooming Silence", category: "floral", price: 2199, image: "/paint4.jpg", alt: "Blooming Silence painting" },
  { id: 5, title: "Earth Tones I", category: "modern", price: 3599, image: "/paint5.jpg", alt: "Earth Tones painting" },
  { id: 6, title: "Ocean's Whisper", category: "abstract", price: 2999, image: "/paint6.jpg", alt: "Ocean's Whisper painting" },
  { id: 7, title: "Golden Meadow", category: "landscape", price: 2799, image: "/paint7.jpg", alt: "Golden Meadow painting" },
  { id: 8, title: "Wild Poppies", category: "floral", price: 1899, image: "/paint8.jpg", alt: "Wild Poppies painting" },
  { id: 9, title: "Misty Forest", category: "nature", price: 3399, image: "/paint9.jpg", alt: "Misty Forest painting" },
  { id: 10, title: "Modern Symphony", category: "modern", price: 4199, image: "/paint10.jpg", alt: "Modern Symphony painting" },
  { id: 11, title: "Autumn Embrace", category: "nature", price: 2599, image: "/paint11.jpg", alt: "Autumn Embrace painting" },
  { id: 12, title: "Crimson Bloom", category: "floral", price: 2399, image: "/paint12.jpg", alt: "Crimson Bloom painting" }
];

export const formatINR = (price: number): string => {
  return "₹" + price.toLocaleString("en-IN");
};
