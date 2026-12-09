import { Faq } from "@/components/Faq";
import { BackButton } from "@/components/BackButton";
import { getDict, pageMeta } from "@/lib/dict";

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/voprosy", t.meta.faq.title, t.meta.faq.description);
}

export default async function FaqPage() {
  const { t, href } = await getDict();
  return (
    <div className="shell pt-16 pb-10 md:pb-14 xl:pt-14">
      <BackButton href={href("/")} label={t.nav.back} />
      <h1 className="text-3xl sm:text-5xl">{t.home.faqTitle}</h1>
      <Faq className="mt-8" />
    </div>
  );
}
