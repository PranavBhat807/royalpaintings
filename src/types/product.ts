export interface Product {
  id: number;
  title: string;
  category: "nature" | "landscape" | "abstract" | "floral" | "modern";
  price: number;
  image: string;
  alt: string;
  dimensions?: string | null;
  description?: string | null;
}
