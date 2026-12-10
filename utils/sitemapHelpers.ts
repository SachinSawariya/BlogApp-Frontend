import { MetadataRoute } from "next";
import { Article } from "@/components/Articles/types/articlesTypes";
import { normalizeCategory } from "@/utils/seoHelpers";

export interface SitemapCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface SitemapGeneratorOptions {
  baseUrl: string;
  articles: Article[];
  categories: SitemapCategory[];
}

/**
 * Computes the latest modification date among all articles.
 */
export function getLatestArticleDate(articles: Article[]): Date {
  if (articles.length === 0) return new Date();

  const latestArticle = articles.reduce((latest, current) => {
    const currentTimestamp = new Date(current.updatedAt || current.createdAt || 0).getTime();
    const latestTimestamp = new Date(latest.updatedAt || latest.createdAt || 0).getTime();
    return currentTimestamp > latestTimestamp ? current : latest;
  }, articles[0]);

  return new Date(latestArticle.updatedAt || latestArticle.createdAt || Date.now());
}

/**
 * Builds a Map of category slug -> latest article modified Date.
 */
export function buildCategoryLastModMap(articles: Article[]): Map<string, Date> {
  const map = new Map<string, Date>();

  articles.forEach((art) => {
    const { slug: catSlug } = normalizeCategory(art.category);

    if (catSlug) {
      const artDate = new Date(art.updatedAt || art.createdAt || 0);
      const existing = map.get(catSlug);
      if (!existing || artDate > existing) {
        map.set(catSlug, artDate);
      }
    }
  });

  return map;
}

/**
 * Builds a Map of unique tag -> { lastMod, count }.
 */
export function buildTagLastModMap(articles: Article[]): Map<string, { lastMod: Date; count: number }> {
  const map = new Map<string, { lastMod: Date; count: number }>();

  articles.forEach((article) => {
    if (article.tags && Array.isArray(article.tags)) {
      const artDate = new Date(article.updatedAt || article.createdAt || 0);
      const seenInArticle = new Set<string>();
      article.tags.forEach((tag) => {
        if (typeof tag === "string" && tag.trim()) {
          const cleanTag = tag
            .trim()
            .toLowerCase()
            .replace(/[\s_]+/g, "-")
            .replace(/^-+|-+$/g, "");
          if (cleanTag && !seenInArticle.has(cleanTag)) {
            seenInArticle.add(cleanTag);
            const existing = map.get(cleanTag);
            if (!existing) {
              map.set(cleanTag, { lastMod: artDate, count: 1 });
            } else {
              map.set(cleanTag, {
                lastMod: artDate > existing.lastMod ? artDate : existing.lastMod,
                count: existing.count + 1,
              });
            }
          }
        }
      });
    }
  });

  return map;
}

/**
 * Generates the complete, structured Sitemap array.
 */
export function generateSitemapEntries({
  baseUrl,
  articles,
  categories,
}: SitemapGeneratorOptions): MetadataRoute.Sitemap {
  const latestDate = getLatestArticleDate(articles);
  const categoryLastModMap = buildCategoryLastModMap(articles);
  const tagLastModMap = buildTagLastModMap(articles);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/articles`,
      lastModified: latestDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/categories`,
      lastModified: latestDate,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about-us`,
      lastModified: new Date("2026-01-01"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date("2026-01-01"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/site-map`,
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${baseUrl}/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.createdAt || latestDate),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${baseUrl}/categories/${category.slug}`,
    lastModified: categoryLastModMap.get(category.slug) || latestDate,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Only include tag pages with >= 2 articles in sitemap.xml to avoid crawl-budget dilution on thin 1-article tags
  const tagEntries: MetadataRoute.Sitemap = Array.from(tagLastModMap.entries())
    .filter(([, meta]) => meta.count >= 2)
    .map(([tag, meta]) => ({
      url: `${baseUrl}/tags/${encodeURIComponent(tag.replace(/[\s_]+/g, "-"))}`,
      lastModified: meta.lastMod,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

  return [...staticPages, ...articleEntries, ...categoryEntries, ...tagEntries];
}
