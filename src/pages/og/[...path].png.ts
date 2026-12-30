import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { SITE_AUTHOR } from "../../consts";
import { languages } from "../../i18n/ui";
import type { Language } from "../../lib/blog";
import { renderOgCard, type OgCard } from "../../lib/og";

export const getStaticPaths = (async () => {
  const [posts, categories, authors] = await Promise.all([
    getCollection("blog"),
    getCollection("categories"),
    getCollection("authors"),
  ]);
  const card = (path: string, props: OgCard) => ({ params: { path }, props });

  return [
    ...(Object.keys(languages) as Language[]).flatMap((lang) => [
      card(lang, { lang, title: SITE_AUTHOR[lang] }),
      ...categories.map(({ id, data }) =>
        card(`${lang}/categories/${id}`, { lang, title: data.name[lang] }),
      ),
      ...authors.map(({ id, data }) =>
        card(`${lang}/authors/${id}`, { lang, title: data.name[lang] }),
      ),
    ]),
    ...posts
      .filter((post) => !post.data.heroImage)
      .map((post) => {
        const lang = post.id.split("/")[0] as Language;
        const category = categories.find(
          ({ id }) => id === post.data.categories?.[0]?.id,
        );
        return card(post.id, {
          lang,
          title: post.data.title,
          label: category?.data.name[lang],
        });
      }),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<OgCard> = async ({ props }) =>
  new Response(new Uint8Array(await renderOgCard(props)), {
    headers: { "Content-Type": "image/png" },
  });
