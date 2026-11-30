import type { Metadata } from "next";
import { DossierDetailPage } from "@/components/dossiers/DossierDetailPage";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const title = slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: `${title} Dossier`,
    description: `Case files in the ${title} dossier: redacted Wikipedia articles to uncover one word at a time.`,
    alternates: { canonical: `/dossiers/${slug}` },
  };
}

export default async function DossierDetailRoute({ params }: Props) {
  const { slug } = await params;
  return <DossierDetailPage slug={slug} />;
}
