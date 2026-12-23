import { useEffect, useState } from 'react';
import { demoUsers } from '../data/demoData.js';
import Icon from './Icon.jsx';

const blankProject = {
  name: '', client: '', ownerId: demoUsers[0].id, dueDate: '', budget: '', progress: 0,
  status: 'Planning', description: '',
};

export default function ProjectModal({ project, onClose, onSave })
//function to get project, onClose, and onSave as props 
{
  const [form, setForm] = useState(project ? { ...project } : blankProject);
  const [error, setError] = useState('');

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (error) setError('');
  }

  function submit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const client = form.client.trim();
    const budget = Number(form.budget);
    if (!name || !client || !form.dueDate) return setError('Add a project name, client, and due date to continue.');
    if (!Number.isFinite(budget) || budget < 0) return setError('Enter a valid budget of zero or more.');
    onSave({ ...form, name, client, budget, progress: Number(form.progress) });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">PROJECT DETAILS</p>
            <h2 id="project-modal-title">{project ? 'Edit project' : 'Create a project'}</h2>
            <p className="modal-subtitle">Keep the important details together as work moves forward.</p>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></button>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="field field--wide">
              <span>Project name <b>*</b></span>
              <input autoFocus value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="e.g. Brand refresh" />
            </label>
            <label className="field">
              <span>Client <b>*</b></span>
              <input value={form.client} onChange={(event) => update('client', event.target.value)} placeholder="Client or team" />
            </label>
            <label className="field">
              <span>Project owner</span>
              <select value={form.ownerId} onChange={(event) => update('ownerId', event.target.value)}>
                {demoUsers.map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Due date <b>*</b></span>
              <input type="date" value={form.dueDate} onChange={(event) => update('dueDate', event.target.value)} />
            </label>
            <label className="field">
              <span>Budget (USD)</span>
              <div className="input-prefix"><span>$</span><input type="number" min="0" step="500" value={form.budget} onChange={(event) => update('budget', event.target.value)} placeholder="0" /></div>
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(event) => update('status', event.target.value)}>
                <option>Planning</option><option>In progress</option><option>At risk</option><option>Completed</option>
              </select>
            </label>
            <label className="field">
              <span>Progress <strong>{form.progress}%</strong></span>
              <input type="range" min="0" max="100" step="1" value={form.progress} onChange={(event) => update('progress', event.target.value)} />
            </label>
            <label className="field field--wide">
              <span>Short description</span>
              <textarea rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="What is this project working toward?" />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button--quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button--primary" type="submit">{project ? 'Save changes' : 'Create project'} <Icon name="arrow" size={16} /></button>
          </div>
        </form>
      </section>
    </div>
  );
}
