import { notificationsApi } from '../api';
import { useState } from 'react';

export default function NotificationList({ notifications, onRefresh }) {
  const [loadingId, setLoadingId] = useState(null);

  const sync = notifications.filter((n) => n.source === 'SYNC');
  const asyncN = notifications.filter((n) => n.source === 'ASYNC');

  async function handleDelete(id) {
    if (!confirm('Supprimer cette notification ?')) return;
    try {
      setLoadingId(id);
      await notificationsApi.delete(id);
      setLoadingId(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      setLoadingId(null);
      alert('Erreur suppression: ' + err.message);
    }
  }

  async function handleDeleteAll() {
    if (!confirm('Supprimer TOUTES les notifications ?')) return;
    try {
      setLoadingId('all');
      await notificationsApi.deleteAll();
      setLoadingId(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      setLoadingId(null);
      alert('Erreur suppression: ' + err.message);
    }
  }

  return (
    <section className="card">
      <h2>Notifications</h2>
      <p className="subtitle">Communication synchrone (REST) et asynchrone (RabbitMQ)</p>

      {notifications.length === 0 && <p className="empty">Aucune notification pour le moment.</p>}

      <div className="notification-actions">
        <button className="delete-all" disabled={notifications.length===0 || loadingId==='all'} onClick={handleDeleteAll}>Supprimer tout</button>
      </div>

      <div className="notification-columns">
        <div className="column">
          <h3>Sync (Feign) <small>({sync.length})</small></h3>
          {sync.length === 0 ? <p className="empty">Aucune notification sync.</p> : (
            <ul className="notification-list">
              {sync.map((n) => (
                <li key={n._id} className={`notification ${n.source?.toLowerCase()}`}>
                  <div className="notification-header">
                    <span className="type">{n.type}</span>
                    <span className={`source-badge ${n.source?.toLowerCase()}`}>Sync (Feign)</span>
                  </div>
                  <p>{n.message}</p>
                  <div className="notification-footer">
                    <small>{new Date(n.createdAt).toLocaleString('fr-FR')}</small>
                    <button disabled={loadingId === n._id} onClick={() => handleDelete(n._id)}>Supprimer</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="column">
          <h3>Async (RabbitMQ) <small>({asyncN.length})</small></h3>
          {asyncN.length === 0 ? <p className="empty">Aucune notification async.</p> : (
            <ul className="notification-list">
              {asyncN.map((n) => (
                <li key={n._id} className={`notification ${n.source?.toLowerCase()}`}>
                  <div className="notification-header">
                    <span className="type">{n.type}</span>
                    <span className={`source-badge ${n.source?.toLowerCase()}`}>Async (RabbitMQ)</span>
                  </div>
                  <p>{n.message}</p>
                  <div className="notification-footer">
                    <small>{new Date(n.createdAt).toLocaleString('fr-FR')}</small>
                    <button disabled={loadingId === n._id} onClick={() => handleDelete(n._id)}>Supprimer</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
