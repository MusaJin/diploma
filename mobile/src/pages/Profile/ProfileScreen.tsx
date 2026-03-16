import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../features/auth/model/AuthContext';
import type { RootStackParamList } from '../../app/router/types';

type ProfileNav = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export function ProfileScreen() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigation = useNavigation<ProfileNav>();

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.placeholder}>Вы не авторизованы</Text>
          <Text style={styles.hint}>Войдите, чтобы видеть профиль</Text>
        </View>
        <TouchableOpacity
          style={[styles.button, styles.buttonPrimary]}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Войти</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email ?? '—'}</Text>
        <Text style={styles.label}>Имя</Text>
        <Text style={styles.value}>{user?.fullName ?? '—'}</Text>
        <Text style={styles.label}>Роль</Text>
        <Text style={styles.value}>{user?.role ?? '—'}</Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text style={styles.buttonText}>Выйти</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  placeholder: { fontSize: 18, fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  hint: { fontSize: 14, color: '#666', textAlign: 'center' },
  label: { fontSize: 12, color: '#666', marginBottom: 4 },
  value: { fontSize: 16, marginBottom: 16 },
  buttonPrimary: { backgroundColor: '#2563eb' },
  button: {
    backgroundColor: '#dc2626',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
