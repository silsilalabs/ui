---
'@silsilalabs/ui': minor
'@silsilalabs/messages': minor
---

Field additions, all backwards compatible:

- `PasswordField`: `renderToggle` lets an app supply its own show/hide control; `visible`, `defaultVisible`, `onVisibleChange` and `hideToggle` control the state.
- `Slider`: new `marks` prop (`true` for one tick per `step`, or an array of values with optional labels).
- New `RangeSlider` (two thumbs, `[start, end]` value) in the `./slider` subpath.
- New `FileInput` in the `./file-drop` subpath: a compact single-file field that sits in a form row.
- messages: new `input.noFileChosen` key (English and Arabic).
