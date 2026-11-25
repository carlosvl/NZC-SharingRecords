---
title: Overview
type: overview
sources:
  - sfdx-project.json
  - force-app/main/default/classes/ObjectSharingController.cls
  - user (2026-11-25)
updated: 2026-11-25
---

# LWC-ObjectSharing overview

SFDX project (API 68.0) with one LWC on its own Lightning tab that shows and edits
sharing for three Net Zero Cloud objects: Stationary Asset Environmental Source,
Vehicle Asset Emissions Source and Scope 3 Emissions Source. Dev/verification org: alias `AF9`.

- Feature: [Object Sharing Viewer](features/object-sharing-viewer.md)
- Object names and share tables: [NZC sharing objects](concepts/nzc-sharing-objects.md)
- UI changes are built in the SLDS starter kit through the `slds-builder` cu agent, then
  ported here with the mock data seam swapped for Apex. Ported code is not re-checked by the kit.
- Repo: <https://github.com/carlosvl/NZC-SharingRecords> (`main`). Community files (LICENSE Apache 2.0, CODE_OF_CONDUCT, CONTRIBUTING, SECURITY, CODEOWNERS) and README follow the NZC-Water-Footprint-Automation pattern.
- Adding another object: add it to `SHARE_OBJECTS` in `ObjectSharingController`, to `OBJECTS` in `objectSharingViewer.js`, the Apex test list, README and the object table.
