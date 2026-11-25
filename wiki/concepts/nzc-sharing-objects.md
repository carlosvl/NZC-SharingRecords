---
title: NZC sharing objects
type: concept
sources:
  - force-app/main/default/classes/ObjectSharingController.cls
  - user (2026-11-25)
updated: 2026-11-25
---

# NZC sharing objects

API names verified in org AF9 (the long names `StationaryAssetEnvironmentalSource` / `VehicleAssetEnvironmentalSource` do not exist).

| Label | API name | Share table | OWD (AF9) |
|-------|----------|-------------|-----------|
| Stationary Asset Environmental Source | `StnryAssetEnvrSrc` | `StnryAssetEnvrSrcShare` | Private |
| Vehicle Asset Emissions Source | `VehicleAssetEmssnSrc` | `VehicleAssetEmssnSrcShare` | Private |
| Scope 3 Emissions Source | `Scope3EmssnSrc` | `Scope3EmssnSrcShare` | Private |

- Both have a `Name` field; share `AccessLevel` values are Read/Edit/All, but manual shares only support Read/Edit.
- Adding a share for a user that is not a valid share target (an integration-type user in AF9) fails with `FIELD_INTEGRITY_EXCEPTION`.
