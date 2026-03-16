import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Resource } from '../api/types';

export function ResourceEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'link' | 'file' | 'course'>('link');
  const [urlOrPath, setUrlOrPath] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew || !id) return;
    api
      .get<Resource>(`/resources/${id}`)
      .then((r) => {
        setTitle(r.data.title);
        setDescription(r.data.description ?? '');
        setType(r.data.type);
        setUrlOrPath(r.data.urlOrPath);
        setCategory(r.data.category ?? '');
      })
      .catch(() => navigate('/resources'))
      .finally(() => setLoading(false));
  }, [id, isNew, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title, description: description || undefined, type, urlOrPath, category: category || undefined };
      if (isNew) {
        await api.post('/resources', payload);
      } else {
        await api.put(`/resources/${id}`, payload);
      }
      navigate('/resources');
    } catch {
      setSaving(false);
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
      <Link to="/resources" className="admin-back">← К списку ресурсов</Link>
      <div className="admin-card">
        <h1 className="admin-title">{isNew ? 'Новый ресурс' : 'Редактирование'}</h1>
        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-label">
            Заголовок
            <input
              type="text"
              className="admin-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <label className="admin-label">
            Описание
            <textarea
              className="admin-input admin-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </label>
          <label className="admin-label">
            Тип
            <select
              className="admin-input"
              value={type}
              onChange={(e) => setType(e.target.value as 'link' | 'file' | 'course')}
            >
              <option value="link">link</option>
              <option value="file">file</option>
              <option value="course">course</option>
            </select>
          </label>
          <label className="admin-label">
            URL или путь
            <input
              type="text"
              className="admin-input"
              value={urlOrPath}
              onChange={(e) => setUrlOrPath(e.target.value)}
              required
            />
          </label>
          <label className="admin-label">
            Категория
            <input
              type="text"
              className="admin-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </label>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </form>
      </div>
    </div>
  );
}
