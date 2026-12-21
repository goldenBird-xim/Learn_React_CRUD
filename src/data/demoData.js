export const demoPassword = 'demo1234';

export const demoUsers = [
  { id: 'u-maya', name: 'Maya Chen', email: 'maya@fieldnote.dev', role: 'admin', initials: 'MC', color: 'plum' },
  { id: 'u-noah', name: 'Noah Williams', email: 'noah@fieldnote.dev', role: 'editor', initials: 'NW', color: 'blue' },
  { id: 'u-ava', name: 'Ava Patel', email: 'ava@fieldnote.dev', role: 'viewer', initials: 'AP', color: 'gold' },
];

export const roleLabels = {
  admin: 'Administrator',
  editor: 'Editor',
  viewer: 'Viewer',
};

export const permissionsByRole = {
  admin: { canCreate: true, canEdit: true, canDelete: true },
  editor: { canCreate: true, canEdit: true, canDelete: false },
  viewer: { canCreate: false, canEdit: false, canDelete: false },
};

export const seedProjects = [
  {
    id: 'p-aurora', name: 'Aurora brand refresh', client: 'Aurora Health', ownerId: 'u-maya',
    dueDate: '2026-12-29', budget: 128000, progress: 72, status: 'In progress',
    description: 'A complete visual identity refresh and digital launch toolkit for Aurora Health.',
  },
  {
    id: 'p-northstar', name: 'Northstar commerce', client: 'Northstar Goods', ownerId: 'u-noah',
    dueDate: '2027-01-12', budget: 86000, progress: 46, status: 'In progress',
    description: 'A considered e-commerce experience for a growing independent retail brand.',
  },
  {
    id: 'p-common', name: 'Common Ground campaign', client: 'Common Ground', ownerId: 'u-maya',
    dueDate: '2026-12-18', budget: 64000, progress: 88, status: 'At risk',
    description: 'A multi-channel community campaign focused on local food and connection.',
  },
  {
    id: 'p-studio', name: 'Studio journal', client: 'Fieldnote internal', ownerId: 'u-noah',
    dueDate: '2027-02-05', budget: 42000, progress: 24, status: 'Planning',
    description: 'A flexible editorial platform for the Fieldnote creative team.',
  },
  {
    id: 'p-summit', name: 'Summit launch film', client: 'Summit Outdoors', ownerId: 'u-maya',
    dueDate: '2026-11-30', budget: 97000, progress: 100, status: 'Completed',
    description: 'A launch film and social cutdowns introducing Summit’s new trail collection.',
  },
  {
    id: 'p-kindred', name: 'Kindred member portal', client: 'Kindred Co-op', ownerId: 'u-noah',
    dueDate: '2027-01-26', budget: 73500, progress: 61, status: 'In progress',
    description: 'A member-first portal for account details, benefits, and community updates.',
  },
];

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function formatDate(date) {
  if (!date) return 'No date';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(`${date}T12:00:00`));
}

export function getUserById(id) {
  return demoUsers.find((user) => user.id === id) ?? demoUsers[0];
}
