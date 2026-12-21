# Application flow and debugging guide

## How the pieces fit together

### 1. Startup

`index.html` provides the `#root` mount point. `src/main.jsx` mounts `<App />` inside React Strict Mode and `<AuthProvider />`. Strict Mode may intentionally run some development lifecycle work twice to surface unsafe side effects.

### 2. Authentication state

`src/state/AuthContext.jsx` is the single source of truth for the demo user. On startup, `readSession()` reads `fieldnote-demo-session` from browser storage and maps its `userId` to a known demo user. The password itself is never saved.

`login(email, password)` finds a known email and checks the shared demo password from `src/data/demoData.js`. A successful login stores only the demo user ID and updates React state. `logout()` removes that storage entry and sets the user to `null`.

`App` uses the current user as a simple protected-view check: a signed-out visitor sees `LoginScreen`, and a signed-in user sees `AppWorkspace`.

### 3. Roles and authorization

The role-to-capability mapping lives in `permissionsByRole` in `src/data/demoData.js`:

| Role | Create | Read | Edit | Delete |
| --- | --- | --- | --- | --- |
| Administrator | Yes | Yes | Yes | Yes |
| Editor | Yes | Yes | Yes | No |
| Viewer | No | Yes | No | No |

`AuthContext` exposes the current user and their permissions. `AppWorkspace` uses these to hide unavailable controls. The create, update, and delete handlers also check the corresponding permission before changing project state, so the permission is enforced in the action path as well as the visible UI. The Reset demo action is available only to administrators.

### 4. CRUD and persistence

`src/hooks/useStoredProjects.js` initializes project state from `fieldnote-demo-projects` or the seed data. `AppWorkspace` owns the user actions:

- Create prepends a new project with a generated ID.
- Read displays the project list and summary cards; search and status filters derive a visible list without changing saved data.
- Update replaces the matching project in state.
- Delete removes the matching project after confirmation.

The hook writes each state change to `localStorage`, which is why changes remain after refresh. `Reset demo` sets the original seed list back into state.

## A useful trace to follow

To understand one complete edit:

1. In `App.jsx`, find the project row’s edit button. It is rendered only when `permissions.canEdit` is true.
2. Clicking the button sets `modalProject`, causing `ProjectModal` to render with that project’s values.
3. `ProjectModal.jsx` stores form values in local React state. Its inputs are controlled by `value` and `onChange`.
4. Submitting calls the `onSave` prop with validated form data.
5. `saveProject` in `App.jsx` checks `permissions.canEdit` again, then updates the matching record with `setProjects`.
6. React renders the changed row and summary. The effect in `useStoredProjects.js` saves the new array to browser storage.

## Debugging

### Start with the browser tools

1. Run `npm run dev` and open the Vite URL.
2. Open browser Developer Tools. Check **Console** for JavaScript errors and **Network** for failed module or asset requests.
3. Use **Sources** (Chrome/Edge) or **Debugger** (Firefox) to set breakpoints. Vite serves source files directly, so breakpoints can be set in `src/*.jsx`.
4. Add the React Developer Tools browser extension to inspect component state and the provider tree. Look at `AuthProvider`, `App`, and `AppWorkspace` when tracing a role or render issue.

### Good breakpoint locations

- Sign-in or logout behavior: `login` and `logout` in `src/state/AuthContext.jsx`.
- First render / protected view selection: `App` near the end of `src/App.jsx`.
- Create, update, delete, and role checks: `saveProject` and `removeProject` in `src/App.jsx`.
- Form values and validation: `update` and `submit` in `src/components/ProjectModal.jsx`.
- Saved project state: `readProjects` and the `useEffect` in `src/hooks/useStoredProjects.js`.

### Inspect or clear saved demo data

In Developer Tools, open **Application → Local Storage** in Chrome/Edge (or **Storage → Local Storage** in Firefox). The app uses:

- `fieldnote-demo-session`: the selected demo user ID.
- `fieldnote-demo-projects`: the current project array as JSON.

You can inspect these values while debugging persistence. Use the in-app **Reset demo** action to restore the sample projects. To sign out, use the logout icon. Clearing site storage also removes both keys; the next visit starts at the login screen with seed projects ready.

### Common issues

- **`npm` cannot find a script:** Run commands from the project root, where `package.json` is located.
- **The page is blank:** Check the Console first. Confirm the `#root` element in `index.html` and the import paths in `src/main.jsx`.
- **A project change disappeared:** Check for storage errors in Console and inspect `fieldnote-demo-projects`. Browser private modes or storage policies can restrict persistence.
- **Role buttons seem wrong:** Confirm which demo email is signed in, then inspect `permissionsByRole` and the handler guard. Refreshing will restore the saved session, so log out before changing accounts.
- **The dev server port is occupied:** Vite will normally offer another port in its terminal output; open the URL it prints.
- **Production output is stale:** Run `npm run build` again before `npm run preview`.

## Styling and UI

`src/styles.css` contains the design system, login screen, dashboard, responsive breakpoints, and modal styling. The app uses inline SVG icons from `src/components/Icon.jsx`; no icon package is required. The stylesheet references DM Sans and Manrope from Google Fonts and includes system font fallbacks if those fonts cannot load.

## Security boundary

This is a client-only demonstration. Anyone can inspect the bundled demo credentials, alter local storage, or call client-side functions from DevTools. The role checks demonstrate frontend behavior and are not a security boundary. Real authentication and authorization belong on a trusted server/API, which must independently reject unauthorized create, update, and delete requests.
