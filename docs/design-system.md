# Design system

Concept: the page behaves like a search result that has been highlighted. The hero shows a query
being answered by an AI tool that cites siamsamin.com. The highlighter yellow is used only to mark
"the answer" (inside the demo and in a few key sentences), so it keeps its meaning.

## Colour
| Token | Hex | Use |
|---|---|---|
| paper | #EEF1EC | Page background, cool grey-green rather than cream |
| paper-2 | #E3E8E2 | Alternate bands |
| ink | #0D1F22 | Text, buttons |
| deep | #11363A | Dark sections |
| mark | #F6E05E | Highlighter. Answers only |
| link | #1B4FD8 | Links, focus ring |
| rule | #C3CDC6 | Dividers and borders |
| muted | #4D6066 | Secondary text (5.6:1 on paper) |
| good | #14803C | Positive results |

## Type
- Bricolage Grotesque (variable): headlines, UI and body
- Source Serif 4 (variable): AI answer text and long-form articles
- Both self-hosted through @fontsource-variable. No external font requests.

## Layout
Left-aligned. Section titles sit in a narrow left column with content on the right at desktop;
stacked on mobile. Borders and rules carry structure; cards are used only where items are parallel
(case studies, posts).

## Motion
One orchestrated moment: the hero query types, the answer appears, then it cycles. Everything else
is static apart from hover and focus states. `prefers-reduced-motion` shows a static answer.
