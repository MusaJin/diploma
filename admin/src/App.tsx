import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Layout } from './pages/Layout';
import { Login } from './pages/Login';
import { NewsList } from './pages/NewsList';
import { NewsEdit } from './pages/NewsEdit';
import { ResourcesList } from './pages/ResourcesList';
import { ResourceEdit } from './pages/ResourceEdit';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<NewsList />} />
            <Route path="news/new" element={<NewsEdit />} />
            <Route path="news/:id" element={<NewsEdit />} />
            <Route path="resources" element={<ResourcesList />} />
            <Route path="resources/new" element={<ResourceEdit />} />
            <Route path="resources/:id" element={<ResourceEdit />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
