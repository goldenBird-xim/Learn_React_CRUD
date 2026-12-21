import { useMemo, useState } from 'react';
import Avatar from './components/Avatar.jsx';
import Icon from './components/Icon.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import { useStoredProjects } from './hooks/useStoredProjects.js';
import { demoPassword, demoUsers, formatCurrency, formatDate, getUserById, roleLabels } from './data/demoData.js';
import { useAuth } from './state/AuthContext.jsx';

const filters = ['All projects', 'In progress', 'Planning', 'At risk', 'Completed'];

function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState(demoUsers[0].email);
  const [password, setPassword] = useState(demoPassword);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const result = login(email, password);
    setError(result.ok ? '' : result.message);
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-brand"><span className="brand-mark">f.</span><span>fieldnote</span></div>
        <div className="story-copy">
          <div className="story-kicker"><span className="live-dot" /> A calmer way to move work forward</div>
          <h1>Good work<br />starts with <em>clarity.</em></h1>
          <p>One thoughtful space for your projects, your people, and the little details that keep everything moving.</p>
          <div className="story-preview">
            <div className="preview-top"><span>PORTFOLIO SNAPSHOT</span><span className="preview-spark"><Icon name="spark" size={15} /></span></div>
            <div className="preview-number">05 <small>active projects</small></div>
            <div className="preview-bars"><i /><i /><i /><i /><i /><i /></div>
            <div className="preview-bottom"><span>Work is taking shape</span><b>View workspace <Icon name="arrow" size={13} /></b></div>
          </div>
        </div>
        <div className="login-story-foot"><span>DESIGNED FOR TEAMS THAT CARE</span><span>BUILT WITH REACT <span className="foot-star">✳</span></span></div>
        <div className="story-orb story-orb--one" /><div className="story-orb story-orb--two" />
      </section>

      <section className="login-panel">
        <div className="mobile-brand"><span className="brand-mark">f.</span><span>fieldnote</span></div>
        <div className="login-form-wrap">
          <div className="login-heading">
            <span className="login-icon"><Icon name="lock" size={18} /></span>
            <p className="eyebrow">YOUR WORKSPACE AWAITS</p>
            <h2>Welcome back</h2>
            <p>Sign in to pick up where your team left off.</p>
          </div>
          <form className="login-form" onSubmit={submit}>
            <label className="field"><span>Email address</span><input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label className="field"><span>Password</span><input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--primary login-submit" type="submit">Sign in <Icon name="arrow" size={16} /></button>
          </form>
          <div className="demo-accounts">
            <div className="demo-heading"><span>TRY A DEMO ROLE</span><span>Same password for all</span></div>
            <div className="demo-user-list">
              {demoUsers.map((demoUser) => (
                <button key={demoUser.id} type="button" className={`demo-user ${email === demoUser.email ? 'demo-user--selected' : ''}`} onClick={() => { setEmail(demoUser.email); setPassword(demoPassword); setError(''); }}>
                  <Avatar user={demoUser} size="small" />
                  <span className="demo-user-copy"><b>{demoUser.name}</b><small>{roleLabels[demoUser.role]}</small></span>
                  <span className="demo-user-arrow"><Icon name="chevron" size={15} /></span>
                </button>
              ))}
            </div>
            <p className="demo-hint">Password: <code>{demoPassword}</code><span> · </span>Select a role to fill the email</p>
          </div>
          <div className="login-privacy"><Icon name="shield" size={15} /> Demo workspace · your changes stay in this browser</div>
        </div>
        <div className="login-panel-foot"><span>© 2026 FIELDNOTE</span><span>MADE FOR THE DETAILS <span className="foot-star">✳</span></span></div>
      </section>
    </main>
  );
}

function StatusPill({ status }) {
  const iconName = status === 'Completed' ? 'check' : status === 'At risk' ? 'clock' : 'spark';
  return <span className={`status-pill status-pill--${status.toLowerCase().replaceAll(' ', '-')}`}><Icon name={iconName} size={13} />{status}</span>;
}

