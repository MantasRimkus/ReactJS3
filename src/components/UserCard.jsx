import { memo } from 'react';

function UserCard({ user }) {
  // Shows in the browser console which cards actually render (useful for the demo).
  // With React.memo, a card that stays in the list after typing does not log again.
  console.log('UserCard render:', user.id);

  return (
    <li className="user-card">
      <h3>{user.name}</h3>
      <p>✉️ {user.email}</p>
      <p>📍 {user.city}</p>
    </li>
  );
}

// React.memo skips re-rendering when the user prop is the same object as before
export default memo(UserCard);
