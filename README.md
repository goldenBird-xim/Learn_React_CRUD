# Fieldnote — React CRUD and role access demo

Fieldnote is a small project workspace built with React and Vite. It is designed as a portfolio showcase for common frontend skills: component composition, hooks, controlled forms, CRUD state, browser persistence, search and filters, responsive layout, and role-based UI permissions.

## Run locally

You need Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To create and preview an optimized production build:

```bash
npm run build
npm run preview
```

## Demo accounts

All accounts use the password `demo1234`. Choose a role card on the sign-in screen to fill its email address.

| Role | Email | Project permissions |
| --- | --- | --- |
| Administrator | `maya@fieldnote.dev` | Create, view, edit, delete, and restore sample data |
| Editor | `noah@fieldnote.dev` | Create, view, and edit |
| Viewer | `ava@fieldnote.dev` | View only |

The current role and its permissions are shown in the workspace sidebar. Log out from the profile button in the top bar or the sidebar.

## What you can do

- **Create:** Administrators and editors can add projects with a name, client, owner, due date, budget, status, progress, and description.
- **Read:** Every role can browse the project list, search it, and filter by status.
- **Update:** Administrators and editors can edit a project. The form checks required fields and budget input.
- **Delete:** Only administrators can remove a project. The app asks for confirmation first.
- **Persist:** Project changes and the signed-in demo user are saved in `localStorage`, so refreshing the page keeps the workspace state. The administrator can use **Reset demo** to restore the original sample projects.

## Follow the application flow

1. `src/main.jsx` mounts the React tree and wraps it in `AuthProvider`.
2. `src/state/AuthContext.jsx` loads a saved demo user from `localStorage`. Its `login` function checks the email against `demoUsers` and the shared demo password. `logout` clears the saved session.
3. `src/App.jsx` renders `LoginScreen` when there is no user. After sign-in it renders `AppWorkspace`, which is the protected workspace view.
4. `AppWorkspace` reads role permissions from the auth context and project data from `useStoredProjects`. It filters the data for the table and calculates the summary cards.
5. Create and edit open `src/components/ProjectModal.jsx`. Submitting the controlled form calls `saveProject` in `AppWorkspace`. Delete uses a confirmation dialog and `removeProject`.
6. Those action handlers check permissions before changing state. `useStoredProjects` persists project state to `localStorage` when it changes, and React re-renders the summary and table.

```mermaid
flowchart TD
  A[main.jsx] --> B[AuthProvider reads saved session]
  B --> C{Signed in?}
  C -- No --> D[LoginScreen]
  D --> E[login checks demo account]
  E --> B
  C -- Yes --> F[AppWorkspace]
  F --> G[Role permissions]
  F --> H[useStoredProjects]
  H --> I[Search, filter, summary, table]
  I --> J[Create or edit form]
  I --> K[Delete confirmation]
  J --> L[Permission-checked state update]
  K --> L
  L --> M[localStorage persistence]
  M --> I
```

## Project structure

```text
src/
  App.jsx                       Login, workspace, dashboard, and CRUD handlers
  main.jsx                      React entry point and providers
  styles.css                    Responsive application and dialog styles
  components/
    Avatar.jsx                  Reusable user avatar
    Icon.jsx                    Small inline SVG icon set
    ProjectModal.jsx            Controlled create/edit form and validation
  data/
    demoData.js                 Demo users, permissions, seed records, formatters
  hooks/
    useStoredProjects.js        Project state and localStorage persistence
  state/
    AuthContext.jsx             Login, logout, current user, role permissions
vite.config.js                  Vite React plugin configuration
docs/
  ARCHITECTURE.md               Flow notes and debugging guide
```

For the longer walkthrough and debugging tips, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Important scope note

Authentication here is deliberately a **frontend demo**. The demo password and account list are in the client bundle, while the saved session is editable browser storage. This is useful for showing React role-aware flows, but it does not prove a user’s identity or secure real data. A production app should authenticate on a server, issue a secure session or token, and enforce every permission on the server/API as well as in the interface.
