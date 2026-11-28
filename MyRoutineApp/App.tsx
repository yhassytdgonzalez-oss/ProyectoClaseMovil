import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import MisGastosScreen from './src/screens/MisGastosScreen';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <MisGastosScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});