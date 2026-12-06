import CategoryArticlesPageComponent from "@/components/Articles/CategoryArticlesPage";
import { Metadata } from "next";
import commonApi from "@/api";
import { Article, PaginationInfo } from "@/components/Articles/types/articlesTypes";
import { BASE_URL } from "@/utils/seoHelpers";

export const revalidate = 60;

type Props = {
  params: Promise<{ slug: string }>;
};

function formatSlug(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const categoryName = formatSlug(slug);
  let hasArticles = true;

  try {
    const response = await commonApi({
      action: "getCategoryArticles",
      parameters: [slug],
    });
    if (Array.isArray(response?.data?.articles)) {
      hasArticles = response.data.articles.length > 0;
    }
  } catch (error) {
    console.error("Error fetching category for metadata:", error);
  }

  return {
    title: `${categoryName} Articles`,
    description: `Explore the latest articles and tutorials in ${categoryName}. Stay updated with expert insights on Gyanvora.`,
    keywords: [categoryName, "Tutorials", "Guides", "Insights", "Gyanvora"],
    ...(!hasArticles && {
      robots: {
        index: false,
        follow: true,
      },
    }),
    alternates: {
      canonical: `${BASE_URL}/categories/${slug}`,
    },
    openGraph: {
      title: `${categoryName} - AI & Development Insights`,
      description: `Browse our collection of articles about ${categoryName}.`,
      url: `${BASE_URL}/categories/${slug}`,
    },
  };
}

export default async function CategoryArticlesPage({ params }: Props) {
  const { slug } = await params;
  const categoryName = formatSlug(slug);
  let initialData: { articles: Article[]; pagination: PaginationInfo } | undefined = undefined;

  try {
    const response = await commonApi({
      action: "getCategoryArticles",
      parameters: [slug],
    });
    initialData = response.data;
  } catch (error) {
    console.error("Error fetching category articles for SSR:", error);
  }


  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryName} Articles`,
    description: `Browse our collection of articles about ${categoryName} on Gyanvora.`,
    url: `${BASE_URL}/categories/${slug}`,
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
          name: "Categories",
          item: `${BASE_URL}/categories`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: categoryName,
          item: `${BASE_URL}/categories/${slug}`,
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
      <CategoryArticlesPageComponent slug={slug} initialData={initialData || undefined} />
    </>
  );
}
