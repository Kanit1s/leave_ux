## Author: Sravya Kaniti

# Leave UX — SAPUI5 (Fiori-style) App with Mock OData & Local FLP Sandbox

A **single-page** SAPUI5 application that showcases **SAP Fiori UX** patterns, **OData V2** integration, and **role-based navigation**, running **entirely on your local machine**. It includes a **mock OData backend** via `MockServer` and an optional **FLP Sandbox** launcher page, perfect for interviews/portfolio demos for an **SAP UX Architect** role.

---

## ✨ Features

- **Single application, two roles** (decided at login)
  - **Employee**
    - Dashboard KPIs: *Total Leaves*, *Sick Available*, *Vacation Available*
    - **Request Leave** dialog (Type, Start/End Date, Reason)
    - Success toast after submit
  - **Manager**
    - **Requests table** with route guards, **Submitted/All** filter, and **in-memory search**
    - Row actions: **View**, **Approve**, **Reject** (prompt for comment on reject)
    - **Request Detail** page (formatted fields)
    - On **Approve**: available balances are reduced (demo logic)
- **Mock OData V2 backend** via `sap.ui.core.util.MockServer`
- **Fiori 3 look** and UX polish (login card, tidy actions, icons)
- **Optional local Launchpad-like shell** using **FLP Sandbox**

---

## 🧱 Tech Stack

- **OpenUI5 1.124.0** (Fiori 3 visual theme `sap_horizon`)
- **SAPUI5 MVC**: XML views, JS controllers, routing
- **OData V2** model bound to `/leave-service/` (mocked)
- **MockServer** + `metadata.xml` + JSON `mockdata` files
- **UI5 Tooling** (`@ui5/cli`), served locally with `ui5 serve`

---

## ✅ Prerequisites

- **Node.js**: `>= 20.11.x` or `>= 22.x`  
  Recommended on Windows: **nvm-windows** to switch versions easily.
- **UI5 CLI**: Installed automatically via `devDependencies` (or `npm i -g @ui5/cli`)
- **VS Code** (optional) + **UI5 Language Assistant** (optional)

> If you hit Node version issues, see **Troubleshooting** below.

---

## 🚀 Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the app**
   - App directly:
     ```bash
     npm run start
     ```
     Opens `http://localhost:8081/index.html`

   - **Launchpad-like** shell (FLP Sandbox):
     ```bash
     npm run start:shell
     ```
     Opens `http://localhost:8081/flpSandbox.html` → click the **Leave UX App** tile

3. **Demo users**
   - Employee → `employee1 / Password1!`
   - Manager  → `manager1 / Password1!`

---

## 📁 Project Structure

```
leave-ux/
├── package.json
├── ui5.yaml
└── webapp/
    ├── index.html
    ├── flpSandbox.html
    ├── Component.js
    ├── manifest.json
    ├── css/
    │   └── style.css
    ├── i18n/
    │   └── i18n.properties
    ├── view/
    │   ├── App.view.xml
    │   ├── Login.view.xml
    │   ├── Employee.view.xml
    │   ├── Manager.view.xml
    │   ├── RequestDetail.view.xml
    │   └── RequestDialog.fragment.xml
    ├── controller/
    │   ├── App.controller.js
    │   ├── Login.controller.js
    │   ├── Employee.controller.js
    │   ├── Manager.controller.js
    │   └── RequestDetail.controller.js
    └── localService/
        ├── metadata.xml
        ├── mockserver.js
        └── mockdata/
            ├── Users.json
            ├── LeaveBalances.json
            └── LeaveRequests.json
```

---

## ⚙️ Configuration Notes

### `ui5.yaml`
```yaml
specVersion: '3.0'
type: application
metadata:
  name: leave-ux

framework:
  name: OpenUI5
  version: 1.124.0
  libraries:
    - name: sap.m
    - name: sap.ui.core
    - name: sap.ui.layout
    - name: sap.f
    - name: sap.ui.unified
    - name: sap.ui.table
```
> **Do not** list `sap.ushell` here (it’s not part of OpenUI5’s npm).

### `index.html` → start MockServer **before** the Component
```html
<script>
  sap.ui.getCore().attachInit(function () {
    sap.ui.require(["leaveux/localService/mockserver"], function (mockserver) {
      mockserver.init(); // Start mock OData service first
      new sap.ui.core.ComponentContainer({ name: "leaveux", height: "100%" }).placeAt("content");
    });
  });
</script>
```

### `flpSandbox.html` (optional)
Loads FLP Sandbox from CDN and points a tile at the same component.

---

## 📊 OData Model (Mock)

- **Service root**: `/leave-service/`
- **EntitySets**: `Users`, `LeaveBalances`, `LeaveRequests`

**User**
- `UserId` (key), `Username`, `Password`, `FullName`, `Role` (`EMPLOYEE`|`MANAGER`)

