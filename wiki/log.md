# Wiki log

Append-only. Newest entries at the bottom. Heading format:
`## [YYYY-MM-DD] ingest|query|lint|decision | title`

## [2026-11-25] decision | Adopt LLM Wiki pattern
- Bootstrapped wiki from `_wiki-template`.

## [2026-11-25] ingest | Object Sharing Viewer built
- Added overview, feature page and NZC sharing objects page; corrected object API names to those verified in AF9.

## [2026-11-25] ingest | Filter and edit share
- Added per-tab type-ahead filter, Edit row action (editShareModal) and Apex updateShare; verified updateShare in AF9 via anonymous Apex.

## [2026-11-25] ingest | Users tab, header background, filter fix
- Added Users sub-tab (all shares across both objects, editable), white header container, and fixed filter to use change event. Kit and project are now in sync.

## [2026-11-25] ingest | OSS files
- Added README, LICENSE (Apache 2.0), CODE_OF_CONDUCT, CONTRIBUTING, SECURITY, CODEOWNERS copied from NZC-Water-Footprint-Automation; README repo URLs are placeholders.

## [2026-11-25] ingest | Scope 3 Emissions Source added
- Added Scope3EmssnSrc (share table Scope3EmssnSrcShare, Private OWD, verified in AF9) to the Apex allowlist, LWC tab list, README and object page. Edited the LWC list directly, not via the kit, so the kit copy lacks this tab.

## [2026-11-25] ingest | Docs refresh
- Corrected stale testing note, recorded kit drift and the steps to add an object, linked the GitHub repo.

## [2026-11-30] ingest | Export CSV
- Added Export CSV button (object tabs and Users tab) exporting the filtered rows; built via kit, ported with Apex wiring, deployed to AF9. Kit re-synced with the Scope 3 tab.

## [2026-11-30] ingest | Export download fix
- Blob/body-anchor download silently failed in AF9; switched to data: URI on a detached anchor, user confirmed it works. Kit copy still has the old version.
