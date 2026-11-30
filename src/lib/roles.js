// Display names for identity.profiles.role, matching the mobile app.
// The database values (public / reporter / osint / moderator / admin) don't change.
const ROLE_NAMES = {
  public: 'Individual',
  reporter: 'Organization',
  osint: 'Verified source',
  moderator: 'Moderator',
  admin: 'Admin',
}

export function roleLabel(role) {
  return ROLE_NAMES[role] || 'Individual'
}