**LeaveBalance**
- `UserId` (key), `TotalLeaves`, `SickAvailable`, `VacationAvailable`

**LeaveRequest**
- `RequestId` (key), `UserId`, `Type` (`SICK`|`VACATION`), `StartDate`, `EndDate`,
  `Reason`, `Status` (`SUBMITTED`|`APPROVED`|`REJECTED`), `ManagerComment`, `CreatedAt`

**Business logic (demo)**
- Employee **creates** a `LeaveRequest` → `Status="SUBMITTED"`
- Manager **updates** `Status` + optional `ManagerComment`
- On **APPROVED** → balances reduced by number of days

---

## 🧭 Routes

- `/login` → login page
- `/employee` → employee dashboard (guarded by session & role)
- `/manager` → manager dashboard (guarded by session & role)
- `/manager/request/{RequestId}` → request detail

---

## 💄 UX & Styling

- **Login page:** centered card, avatar/icon, full-width primary button, Enter-to-submit
- **Manager actions:** *View* (transparent link-like button with icon), *Approve* (Accept), *Reject* (Reject)
- **Responsive table:** fixed-width Actions column to prevent clipping
- **Employee KPIs:** named model bindings (`{LeaveBalances>/...}`)

> See `css/style.css` for `loginShell`, `loginCard`, `actionsCell`, `action-view`, etc.

---

## 🛠️ Scripts

```bash
npm run start        # serve app and open index.html
npm run start:shell  # serve app and open FLP Sandbox (tile → app)
npm run build        # ui5 build --all (dist/)
```

---

## 🔍 Troubleshooting

**UI5 CLI / Node version**  
- Error: “unsupported Node.js version” → Use **Node 20.11+ or 22+**.  
  On Windows with nvm-windows:
  ```powershell
  nvm install 22.5.1
  nvm use 22.5.1
  node -v && npm -v
  ```
- VS Code still shows old Node → close all VS Code windows, run `code .` from a PowerShell where `node -v` is correct.

**`sap.ushell` 404**  
- Remove `sap.ushell` from `ui5.yaml`. Keep **FLP Sandbox** only in `flpSandbox.html` (CDN).

**Proxy “Invalid URL” error**  
- Remove `server.customMiddleware` from `ui5.yaml` (you don’t need a proxy; MockServer handles OData).

**`$metadata` 404**  
- Ensure MockServer starts **before** the component (see `index.html`).
- File paths: `webapp/localService/metadata.xml` and `mockdata/*.json` exist.
- Hard refresh (Ctrl+F5).

**`SimpleForm` not found**  
- Use `xmlns:form="sap.ui.layout.form"` + `<form:SimpleForm ...>` in the view.

**Button type warnings**  
- Use `type="Accept"` (not `Success`) for green `sap.m.Button`.

**Language Assistant (schema) warnings**  
- If `autoPopinMode` is flagged, either remove it and use `demandPopin` on columns (as in this project) or set the extension framework version to **OpenUI5 1.124.0** in VS Code.

---

## ☁️ (Optional) Deploy to SAP BTP Trial — High-Level

1. Create a BTP trial, enable **HTML5 App Repo** and **Launchpad** services.
2. `npm run build` → produces `dist/`
3. Wrap with **approuter** or **MTA** and deploy (add `xs-app.json`, `mta.yaml`, or use `@sap/html5-app-deployer`).
4. Create a **Launchpad** site, add your app as a tile.

> Ask if you want a ready **approuter/MTA template** for this project.

---

## 📌 Notes

- Data is **in-memory** in the MockServer; reloading resets to `mockdata/` seeds.
- This app demonstrates patterns and UX; it is **not** a secure auth example.
- Replace the avatar with your/logo as needed (`webapp/img/logo.svg`).

---

## 📜 License

MIT (use freely for demos/portfolio).

---

## 🙌 Credits

- [OpenUI5](https://openui5.org) — UI5 runtime & controls  
- UI5 Tooling team — local developer experience

## Login Screen
<p align="center">
  <img src="docs/screenshots/login.png" width="600" alt="Centered screenshot">
</p>

## Employee Dashboard
<p align="center">
  <img src="docs/screenshots/employee_dashboard.png" width="600" alt="Centered screenshot">
</p>

## Leave Form
<p align="center">
  <img src="docs/screenshots/Request_Leave.png" width="600" alt="Centered screenshot">
</p>

## Manager Dashboard
<p align="center">
  <img src="docs/screenshots/manager_screen.png" width="600" alt="Centered screenshot">
</p>

## Leave Request Details
<p align="center">
  <img src="docs/screenshots/Request_detail.png" width="600" alt="Centered screenshot">
</p>

## Filter - Submit
<p align="center">
  <img src="docs/screenshots/Filter_Submit.png" width="600" alt="Centered screenshot">
</p>

## Demo Video

