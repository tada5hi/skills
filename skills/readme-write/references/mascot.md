# Mascot logos

A mascot is a character that stands in for the project: [rapiq](https://github.com/tada5hi/rapiq)'s ghost, whose tail curls into a Q. The logo rules in `SKILL.md` Step 3 still apply (size, themes, `<title>`, prefixed ids, one-pass animation, preview); these add what a character needs. `templates/mascot.svg` is that ghost, annotated: copy its technique, never its character or colour.

## Concept

- **The character comes from the project.** Its body is the project's object or existing mark (a shield logo grows eyes and feet), or it is an animal or figure that does the project's job (an owl that inspects, a turtle whose shell protects). Write down in one sentence why this character belongs to this project before drawing it.
- **An existing logo becomes the body.** When the project already has a mark, offer at least one concept built from its silhouette, so the mascot keeps the brand people already recognise.
- **Hide one letter when it fits.** A tail, a mouth or a prop that also reads as the name's initial (rapiq's Q, a check-mark grin that is also a V) ties the character to the name. Leave it out when it has to be forced.
- **One trait carries the mechanism**: the mouth, a prop, a marking on the body. One is enough; a character covered in symbols reads as a sticker sheet.
- **Differ from the sibling mascots.** Compare silhouettes at 32 px with the author's other mascots: a second round body with an antenna reads as the same character in another colour.

## Drawing

- **Flat geometry**: circles, arcs, rounded strokes (`stroke-linecap="round"`), no outlines. Build every part from a few shapes so the character survives scaling down.
- **Palette**: one or two brand colours for the body (a two-stop gradient is fine), white eyes with near-black pupils, at most one accent for a prop. Mid-tone body colours read on both GitHub pages without a media query.
- **Eyes decide the character.** Large white eyes with a pupil and a small highlight keep the face readable at 32 px. Pupils offset in the same direction give a gaze (upward reads curious, forward reads attentive).
- **Layer order**: limbs and tail behind the body, then body, markings, eyes, pupils, highlights. A limb drawn over the body flattens the figure.
- **Animation**: one gesture, one pass (a blink, a wave), settling into the static pose. A blink animates the eye's `ry` down and back, so the settled state is the open eye already in the static attributes.

## Variants

Sub-packages keep the character and change one thing: the prop it holds, the marking on its body, or its colour pair. Never draw a second character per package; the family stops reading as one project.

## Check at small sizes

Render the concept at 32 and 20 px next to the full size, on both page colours. The silhouette and both eyes must stay distinct; drop details (cheeks, fingers, texture) that turn into noise there.
