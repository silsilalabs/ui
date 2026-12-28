---
'@silsilalabs/ui': patch
---

Toast timers pause while the pointer is over the toasts or focus is inside them. Under reduced
motion, Spinner and indeterminate ProgressBar fade slowly in place instead of spinning or sliding
at near-zero duration (which flickered). Buttons inside fields (NumberField steps, SearchField and
FileInput clear, PasswordField eye, date and time picker buttons, Combobox chevron) now take
presses across a full touch target; NumberField's step buttons are 44px wide.
