---
'@silsilalabs/tokens': patch
'@silsilalabs/ui': patch
---

Select, Combobox, DatePicker, ActionMenu and Popover now work inside an app's own native `<dialog>` opened with `showModal()`: their option lists and panels render inside the dialog instead of behind it, unclipped and clickable. Popovers also use a new `z-popover` layer (450), above modal dialogs and sheets and below toasts.
