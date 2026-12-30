import type { Metadata } from "next";
import { getLegal } from "@/lib/dictionary";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { LegalPage } from "@/components/pages/LegalPage";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await loadPage(params);
  const { title, desc } = (await getLegal(locale)).legal;
  return pageMetadata({ locale, path: "/aviso-legal", title: `${title} | Windsurf Tarragona`, description: desc, index: false });
}

export default async function Page({ params }: Props) {
  const { locale } = await loadPage(params);
  const legal = await getLegal(locale);
  return <LegalPage doc={legal.legal} legal={legal} />;
}
