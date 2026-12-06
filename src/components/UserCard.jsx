import { memo } from 'react';

function UserCard({ user }) {
  // Shows in the browser console which cards actually render.
  // With React.memo, a card that stays in the list after typing does not log again.
  console.log('UserCard render:', user.id);

  return (
    <li className="user-card">
      <h3>{user.name}</h3>
      <p>El. paštas: {user.email}</p>
      <p>Miestas: {user.city}</p>
    </li>
  );
}

// React.memo skips re-rendering when the user prop is the same object as before
export default memo(UserCard);