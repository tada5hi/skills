---
name: package-list-query
description: Look up the user's own published packages in their awesome-style package list (default tada5hi/awesome) before writing, porting or planning code, and audit a diff for code that duplicates one of them. Use when about to implement a generic helper (deep merge, nested path get/set, env parsing, config loading, DI container, HTTP client, validation, error classes, database locks or migrations, i18n, query parsing, Docker/Helm release tooling), when writing a plan or a subagent brief, when porting code from another repository, when adding a dependency, when reviewing a diff for reinvented helpers, or when the user asks "do I have a package for X", "is there one of my libs that…", "which of my packages…".
license: Apache-2.0
compatibility: Requires network access to GitHub (the `gh` CLI or curl fetches the list) and to the npm registry or PyPI to verify a package's API.
metadata:
  author: tada5hi
  version: "2026.12.27"
allowed-tools: Bash(gh:*) Bash(curl:*) Bash(npm:*) Bash(pip:*) Bash(node:*) Bash(tar:*) Bash(unzip:*) Bash(xargs:*) Bash(mktemp:*) Bash(grep:*) Bash(rm:*) Read Grep
---

# package-list-query

> Check the user's own package list for something that already solves the problem, and verify it does before suggesting it.

## The list

An awesome-style `README.md` in a GitHub repository, one entry per repository:

```md
- **[smob](https://github.com/tada5hi/smob)** – Safe deep merge of objects and arrays.
- **[rapiq](https://github.com/tada5hi/rapiq)** – Typed REST queries: builders, parsers, URL codec and adapters.\
  **Packages**
  - `@rapiq/core`
  - `@rapiq/codec-url`
- **[authup python-sdk](https://github.com/authup/python-sdk)** – Python plugins for authup.\
  **Packages**
  - `pypi: authup`
```

`**Packages**` lists what to install. An item without a prefix is an npm package; other items name their source: `pypi:`, `action:` (GitHub Action), `image:` (container image) or `plugin:` (agent plugin). An entry without the block is one npm package with the entry's name. `##` headings group entries by topic.

Which repository: the one the user names, else `$PACKAGE_LIST_REPO`, else `tada5hi/awesome`.

## When to run it

Run the lookup at the first of these moments:

- **Planning**: while writing a plan, spec or task list, check every need the plan names (locking, migrations, env reading, error mapping, ...) and write the chosen package and API into the plan.
- **Porting**: before copying code from another repository. If the source carries a hand-written copy of a listed package, port the usage of the package, not the copy.
- **Delegating**: a subagent does not inherit this skill. Put the rule ("use the user's packages; never re-implement one") and the shortlisted packages with their APIs into every brief, and ask the subagent to report any helper it wrote that a listed package might cover.
- **Reviewing**: run the audit below on the diff before approving it.
- **Writing a helper.**

## Steps

1. **Fetch the whole list** and read all of it; keyword grep misses entries that solve the problem under a different name.
   ```bash
   gh api "repos/${PACKAGE_LIST_REPO:-tada5hi/awesome}/readme" -H "Accept: application/vnd.github.raw"
   # without gh:
   curl -fsSL "https://raw.githubusercontent.com/${PACKAGE_LIST_REPO:-tada5hi/awesome}/HEAD/README.md"
   ```
2. **Shortlist by what the code must do**, not by name. Split the request into separate needs, then pick at most three entries per need whose section and description cover it. A package whose line is about a neighbouring topic (an ORM extension, an error library) is a candidate for every need in that area, even if the line does not mention the need.
3. **Verify each candidate** against what it exports, not only its README; both the list line and the README can lag behind the exports. Never recommend from the list line alone.
   ```bash
   gh api repos/<owner>/<repo>/readme -H "Accept: application/vnd.github.raw"
   ```
   Then read what the published package exposes, per entry type, each candidate in its own fresh temporary directory, removed afterwards:
   - **npm** (no prefix) unpack the published tarball and start from the declaration entry that `package.json` names (`types`, or `types` under `exports`), not from an assumed `dist/`:
     ```bash
     d=$(mktemp -d) && (cd "$d" && npm pack <package> --silent | xargs tar -xzf)
     node -e "const p = require('$d/package/package.json'); console.log(p.types ?? p.typings, JSON.stringify(p.exports))"
     grep -rnE "^(export )?declare (function|class|const)|^export (\{|\*)" "$d/package" --include='*.d.ts' --include='*.d.mts' --include='*.d.cts'
     rm -rf "$d"
     ```
     The grep is only a scan. An API counts only when it is reachable from that entry: exported there directly, in its `export { … }` list, or through an `export * from` chain you followed. If the package is already installed, read the same entry under `node_modules/<package>/`.
   - **`pypi:`** `pip download <package> --no-deps -d "$d"`, unpack the wheel (`unzip`) or sdist (`tar`), and read the top-level module's `__init__.py` (and `__all__`).
   - **`action:`** read `action.yml` (inputs, outputs) in the repository.
   - **`image:`** read the README and Dockerfile in the repository.
   - **`plugin:`** read the repository's skill or command listing (its `skills/` folder or plugin manifest).

   In a monorepo, also read the specific package's README; the root one is often only an overview:
   ```bash
   gh api repos/<owner>/<repo>/contents/packages --jq '.[].name'
   gh api repos/<owner>/<repo>/contents/packages/<dir>/README.md -H "Accept: application/vnd.github.raw"
   ```
   Confirm the exact capability exists and note the real API. Check the defaults that decide the fit (merge priority, array handling, error codes) and write the sample to do what the user asked, not what the README demos. When another of the user's projects already uses the package for the same need, follow that usage (`grep -rn "from '<package>'"` there).
4. **Check the current project**: if the package is already a dependency (`package.json`, lockfile) or the project's plan explicitly chooses it, use it without an install question. A mention in docs (an option, an example) is not a decision.
5. **Answer** with, per fit: package name, one line on why it fits, the install command, and a minimal sample taken from its README or declarations. When nothing fits, say so in one line and carry on with the normal approach.

## Audit a diff

1. List what the changed code does by need (one line per helper or module: "advisory lock around migrations", "map driver error codes", "read PORT from env").
2. Run steps 1 to 4 for those needs.
3. Report a table: file and symbol, the package and API that covers it, full or partial fit. Code a listed package covers is a finding, not a style note.

## Rules

- Never add a dependency without the user's go-ahead; suggest it and wait (step 4's exceptions apply).
- A partial fit is worth naming ("smob merges, but not with array dedupe"); let the user decide. If the package lacks a small piece, propose adding it to the package instead of copying the rest. When a local workaround is written anyway, record it with upstream-fixes-track: the upstream issue, its entry in the project's one tracking issue and the `Upstream:` comment belong together.
- When the list line or README misses a capability you found in the exports, mention it so the list can be refreshed (package-list-refresh).
- The list only covers the user's own packages. It is not a substitute for well-known libraries the project already uses.
