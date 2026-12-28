---
'@silsilalabs/ui': patch
'@silsilalabs/messages': patch
---

Accessibility fixes: the Sidebar collapse button is now named "Sidebar" (new `nav.sidebar`
message, with Arabic) and sets `aria-expanded` and `aria-controls`; Dialog and Sheet link their
`description` with `aria-describedby` and show it even without a title; Select, Combobox,
DatePicker, DateRangePicker, RadioGroup, ChoiceCardGroup, MultiSelect, TagInput and
ColorSwatchPicker link their hint (or error) to the control; Checkbox links its error.
