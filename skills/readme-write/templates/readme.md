<!--
Template: replace every {{placeholder}} and drop sections that do not apply.
For an existing README, preserve its capability explanations and examples while adding the presentation. Do not replace useful reference sections with this shorter scaffold.
Package READMEs on npm: image paths resolve against the default branch, so pin them (see references/rendering.md).
-->
<!--
Center the whole hero as one block: logo, <h1>, badges, pitch and nav row, even when the
existing README aligns them differently. The optional sample and everything after are left-aligned.
Logo + <h1> is the default. A wordmark SVG (alt="{{project}}") in place of both is an option
to offer the owner, e.g. when the logo is only a letter mark of the name; never switch on your own.
-->
<div align="center">

<img src="./.github/assets/logo.svg" alt="{{project}}" width="128" height="128" />

<h1>{{project}}</h1>

<!-- Three or four badges that measure something: version, CI, coverage. No decorative badges. -->
[![npm version](https://img.shields.io/npm/v/{{package}})](https://www.npmjs.com/package/{{package}})
[![CI](https://github.com/{{owner}}/{{repo}}/actions/workflows/{{ci-workflow}}.yml/badge.svg)](https://github.com/{{owner}}/{{repo}}/actions/workflows/{{ci-workflow}}.yml)
[![Coverage](https://codecov.io/gh/{{owner}}/{{repo}}/branch/{{default-branch}}/graph/badge.svg)](https://codecov.io/gh/{{owner}}/{{repo}})

<!-- Under 120 characters, the same sentence as the package.json description and the GitHub "About" text. -->
**{{One sentence: what it does, in the reader's terms.}}**

{{One or two lines: what the reader no longer has to write, and the one thing that makes it different.}}

[Installation](#installation) · [Usage](#usage) · [Options](#options) · [API](#api) · [Notes](#notes)

</div>

<!-- Optional: only when one short program (about ten lines) expresses the library. Drop it for a service, platform or monorepo landing page. -->
```typescript
{{sample}}
```

---

<!-- The only star request in the README. Monorepo: root README only. Keep the owner's own wording if there is one. -->
> [!NOTE]
> If you find {{project}} useful, please consider giving it [a star on GitHub](https://github.com/{{owner}}/{{repo}}). Thanks! ⭐

<!-- One entry per ## section below, in order; nest a section's ### subsections under it where a reader looks them up. Leave it out only when fewer than five sections follow. -->
## Table of Contents

- [Why {{project}}?](#why-{{project}})
- [Installation](#installation)
- [Usage](#usage)
    - [{{Concept}}](#{{concept}})
- [Options](#options)
- [API](#api)
- [Notes](#notes)
- [Contributing](#contributing)
- [License](#license)

## Why {{project}}?

{{The problem: what every project ends up writing by hand, and where that goes wrong. New text: the hero's pitch and lines stay in the hero.}}

{{project}} is that layer, written once:

<!-- Compare capabilities, not adjectives. Describe the alternative fairly; it is often the right choice for someone. -->
| Concern | {{Without it}} | {{project}} |
|---|---|---|
| **{{Concern}}** | {{What you do today, and its failure mode}} | {{What the project does instead}} |

<p align="center">
    <!-- The alt text is all a screen reader gets: state the whole flow, like the SVG's <desc>. -->
    <img src="./.github/assets/{{diagram}}.svg" alt="{{The whole flow the diagram shows, in one or two sentences}}" width="100%" />
</p>

## Installation

```bash
npm install {{package}} --save
```

{{Module format, Node.js range, notable peer dependencies.}}

## Usage

{{One ### per concept: sample first, rules after.}}

## Options

| Option | Type | Default | Description |
|---|---|---|---|

## API

<!-- Keep capability explanations and examples alongside this index. Move detail only to verified dedicated docs with a capability explanation and direct link here; without such a site, keep the full reference in this README. -->
| Export | Kind | Purpose |
|---|---|---|

## Notes

- **{{Behaviour readers get wrong.}}** {{What happens, and what to do about it.}}

## Contributing

Before starting to work on a pull request, it is important to review the guidelines for
[contributing](./CONTRIBUTING.md) and the [code of conduct](./CODE_OF_CONDUCT.md).
These guidelines will help to ensure that contributions are made effectively and are accepted.

## License

<!-- Keep the project's existing sign-off line, if it has one. -->
Published under [{{license}} License](./LICENSE).
