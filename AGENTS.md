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

- Store the current apel schedule as one authenticated-readable record pointing to a private storage image; restrict upload and replacement to admins so all signed-in employees see the same current schedule.
- Store employee-owned absence and offsite-duty date ranges in the existing leaves table with distinct jenis values, reusing its self-scoped access rules instead of parallel period tables.
- Record admin-entered missed attendance in the existing attendance table with status hadir, a database-enforced admin insert rule, and one row per employee per date so the recap remains consistent.
