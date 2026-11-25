---
title: Object Sharing Viewer
type: feature
sources:
  - force-app/main/default/classes/ObjectSharingController.cls
  - force-app/main/default/classes/ObjectSharingControllerTest.cls
  - force-app/main/default/lwc/objectSharingViewer/objectSharingViewer.js
  - force-app/main/default/lwc/addShareModal/addShareModal.js
  - force-app/main/default/lwc/removeShareModal/removeShareModal.js
  - force-app/main/default/tabs/Object_Sharing_Viewer.tab-meta.xml
  - force-app/main/default/permissionsets/Object_Sharing_Viewer.permissionset-meta.xml
updated: 2026-11-25
---

# Object Sharing Viewer

Tab `Object_Sharing_Viewer` (LWC `objectSharingViewer`, target `lightning__Tab`), one sub-tab per object.

- **Shows:** internal/external org-wide default (from `EntityDefinition`) and up to 200 record
  shares, newest first, with record name (linked) and user/group name.
- **Add share:** modal with `lightning-record-picker` for record and User, access Read or Edit.
  Users only, no groups/roles. `addShare` inserts a Manual share.
- **Remove:** row action only on `RowCause = Manual`; Apex enforces this too.
- **Apex (`ObjectSharingController`, `with sharing`):** `getSharingInfo`, `addShare`, `removeShare`.
  Allowlist of the two objects; share queries and DML run in `USER_MODE`. `getSharingInfo` is
  not cacheable so the UI sees changes after add/remove.
- **Access:** permission set `Object_Sharing_Viewer` gives class + tab. Share rows only return
  for users who can read the Share objects (e.g. View All Data); add/remove need record ownership or Modify All.
- **Gotcha:** an Apex parameter named `accessLevel` shadows the `AccessLevel.USER_MODE` enum
  (compile error); the parameter is `shareAccess`.

## Not done / limits
- Sharing rules are not shown (Apex cannot read them; needs a Metadata API callout via Named Credential).
- No Jest test in this project; the kit-side test relies on kit stubs.
- UI not yet click-tested in AF9 (Apex add/remove verified by anonymous Apex).
- Not visible in any Lightning app nav; open via App Launcher.
