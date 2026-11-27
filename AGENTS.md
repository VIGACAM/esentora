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
- CMS uses `editableContent()` plus the keyed editorial catalogue; module-level demo data resolves through `liveEditorial()` so previews and saved overrides update on render. `site_content` holds the published document and `content_revisions` holds drafts/history — keeps editorial changes separate from member data.
- Admin is a row in `user_roles` (assigned by an auth trigger for the admin e-mail); every admin write is checked server-side with `has_role` plus RLS, never client-side.
- Resume-tool limits live in `src/lib/resume-ai.ts` and serialized database triggers; active Premium comes from the paid-period record or an audited, unexpired manual grant — keeps commercial access server-verified.
- AI calls go only through `src/lib/ai-gateway.server.ts` (Responses API, streamed, consumed server-side); AI suggestions are stored separately and never modify a resume automatically.

- Internal screens share `SpaceShell`; profiles, support and materials use authenticated functions in `ecosystem.functions.ts` and owner-scoped RLS — ensures one member environment and private persistence.
- Administrative privileged reads/writes verify `has_role` before lazy-loading the admin client, and sensitive actions log an operational reason — prevents client-side privilege escalation and blanket private-content access.
- Product grants are additive and expire independently; draft materials enforce product access at the database boundary, while own trajectory/export remain available without purchases — separates organization from paid deliverables.
- Member photos use private `member-media` paths scoped to user IDs and short-lived signed URLs; institutional data images remain the existing fallback while public buckets are workspace-blocked — prevents publishing personal files accidentally.
- Minha Trajetória is a structured document (`profiles.story` jsonb, zod schema in `src/lib/trajetoria/story.ts`), not free text — the old 6-field `trajectory` remains only for legacy export/materials. Why: each experience/skill must be maintained independently and feed the 5 resume templates.
- Resume templates (`src/lib/trajetoria/templates.tsx`) use inline styles only. Why: PDF export writes the preview node's HTML into a print window, so the exported document must not depend on Tailwind.
- Plan permissions for the trajectory engine live in `src/lib/trajetoria/plans.ts` (`hasResumePro` = Premium OR active Vita/Identidade/Signature grant). Why: brief §24 requires a centralized, admin-adjustable matrix.
- AI suggestions for story text are stored in `story_suggestions` and applied only on explicit user accept. Why: project rule — AI never modifies a resume automatically.
- Authorial projects use `projetos_autorais` as their active catalogue, backfilled from published editorial projects; the legacy JSON list is the empty-catalogue fallback. Why: uploads, ordering and visibility need independent persistence without duplicating member data.
- Project media stays in private `projetos-media`; anonymous signed URLs are authorized only for published, referenced files, admin writes reuse has_role and RLS. Why: workspace blocks public buckets and unpublished files must remain private.
- Orbit motion modules are dynamically imported after hydration, with finite scroll progression and manual looping. Why: protect SSR, reduced-motion users and access to the following section.
- The administrative shell is `/admin` with independently routed child modules registered in `src/lib/admin/registry.ts`; every new feature must explicitly register its administrative route, permission, settings and audit contract. Why: growth must not recreate a monolithic dashboard.
- `user_roles.admin` remains the non-delegable general administrator; `admin_memberships` stores explicit module/action delegations checked by `admin_can`, with no browser-write permission on memberships. Why: staff access must never imply general administrative authority.
- Administrative settings are validated by domain and versioned through `save_admin_settings`, with public projection limited to project display settings. Why: settings must affect real consumers without exposing operational data.
- Operational order fulfillment is independent of provider payment status; offline order registration starts pending and cannot confirm payments. Why: financial reports must never confuse delivery activity with received revenue.
- Resume studio presents the five templates through `FrostedFolderLookbook` and recruiter review/evidence lives in `src/lib/trajetoria/recruitment.ts` (deterministic, literal matching, no hiring probability). Why: guidance must stay explainable and never fabricate qualifications.
