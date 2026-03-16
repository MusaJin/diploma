import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { News } from '../api/types';

export function NewsList() {
  const [items, setItems] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);

  const loadList = () => {
    api
      .get<{ items: News[] }>('/news')
      .then((r) => setItems(r.data.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleDelete = async (e: React.MouseEvent, newsId: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Удалить эту новость?')) return;
    try {
      await api.delete(`/news/${newsId}`);
      setItems((prev) => prev.filter((n) => n.id !== newsId));
    } catch {
      // keep list as is; could show toast
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-loading">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-list-header">
        <h1>Новости</h1>
        <Link to="/news/new" className="admin-btn admin-btn-primary">
          Добавить новость
        </Link>
      </div>
      <ul className="admin-list">
        {items.map((n) => (
          <li key={n.id} className="admin-list-item">
            <Link to={`/news/${n.id}`}>
              <strong>{n.title}</strong>
              <span className="admin-meta">
                {new Date(n.date).toLocaleDateString('ru-RU')}
              </span>
            </Link>
            <button
              type="button"
              className="admin-list-item-delete"
              onClick={(e) => handleDelete(e, n.id)}
              title="Удалить"
              aria-label="Удалить"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="admin-empty">Новостей пока нет</p>}
    </div>
  );
}
