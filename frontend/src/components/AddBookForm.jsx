import { useState } from 'react';
import { booksApi } from '../api';

const emptyBook = { title: '', author: '', isbn: '', year: new Date().getFullYear() };

export default function AddBookForm({ onRefresh }) {
  const [book, setBook] = useState(emptyBook);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBook((prev) => ({
      ...prev,
      [name]: name === 'year' ? parseInt(value, 10) || '' : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await booksApi.create(book);
      setBook(emptyBook);
      setMessage({ type: 'success', text: 'Livre ajouté avec succès (rôle ADMIN requis)' });
      onRefresh();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card admin-panel">
      <h2>Ajouter un livre</h2>
      <p className="subtitle">Réservé aux administrateurs (rôle ADMIN Keycloak)</p>
      <form className="book-form" onSubmit={handleSubmit}>
        <input name="title" placeholder="Titre" value={book.title} onChange={handleChange} required />
        <input name="author" placeholder="Auteur" value={book.author} onChange={handleChange} required />
        <input name="isbn" placeholder="ISBN" value={book.isbn} onChange={handleChange} required />
        <input name="year" type="number" placeholder="Année" value={book.year} onChange={handleChange} required />
        <button type="submit" disabled={loading}>
          {loading ? 'Ajout...' : 'Ajouter le livre'}
        </button>
      </form>
      {message && <p className={message.type === 'error' ? 'error' : 'success-msg'}>{message.text}</p>}
    </section>
  );
}
