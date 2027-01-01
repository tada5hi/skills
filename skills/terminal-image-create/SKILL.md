---
name: terminal-image-create
description: Create an SVG image of a terminal window from a command's real output, theme-aware for GitHub's light and dark pages. Use when a README, release note, pull request or docs page should show what a CLI prints, when asked for a terminal screenshot or console window image, or when an existing one no longer matches the CLI.
license: Apache-2.0
compatibility: Node.js 22 or newer. Capturing uses the `script` command of macOS or Linux; the preview uses Chrome or Chromium.
metadata:
  author: tada5hi
  version: "2026.12.28"
allowed-tools: Bash(node:*) Bash(mktemp:*) Read Write Edit Glob Grep
---

# terminal-image-create

> Run the command, keep what it printed, and show it as a sharp SVG window.

The image shows real output only. Never write or edit output by hand: when it does not show what you need, change the command or its project, and capture again. A long log or something the reader should copy belongs in a code fence instead.

## Step 1: Pick the command

One command per image, and the 5 to 20 lines that make the point. Run it on the version the text is about: build the project first, and for release notes check out the tag.

Commands that create or change files run in a throwaway directory (`mktemp -d`), passed as `--cwd`.

## Step 2: Create the image

```bash
node <skill-dir>/scripts/terminal-image.mjs --out .github/assets/cli-init.svg \
    --title "my-cli init" --prompt "npx my-cli init" --cwd "$dir" --cols 72 \
    --preview "$dir/preview" -- node "$PWD/dist/cli.mjs" init
```

The command runs in a real terminal, so its colours and width are what a user sees. `--prompt` shows the line a user types when you run a local build; it must be the same command.

| Situation | Option |
| --- | --- |
| Dev server or watcher | `--until <regex>` stops it once the output matches |
| Only a part matters | `--from <regex>` and `--to <regex>` pick the first and last line |
| Long lines wrap | `--cols`, up to about 90: wider images shrink until the text is unreadable |
| Output has a value that must not show | `--replace <a=b>` |
| Another look for the same output | `--save <file>` once, then `--input <file>` |
| Project colours | `--theme <file.json>` with `backdrop`, `light` and `dark`; `--no-backdrop` drops the gradient |

Keep `--title`, `--cols` and the theme the same for images that appear together.

## Step 3: Check it

1. **Private data.** The script shortens the project, home and temporary directories, and stops when it finds a username, hostname, private address, email or common token format. It cannot know customer names, internal URLs or other secrets: read the printed text line by line. Use `--replace` only to hide such values, never to change what the command says.
2. **Look.** Open `light.png` and `dark.png`: nothing cut off, every colour readable on both.

Done when both images read cleanly and every line of the text may be public.

## Step 4: Use it

The script prints the text it drew. Screen readers get only the `alt`, so say there what the command does and its result, and keep facts the reader needs in the surrounding text.

```html
<img src=".github/assets/cli-init.svg" width="668" alt="npx my-cli init creates nine files and names the next steps">
```

A release page needs an absolute URL: commit the image, then link `https://raw.githubusercontent.com/<owner>/<repo>/<tag>/<path>`. Leave the command in the text or commit message, so the image can be created again when the output changes.
