<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Landing page sections live in `src/components/esentora/`, with all product, pricing, step and FAQ data in `content.ts` — keeps text and demo values easy to replace in one place.
- Product/contract CTAs open the shared "access" dialog (`useAccess`) until online checkout exists; contact links come only from `contactHref()` and `CONTACT_EMAIL` stays `null` until the real address is confirmed (dialog/footer then show a transparent "em configuração" state) — never show a fictitious official contact; covered by `src/test/contact.test.ts`.
- Content swaps inside demos/hero use the `swap-in` utility (`Fade` in `product-demos.tsx`) — one consistent, reduced-motion-safe transition.
- Prices are stored as numbers and rendered only through `formatPrice` (`src/lib/currency.ts`) via the `useRegion` context — keeps the BRL/EUR symbol swap consistent everywhere; covered by `src/test/pricing.test.ts`.
- Scroll-in motion uses `useReveal` + the `.reveal` / `.reveal-scale` / `.draw-line` classes in `styles.css` — CSS-only motion that respects prefers-reduced-motion.
- Theme is a `.dark` class on <html> set by an inline head script from localStorage (`esentora-theme`) — avoids a flash of the wrong theme.
- Recurring visual motifs (`Particles`, `Thread`, `Orbits`) live in `src/components/esentora/motifs.tsx` and product/Care details open the single `DetailDialog` in `solutions.tsx`, whose interactive demos live in `product-demos.tsx` — keeps the brand continuity and the product window consistent in one place.
- Founder facts live only in `FOUNDER` (`content.ts`); unknown fields render as `Editable` placeholders — prevents inventing personal data.
- Admin-editable landing content = `editableContent()` in `content.ts`; saved overrides live in one `site_content` row and are applied in place via `applyContent()` in the index route before render — components keep importing the constants unchanged; covered by `src/test/site-content.test.ts`.
- Admin is a row in `user_roles` (assigned by an auth trigger for the admin e-mail); every admin write is checked server-side with `has_role` plus RLS, never client-side.
- Resume-tool plan limits live in `src/lib/resume-ai.ts` and are also enforced by database triggers on `resumes` / `resume_adaptations`; premium = `subscriptions.current_period_end > now()` (cancel keeps access until then); covered by `src/test/resume-plans.test.ts`.
- AI calls go only through `src/lib/ai-gateway.server.ts` (Responses API, streamed, consumed server-side); AI suggestions are stored separately and never modify a resume automatically.
