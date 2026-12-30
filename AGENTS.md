# blog.juchunko.com

Bilingual (zh/en) blog of Taiwanese legislator Ju-Chun Ko (葛如鈞, 寶博士). Astro static site with React islands and Tailwind v4, served by a Cloudflare Worker that also handles the AI chat and summary APIs. Use `pnpm`.

Most tasks here are writing or editing posts. This file covers only what the code doesn't make obvious.

## Verify your change

| You changed | Run |
| --- | --- |
| A post, author, or category | `pnpm build` (`pnpm check` does not catch broken images or MDX errors) |
| `.ts`, `.tsx`, `.astro` | `pnpm check` and `pnpm test` |
| Search, header, layouts, `BaseHead.astro` | the above, plus `pnpm verify:search` |
| `src/worker/` | `pnpm build && pnpm preview:worker`, then call the endpoint |
| Anything visual | `pnpm dev`, then look at it in light and dark mode, at mobile and desktop widths |

- `pnpm dev` proxies `/api` to **production**, so it never runs your local Worker code. `src/worker/index.ts` is also `@ts-nocheck`: a passing `pnpm check` says nothing about it.
- `verify:search` matches source strings, not behavior. If a refactor breaks a check, confirm search still works before updating the check.
- To use search under `pnpm dev`, first run `pnpm search:dev:index`.
- Do not use `astro check`; `@astrojs/check` is not installed.
- `pnpm run deploy` publishes to production and notifies search engines. Run it only when asked.

## Posts

Posts live in `src/content/blog/{zh,en}/<slug>.mdx`, journals in `src/content/blog/zh/journal/YYYY-MM-DD.mdx`. The frontmatter schema is `src/content.config.ts`; `author` and `categories` take filename IDs from `src/content/authors/` and `src/content/categories/`. Reuse existing categories.

- **Use `.mdx`, not `.md`.** The AI summary, AI chat, and TTS sync only find `.mdx` files.
- **Give both languages the same slug.** That is what links the two versions. When you edit a post that has a translation, update both.
- **Escape literal dollar signs as `\$`.** Otherwise `$5 to $10` renders as math.
- **Inline math alone is unstyled.** KaTeX CSS loads only if the post body contains `$$` or `\[`.
- **Facts are public record.** Posts name real people and cite figures under a legislator's name. Never invent or guess a quote, number, date, or source; flag what you can't verify. Don't change claims or tone beyond what was asked.
- Chinese posts use Taiwanese Traditional Chinese wording.

Commit posts directly to `main`: no branch, PR, or worktree. If `main` has moved, `git pull --rebase`; never create merge commits. Pushing a post triggers TTS generation, and the summary and chat APIs read post text from `main` on GitHub, so local edits don't reach them.

### Images

- Put post images in `src/assets/images/<slug>/` and journal images in `src/assets/journal/<YYYYMMDD>/`, never in `public/`, which skips optimization.
- Reference them by relative path in both `heroImage` and Markdown: `../../../assets/images/<slug>/cover.png`. Journals sit one level deeper.
- In MDX, `<Image />` needs an imported image, not a path string.
- Journals import `@/components/Journal.astro`, not `Journal.tsx`. Its `src` is relative to `src/assets/journal/`:

  ```mdx
  import Journal from "@/components/Journal.astro";

  <Journal title="中午" imgs={[{ src: "20240709/IMG_2582.jpeg" }]}>
    內文
  </Journal>
  ```

- `public/images/` is for assets referenced by literal URL, such as author avatars and `noise.svg`.

README.md still shows the old image paths and `Journal` usage. Follow this file instead.

## Code

- Read `.agents/skills/blog-design/SKILL.md` before any UI work. The look is grayscale and minimal: hairline borders (`border-black/10 dark:border-white/15`), and no shadows on content.
- UI strings go in `src/i18n/ui.ts`, in both `en` and `zh`.
- Pages use Astro view transitions, so page scripts must initialize on `astro:page-load`, not only on first load.
- In `astro.config.mjs`, keep CSS compression off and the `<astro-island>` exclusion in place. Turning either back on breaks responsive styles or React hydration.
- `src/data/taiwan-outlook/` holds audited figures. Read its README before changing the data or its charts.
