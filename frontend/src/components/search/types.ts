export interface JewelryProduct {
  id: string | number;
  documentId?: string;
  name: string;
  category?: string;
  material?: string;
  collection?: string;
  description: string;
  notes?: string;
  imageUrl?: string;
  imageUrls: string[];
  href: string;
  featured?: boolean;
}