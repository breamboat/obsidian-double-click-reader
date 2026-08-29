# Double Click Reader

Start reading an Obsidian note from any double-clicked position, using the device's built-in speech engine. Text stays on the device and never leaves the vault.

## Behaviour

- In Reading view or Live Preview, double-click a word or position to begin reading from there.
- A floating reader bar provides play/pause, previous/next sentence, approximate fifteen-second seeking, speed, and installed system voice selection.
- The view advances by a screen-sized page only when speech approaches the edge of the visible page.
- Double-click anywhere in a Markdown note while it is reading to stop immediately.
- The command palette also contains **Stop double-click reader**.

## Install for development

1. In this folder, run `npm install` and then `npm run build`.
2. Copy `main.js`, `manifest.json`, and `styles.css` to `<your vault>/.obsidian/plugins/double-click-reader/`.
3. In Obsidian, enable Community Plugins, then enable **Double Click Reader**.

Speech voices and languages are supplied by the operating system. The plugin requests Chinese (`zh-CN`) when starting an utterance.

## Privacy

Double Click Reader does not make network requests, collect telemetry, or send note content outside the vault.

## License

MIT. See [LICENSE](LICENSE).
