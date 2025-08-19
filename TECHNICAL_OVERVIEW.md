## Author: Sravya Kaniti

# Leave UX — Technical Overview (Recruiter-Focused)

## 1) What this project proves
- Mastery of **SAPUI5 architecture**: `Component.js`, `manifest.json` routing, MVC (XML/JS).
- **OData V2** integration: filters, reads, creates, updates; seamless swap from MockServer to real backend.
- **Role-based UX**: employee vs. manager flows with route guards.
- **Responsive Fiori UI**: `sap.m` + `sap.f` cards, `sap.ui.layout.form.SimpleForm`, table pop-ins.
- **State orchestration**: OData model + multiple named JSON models (`session`, `req`, `detail`, `LeaveBalances`).
- **Professional polish**: compact density, status colors, clean spacing, accessible semantics.
- **Performance-aware search**: in-memory filtering to avoid chatty OData calls while typing.
- **Tooling** fluency: UI5 CLI, OpenUI5 libraries, handling version/library quirks (e.g., `sap.ushell` & OpenUI5).

## 2) Architecture
- **Runtime**: OpenUI5 **1.124.0** (Fiori 3 `sap_horizon`)
- **Models**
  - Default: **ODataModel V2** → `/leave-service/` (mocked)
  - JSON: `session` (auth), `LeaveBalances` (employee KPIs), `req` (manager table), `detail` (request page)
- **Routing**
  - `/login`, `/employee`, `/manager`, `/manager/request/{RequestId}`
  - Guarded in controllers using `session>/isAuthenticated` and `session>/currentUser/Role`

## 3) Data model (Mock OData)
**EntitySets**
- `Users(UserId, Username, Password, FullName, Role, Department, Email, Phone)`
- `LeaveBalances(UserId, TotalLeaves, SickAvailable, VacationAvailable)`
- `LeaveRequests(RequestId, UserId, Type[SICK|VACATION], StartDate, EndDate, Reason, Status[SUBMITTED|APPROVED|REJECTED], ManagerComment, CreatedAt)`

**Flows**
- **Login**: filter `Users` by `Username` + `Password`, set `session`.
- **Employee**: read `LeaveBalances` by `UserId`; open dialog to **create** `LeaveRequest` (status `SUBMITTED`).
- **Manager**: read `LeaveRequests` (status filter), **update** to `APPROVED/REJECTED`; prompt for comment on reject.
- **Balance adjust**: on approve, recalc remaining balances (demo logic).

## 4) UI/UX highlights
- **Profile Card**: full width; header with icon, `SimpleForm` details (Full Name, ID, Department, Email link, Phone, Role).
- **KPI Cards**: Total/Sick/Vacation with `ObjectNumber` (emphasized + states).
- **Manager Table**: view/approve/reject actions; **SegmentedButton** filter; **SearchField** in-memory; **Request Detail** view with formatters.
- **Responsiveness**: 3-up grid for KPIs; table pop-ins via `minScreenWidth` + `demandPopin`.
- **Density**: global `sapUiSizeCompact` for enterprise look & feel.

## 5) Binding patterns
- **Named model paths** e.g., `{LeaveBalances>/TotalLeaves}`, `session>/currentUser/FullName`.
- **Expression bindings** for small computed strings (header status text).
- **Formatters** (dates): `toLocaleDateString()`/`toLocaleString()`.
- **Local enrichment**: join `Users` onto `LeaveRequests` to add `UserFullName` client-side.

## 6) Code organization
```
webapp/
  view/               # XML (dumb views)
  controller/         # JS logic, formatters, actions
  localService/       # MockServer, $metadata, seed JSON
  css/                # light, token-based overrides
  Component.js        # app shell
  manifest.json       # routes, models, dataSources
```
- Views use **named models** and minimal logic.
- Controllers orchestrate OData calls and update named models.

## 7) Quality & troubleshooting practices
- **UI5 Language Assistant** for API correctness (caught e.g., Card header namespace, button types).
- **Version control** of Node (nvm-windows) to satisfy UI5 CLI requirements.
- **Common issues documented**: `$metadata` 404, proxy misconfig, `sap.ushell` npm 404, etc.

## 8) Deployment paths
- **Local**: `ui5 serve` (with **FLP sandbox** via CDN in `flpSandbox.html`).
- **BTP Trial** (optional): build to `dist/`, wrap with **approuter** or **MTA**, deploy to **HTML5 App Repo**, surface via **Launchpad Service**.

## 9) Security note (scope)
- Auth here is **demo-only**; replace with real IdP / approuter + Destination on BTP for production scenarios.

## 10) Demo script (2–3 min)
1. Login as **Employee** → show profile + KPIs → submit a leave (toast).
2. Logout → Login as **Manager** → filter *Submitted* → **View** → **Approve** → toast.
3. Show **All** → status colors; explain balance auto-adjust design.
4. Optional: open via **FLP Sandbox** tile.

## 11) Roadmap
- Multi-level approvals, leave calendar, attachments (doctor note), i18n expansion, OPA5 tests, theme switcher, accessibility audit, real backend wiring (CAP/S4), telemetry.

---

**How to position this in interviews:**  
“I built a complete Fiori-style Leave UX with OData-backed flows, role-based navigation, and a mock backend for rapid iteration. It demonstrates UI5 MVC best practices, named models, responsive design, and end-to-end CRUD. Swapping the mock for a real S/4 or CAP OData service would be a direct change in the `dataSources` + approuter.”