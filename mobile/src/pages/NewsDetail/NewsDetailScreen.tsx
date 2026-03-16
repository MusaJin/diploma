import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { newsApi } from '../../entities/news/api/newsApi';
import { API_URL } from '../../shared/config/api';
import type { News } from '../../entities/news/model/types';
import type { RootStackParamList } from '../../app/router/types';

type Route = RouteProp<RootStackParamList, 'NewsDetail'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDER_HEIGHT = 240;

function imageUri(path: string): string {
  return path.startsWith('http') ? path : `${API_URL}${path}`;
}

export function NewsDetailScreen() {
  const route = useRoute<Route>();
  const { id } = route.params;
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);
  const [sliderIndex, setSliderIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    newsApi
      .getById(id)
      .then((data) => {
        if (!cancelled) setNews(data);
      })
      .catch(() => {
        if (!cancelled) setNews(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!news) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Новость не найдена</Text>
      </View>
    );
  }

  const onSliderScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setSliderIndex(index);
  };

  // const shareMessage = [news.title, news.text?.slice(0, 300)].filter(Boolean).join('\n\n');
  // const shareToWhatsApp = () => {
  //   const url = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  //   Linking.openURL(url).catch(() => Alert.alert('Ошибка', 'Не удалось открыть WhatsApp'));
  // };
  // const shareToVK = () => {
  //   const url = `https://vk.com/share.php?title=${encodeURIComponent(news.title)}&comment=${encodeURIComponent(shareMessage)}`;
  //   Linking.openURL(url).catch(() => Alert.alert('Ошибка', 'Не удалось открыть ВКонтакте'));
  // };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>{news.title}</Text>
      <Text style={styles.date}>
        {new Date(news.date).toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </Text>

      {news.images.length > 0 ? (
        <View style={styles.sliderWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            onMomentumScrollEnd={onSliderScroll}
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            style={styles.slider}
          >
            {news.images.map((path, index) => (
              <Image
                key={`${path}-${index}`}
                source={{ uri: imageUri(path) }}
                style={[styles.sliderImage, { width: SCREEN_WIDTH }]}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
          {news.images.length > 1 ? (
            <View style={styles.dots}>
              {news.images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === sliderIndex && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          ) : null}
          {/* <View style={styles.shareRow}>
            <Text style={styles.shareLabel}>Поделиться:</Text>
            <TouchableOpacity style={styles.shareButton} onPress={shareToWhatsApp}>
              <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
              <Text style={styles.shareButtonLabel}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton} onPress={shareToVK}>
              <Ionicons name="logo-vk" size={28} color="#0077FF" />
              <Text style={styles.shareButtonLabel}>ВКонтакте</Text>
            </TouchableOpacity>
          </View> */}
        </View>
      ) : null}

      {news.text ? (
        <Text style={styles.text}>{news.text}</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8, color: '#1e293b' },
  date: { fontSize: 14, color: '#64748b', marginBottom: 16 },
  sliderWrap: { marginHorizontal: -16, marginBottom: 20 },
  slider: { height: SLIDER_HEIGHT },
  sliderImage: { height: SLIDER_HEIGHT },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cbd5e1',
  },
  dotActive: { backgroundColor: '#2563eb', width: 10, height: 10, borderRadius: 5 },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
  shareLabel: { fontSize: 14, color: '#64748b', marginRight: 4 },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
  },
  shareButtonLabel: { fontSize: 14, color: '#475569', fontWeight: '500' },
  text: { fontSize: 16, lineHeight: 24, color: '#334155' },
  error: { color: '#666', fontSize: 16 },
});
