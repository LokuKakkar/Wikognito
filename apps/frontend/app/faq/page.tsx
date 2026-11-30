import { FaqList, StaticPage, faqJsonLd, staticMetadata } from "@/components/seo/StaticPage";
import { FAQ_ITEMS } from "@/components/seo/faq-items";

export const metadata = staticMetadata("/faq");

export default function FaqRoute() {
  return (
    <StaticPage path="/faq" title="Wikognito FAQ" extraJsonLd={[faqJsonLd(FAQ_ITEMS)]}>
      <FaqList items={FAQ_ITEMS} />
    </StaticPage>
  );
}
