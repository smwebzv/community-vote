import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AudiencePage } from "@/components/landing/audience-page";
import { AUDIENCES, audienceBySlug } from "@/lib/audiences";
import { pageMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale";

export function generateStaticParams() {
  return AUDIENCES.map((audience) => ({ slug: audience.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const audience = audienceBySlug(slug, await getRequestLocale());
  if (!audience) return {};
  return pageMetadata({
    title: audience.title,
    description: audience.description,
    path: `/for/${audience.slug}`,
  });
}

export default async function ForAudiencePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const audience = audienceBySlug(slug, await getRequestLocale());
  if (!audience) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: audience.faq.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <AudiencePage
        audience={audience}
        signedIn={Boolean((await cookies()).get("access_token")?.value)}
      />
    </>
  );
}
