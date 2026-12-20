# Cricbuzz assignment

Base project for a mobile product design assignment: Next.js (App Router, TypeScript), Tailwind CSS v4 and Inter.

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Structure

- `app/(phone)/page.tsx`: the start page, the first screen under a dark overlay with a Start button and the journey in five steps. The shared link always opens here.
- `app/(phone)/`: screens. Routes added here get the phone frame automatically (full width on mobile, 375x812 on desktop).
- `app/tokens/`: the `/tokens` page, showing every color and type style. It reads `globals.css`, so it always matches the code.
- `app/_components/PhoneFrame.tsx`: the phone frame.
- `lib/story.ts`, `components/story/`: the five chapter notes around the app. Beside the phone on a laptop, on their own pages on a phone.
- `components/raju/`: shared components. `variants.ts` picks the version used in screens. See them all at `/lab`.
- `lib/raju-data.ts`: every number and cue. All made up.
- `components/fto/`: parts of Face the over.
- `lib/matchups.ts`: the data behind each player page at `/matchups/[player]`.
- `lib/faceTheOver.ts`: its illustrative data. `lib/faceTheOverEngine.ts`: its logic, tested with `npm test`.
- `lib/proto-store.tsx`: demo state, saved in localStorage under `raju-proto-v1`.

## Color tokens

Defined in `app/globals.css`. Use only these semantic classes in components, never primitives or raw hex values. Tailwind's default colors (`bg-red-500`, `text-white`) are turned off.

| Token | Class | Use |
| --- | --- | --- |
| `--color-text-primary` | `text-primary` | Default text for most UI |
| `--color-text-strong` | `text-strong` | Big score, the most important number |
| `--color-text-heading` | `text-heading` | Team names and section headings |
| `--color-text-body` | `text-body-color` | Commentary and long paragraphs |
| `--color-text-secondary` | `text-secondary` | Inactive tabs and supporting info |
| `--color-text-tertiary` | `text-tertiary` | Small metadata |
| `--color-text-muted` | `text-muted` | Labels on grey section strips |
| `--color-text-disabled` | `text-disabled` | Timestamps and inactive items |
| `--color-text-inverse` | `text-inverse` | Text on green or dark backgrounds |
| `--color-text-link` | `text-link` | Links, in the brand green |
| `--color-focus-ring` | none | Keyboard focus |
| `--color-text-brand` | `text-brand` | Active tab and green highlights |
| `--color-bg-page` | `bg-page` | Main screen background |
| `--color-bg-subtle` | `bg-subtle` | Card fill |
| `--color-bg-muted` | `bg-muted` | Hover and pressed rows |
| `--color-bg-section` | `bg-section` | Section header strips |
| `--color-bg-brand` | `bg-brand` | App header and primary buttons |
| `--color-bg-brand-strong` | `bg-brand-strong` | Sub header and pressed green buttons |
| `--color-bg-brand-subtle` | `bg-brand-subtle` | Light green highlight boxes |
| `--color-bg-inverse` | `bg-inverse` | Dark banners and bottom bars |
| `--color-bg-overlay-white-20` | `bg-overlay-white-20` | Buttons on green or dark areas |
| `--color-border-default` | `border-default` | Card outlines and tab underline |
| `--color-border-strong` | `border-strong` | Inputs and heavier outlines |
| `--color-border-divider` | `border-divider` | Thin lines between list rows |
| `--color-border-subtle` | `border-subtle` | Very light separators |
| `--color-status-live` | `text-status-live`, `bg-status-live`, `border-status-live` | LIVE badge, wickets, alerts |
| `--color-status-warning` | `text-status-warning`, `bg-status-warning`, `border-status-warning` | Reviews, rain delay, caution |
| `--color-status-success` | `text-status-success`, `bg-status-success`, `border-status-success` | Win, completed, positive states |
| `--color-text-brand-strong` | `text-brand-strong` | Small green text, passes AA on white |
| `--color-text-on-light` | `text-on-light` | Text on amber and light green fills, same in both themes |
| `--color-bg-data-muted` | `bg-data-muted` | Chart bars that are not the highlight |
| `--color-text-danger`, `-warning` | `text-danger`, `text-warning` | Red and amber text on light fills |
| `--color-bg-danger-subtle`, `-warning-subtle` | `bg-danger-subtle`, `bg-warning-subtle` | Threat badges |
| `--color-bg-scrim` | none | Dims the screen behind a sheet |
| `--color-bg-start-scrim` | none | Dims the first screen behind Start |
| `--color-bg-info` | `bg-info` | Format badge |
| `--color-bg-strip` | `bg-strip` | Action strip on the match card |
| `--color-threat-high`, `-medium`, `-low` | `bg-threat-*`, `border-threat-*` | Threat level: red, amber, grey |
| `--color-heat-1` to `--color-heat-8` | `bg-heat-1` to `bg-heat-8` | Heat maps and pitch maps, fewest to most |
| `--color-field-*` (4) | none | Ground map drawing |
| `--color-runs-*` (3) | none | Spike graph lines: 1s and 2s, fours, sixes |

## Images

`public/teams/` holds the real club logos (trademarks of their owners, from Wikipedia). `public/players/` holds cropped photos of real cricketers from Wikimedia Commons, standing in for the made up players (credits in `lib/photo-credits.ts`, shown on All screens), and `public/clips/` match photos from cricbuzz.com. The match photos belong to their owners, so get permission or replace them before a public launch.

`text-body` is a type style, so the body text color uses `text-body-color`.

## Type classes

| Class | Size / line height (px) | Weight |
| --- | --- | --- |
| `text-display-score` | 30/36 | 700 |
| `text-display-story` | 40/48 | 700 |
| `text-h1` | 20/28 | 700 |
| `text-h2` | 18/28 | 700 |
| `text-body-lg` | 18/28 | 400 |
| `text-body` | 14/20 | 400 |
| `text-body-relaxed` | 14/24 | 400 |
| `text-body-medium` | 14/20 | 500 |
| `text-body-semibold` | 14/20 | 600 |
| `text-body-bold` | 14/20 | 700 |
| `text-body-bold-relaxed` | 14/24 | 700 |
| `text-body-md` | 16/24 | 400 |
| `text-body-md-medium` | 16/24 | 500 |
| `text-note` | 14/18 | 400 |
| `text-caption` | 12/16 | 400 |
| `text-caption-medium` | 12/16 | 500 |
| `text-caption-semibold` | 12/16 | 600 |
| `text-caption-bold` | 12/16 | 700 |

Spacing and radius use Tailwind's default scale (4px base).
