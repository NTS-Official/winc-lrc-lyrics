# LRC Lyrics

A declarative Winc plugin that adds support for `.lrc` lyric files.

- Registers the `lrc` language for `.lrc` files.
- Highlights LRC metadata tags, line timestamps and enhanced LRC inline word timestamps.
- Enables word wrap for LRC documents by default.
- Adds snippets for metadata headers, timed lyric lines and inline word timestamps.
- Uses no external programs and requests no permissions.

## Installation

### Load as a development plugin

1. Open **Settings → Plugins → Add Plugin**.
2. Choose **Load Development Plugin** and select this plugin folder.
3. Enable the plugin and open any `.lrc` file.

### Install from the packaged ZIP

1. Open **Settings → Plugins → Add Plugin**.
2. Choose **Choose ZIP Archive** and select `astra.lrc-lyrics-1.0.0.zip`.
3. Enable the plugin.

## Syntax highlighting

| Syntax | Kind |
|---|---|
| `[00:12.34]` line timestamps (`[mm:ss]`, `[mm:ss.xx]`, `[mm:ss.xxx]`, `[mm:ss:xx]`) | number |
| `<00:12.34>` enhanced LRC inline word timestamps | attribute |
| `[ti:...]`, `[ar:...]`, `[al:...]`, `[by:...]`, `[offset:...]`, `[#:...]` tag names and brackets | property |
| Metadata tag values | string |
| Lyrics and all other text | text |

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

## License

MIT
