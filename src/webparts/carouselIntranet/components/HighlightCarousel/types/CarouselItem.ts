export interface CarouselItem {
  id: number;
  title: string;
  description?: string;
  category?: string;
  linkUrl?: string;
  imageUrl?: string;
  tags: string[];
  likeCount?: number;
}
