// app/Index.tsx
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { View, Text, TextInput, Button, ScrollView, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import * as Location from 'expo-location';

// ==================== Dynamic Map Import ====================
let MapView: any;
let Marker: any;



// ==================== User Context ====================
type UserContextType = {
  userName: string;
  setUserName: (name: string) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

type UserProviderProps = {
  children: ReactNode;
};

function UserProvider({ children }: UserProviderProps) {
  const [userName, setUserName] = useState<string>('Іван');

  return (
    <UserContext.Provider value={{ userName, setUserName }}>
      {children}
    </UserContext.Provider>
  );
}

// ==================== Home Screen ====================
function HomeScreen() {
  const context = useContext(UserContext);
  if (!context) throw new Error('Must be used inside UserProvider');

  return (
    <View style={styles.block}>
      <Text style={styles.text}>Привіт, {context.userName}!</Text>
    </View>
  );
}

// ==================== Profile Screen ====================
function ProfileScreen() {
  const context = useContext(UserContext);
  if (!context) throw new Error('Must be used inside UserProvider');

  const [inputName, setInputName] = useState<string>(context.userName);

  const handleSave = () => {
    if (inputName.trim() !== '') context.setUserName(inputName);
  };

  return (
    <View style={styles.block}>
      <Text>Введіть нове ім’я користувача:</Text>
      <TextInput
        style={styles.input}
        value={inputName}
        onChangeText={setInputName}
        placeholder="Ім'я користувача"
      />
      <Button title="Зберегти" onPress={handleSave} />
    </View>
  );
}

// ==================== Map Screen ====================
function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return; // не запитуємо локацію на вебі
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);
    })();
  }, []);

  if (Platform.OS === 'web') {
    return (
      <View style={styles.mapContainer}>
        <Text style={styles.mapTitle}>Карта доступна тільки на мобільному 📱</Text>
      </View>
    );
  }

  if (!location) {
    return <ActivityIndicator size="large" style={{ marginTop: 20 }} />;
  }

  return (
    <View style={styles.mapContainer}>
      <Text style={styles.mapTitle}>Ваша геолокація</Text>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker
          coordinate={{ latitude: location.latitude, longitude: location.longitude }}
          title="Ви тут"
        />
      </MapView>
    </View>
  );
}

// ==================== App Index ====================
export default function Index() {
  return (
    <UserProvider>
      <ScrollView contentContainerStyle={styles.container}>
        <HomeScreen />
        <ProfileScreen />
        <MapScreen />
      </ScrollView>
    </UserProvider>
  );
}

// ==================== Styles ====================
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  block: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 30,
  },
  text: {
    fontSize: 24,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    width: '80%',
    borderRadius: 5,
    marginVertical: 10,
  },
  mapContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  mapTitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 10,
  },
});