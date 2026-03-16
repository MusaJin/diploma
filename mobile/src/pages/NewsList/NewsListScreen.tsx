import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { newsApi } from '../../entities/news/api/newsApi';
import { API_URL } from '../../shared/config/api';
import type { News } from '../../entities/news/model/types';

const COVER_HEIGHT = 160;

export function NewsListScreen() {
  const navigation = useNavigation();
  const goToDetail = (id: number) => {
    (navigation.getParent() as { navigate: (name: string, params: { id: number }) => void })?.navigate('NewsDetail', { id });
  };
  const [items, setItems] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await newsApi.getList({ page: 1, limit: 50 });
      setItems(res.items ?? []);
    } catch {
      setItems([]);
      setLoadError('Не удалось загрузить новости. Убедитесь, что сервер запущен (npm run dev в папке server) и телефон в той же Wi‑Fi сети, что и компьютер.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loadError ? (
        <View style={styles.errorBlock}>
          <Text style={styles.errorText}>{loadError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={load}>
            <Text style={styles.retryButtonText}>Повторить</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => goToDetail(item.id)}
            activeOpacity={0.7}
          >
            {item.images?.length > 0 ? (
              <Image
                source={{
                  uri: item.images[0].startsWith('http')
                    ? item.images[0]
                    : `${API_URL}${item.images[0]}`,
                }}
                style={styles.cover}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.cover, styles.coverPlaceholder]}>
                <Text style={styles.coverPlaceholderText}>Новость</Text>
              </View>
            )}
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.cardDate}>
                {new Date(item.date).toLocaleDateString('ru-RU')}
              </Text>
              {item.text ? (
                <Text style={styles.cardPreview} numberOfLines={2}>
                  {item.text}
                </Text>
              ) : null}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          loadError ? null : (
            <Text style={styles.empty}>Новостей пока нет</Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cover: {
    width: '100%',
    height: COVER_HEIGHT,
    backgroundColor: '#e2e8f0',
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPlaceholderText: { fontSize: 16, color: '#94a3b8' },
  cardBody: { padding: 14 },
  cardTitle: { fontSize: 17, fontWeight: '600', marginBottom: 4, color: '#1e293b' },
  cardDate: { fontSize: 12, color: '#64748b', marginBottom: 6 },
  cardPreview: { fontSize: 14, color: '#475569', lineHeight: 20 },
  empty: { textAlign: 'center', color: '#666', marginTop: 24, fontSize: 16 },
  errorBlock: {
    padding: 16,
    margin: 16,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: { color: '#991b1b', fontSize: 14, marginBottom: 12 },
  retryButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  retryButtonText: { color: '#fff', fontWeight: '600' },
});
