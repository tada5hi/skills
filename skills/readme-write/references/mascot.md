# Mascot logos

A mascot is a character that stands in for the project: [rapiq](https://github.com/tada5hi/rapiq)'s ghost, whose tail curls into a Q. The logo rules in `SKILL.md` Step 3 still apply (size, themes, `<title>`, prefixed ids, one-pass animation, preview); these add what a character needs. `templates/mascot.svg` is that ghost, annotated: copy its technique, never its character or colour.

## Concept

- **The character comes from the project.** Its body is the project's object or existing mark (a shield logo grows eyes and feet), or it is an animal or figure that does the project's job (an owl that inspects, a turtle whose shell protects). Write down in one sentence why this character belongs to this project before drawing it.
- **An existing logo becomes the body.** When the project already has a mark, offer at least one concept built from its silhouette, so the mascot keeps the brand people already recognise.
- **Hide one letter when it fits.** A tail, a mouth or a prop that also reads as the name's initial (rapiq's Q, a check-mark grin that is also a V) ties the character to the name. Leave it out when it has to be forced.
- **One trait carries the mechanism**: the mouth, a prop, a marking on the body. One is enough; a character covered in symbols reads as a sticker sheet.
- **Differ from the sibling mascots.** Compare silhouettes at 32 px with the author's other mascots: a second round body with an antenna reads as the same character in another colour.

## Concept rounds

- **Offer a character in the first round** when the owner wants a new logo, next to the emblem and pictogram concepts. Literal marks of the name (a letter in a lens, braces, a question mark) tend to read as generic; for rapiq the owner rejected all of them and picked the one character among the concepts.
- **Run a second round on the chosen character**: six to eight variations of that one character (eyes, pose, tail, a prop such as an antenna, a peek over an edge), shown side by side. rapiq's ghost with its antenna came out of this round, not the first one.

## Drawing

- **Flat geometry**: circles, arcs, rounded strokes (`stroke-linecap="round"`), no outlines. Build every part from a few shapes so the character survives scaling down.
- **Palette**: one or two brand colours for the body (a two-stop gradient is fine), white eyes with near-black pupils, at most one accent for a prop. A solid body with no glyph inside frees saturated colours that a tile with a white letter cannot use, so do not settle for a muted palette by default.
- **Measure the colour.** The body needs at least 3:1 against `#ffffff` and `#0d1117` (WCAG 1.4.11 for graphics), so one colour serves both GitHub pages and the favicon without a media query; rapiq's `#6d5cff` reaches 4.5:1 and 4.2:1. Keep its hue about 30 degrees away from the docs theme's success, warning and error colours, or every callout will look like the brand.
- **Eyes decide the character.** Large white eyes with a pupil and a small highlight keep the face readable at 32 px. Pupils offset in the same direction give a gaze (upward reads curious, forward reads attentive).
- **Layer order**: limbs and tail behind the body, then body, markings, eyes, pupils, highlights. A limb drawn over the body flattens the figure.
- **Animation is optional.** A static character is complete (rapiq's ghost does not move), and the SMIL bullet in `SKILL.md` does not apply to it. When it moves, use one gesture, one pass (a blink, a wave), settling into the static pose. A blink animates the eye's `ry` down and back, so the settled state is the open eye already in the static attributes.

## Variants

Sub-packages keep the character and change one thing: the prop it holds, the marking on its body, or its colour pair. Never draw a second character per package; the family stops reading as one project.

## Beyond the logo

- **The body colour drives the rest of the brand.** Derive the docs site's brand tokens for each theme from it, and check white button text on each (rapiq's dark theme needed a darker `primary-strong` to pass). README badge colours follow the same tokens.
- **Choose an analogous accent.** Next to a flat character a contrasting accent clashes: rapiq's violet ghost was first paired with magenta, which the owner rejected, and then with blue.
- **Keep copies in sync.** When the docs hero inlines the SVG to recolour it per theme, leave a comment in both files naming the other one, so the shapes do not drift.

## Check at small sizes

Render the concept at 32 and 20 px next to the full size, on both page colours. The silhouette and both eyes must stay distinct; drop details (cheeks, fingers, texture) that turn into noise there.
