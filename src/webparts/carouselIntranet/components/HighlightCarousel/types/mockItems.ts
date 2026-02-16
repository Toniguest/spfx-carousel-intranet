import type { CarouselItem } from "./CarouselItem";

export const mockItems: CarouselItem[] = [
  {
    id: 1,
    title: "Lorem Ipsum",
    description: "Filtra per tag e mostra solo contenuti rilevanti (demo).",
    category: "Safety",
    linkUrl: "https://example.com",
    imageUrl: "https://picsum.photos/seed/safety-1/1400/700",
    tags: ["Safety", "Cantieri"],
    likeCount: 128,
  },
  {
    id: 2,
    title: "Linee guida HR",
    description: "Aggiornamento policy e documenti interni.",
    category: "HR",
    linkUrl: "https://example.com",
    imageUrl: "https://picsum.photos/seed/hr-2/1400/700",
    tags: ["HR"],
    likeCount: 12,
  },
  {
    id: 3,
    title: "Nuovo evento",
    description: "Iscrizioni aperte fino a venerdì.",
    category: "Eventi",
    linkUrl: "https://example.com",
    imageUrl: "https://picsum.photos/seed/eventi-3/1400/700",
    tags: ["Eventi", "Finance"],
    likeCount: 7,
  },
];
