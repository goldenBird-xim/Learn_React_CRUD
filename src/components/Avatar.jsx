export default function Avatar({ user, size = 'normal' }) {
  return (
    <span className={`avatar avatar--${user.color} avatar--${size}`} aria-label={user.name} title={user.name}>
      {user.initials}
    </span>
  );
}
