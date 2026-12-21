# Silsila Labs design decisions

Qadr and Sabr are siblings, not reskins. Share typography, spacing, navigation mechanics, form behavior, and feedback. Let each product's data dictate the arrangement.

| Product | Mark | Brand palette | Key content |
| --- | --- | --- | --- |
| Qadr Budget Tracker | Open Ledger (04) | Plum + lilac | Accounts, transactions, and AED amounts |
| Sabr Health Tracker | Heart/S (B) | Teal-green + mint | Medication, timing, and health readings |

See [Qadr and Sabr logo variants](logos/APP-MARKS.md) for their one-ink marks and horizontal wordmarks.

The studio identity is [Silsila Labs Linked S](logos/SILSILA.md). Keep the studio and product marks distinct.

Future palette 03 is cobalt/powder blue; palette 04 is terracotta/peach. Neither has an assigned product. Amber is an accent within the marks, never the only status cue. Use the wordmarks **Qadr** and **Sabr** with no decorative trailing dots; normal sentence punctuation still applies.

- **Type:** Inter when bundled, then platform/system sans. Display 32/36, title 24/30, section 18/24, body 16/24, label 14/20. Marketing pages and hero sections may also use display-lg 48/56 and display-xl 64/72 (one step smaller on phones), never inside app screens. Use tabular numbers for money, doses, and times. Use an appropriate Arabic fallback and logical layout properties for RTL; test rather than assuming an automatic mirror is enough.
- **Rhythm:** 4/8/12/16/24/32 spacing; 12 control / 16 card / 24 sheet radius. Minimum app touch targets: 44 CSS px web, 48 dp Android. Avoid wrapping every piece of content in a card.
- **Interaction:** Keep labels and active states visible in bottom navigation. Use the same form/feedback language: clear errors near the control, obvious loading/success states, confirmation for destructive actions, no dependence on color alone.
- **Approved navigation:** Qadr: Home / Activity / Accounts / Insights / More. Sabr: Home / Medicine / Health / Insights / History. Sabr Home keeps separate daily rings for doses taken and doses taken on time.
- **Web:** Public product pages are informational and offer downloads. Qadr provides entry into its existing signed-in portal; Sabr has a public site only. Do not present Sabr portal explorations as live features. Each public site may use approved product-specific surface tones; do not apply Qadr plum to Sabr.
- **Logos:** Use the supplied vector marks without redrawing, gradients, or ad hoc overlays. Preserve roughly 1/8 mark clear space. Check favicon readability and round/squircle launcher masks; omit descriptors inside the icon.
- **Accessibility:** Token text pairs target at least 4.5:1; essential control boundaries target 3:1. The subtle hairline is decorative, not an essential control boundary. Check contrast, focus, screen reader labels, scaling and layout against the final screens; token contrast tests are not app-wide conformance.
