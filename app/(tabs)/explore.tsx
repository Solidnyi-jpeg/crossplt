import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Button, ScrollView, ActivityIndicator } from 'react-native';
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";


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



function HomeScreen() {
  const context = useContext(UserContext);
  if (!context) throw new Error('Must be used inside UserProvider');

  const { userName } = context;

  return (
    <View style={styles.block}>
      <Text style={styles.text}>Привіт, {userName}!</Text>
    </View>
  );
}



function ProfileScreen() {
  const context = useContext(UserContext);
  if (!context) throw new Error('Must be used inside UserProvider');

  const { userName, setUserName } = context;

  const [inputName, setInputName] = useState<string>(userName);

  const handleSave = () => {
    if (inputName.trim() !== '') {
      setUserName(inputName);
    }
  };

  return (
    <View style={styles.block}>
      <Text>Введіть нове імя користувача:</Text>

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



function MapScreen() {

  const [location, setLocation] = useState<any>(null);

  useEffect(() => {

    (async () => {

      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') return;

      let currentLocation = await Location.getCurrentPositionAsync({});

      setLocation(currentLocation.coords);

    })();

  }, []);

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
          coordinate={{
            latitude: location.latitude,
            longitude: location.longitude
          }}
          title="Ви тут"
        />

      </MapView>

    </View>

  );
}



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