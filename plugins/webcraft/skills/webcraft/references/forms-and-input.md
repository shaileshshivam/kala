# Forms and input on phones

On a phone the form is where people give up. Every extra field, wrong keyboard or surprise zoom costs completions.

## Field basics

| Need | Do |
|---|---|
| No iOS zoom on focus | Field `font-size` ≥ 16px at phone widths |
| Right keyboard | `type="email"`, `type="tel"`, `type="url"`, `inputmode="numeric"` / `"decimal"` / `"search"` |
| Autofill | `autocomplete="name"`, `"email"`, `"tel"`, `"street-address"`, `"postal-code"`, `"one-time-code"`, `"current-password"`, `"new-password"` |
| Return key label | `enterkeyhint="send"`, `"next"`, `"search"`, `"done"` |
| No auto-capitalisation or correction on emails and handles | `autocapitalize="off"`, `autocorrect="off"`, `spellcheck="false"` |
| Tappable labels | A real `<label for>` (enlarges the hit area); labels stay visible, so don't rely on placeholders as labels |
| Target size | The field box ≥ 44px tall; checkboxes and radios get a ≥ 44px label hit area |

## Layout

- One column, with each label above its field. Side-by-side fields only when they're short and related (e.g.
  expiry month and year).
- Put the primary action where the thumb is, at full width or close to it on phones, and keep it visible after the
  last field. Don't make people hunt for Submit under the keyboard.
- Ask for as little as possible. Each optional field is friction; mark optional fields, not required ones, when
  most fields are required.

## Validation and feedback

- Validate on blur or submit, not on every keystroke. Clear an error as soon as the field becomes valid.
- Put the error text next to the field, linked with `aria-describedby`, and say how to fix it. Don't use colour alone.
- On submit failure, move focus to the first invalid field (or a summary at the top) and scroll it into view
  *above the keyboard*.
- Keep the user's input when anything fails; never clear the form.
- Disable the submit button only while sending, and keep focus where it was (disabling the focused element throws
  focus to `<body>`, which then jumps to the top of the page on some phones).

## Bot protection and third-party widgets

- Load challenge widgets (Turnstile, reCAPTCHA) on first interaction with the form, not on page load. They are
  heavy on mobile networks.
- Check the widget's own target sizes and text at 360px; they often overflow narrow cards.

## Custom controls

- Custom selects, date pickers and comboboxes must still open the native picker on touch, or match it in
  accessibility (role, keyboard, screen-reader names). The native `<select>` and `<input type="date">` are usually
  the better phone experience.
- Don't build drag-only interactions (sliders, sortable lists) without a tap alternative (WCAG 2.5.7).
