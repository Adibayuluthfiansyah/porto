# Portfolio Design System

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

Hybrid Terminal-First Portfolio combining a Tmux/Lazygit-inspired tiled TUI home workspace with calm Linux `man page` / Markdown reader inner pages.

## Color Tokens

| Role | Value | Purpose |
| --- | --- | --- |
| Tmux canvas | `#0c0e12` | Outer terminal backdrop |
| Pane surface | `#12151b` | Content panes and reader containers |
| Elevated surface | `#191e27` | Hover rows, active tabs, command overlay |
| Pane border | `#28303d` | Crisp 0px 1px pane framing |
| Active border | `#3f4b5e` | Focused or hovered pane boundary |
| Primary text | `#edf0f5` | Headings and primary copy (>14:1 contrast) |
| Secondary text | `#9aa5b8` | Descriptions and metadata (>6.5:1 contrast) |
| Primary accent | `#6ee7b7` | Prompts, active tab, focused pane index, cursor |
| Secondary accent | `#7dd3fc` | Directory paths and interactive links |
| Mode accent | `#f5c26b` | `COMMAND` mode badge and active flags (sparse) |

## Typography

- `JetBrains Mono` drives the terminal chrome: Tmux window bar, pane titles (`[1] whoami`), CLI prompts, key-value specs, navigation shortcuts, metadata, and statusline.
- `system-ui` sans-serif is reserved for multi-sentence prose (`about`, `blog`, `resume`, project descriptions) at 16px / 1.7 line-height for effortless reading.

## Layout & Interaction

- **Global Tmux Frame**: Top window bar (`[0:home]`..`[5:contact]`, locale switch, `:` command trigger) and bottom statusline (`NORMAL`/`COMMAND`, git branch, path, shortcut hints, clock). No IDE sidebar.
- **Home (`/`)**: Asymmetric 4-pane TUI grid (`[1] whoami`, `[2] portrait.webp`, `[3] ls ~/projects` with live Lazygit-style split preview, `[4] shell` interactive CLI).
- **Inner Pages**: Spacious single-pane `man page` / Markdown reader (`max-w-5xl`).
- **Keyboard & CLI**: `1`-`6` jump tabs, `j`/`k` navigate projects, `:` or `/` opens the global command palette, `Esc` returns to `NORMAL`. Shell supports `help`, `whoami`, `neofetch`, `ls`, `cd`, `cat`, `lang`, `clear`, `Tab` autocomplete, and arrow history.
- **Motion**: Restrained `150ms` transitions, step-end cursor blink, and `180ms` preview fade, respecting `prefers-reduced-motion`.
