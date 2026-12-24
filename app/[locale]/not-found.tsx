import { getDictionary } from "@/lib/dictionary";
import { locales } from "@/lib/i18n";
import { NotFoundView } from "@/components/pages/NotFoundView";

export default async function NotFound() {
  const texts = Object.fromEntries(await Promise.all(locales.map(async (l) => {
    const d = await getDictionary(l);
    return [l, { ...d.notFound, nav: d.nav, home: d.common.home }];
  })));
  return <NotFoundView texts={texts} />;
}
