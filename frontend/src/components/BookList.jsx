import { useState } from 'react';
import { booksApi } from '../api';
import { getUsername, isAdmin } from '../keycloak';

export default function BookList({ books, onRefresh }) {
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const admin = isAdmin();

  const handleBorrow = async (id) => {
    setLoading(id);
    setError(null);
    try {
      await booksApi.borrow(id, getUsername());
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  const handleSetAvailability = async (id, available) => {
    setLoading(id);
    setError(null);
    try {
      await booksApi.setAvailability(id, available);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  const handleReturn = async (id) => {
    setLoading(id);
    setError(null);
    try {
      await booksApi.returnBook(id);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce livre ?')) return;
    setLoading(id);
    setError(null);
    try {
      await booksApi.delete(id);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <section className="card">
      <h2>Livres disponibles</h2>
      {error && <p className="error">{error}</p>}
      <div className="book-grid">
        {books.map((book) => (
          <article key={book.id} className="book-card">
            <h3>{book.title}</h3>
            <p className="author">{book.author}</p>
            <p className="meta">ISBN: {book.isbn} · {book.year}</p>
            <span className={`badge ${book.available ? 'available' : 'borrowed'}`}>
              {book.available ? 'Disponible' : `Emprunté par ${book.borrowedBy}`}
            </span>
            <div className="actions">
              {book.available ? (
                !admin ? (
                  <button
                    disabled={loading === book.id}
                    onClick={() => handleBorrow(book.id)}
                  >
                    {loading === book.id ? '...' : 'Emprunter'}
                  </button>
                ) : (
                  <span className="info">(Admin ne peut pas emprunter)</span>
                )
              ) : (
                <button
                  className="secondary"
                  disabled={loading === book.id}
                  onClick={() => handleReturn(book.id)}
                >
                  {loading === book.id ? '...' : 'Retourner'}
                </button>
              )}
              {admin && (
                <button
                  className="secondary"
                  disabled={loading === book.id}
                  onClick={() => handleSetAvailability(book.id, !book.available)}
                >
                  {loading === book.id ? '...' : (book.available ? 'Marquer non disponible' : 'Marquer disponible')}
                </button>
              )}
              {admin && (
                <button
                  className="danger"
                  disabled={loading === book.id}
                  onClick={() => handleDelete(book.id)}
                >
                  Supprimer
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
