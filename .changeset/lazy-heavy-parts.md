---
'@silsilalabs/ui': minor
---

Smaller initial bundles: `Dialog` and `Sheet` load their overlay code the first time they open, and `DatePicker`/`DateRangePicker` load the calendar grid when the popover first opens. New optional `preloadDialog`, `preloadSheet` and `preloadDatePickerCalendar` warm those chunks early. The first open now renders after a short async load, so tests should use `findBy…` queries.
