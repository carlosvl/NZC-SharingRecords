# 🔐 Object Sharing Viewer

> **A Salesforce Net Zero Cloud accelerator to view and manage record-level sharing for Stationary Asset Environmental Sources, Vehicle Asset Emissions Sources and Scope 3 Emissions Sources, built as a Lightning Web Component**

[![Salesforce](https://img.shields.io/badge/Salesforce-00A1E0?style=for-the-badge&logo=salesforce&logoColor=white)](https://salesforce.com)
[![Net Zero Cloud](https://img.shields.io/badge/Net_Zero_Cloud-FFB000?style=for-the-badge&logo=salesforce&logoColor=white)](https://help.salesforce.com/s/articleView?id=sf.net_zero_cloud_intro.htm)
[![LWC](https://img.shields.io/badge/LWC-1798C1?style=for-the-badge&logo=salesforce&logoColor=white)](https://developer.salesforce.com/docs/platform/lwc/overview)

---

## ✨ Features

### 🔐 **Object Sharing Viewer**

- **Org-Wide Defaults**: Shows the internal and external sharing model for each object
- **Record Shares**: Lists who each record is shared with, the access level, the row cause and the last modified date, with a link to the record
- **Type-Ahead Filter**: Narrows the table as you type across record, person, access level and row cause
- **Export CSV**: Download the rows currently shown (after filtering) as a CSV, with spreadsheet formula-injection protection
- **Add, Edit and Remove**: Create, change (Read/Edit) or delete **Manual** shares from the row menu; owner, rule and team shares are read-only
- **Users Tab**: One combined table of every share across all objects, sorted by person, with the same actions

### 🏗️ **Built For Safety**

- **Allowlisted Objects**: Apex only accepts the supported objects, so a client cannot query arbitrary share tables
- **User Mode**: Share queries and DML run with the caller's permissions (`USER_MODE`)
- **Manual Shares Only**: Apex refuses to edit or delete non-Manual shares, even if called directly

| Object | API name | Share table |
| ------ | -------- | ----------- |
| Stationary Asset Environmental Source | `StnryAssetEnvrSrc` | `StnryAssetEnvrSrcShare` |
| Vehicle Asset Emissions Source | `VehicleAssetEmssnSrc` | `VehicleAssetEmssnSrcShare` |
| Scope 3 Emissions Source | `Scope3EmssnSrc` | `Scope3EmssnSrcShare` |

---

## 🚀 Getting Started

### 📋 Prerequisites

- ✅ **Salesforce Net Zero Cloud** licensed and configured
- ✅ **Git** installed on your local machine
- ✅ **Salesforce CLI** (latest version recommended)
- ✅ **Salesforce user** with deployment permissions
- ✅ **Active Salesforce org** (Sandbox or Developer Edition)

### 🛠️ Installation (Salesforce CLI)

#### 1. Clone the Repository

```bash
git clone https://github.com/carlosvl/NZC-SharingRecords.git
cd NZC-SharingRecords
```

#### 2. Authorize Your Org

```bash
# For sandbox/production orgs
sf org login web --alias MyOrg --instance-url https://test.salesforce.com

# For developer orgs
sf org login web --alias MyOrg
```

#### 3. Deploy the Metadata

```bash
sf project deploy start --source-dir force-app --target-org MyOrg
```

**Note:** This accelerator is compatible with CI/CD tools like Gearset, Copado, and Flosum.

### ⚡ Post-Deployment Configuration

1. **Verify Net Zero Cloud Objects**
   - Ensure `StnryAssetEnvrSrc`, `VehicleAssetEmssnSrc` and `Scope3EmssnSrc` (and their `Share` objects) exist in your org
2. **Assign Permissions**

   ```bash
   sf org assign permset --name Object_Sharing_Viewer --target-org MyOrg
   ```

3. **Open the Tab**: App Launcher → search **Object Sharing**. Add the tab to a Lightning app's navigation if you want it in the nav bar.

---

## 🎯 Usage

1. Open the **Object Sharing** tab and pick **Stationary Asset Environmental Source**, **Vehicle Asset Emissions Source**, **Scope 3 Emissions Source** or **Users**
2. Type in the filter box to narrow the rows
3. **Add Share** (object tabs): choose a record, a user and Read or Edit
4. Use the row menu (caret) on a **Manual** row to **Edit** or **Remove** it

> Share rows are only returned to users who can read the Share objects (for example, View All Data). Adding, editing or removing needs record ownership or Modify All on the object.

---

## 🏗️ Technical Architecture

This accelerator contains the following metadata:

- **1 Lightning Web Component page** (`objectSharingViewer`) and **3 modal components** (`addShareModal`, `editShareModal`, `removeShareModal`)
- **1 Apex class** (`ObjectSharingController`) and **1 test class** (`ObjectSharingControllerTest`)
- **1 Custom Tab** (`Object_Sharing_Viewer`) and **1 Permission Set** (`Object_Sharing_Viewer`)

```mermaid
graph TB
    A[Object_Sharing_Viewer tab] --> B[objectSharingViewer]
    B --> C[addShareModal]
    B --> D[editShareModal]
    B --> E[removeShareModal]
    B --> F[ObjectSharingController]
    F --> G[StnryAssetEnvrSrcShare]
    F --> H[VehicleAssetEmssnSrcShare]
    F --> J[Scope3EmssnSrcShare]
    F --> I[EntityDefinition]
```

### 🧩 **Key Components**

| Component | Description |
| --------- | ----------- |
| `objectSharingViewer` | Tabbed page: one tab per object plus a combined Users tab, with filter and row actions |
| `addShareModal` / `editShareModal` / `removeShareModal` | Modals for adding, changing and confirming removal of a share |
| `ObjectSharingController` | `getSharingInfo`, `addShare`, `updateShare`, `removeShare`; allowlist and Manual-only rules |
| `Object_Sharing_Viewer` (permission set) | Grants the Apex class and the tab |

### Known Limits

- Sharing **rules** are not shown (Apex cannot read them)
- Each object shows its 200 most recent shares; the Users tab reuses that data
- To add another object, add it to `SHARE_OBJECTS` in `ObjectSharingController` and to `OBJECTS` in `objectSharingViewer.js`
- The user picker lists users only, not groups or roles

---

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines. In short:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### 📝 **Development Guidelines**

- Follow [Salesforce coding standards](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_best_practices.htm)
- Include comprehensive test coverage (>75%)
- Update documentation for new features
- Test thoroughly in multiple org types

---

## 📄 License

This project is licensed under the **Apache License 2.0** - see the [LICENSE](LICENSE) file for details.

---

## 🐛 How to Report Bugs

Found a bug or have a feature request? Please report it via [GitHub Issues](https://github.com/carlosvl/NZC-SharingRecords/issues).

When reporting bugs, please include:

- Steps to reproduce the issue
- Expected vs. actual behavior
- Salesforce org version and edition
- Screenshots or error messages (if applicable)

For security issues, see [SECURITY.md](SECURITY.md).

---

## 🆘 Support

- 📚 **Documentation**: See the project [wiki](wiki/index.md) for architecture and decisions
- 🐛 **Issues**: Report bugs via [GitHub Issues](https://github.com/carlosvl/NZC-SharingRecords/issues)
- 💬 **Discussions**: Join the conversation in [GitHub Discussions](https://github.com/carlosvl/NZC-SharingRecords/discussions)
- 📧 **Contact**: Reach out to the maintainers for enterprise support

---

## ⚠️ Disclaimer

**This accelerator is open-source, not an official Salesforce product, and is community-supported.** Salesforce does not provide official support for this accelerator. Use at your own risk and test thoroughly in a sandbox environment before deploying to production.

---

<div align="center">

**Made with ❤️ for the Salesforce Community**

⭐ **Star this repo** if you find it helpful!

</div>
