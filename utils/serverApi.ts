import { cache } from "react";
import commonApi from "@/api";
import { Article, PaginationInfo } from "@/components/Articles/types/articlesTypes";

/**
 * Server-side helper to fetch an article by slug with ISR revalidation.
 */
export async function fetchArticleBySlugServer(slug: string): Promise<Article | null> {
  try {
    const response = await commonApi({
      action: "getArticlBySlug",
      parameters: [slug],
      config: { next: { revalidate: 60 } },
    });
    return response?.data || null;
  } catch (error) {
    console.error(`Error fetching article by slug [${slug}]:`, error);
    return null;
  }
}

/**
 * Server-side helper to fetch category articles titles for sidebar with ISR revalidation.
 */
export async function fetchCategoryArticlesServer(categorySlug: string): Promise<Article[]> {
  if (!categorySlug) return [];

  try {
    const response = await commonApi({
      action: "getCategoryArticlesTitles",
      parameters: [categorySlug],
      config: { next: { revalidate: 120 } },
    });

    const rawData = response?.data;
    if (Array.isArray(rawData)) return rawData;
    if (rawData && Array.isArray(rawData.articles)) return rawData.articles;
    if (rawData && Array.isArray(rawData.data)) return rawData.data;

    return [];
  } catch (error) {
    console.error(`Error prefetching category articles [${categorySlug}]:`, error);
    return [];
  }
}

/**
 * Deduplicated & ISR-cached server helper for tag archive pages.
 */
export const fetchTagArticlesServer = cache(
  async (
    normalizedSlug: string
  ): Promise<{ articles: Article[]; pagination: PaginationInfo; tag?: string } | undefined> => {
    try {
      const response = await commonApi({
        action: "getArticlesByTag",
        parameters: [normalizedSlug],
        config: { next: { revalidate: 60 } },
      });
      return response?.data;
    } catch (error) {
      console.error(`Error fetching tag articles [${normalizedSlug}]:`, error);
      return undefined;
    }
  }
);

/**
 * Deduplicated & ISR-cached server helper for category archive pages.
 */
export const fetchCategoryPageArticlesServer = cache(
  async (
    slug: string
  ): Promise<{ articles: Article[]; pagination: PaginationInfo } | undefined> => {
    try {
      const response = await commonApi({
        action: "getCategoryArticles",
        parameters: [slug],
        config: { next: { revalidate: 60 } },
      });
      return response?.data;
    } catch (error) {
      console.error(`Error fetching category articles [${slug}]:`, error);
      return undefined;
    }
  }
);
