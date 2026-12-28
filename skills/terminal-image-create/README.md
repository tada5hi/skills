# terminal-image-create

> **Create an SVG image of a terminal window from a command's real output.**
> Stop taking screenshots that blur, fit one theme and show your home directory.

[All skills](../../README.md#skills) · [`SKILL.md`](./SKILL.md)

<img src="../../.github/assets/terminal-image-example.svg" width="670" alt="Example: npx vitron init lists the nine files it created and names the next steps, npm install and npm run dev">

## Why terminal-image-create?

| Concern | Screenshot | With terminal-image-create |
|---|---|---|
| **Sharpness** | Blurs when scaled | SVG text, a few kilobytes |
| **Theme** | Light or dark | Follows the reader's theme on GitHub |
| **Private data** | Whatever was on screen | Paths are shortened, and it stops on usernames, hostnames, emails and common token formats |
| **Updating** | Set up the terminal again | Run the same command again |

## Installation

```bash
# this skill only, any Agent Skills agent
npx skills add tada5hi/skills --skill='terminal-image-create'

# Claude Code: the plugin bundles every skill
/plugin marketplace add tada5hi/skills
/plugin install skills@tada5hi
```

## Triggering

**Ask for it.** The agent loads the skill when your request matches its description, for example:

- "add a terminal screenshot of `my-cli init` to the README"
- "show the new CLI output in the release notes"
- "the console image is outdated, create it again"

**Invoke it directly.** Type `/terminal-image-create` (installed with the skills CLI) or `/skills:terminal-image-create` (Claude Code plugin).

## What it does

1. Picks one command and the lines that make the point.
2. Runs it in a real terminal of a fixed width and turns the output into an SVG window.
3. Checks the text for private data and looks at the image on a light and a dark page.
4. Adds the image with an `alt` text that says what the command does.

You can also run the script yourself:

```bash
node skills/terminal-image-create/scripts/terminal-image.mjs --out init.svg --title "my-cli init" -- npx my-cli init
```

## Requirements

- Node.js 22 or newer.
- macOS or Linux to run commands (`script` is part of both). Elsewhere, pass a saved capture with `--input`.
- Chrome or Chromium for the preview.

## Notes

- **Real output only.** It never writes terminal output by hand.
- **Still images.** Use a recording for something that moves.
- **The private data check is a safety net.** It cannot recognise customer names or internal URLs, so read the text before you publish it.
- **The window style** follows the images of the [Nuxt CLI 4.0.0 release notes](https://github.com/nuxt/cli/releases/tag/v4.0.0). Change it with `--theme`.

## License

Apache-2.0, see [LICENSE](../../LICENSE).
