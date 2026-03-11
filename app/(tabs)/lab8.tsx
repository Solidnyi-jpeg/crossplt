import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

import * as Sentry from 'sentry-expo';
import * as Amplitude from '@amplitude/analytics-browser';

// --- Ініціалізація Sentry ---
Sentry.init({
  dsn: 'https://960f11b87478df831723dcac6e57283e@o4511024999497728.ingest.de.sentry.io/4511025019486288',
  enableInExpoDevelopment: true,
  debug: true,
});

export default function App() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  // --- Ініціалізація Amplitude ---
  useEffect(() => {
    try {
      Amplitude.init('9515d4c09b9e73084cd9d7c6de39c7c1');
      Amplitude.track('App_Opened');
    } catch (err) {
      console.log('Amplitude init error:', err);
    }
  }, []);

  // --- Логування подій ---
  const logEvent = (eventName: string, properties = {}) => {
    try {
      Amplitude.track(eventName, properties);
      console.log(`Event Logged: ${eventName}`, properties);
    } catch (err) {
      console.log('Amplitude track error:', err);
    }
  };

  // --- Ідентифікація користувача ---
  const identifyUser = (userId: string, email: string) => {
    try {
      Amplitude.setUserId(userId);
      Amplitude.identify(new Amplitude.Identify().set('email', email));
    } catch (err) {
      console.log('Amplitude identify error:', err);
    }
  };

  // --- Обробка кнопки "Надіслати" ---
  const handleSubmit = () => {
    Sentry.Native.addBreadcrumb({
      category: 'user_action',
      message: 'Submit button clicked',
      level: 'info',
    });

    if (!name || !email) {
      setError('Будь ласка, заповніть усі поля');
      return;
    }

    setError('');

    // Лог події Amplitude
    logEvent('Button_Clicked', { user_name: name, user_email: email });

    // Ідентифікація користувача
    identifyUser(name, email);

    Alert.alert('Дані надіслані', `Ім’я: ${name}\nEmail: ${email}`);

    setName('');
    setEmail('');
  };

  // --- Тестова помилка Sentry ---
  const crashMyApp = () => {
    throw new Error('Test Sentry Error від студента!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Форма користувача</Text>

      <TextInput
        style={styles.input}
        placeholder="Ім'я користувача"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Електронна пошта"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Надіслати" onPress={handleSubmit} />

      <View style={{ height: 20 }} />

      <Button
        title="Тестова помилка (Sentry)"
        color="red"
        onPress={crashMyApp}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 22, marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, borderRadius: 5 },
  error: { color: 'red', marginBottom: 10 },
});