function EmptyState({ onCreate, canCreate, search }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={search ? 'search' : 'briefcase'} size={23} /></div>
      <h3>{search ? 'No projects found' : 'A little room to begin'}</h3>
      <p>{search ? 'Try another search or choose a different status.' : 'Create a project to give your next good idea a home.'}</p>
      {canCreate && !search && <button className="button button--primary" onClick={onCreate}><Icon name="plus" size={16} /> Create first project</button>}
    </div>
  );
}

function AppWorkspace() {
  const { user, permissions, logout } = useAuth();
  const { projects, setProjects, resetProjects } = useStoredProjects();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All projects');
  const [modalProject, setModalProject] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteProject, setDeleteProject] = useState(null);
  const [toast, setToast] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const visibleProjects = useMemo(() => projects.filter((project) => {
    const owner = getUserById(project.ownerId).name;
    const matchesQuery = `${project.name} ${project.client} ${owner} ${project.status}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesFilter = filter === 'All projects' || project.status === filter;
    return matchesQuery && matchesFilter;
  }), [projects, query, filter]);

  const activeCount = projects.filter((project) => project.status !== 'Completed').length;
  const deliveredCount = projects.filter((project) => project.status === 'Completed').length;
  const atRiskCount = projects.filter((project) => project.status === 'At risk').length;
  const portfolioValue = projects.reduce((total, project) => total + (Number(project.budget) || 0), 0);

  function announce(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  }

  function saveProject(form) {
    if (isCreating) {
      if (!permissions.canCreate) return;
      const id = globalThis.crypto?.randomUUID?.() ?? `p-${Date.now()}`;
      setProjects((current) => [{ ...form, id }, ...current]);
      announce('Project created and ready to go.');
    } else {
      if (!permissions.canEdit || !modalProject) return;
      setProjects((current) => current.map((project) => project.id === modalProject.id ? { ...project, ...form } : project));
      announce('Project details saved.');
    }
    setModalProject(null);
    setIsCreating(false);
  }

  function removeProject() {
    if (!permissions.canDelete || !deleteProject) return;
    setProjects((current) => current.filter((project) => project.id !== deleteProject.id));
    announce(`${deleteProject.name} was removed.`);
    setDeleteProject(null);
  }

  function openCreate() {
    if (!permissions.canCreate) return;
    setIsCreating(true);
  }

  function restoreSampleData() {
    if (user.role !== 'admin') return;
    resetProjects();
    setShowResetConfirm(false);
    announce('Sample projects restored.');
  }

  function closeModal() {
    setModalProject(null);
    setIsCreating(false);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="sidebar-brand" href="#workspace" aria-label="Fieldnote workspace"><span className="brand-mark">f.</span><span>fieldnote</span></a>
        <div className="workspace-switcher"><span className="workspace-avatar">S</span><span><small>YOUR WORKSPACE</small><b>Studio North</b></span><Icon name="down" size={15} /></div>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Workspace navigation">
          <a href="#projects" className="side-nav-link side-nav-link--active"><Icon name="grid" size={17} /> Projects <span className="nav-count">{projects.length}</span></a>
          <a href="#projects" className="side-nav-link side-nav-link--muted" onClick={(event) => { event.preventDefault(); setFilter('All projects'); setQuery(''); }}><Icon name="briefcase" size={17} /> All work</a>
        </nav>
        <div className="sidebar-spacer" />
        <section className="access-card">
          <div className="access-card-top"><span className="access-shield"><Icon name="shield" size={15} /></span><span>ROLE ACCESS</span><span className={`role-mini role-mini--${user.role}`}>{roleLabels[user.role]}</span></div>
          <p>{user.role === 'admin' ? 'You have full control over this workspace.' : user.role === 'editor' ? 'You can create and update projects.' : 'You have read-only access to projects.'}</p>
          <div className="access-permissions">
            <span className={permissions.canCreate ? 'permission-on' : ''}><i />Create</span>
            <span className={permissions.canEdit ? 'permission-on' : ''}><i />Edit</span>
            <span className={permissions.canDelete ? 'permission-on' : ''}><i />Delete</span>
          </div>
        </section>
        <div className="sidebar-account">
          <Avatar user={user} />
          <span className="sidebar-account-copy"><b>{user.name}</b><small>{roleLabels[user.role]}</small></span>
          <button className="icon-button sidebar-logout" onClick={logout} title="Log out" aria-label="Log out"><Icon name="logout" size={17} /></button>
        </div>
      </aside>

      <main className="main-area" id="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><b>Projects</b></div>
          <div className="topbar-right">
            <div className="topbar-role"><span className="topbar-role-dot" />Signed in as <b>{roleLabels[user.role]}</b></div>
            <button className="topbar-user" onClick={logout} title="Log out"><Avatar user={user} size="small" /><span>{user.name.split(' ')[0]}</span><Icon name="logout" size={15} /></button>
          </div>
        </header>

        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <div className="date-line">YOUR STUDIO <span>·</span> {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase()}</div>
              <h1>Projects <span className="heading-period">.</span></h1>
              <p>A little more clarity on what’s moving, and what’s next.</p>
            </div>
            <div className="heading-actions">
              {user.role === 'admin' && <button className="button button--quiet reset-button" onClick={() => setShowResetConfirm(true)}><Icon name="clock" size={15} /> Reset demo</button>}
              {permissions.canCreate && <button className="button button--primary" onClick={openCreate}><Icon name="plus" size={17} /> New project</button>}
            </div>
          </div>

          <section className="stats-grid" aria-label="Project summary">
            <article className="stat-card stat-card--highlight"><div className="stat-top"><span>IN MOTION</span><span className="stat-icon stat-icon--light"><Icon name="spark" size={16} /></span></div><div className="stat-value">{activeCount.toString().padStart(2, '0')}<small>projects</small></div><div className="stat-foot"><span className="stat-line stat-line--light" /><span>Across your workspace</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>DELIVERED</span><span className="stat-icon"><Icon name="check" size={16} /></span></div><div className="stat-value">{deliveredCount.toString().padStart(2, '0')}<small>projects</small></div><div className="stat-foot"><span className="stat-line" /><span>Ready to celebrate</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>NEEDS A LOOK</span><span className="stat-icon stat-icon--gold"><Icon name="clock" size={16} /></span></div><div className="stat-value">{atRiskCount.toString().padStart(2, '0')}<small>projects</small></div><div className="stat-foot"><span className="stat-foot-dot" /><span>Marked at risk</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>PORTFOLIO VALUE</span><span className="stat-icon"><Icon name="arrow" size={16} /></span></div><div className="stat-value stat-value--money">{formatCurrency(portfolioValue)}</div><div className="stat-foot"><span className="stat-line" /><span>Across all projects</span></div></article>
          </section>

          <section className="projects-panel" aria-labelledby="projects-heading">
            <div className="projects-panel-heading">
              <div><div className="section-kicker"><span className="section-kicker-dot" /> THE WORK <span className="section-count">{projects.length}</span></div><h2 id="projects-heading">Your projects</h2><p>Keep the details close. Make room for the good work.</p></div>
              <div className="table-tools">
                <label className="search-box"><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects..." aria-label="Search projects" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><Icon name="close" size={14} /></button>}</label>
                <label className="filter-select"><Icon name="filter" size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter projects by status">{filters.map((item) => <option key={item} value={item}>{item}</option>)}</select><Icon name="down" size={14} /></label>
              </div>
            </div>

            <div className="filter-tabs" role="group" aria-label="Filter projects">
              {filters.map((item) => <button type="button" key={item} className={`filter-tab ${filter === item ? 'filter-tab--active' : ''}`} onClick={() => setFilter(item)}>{item}{item === 'All projects' && <span>{projects.length}</span>}</button>)}
            </div>

            {visibleProjects.length ? <div className="table-scroll"><table className="projects-table">
              <thead><tr><th>PROJECT</th><th>OWNER</th><th>DUE DATE</th><th>BUDGET</th><th>PROGRESS</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{visibleProjects.map((project) => {
                const owner = getUserById(project.ownerId);
                return <tr key={project.id}>
                  <td><div className="project-name-cell"><span className="project-dot" data-tone={owner.color} /><span><b>{project.name}</b><small>{project.client}</small></span></div></td>
                  <td><div className="owner-cell"><Avatar user={owner} size="tiny" /><span>{owner.name.split(' ')[0]}</span></div></td>
                  <td className="date-cell">{formatDate(project.dueDate)}</td>
                  <td className="budget-cell">{formatCurrency(project.budget)}</td>
                  <td><div className="progress-cell"><div className="progress-track"><span style={{ width: `${Math.min(100, Math.max(0, Number(project.progress) || 0))}%` }} /></div><small>{project.progress}%</small></div></td>
                  <td><StatusPill status={project.status} /></td>
                  <td><div className="row-actions">{permissions.canEdit && <button className="icon-button row-action" aria-label={`Edit ${project.name}`} title="Edit project" onClick={() => setModalProject(project)}><Icon name="edit" size={15} /></button>}{permissions.canDelete && <button className="icon-button row-action row-action--delete" aria-label={`Delete ${project.name}`} title="Delete project" onClick={() => setDeleteProject(project)}><Icon name="trash" size={15} /></button>}</div></td>
                </tr>;
              })}</tbody>
            </table></div> : <EmptyState onCreate={openCreate} canCreate={permissions.canCreate} search={Boolean(query || filter !== 'All projects')} />}

            <div className="table-footer"><span>Showing <b>{visibleProjects.length}</b> of <b>{projects.length}</b> projects</span><span className="table-footer-note"><Icon name="shield" size={14} /> Changes save automatically in this browser</span></div>
          </section>

          <footer className="content-footer"><span>FIELDNOTE WORKSPACE <i>✳</i> BUILT FOR THE DETAILS</span><span>Role based access is active for <b>{roleLabels[user.role].toLowerCase()}</b></span></footer>
        </div>
      </main>

      {(isCreating || modalProject) && <ProjectModal project={modalProject} onClose={closeModal} onSave={saveProject} />}
      {deleteProject && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDeleteProject(null)}><section className="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><span className="confirm-icon"><Icon name="trash" size={19} /></span><h2 id="delete-title">Remove this project?</h2><p><b>{deleteProject.name}</b> will be removed from this browser’s workspace. You can restore the original sample projects with Reset demo.</p><div className="modal-actions"><button className="button button--quiet" onClick={() => setDeleteProject(null)}>Keep project</button><button className="button button--danger" onClick={removeProject}>Remove project</button></div></section></div>}
      {showResetConfirm && user.role === 'admin' && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setShowResetConfirm(false)}><section className="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="reset-title"><span className="confirm-icon confirm-icon--reset"><Icon name="clock" size={19} /></span><h2 id="reset-title">Restore the sample workspace?</h2><p>This replaces your saved project list with the original six sample projects. Your signed-in account stays the same.</p><div className="modal-actions"><button className="button button--quiet" onClick={() => setShowResetConfirm(false)}>Cancel</button><button className="button button--primary" onClick={restoreSampleData}>Restore sample data</button></div></section></div>}
      <div className={`toast ${toast ? 'toast--visible' : ''}`} aria-live="polite"><span><Icon name="check" size={15} /></span>{toast}</div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();
  return user ? <AppWorkspace /> : <LoginScreen />;
}
