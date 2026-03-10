import React, { useState } from 'react';
import { Image, StyleSheet, ScrollView, Text, Button, View, Platform, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Lab10() {
  const [userImage, setUserImage] = useState<string | null>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Помилка', 'Потрібен доступ до галереї!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setUserImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Помилка', 'Камера не працює на ПК. Використайте телефон.');
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Помилка', 'Потрібен доступ до камери!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setUserImage(result.assets[0].uri);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Локальне зображення</Text>
      <Image
        source={require('../assets/logo.png')}
        style={styles.localImage}
        resizeMode="contain"
      />

      <Text style={styles.title}>Фото користувача</Text>
      <Image
        source={
          userImage
            ? { uri: userImage }
            : { uri: 'https://reactnative.dev/img/tiny_logo.png' }
        }
        style={styles.networkImage}
        resizeMode="cover"
      />

      <View style={styles.buttons}>
        <Button title="Обрати з галереї" onPress={pickImage} />
      </View>

      <View style={styles.buttons}>
        <Button title="Зробити фото" onPress={takePhoto} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 18,
    marginBottom: 10,
    marginTop: 20,
  },
  localImage: {
    width: 150,
    height: 150,
    marginBottom: 20,
    borderRadius: 15,
    backgroundColor: '#eee',
  },
  networkImage: {
    width: 220,
    height: 160,
    borderRadius: 25,
    backgroundColor: '#ddd',
  },
  buttons: {
    marginTop: 10,
    width: '70%',
  },
});