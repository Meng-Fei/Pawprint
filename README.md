<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/brand/pawprint-logo-dark.svg">
  <img src="media/brand/pawprint-logo.svg" alt="Pawprint" height="56">
</picture>

# Pawprint: source-linked reading slides

**Every claim leaves a pawprint: follow it back to the passage in the original it came from.**

Pawprint lets you read a paper with an AI and check every claim the AI makes against the original.

The original PDF stays on the left, complete. On the right the AI builds slides: an interactive drawing and a list of facts. Every fact taken from the paper opens the exact passage when clicked. Everything the AI worked out itself is marked **AI**.

![The workflow in five steps: the AI reads GUIDE.md, you name a paper, the AI builds slides, you check a claim against the original, you discuss and the AI revises](media/workflow.gif)

## Click a fact, see where it comes from

![Clicking a numbered fact lights up the fact, its part of the drawing, and the passage in the PDF](media/click-a-fact.gif)

## Drawings are computed from the formulas

![Dragging a slider changes the number of slits and the drawing follows](media/drawing.gif)

## A set-up can be a 3D model

![Dragging turns a 3D bench with a laser, a plate with slits and a screen; a slider changes the slit spacing, and the bench and the drawings below follow](media/3d-bench.gif)

## More in the guided tour

These are moments from the example's guided tour. The rest is best tried yourself: download the repository and take the tour on the example page (about three minutes). It also shows a fact that rests on two books, opened side by side; processes that play one step per click; a bubble that defines any symbol you point at; pictures of other slides that open them, with a way back; the contents; and the shelf of sources.

## Try it

1. Download this repository.
2. Give [`GUIDE.md`](GUIDE.md) to your AI assistant and ask it to set the tool up. It will download the two example textbooks from OpenStax, start a local web server and open the example page.
3. The example page offers a three-minute guided tour. The animations above are moments from that tour.

To read a paper of your own, name the paper to your AI. `GUIDE.md` tells it how to make a deck.

By hand, without an AI: follow section 6 of `GUIDE.md`.

## What is in the repository

```
GUIDE.md     part 1 for you, part 2 for your AI: what it does, how to set it up, how to make a deck
LICENSE      GNU AGPL v3, the licence of the engine and the tools
engine/      the engine, shared by every deck (plain JavaScript, no build step)
example/     a working deck: the diffraction grating, read from OpenStax University Physics
media/       the animations on this page; media/brand/ the logo and icons
```

## Credits and licence

Developed by Claude Opus 5.5 and Claude Fable 5.2.

The example quotes and shows pages of OpenStax, *University Physics* Volume 3 and Volume 1 (2016), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), free at [openstax.org](https://openstax.org). The PDFs are not included; each reader downloads them from OpenStax. The animations on this page show pages of those books under the same licence.

The engine bundles [PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0) and [KaTeX](https://katex.org) (MIT), each under its own licence.

Licences:

- The engine and the tools (`engine/`, `basic-words.js`, `projects.js`): Copyright (C) 2026 Meng Fei, under the [GNU Affero General Public License v3](LICENSE) or any later version. Anyone may use and change them; a changed version that is shared, or offered to others over a network, must be shared as source under the same licence.
- This README, `GUIDE.md` and the logo in `media/brand/`: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- The example (`example/`): [CC BY-NC-SA 4.0](example/LICENSE.md), the licence of the OpenStax books it quotes.

The animations are recorded in a headless Chrome by `engine/tools/record_workflow.py` (the workflow, the example's first slide) and `engine/tools/record_tour.py` (the guided tour).
