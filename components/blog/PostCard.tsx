import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Article } from "@/lib/blog";
import type { Locale } from "@/lib/i18n";
import { POSTS, postPath } from "@/lib/posts";
import { Photo } from "@/components/ui/Photo";

type Props = { article: Article; locale: Locale; dict: Pick<Dictionary, "common">; heading?: "h2" | "h3"; sizes?: string; priority?: boolean };

export function PostCard({ article, locale, dict, heading: H = "h3", sizes = "(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw", priority }: Props) {
  return (
    <Link href={`/${locale}${postPath(article.slug)}`} data-agua data-cursor={dict.common.view} className="group flex flex-col no-underline">
      <span className="grupo-foto relative block aspect-[4/3] rounded-[24px] bg-carbo">
        <Photo photo={POSTS[article.slug].photo} alt="" sizes={sizes} priority={priority} />
      </span>
      <H className="t-3 mt-5"><span className="escora">{article.title}</span></H>
      <span className="mt-3 block max-w-[48ch] text-grafit">{article.description}</span>
    </Link>
  );
}
