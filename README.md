# LRC Lyrics

A declarative Winc plugin that adds support for `.lrc` lyric files.

- Registers the `lrc` language for `.lrc` files.
- Highlights LRC metadata tags, line timestamps and enhanced LRC inline word timestamps.
- Shows localized hover tips for LRC metadata tags (such as `[ti:...]`, `[ar:...]`, `[offset:...]`).
- Enables word wrap for LRC documents by default.
- Adds snippets for metadata headers, timed lyric lines and inline word timestamps.

Syntax highlighting and snippets need no external programs. Hover tips are provided by a small built-in language server that requires Node.js and the `node` process permission.

## Requirements

- Winc `0.3.1030` or later.
- [Node.js](https://nodejs.org/) for hover tips only. When Node.js is missing, Winc shows a notice and highlighting and snippets keep working.

## Installation

### Load as a development plugin

1. Open **Settings → Plugins → Add Plugin**.
2. Choose **Load Development Plugin** and select this plugin folder.
3. Enable the plugin, approve the `node` permission and open any `.lrc` file.
4. If asked, enable language servers for the project. Hover tips also need **Settings → Modules → Language Servers** turned on.

### Install from the packaged ZIP

1. Open **Settings → Plugins → Add Plugin**.
2. Choose **Choose ZIP Archive** and select `noturing_steve.lrc-lyrics-1.1.0.zip`.
3. Enable the plugin and approve the `node` permission.

## Syntax highlighting

| Syntax | Kind |
|---|---|
| `[00:12.34]` line timestamps (`[mm:ss]`, `[mm:ss.xx]`, `[mm:ss.xxx]`, `[mm:ss:xx]`) | number |
| `<00:12.34>` enhanced LRC inline word timestamps | attribute |
| `[ti:...]`, `[ar:...]`, `[al:...]`, `[by:...]`, `[offset:...]`, `[#:...]` tag names and brackets | property |
| Metadata tag values | string |
| Lyrics and all other text | text |

## Hover tips

Hover over the tag name or its value in a metadata tag (or place the caret on the tag name and press `Ctrl+Q`) to see a localized explanation, for example `[ti:Example Song]` shows **标题** / **Title**, what the tag means and the current value. Selecting the whole tag and pressing `Ctrl+Q` also works.

Recognized tags: `ti`, `ar`, `al`, `au`, `by`, `offset`, `re`, `ve`, `length`, `la`, `id` and `#`. Unknown tags show a generic custom-tag explanation.

Hover language is controlled by the plugin setting **Hover language**:

- **Auto (system language)** (default): Chinese for Chinese system locales, English otherwise.
- **简体中文**
- **English**

Winc does not pass its own interface language to language servers, so when the plugin language and the system language differ, choose the language explicitly in the plugin settings.

## Snippets

| Name | Prefix | Inserts |
|---|---|---|
| LRC Metadata | `lrc-header`, `lrcmeta` | Metadata header with `ti`, `ar`, `al`, `by` and `offset` |
| Timed Lyric Line | `lrc-line`, `lrc` | `[00:00.00] ` |
| Word Timestamp | `lrc-word`, `lrcw` | `<00:00.00>` |

## Example

```lrc
[ti:Example Song]
[ar:Example Artist]
[al:Example Album]
[offset:0]

[00:00.00]Example Song - Example Artist
[00:04.32]First line of the lyrics
[00:08.10]<00:08.10>Enhanced <00:08.60>word <00:09.20>timing
```

## Development

The hover language server source is `scripts/lrc-lsp.js`. Because plugin language server commands can only reference settings (not files inside the plugin folder), the script is embedded as Base64 in the `languageServers` argument in `plugin.json`. After editing the script, regenerate the embedded copy with:

```
node scripts/embed.cjs
```

Then run `winc plugin check .`.

## License

MIT
