import TagArticlesPageComponent from "@/components/Articles/TagArticlesPage";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import commonApi from "@/api";
import { Article, PaginationInfo } from "@/components/Articles/types/articlesTypes";
import { BASE_URL } from "@/utils/seoHelpers";

export const revalidate = 60;

type Props = {
  params: Promise<{ tag: string }>;
};

const formatTagFallback = (rawTag: string): string => {
  try {
    return decodeURIComponent(rawTag)
      .trim()
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  } catch {
    return rawTag;
  }
};

const getNormalizedTagSlug = (rawTag: string): string => {
  try {
    return decodeURIComponent(rawTag)
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");
  } catch {
    return rawTag.trim().toLowerCase().replace(/[\s_]+/g, "-");
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const normalizedSlug = getNormalizedTagSlug(tag);
  const encodedSlug = encodeURIComponent(normalizedSlug);
  let displayTag = formatTagFallback(tag);
  let hasArticles = true;

  try {
    const response = await commonApi({
      action: "getArticlesByTag",
      parameters: [normalizedSlug],
    });
    if (response.data && response.data.tag) {
      displayTag = response.data.tag;
    }
    if (Array.isArray(response.data?.articles)) {
      hasArticles = response.data.articles.length > 0;
    }
  } catch (error) {
    console.error("Error fetching tag for metadata:", error);
  }

  return {
    title: `Articles tagged with #${displayTag}`,
    description: `Browse all articles and tutorials tagged with #${displayTag} on Gyanvora. Stay updated with the latest in AI and web development.`,
    keywords: [displayTag, "Blog", "Tutorials", "Tech", normalizedSlug],
    ...(!hasArticles && {
      robots: {
        index: false,
        follow: true,
      },
    }),
    alternates: {
      canonical: `${BASE_URL}/tags/${encodedSlug}`,
    },
    openGraph: {
      title: `Explore articles about #${displayTag} | Gyanvora`,
      description: `Collection of insights and guides related to ${displayTag}.`,
      url: `${BASE_URL}/tags/${encodedSlug}`,
    },
  };
}

export default async function TagArticlesPage({ params }: Props) {
  const { tag } = await params;
  const normalizedSlug = getNormalizedTagSlug(tag);
  const encodedSlug = encodeURIComponent(normalizedSlug);

  // If URL has spaces, %20, uppercase characters, or underscores, redirect to clean SEO slug
  if (tag !== normalizedSlug && decodeURIComponent(tag) !== normalizedSlug) {
    redirect(`/tags/${normalizedSlug}`);
  }

  let initialData: { articles: Article[]; pagination: PaginationInfo; tag?: string } | undefined = undefined;

  try {
    const response = await commonApi({
      action: "getArticlesByTag",
      parameters: [normalizedSlug],
    });
    initialData = response.data;
  } catch (error) {
    console.error("Error fetching tag articles for SSR:", error);
  }

  const displayTag = initialData?.tag || formatTagFallback(tag);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Articles tagged with #${displayTag}`,
    description: `Browse our collection of articles tagged with #${displayTag} on Gyanvora.`,
    url: `${BASE_URL}/tags/${encodedSlug}`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: `#${displayTag}`,
          item: `${BASE_URL}/tags/${encodedSlug}`,
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TagArticlesPageComponent tag={normalizedSlug} initialData={initialData || undefined} />
    </>
  );
}
