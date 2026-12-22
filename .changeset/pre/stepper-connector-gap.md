---
'@silsilalabs/ui': patch
---

Stepper: on wide screens the line between steps no longer runs across a step's label and description. Each line now starts after the step's text and stops just before the next step's circle, in left-to-right and right-to-left layouts. The line is a separate hidden element (`.sl-stepper__connector`) instead of a pseudo-element, so it also shows in forced-colours mode.
