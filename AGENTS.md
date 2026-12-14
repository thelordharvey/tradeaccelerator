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

- Keep `/reset-password` public and require both a recovery hash and a valid recovery session before enabling password updates, so recovery links work without an existing login.
- Keep the brand favicon as a black L on white in `public/favicon.svg`, referenced from the root head with no legacy ICO fallback.
