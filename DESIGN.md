# Portfolio design

The site borrows its navigation and reading surfaces from Vim and tmux. The Home portrait and certificate archive carry the darker mood. Long text, project screenshots, and contact details use a quieter background.

## Color and type

| Role | Value |
| --- | --- |
| Background | `#050606` |
| Panel | `#0B0D0D` |
| Headings and primary text | `#E8E6E1` |
| Reading text | `#BDC3BF` |
| Secondary metadata | `#8A908E` |
| Signal text and focus accents | `#FF4D6D` |
| Decorative signal | `#D9163B` |
| Borders | `#1F2424` |

Host Grotesk handles names, headings, and reading text. Fira Code identifies routes, prompts, controls, and metadata. Panels use square corners. The header shows the numbered buffers on desktop and keeps Home, Projects, CV, and Contact visible on phones.

## Motion

- Five cursors draw guides and assemble the name, portrait, bio, links and shell over 5.3 seconds. Rebuild replays the sequence. Scrolling or keyboard input skips it.
- On desktop and mobile, each decoded video frame is sampled into a grid of characters. Pause freezes the portrait.
- The 3D project gallery rotates automatically on wider screens and pauses for interaction. Phones use the project list.
- The transition between selected work and the dossier contracts both sections and splits their edges into pixel strips as the reader scrolls.
- Reduced motion keeps the static portrait and project list and skips the assembly and rift.
