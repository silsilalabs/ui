# Shared interaction checklist

A review checklist for future products and cross-app changes. Examples in the product references are shipped; this checklist states what to verify and is not a claim that each existing implementation passes every test.

| Surface | Design rule | Acceptance check |
| --- | --- | --- |
| Navigation | One visible label and active state per destination. Use app-specific tab names and keep icons paired with text. | Check every tab at 320/390 px web and on Android with font scaling. Active state is not color-only. Back should return to an understandable place. |
| Header and periods | Show the current page and relevant date/amount context before controls; don't force one product’s layout onto the other. | At narrow widths, headings wrap without covering controls. Changing a period updates summary, labels and empty states together. |
| Lists and row actions | Preserve scanability. Tie action menus/sheets to the selected item and make destructive choices distinguishable. | Tab/tap through overflow actions; verify dismiss returns focus, the item gets named, and cancel changes nothing. |
| Forms and sheets | Visible labels, units and inline errors; keep context on failure. Use screen-appropriate mobile sheets and desktop dialogs. | Check empty, invalid, busy, rejected and successful submissions. Avoid duplicate submits. Support Escape where appropriate and visible keyboard focus. |
| Feedback | Offer useful loading, no-data, success and recoverable-error states. Live updates must not be color-only. | Verify meaningful screen-reader labels, keyboard focus, and announced errors. Don't hide important error details inside a transient toast. |
| Visual system | Start with roles in tokens, not hex literals. Respect brand, theme, RTL, and placement-specific readability. | Compare both themes, Arabic/RTL, larger text, and narrow widths. Decorative edge lines do not replace essential boundaries. |
| Trust and fixtures | Use explicit confirmation for sensitive/destructive moves and clearly distinguish demo data. | Verify no real banking or health data, credentials, or raw OTPs in screenshots, demos or test fixtures. |

Keep touch targets at least 44 CSS px on web and 48 dp on Android. Don't assume token-level contrast proves app-wide accessibility. See the product-specific references for exact navigation and capability boundaries.
