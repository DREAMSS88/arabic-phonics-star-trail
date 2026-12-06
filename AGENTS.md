<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Phonics stages
- Keep Stage 4 syllable rows and pronunciation hints in a browser-safe library so row exclusions and vowel sounds can be tested independently.
- Keep Stage 8 word data and sound-family quiz selection in a browser-safe library, separate from its route, so equivalent sounds never become competing answers and the logic can be tested.
- Keep Stage 9 GH word classification in a browser-safe library, separate from its route, so silent vs /f/ answers stay testable.
- Keep Stage 10 sight-word data in src/lib/sight-words.ts so words are added in one place and quiz logic stays testable.
- Keep Stage 11 sentence/question pairs and ordering validation in a browser-safe library; use explicit curated grammar examples so question transformations and yes/no answers remain accurate and testable.
- Keep Stage 12 stories and question selection in src/lib/stories.ts so content and answers stay testable.

## Student progress
- Keep the teacher password gate and student selection in encrypted server sessions; guard every private read and roster write server-side, because client storage must never grant teacher access.
- Store quiz outcomes, stars, and visits as events and aggregate in SQL; assessment levels use answer accuracy, not rewards or visit counts, to avoid claiming that engagement proves learning.
- Name-only student selection is a classroom convenience, not verified identity; expose only roster display names publicly and scope student writes to the selected server session.
- Generate weekly teacher narratives on explicit action through the Gateway SDK using anonymous aggregate totals; stream and save the result so reads do not repeat inference or expose student identities.
- Keep teacher charts in a browser-safe presentation component using existing dashboard aggregates; never invent intermediate accuracy samples or change assessment rules for visualization.
