export default function NotificationList({ notifications }) {
  return (
    <section className="card">
      <h2>Notifications</h2>
      <p className="subtitle">Communication synchrone (REST) et asynchrone (RabbitMQ)</p>
      {notifications.length === 0 ? (
        <p className="empty">Aucune notification pour le moment.</p>
      ) : (
        <ul className="notification-list">
          {notifications.map((n) => (
            <li key={n._id} className={`notification ${n.source?.toLowerCase()}`}>
              <div className="notification-header">
                <span className="type">{n.type}</span>
                <span className={`source-badge ${n.source?.toLowerCase()}`}>
                  {n.source === 'SYNC' ? 'Sync (Feign)' : 'Async (RabbitMQ)'}
                </span>
              </div>
              <p>{n.message}</p>
              <small>{new Date(n.createdAt).toLocaleString('fr-FR')}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
