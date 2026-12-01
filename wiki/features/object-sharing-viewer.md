---
title: Object Sharing Viewer
type: feature
sources:
  - force-app/main/default/classes/ObjectSharingController.cls
  - force-app/main/default/classes/ObjectSharingControllerTest.cls
  - force-app/main/default/lwc/objectSharingViewer/objectSharingViewer.js
  - force-app/main/default/lwc/addShareModal/addShareModal.js
  - force-app/main/default/lwc/removeShareModal/removeShareModal.js
  - force-app/main/default/lwc/editShareModal/editShareModal.js
  - force-app/main/default/tabs/Object_Sharing_Viewer.tab-meta.xml
  - force-app/main/default/permissionsets/Object_Sharing_Viewer.permissionset-meta.xml
updated: 2026-11-25
---

# Object Sharing Viewer

Tab `Object_Sharing_Viewer` (LWC `objectSharingViewer`, target `lightning__Tab`), one sub-tab per object (Stationary, Vehicle, Scope 3) plus a **Users** sub-tab. Title and tab labels sit on a white `slds-theme_default` container so they stay readable over the app background image.

- **Shows:** internal/external org-wide default (from `EntityDefinition`) and up to 200 record
  shares, newest first, with record name (linked) and user/group name.
- **Add share:** modal with `lightning-record-picker` for record and User, access Read or Edit.
  Users only, no groups/roles. `addShare` inserts a Manual share.
- **Filter:** per-tab type-ahead search box, client-side, case-insensitive over record, person, access level and row cause (only the 200 loaded rows).
- **Export CSV:** button on every object tab and the Users tab; downloads exactly the rows currently shown (after the filter). Columns: Object, Record, Record Id, Shared With, Access Level, Row Cause, Last Modified (ISO). RFC 4180 quoting, CRLF, UTF-8 BOM for Excel, and a CSV-injection guard (fields starting with `= + - @` tab or CR get a leading `'`). Built client-side by `buildSharesCsv` and downloaded through a `data:` URI on a detached anchor (confirmed working in AF9); still limited to the loaded 200 rows per object.
- **Users tab:** one combined table of every share from all objects, sorted by user, built client-side from the already-loaded data (so it covers only the 200 most recent shares per object). Own filter; same Edit/Remove actions and modals; no Add Share button there.
- **Edit / Remove:** row-menu (caret) actions, only on `RowCause = Manual`; Apex enforces this too. Edit changes Read/Edit via `updateShare` and the modal's Save is disabled until the level changes.
- **Apex (`ObjectSharingController`, `with sharing`):** `getSharingInfo`, `addShare`, `updateShare`, `removeShare`.
  Allowlist of the three objects; share queries and DML run in `USER_MODE`. `getSharingInfo` is
  not cacheable so the UI sees changes after add/remove.
- **Access:** permission set `Object_Sharing_Viewer` gives class + tab. Share rows only return
  for users who can read the Share objects (e.g. View All Data); add/remove need record ownership or Modify All.
- **Gotcha:** `lightning-input` `.value` only updates through its `change` event; a filter using `oninput` + `event.target.value` sees an empty string in a real org (kit Jest stubs hid this).
- **Gotcha:** Blob URL + anchor appended to `document.body` did nothing under Lightning Web Security (silent failure); use a `data:` URI on a detached anchor, and catch errors so a failure shows a notice.
- **Gotcha:** an Apex parameter named `accessLevel` shadows the `AccessLevel.USER_MODE` enum
  (compile error); the parameter is `shareAccess`.

## Not done / limits
- Sharing rules are not shown (Apex cannot read them; needs a Metadata API callout via Named Credential).
- No Jest test in this project; the kit-side test relies on kit stubs.
- AF9 UI: tabs, filter and header were seen by the user (filter bug found and fixed). Add/Edit/Remove modal flows are verified at Apex level only (anonymous Apex), not confirmed end to end in the UI.
- Kit copy has the Scope 3 tab and export but still uses the Blob download; re-sync it with the `data:` URI version before porting from the kit again.
- Not visible in any Lightning app nav; open via App Launcher.
