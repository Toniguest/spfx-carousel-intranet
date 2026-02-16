import { WebPartContext } from "@microsoft/sp-webpart-base";
import { spfi, SPFI, SPFx } from "@pnp/sp";
import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/items";

import { CarouselItem } from "../components/HighlightCarousel/types/CarouselItem";

export class CarouselService {
  private sp: SPFI;

  constructor(context: WebPartContext) {
    this.sp = spfi().using(SPFx(context));
  }

  private parseTags(v: any): string[] {
    if (!v) return [];
    if (Array.isArray(v)) return v.map(String).filter(Boolean);
    if (typeof v === "string")
      return v
        .split(/;#|;|,/g)
        .map((s) => s.trim())
        .filter(Boolean);
    return [];
  }

  async getItems(listTitle: string, top: number): Promise<CarouselItem[]> {
    const rows = await this.sp.web.lists
      .getByTitle(listTitle)
      .items.select(
        "Id",
        "Title",
        "Description",
        "Category",
        "LinkUrl",
        "ImageUrl",
        "Tags",
        "LikeCount",
      )
      .orderBy("Modified", false)
      .top(top)();

    return rows.map((r: any) => ({
      id: r.Id,
      title: r.Title,
      description: r.Description,
      category: r.Category,
      linkUrl: r.LinkUrl,
      imageUrl: r.ImageUrl,
      tags: this.parseTags(r.Tags),
      likeCount: typeof r.LikeCount === "number" ? r.LikeCount : 0,
    }));
  }
}
