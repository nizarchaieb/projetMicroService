import { useState, useEffect } from 'react';
import { initKeycloak, getUsername, logout, isAdmin } from './keycloak';
import { booksApi, notificationsApi } from './api';
import BookList from './components/BookList';
import AddBookForm from './components/AddBookForm';
import NotificationList from './components/NotificationList';
import './App.css';

function App() {
  const [ready, setReady] = useState(false);
  const [books, setBooks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      const [booksData, notifData] = await Promise.all([
        booksApi.getAll(),
        notificationsApi.getAll()
      ]);
      setBooks(booksData);
      setNotifications(notifData);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    initKeycloak()
      .then(() => {
        setReady(true);
        loadData();
      })
      .catch((err) => setError(err.message));
  }, []);

  if (!ready) {
    return (
      <div className="loading-screen">
        <p>Connexion à Keycloak...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <div>
          <h1>Bibliothèque Microservices</h1>
          <p>Applications Web Distribuées</p>
        </div>
        <div className="user-info">
          <span>
            Connecté: <strong>{getUsername()}</strong>
            <span className={`role-badge ${isAdmin() ? 'admin' : 'user'}`}>
              {isAdmin() ? 'ADMIN' : 'USER'}
            </span>
          </span>
          <button className="logout" onClick={logout}>Déconnexion</button>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <main>
        {isAdmin() && <AddBookForm onRefresh={loadData} />}
        <BookList books={books} onRefresh={loadData} />
        <NotificationList notifications={notifications} onRefresh={loadData} />
      </main>

      <footer>
        <p>Eureka · Config Server · Gateway · Keycloak · RabbitMQ · Docker</p>
      </footer>
    </div>
  );
}

export default App;
