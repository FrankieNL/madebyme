export interface Artwork {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  image_url: string;
  for_sale: boolean;
  sold: boolean;
  category: string | null;
  width_cm: number | null;
  height_cm: number | null;
  medium: string | null;
  created_at: string;
}
