---
'@silsilalabs/ui': minor
---

`Select` takes grouped options: put `{ label, options }` groups in `options` to show labelled sections (for example accounts grouped by type). Groups and plain options can be mixed, empty groups are skipped, and screen readers announce each section by its label. New exports: `SelectItem`, `SelectOptionGroup`, `isSelectOptionGroup` and `flattenSelectItems`. Existing flat `options` work as before.
