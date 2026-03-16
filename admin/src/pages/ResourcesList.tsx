import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Resource } from '../api/types';

export function ResourcesList() {
  const [items, setItems] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ items: Resource[] }>('/resources')
      .then((r) => setItems(r.data.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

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
        <h1>Ресурсы</h1>
        <Link to="/resources/new" className="admin-btn admin-btn-primary">
          Добавить ресурс
        </Link>
      </div>
      <ul className="admin-list">
        {items.map((r) => (
          <li key={r.id} className="admin-list-item">
            <Link to={`/resources/${r.id}`}>
              <strong>{r.title}</strong>
              <span className="admin-meta">{r.type}</span>
            </Link>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="admin-empty">Ресурсов пока нет</p>}
    </div>
  );
}
