# Password Generator Web — Release Notes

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

## September 2026 update

This update makes copying passwords clearer and gives you control over whether recent passwords remain available after refreshing or reopening the website.

### Clearer copy confirmation

- After a password is copied, **Copy to Clipboard** changes to a larger green **Copied** confirmation.
- Copying an item from password history shows the same confirmation.
- The confirmation appears for five seconds by default.
- You can turn the confirmation off or adjust its duration from 1 to 30 seconds in **Options**.

### Optional persistent history

- A new **Keep history after refresh** option can retain up to 10 recent passwords after a refresh or browser restart.
- The preference and history are stored only in the browser's local storage for this website. They are not sent to a server or synced to the desktop edition.
- This setting is off by default so passwords remain temporary unless you explicitly opt in.
- Turning the option off immediately removes the saved history. **Clear History** also removes saved entries.

### Web-specific behavior

- Private browsing, blocked site storage, clearing browsing data, or browser cleanup policies may erase retained history.
- Retained history is separate for each browser, browser profile, device, and website origin.

### Security note

Persistent history stores generated passwords as readable browser data. Leave the option off on shared or untrusted devices.
