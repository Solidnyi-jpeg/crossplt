import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text, Animated, Platform } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const { width, height } = Dimensions.get('window');

export default function AnimatedAccelerometer() {

  const [accData, setAccData] = useState({ x: 0, y: 0, z: 0 });
  const [sensorAvailable, setSensorAvailable] = useState(true);

  const animX = useRef(new Animated.Value(width / 2 - 30)).current;
  const animY = useRef(new Animated.Value(height * 0.3 - 30)).current;

  useEffect(() => {

    // На ПК акселерометр не працює
    if (Platform.OS === "web") {
      setSensorAvailable(false);
      return;
    }

    const subscription = Accelerometer.addListener((data) => {

      setAccData(data);

      const centerX = width / 2 - 30;
      const centerY = height * 0.3 - 30;

      const newX = centerX + data.x * 150;
      const newY = centerY - data.y * 150;

      Animated.spring(animX, {
        toValue: newX,
        useNativeDriver: true,
        speed: 20,
        bounciness: 5,
      }).start();

      Animated.spring(animY, {
        toValue: newY,
        useNativeDriver: true,
        speed: 20,
        bounciness: 5,
      }).start();

    });

    Accelerometer.setUpdateInterval(50);

    return () => subscription.remove();

  }, []);

  const squareColor =
    accData.x > 0.5
      ? 'red'
      : accData.x < -0.5
      ? 'blue'
      : 'green';

  if (!sensorAvailable) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Акселерометр</Text>
        <Text style={{ fontSize: 16, marginTop: 20 }}>
          Акселерометр працює тільки на телефоні 📱
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Анімаційний акселерометр
      </Text>

      <View style={styles.area}>
        <Animated.View
          style={[
            styles.square,
            {
              backgroundColor: squareColor,
              transform: [
                { translateX: animX },
                { translateY: animY }
              ],
            },
          ]}
        />
      </View>

      <View style={styles.data}>
        <Text>X: {accData.x.toFixed(2)}</Text>
        <Text>Y: {accData.y.toFixed(2)}</Text>
        <Text>Z: {accData.z.toFixed(2)}</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingTop: 40,
    alignItems: 'center',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  area: {
    width: width,
    height: height * 0.6,
    backgroundColor: '#e0e0e0',
    position: 'relative',
  },

  square: {
    width: 60,
    height: 60,
    borderRadius: 10,
    position: 'absolute',
  },

  data: {
    marginTop: 20,
  },

});