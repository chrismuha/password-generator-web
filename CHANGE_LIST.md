# password-generator-web Change List

## 0.1.0 — TBD

### Accessibility


- Keeps the heading and controls clear of phone display cutouts.
- Keeps the Password and Passphrase boxes the same width when switching modes.
- Keeps the Password Generator heading on one line on narrow screens.
- Redesigned password and passphrase results on desktop-sized screens with high-contrast text, wrapping for long values, and keyboard selection.
- Removed hover color changes from the generator, User Guide, and Help.
- Standardized keyboard focus with a white inset indicator, dark contrast backing, visible custom-control frames, and operating-system high-contrast colors.
- Uses a muted navy selection color with soft text and a white checkbox with a black checkmark.

### Development previews

- Added an Open in Electron preview action that carries the active website, device size, rotation, and cutout into the desktop simulator.
- Kept external pages in responsive preview tabs, preserved typed addresses during page loads, and matched Open in Browser and Electron actions to the toolbar with one brief external-link requirement.

### Generation

- Added a prompt to choose Password or Passphrase before showing its Generate button.
- Added a yellow Reset button beside User Guide that restores default options, clears the current result, and deselects Password or Passphrase.
- Added passphrase generation with adjustable word count and separators.
- Redesigned the selector cards with a solid white key for Password, a solid white rounded padlock for Passphrase, and a checkmark for the selected mode.
- Shows the selected generator’s options and Copy to Clipboard before generation. Copy to Clipboard becomes available once a result appears.
- Uses matching red Generate buttons on desktop and mobile.
- Waits for Generate Password or Generate Passphrase before showing a result, including after switching types.

### Help and support

- Added a compact Bug Report button with a bug icon inside Help that opens the issue-report instructions and email template.
- Added a Fixed section in Help Known issues with How we fixed it explanations and user-facing notes for completed fixes.
- Moved Help below Options and User Guide to the top of the generator.


## November 4, 2026 — Help access

- Moved floating Help access to a compact right-edge tab above the bottom controls. Existing inline Help buttons remain available.
- Updated the shared Help access guide while preserving Contact us, Report an issue, Known issues, Coming soon, and Tips & troubleshooting.

## October 29, 2026 — Current Device Web Preview

- Add Current device as the default screen tester preset, filling the available browser area without a simulated device frame.
- Keep fixed device presets, rotation, and custom sizing available when selected.
- Refresh preview dimensions automatically on browser resizing and clear simulated safe-area overrides when returning to Current device.

## October 7, 2026 — App Icon Framing

- Match ProfitPulse’s macOS icon dimensions and placement in both the app bundle and running Dock; retain each app’s artwork.
- Keep source artwork separate so repeated icon generation does not accumulate padding.

## 2026-11-06: foldable preview profiles

- Foldable preview presets now use iPhone Duo sizes: 890 × 626 CSS pixels open and 466 × 678 closed. Separate Galaxy Z Fold7 presets provide 750 × 832 open and 412 × 960 closed. These replace the generic foldable presets; application layouts and controls are unchanged.
- Device presets are alphabetized, with Current device first and Custom last. Galaxy Z Flip8 adds a 360 × 840 open-display preset and a 349 × 316 closed-cover test preset. iPhone Duo and Galaxy Z Fold7 keep their separate open and closed sizes.
