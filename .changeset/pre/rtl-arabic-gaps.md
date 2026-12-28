---
'@silsilalabs/ui': patch
---

Right-to-left and Arabic fixes: Pagination's Previous chevron now flips in Arabic (new
`flipLeadingIconInRtl` on Button and ButtonLink), ContextMenu opened from the keyboard anchors to
the element's start corner in Arabic, and CodeInput and PhoneField turn Arabic-Indic digits
(٠-٩, ۰-۹) into Western digits instead of dropping them.
