import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, API_URL } from '../api/client';
import type { News } from '../api/types';

type PreviewItem = { type: 'path'; path: string } | { type: 'file'; file: File; url: string };

function getItemSrc(item: PreviewItem): string {
  return item.type === 'path' ? `${API_URL}${item.path}` : item.url;
}

export function NewsEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isNew = !id || id === 'new';
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [imageItems, setImageItems] = useState<PreviewItem[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const dragStartedRef = useRef(false);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    const clearDrag = () => setDragIndex(null);
    window.addEventListener('dragend', clearDrag);
    return () => window.removeEventListener('dragend', clearDrag);
  }, []);

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      return;
    }
    if (!id || id === 'undefined') {
      navigate('/', { replace: true });
      return;
    }
    api
      .get<News>(`/news/${id}`)
      .then((r) => {
        setTitle(r.data.title);
        setText(r.data.text ?? '');
        setImageItems((r.data.images ?? []).map((path) => ({ type: 'path' as const, path })));
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, isNew, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploadError('');
    const newItems: PreviewItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!/^image\/(jpeg|png|gif|webp)/i.test(file.type)) continue;
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      newItems.push({ type: 'file', file, url });
    }
    setImageItems((prev) => [...prev, ...newItems]);
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setImageItems((prev) => {
      const item = prev[index];
      if (item?.type === 'file') {
        URL.revokeObjectURL(item.url);
        objectUrlsRef.current = objectUrlsRef.current.filter((u) => u !== item.url);
      }
      return prev.filter((_, i) => i !== index);
    });
    if (lightboxOpen && imageItems.length <= 1) setLightboxOpen(false);
    else if (lightboxOpen) {
      if (index < lightboxIndex) setLightboxIndex((i) => i - 1);
      else if (index === lightboxIndex && lightboxIndex >= imageItems.length - 1 && lightboxIndex > 0) setLightboxIndex((i) => i - 1);
    }
  };

  const openLightbox = (index: number) => {
    if (dragStartedRef.current) return;
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleDragStart = (index: number) => {
    dragStartedRef.current = true;
    setDragIndex(index);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setTimeout(() => {
      dragStartedRef.current = false;
    }, 0);
  };

  const handleDragOver = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    const fromIndex = dragIndex;
    if (fromIndex == null || fromIndex === toIndex) return;
    setImageItems((prev) => {
      const next = [...prev];
      const [removed] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, removed);
      return next;
    });
    if (lightboxOpen) {
      const newIndex = lightboxIndex === fromIndex ? toIndex : lightboxIndex < fromIndex && lightboxIndex >= toIndex ? lightboxIndex + 1 : lightboxIndex > fromIndex && lightboxIndex <= toIndex ? lightboxIndex - 1 : lightboxIndex;
      setLightboxIndex(newIndex);
    }
  };

  const handleDelete = async () => {
    if (!id || isNew) return;
    if (!window.confirm('Удалить эту новость?')) return;
    setDeleting(true);
    try {
      await api.delete(`/news/${id}`);
      navigate('/');
    } catch {
      setUploadError('Не удалось удалить новость');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    setSaving(true);
    try {
      const paths: string[] = [];
      for (const item of imageItems) {
        if (item.type === 'path') {
          paths.push(item.path);
        } else {
          const formData = new FormData();
          formData.append('file', item.file);
          const { data } = await api.post<{ path: string }>('/upload', formData);
          paths.push(data.path);
        }
      }
      if (isNew) {
        await api.post('/news', { title, text, images: paths });
      } else {
        await api.put(`/news/${id}`, { title, text, images: paths });
      }
      navigate('/');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : 'Ошибка сохранения';
      setUploadError(msg || 'Ошибка сохранения');
    } finally {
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
      <Link to="/" className="admin-back">← К списку новостей</Link>
      <div className="admin-card">
        <h1 className="admin-title">{isNew ? 'Новая новость' : 'Редактирование'}</h1>
        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-label">
            Заголовок
            <input
              type="text"
              className="admin-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Введите заголовок"
            />
          </label>
          <label className="admin-label">
            Текст
            <textarea
              className="admin-input admin-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder="Текст новости"
            />
          </label>
          <div className="admin-label">
            Изображения
            <input
              ref={fileInputRef}
              id="news-images-input"
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              className="admin-file-input-hidden"
              onChange={handleFileChange}
            />
            <label htmlFor="news-images-input" className="admin-file-label">
              Выбрать изображения
            </label>
            {uploadError && <p className="admin-login-error">{uploadError}</p>}
            {imageItems.length > 0 && (
              <div className="admin-preview-section">
                <span className="admin-preview-title">Превью:</span>
                <ul className="admin-image-list">
                  {imageItems.map((item, index) => (
                    <li
                      key={item.type === 'path' ? `path-${item.path}-${index}` : `file-${index}`}
                      className="admin-image-item"
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={(e) => handleDrop(e, index)}
                    >
                      <span className="admin-image-drag-handle" title="Перетащите для изменения порядка" aria-hidden>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="9" cy="6" r="1.5" />
                          <circle cx="15" cy="6" r="1.5" />
                          <circle cx="9" cy="12" r="1.5" />
                          <circle cx="15" cy="12" r="1.5" />
                          <circle cx="9" cy="18" r="1.5" />
                          <circle cx="15" cy="18" r="1.5" />
                        </svg>
                      </span>
                      <img
                        src={getItemSrc(item)}
                        alt=""
                        className="admin-image-preview"
                        onClick={() => openLightbox(index)}
                        draggable={false}
                      />
                      <button type="button" className="admin-image-remove" onClick={() => removeImage(index)}>
                        Удалить
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
            {!isNew && (
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                disabled={deleting || saving}
                onClick={handleDelete}
              >
                {deleting ? 'Удаление...' : 'Удалить новость'}
              </button>
            )}
          </div>
        </form>
      </div>

      {lightboxOpen && imageItems.length > 0 && (
        <div
          className="admin-lightbox-overlay"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр изображения"
        >
          <button
            type="button"
            className="admin-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Закрыть"
          >
            ×
          </button>
          <button
            type="button"
            className="admin-lightbox-prev"
            disabled={lightboxIndex === 0}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((i) => Math.max(0, i - 1));
            }}
            aria-label="Предыдущее"
          >
            ‹
          </button>
          <div className="admin-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={getItemSrc(imageItems[lightboxIndex])}
              alt=""
              className="admin-lightbox-image"
            />
            <span className="admin-lightbox-counter">
              {lightboxIndex + 1} / {imageItems.length}
            </span>
          </div>
          <button
            type="button"
            className="admin-lightbox-next"
            disabled={lightboxIndex === imageItems.length - 1}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((i) => Math.min(imageItems.length - 1, i + 1));
            }}
            aria-label="Следующее"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
