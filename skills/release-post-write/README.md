# release-post-write

> **Draft community posts that announce your project, one body per channel.**
> Tell each community what the project does for them, what it cannot do, and where to try it.

[All skills](../../README.md#skills) · [`SKILL.md`](./SKILL.md)

## Why release-post-write?

Release notes speak to people who already use a project. A post on Reddit or Hacker News speaks to people who have never heard of it, and every community has its own format, rules and objections.

| Concern | Without it | With release-post-write |
|---|---|---|
| **Claims** | Written from memory | Taken from the README, changelog and docs |
| **Titles** | A new one for each post | One recognizable pattern, only the audience's term changes |
| **Bodies** | The same text everywhere | Rewritten for each community |
| **Limitations** | Come up in the comments | Stated in the post |
| **Rules** | Discovered when a post is removed | Looked up, and marked checked or unchecked |
| **Replies** | Improvised | Likely objections prepared with honest answers |

## Installation

```bash
# this skill only, any Agent Skills agent
npx skills add tada5hi/skills --skill='release-post-write'

# Claude Code: the plugin bundles every skill
/plugin marketplace add tada5hi/skills
/plugin install skills@tada5hi
```

## Triggering

**Ask for it.** The agent loads the skill when your request matches its description, for example:

- "draft a Reddit post for the 3.0 release"
- "where else could we promote this?"
- "someone asked why they would use this, what do I reply?"

**Invoke it directly.** Type `/release-post-write` (installed with the skills CLI) or `/skills:release-post-write` (Claude Code plugin).

## What it does

1. Collects facts from the README, changelog, docs and demo, and confirms the release is published.
2. Ranks channels by fit and looks up their current rules.
3. Writes one title pattern and a separate body per channel.
4. Checks claims, samples and links.
5. Prepares answers to likely objections and suggests a posting schedule.

## Requirements

- A git repository with a README.
- Optional: the `gh` CLI, npm and web access for the release, rule and link checks.

## Output

Drafts in chat, ready to paste: title, body, media to attach, rule status and expected objections per channel.

## Notes

- **It never posts.** You publish and reply from your own account.
- **Rule checks can fail.** Reddit often refuses automated requests. Such channels are marked unchecked, so read the sidebar yourself.
- **For the GitHub release page**, use [release-notes-write](../release-notes-write/).

## License

Apache-2.0, see [LICENSE](../../LICENSE).
