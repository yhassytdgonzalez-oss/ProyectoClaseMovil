import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/StackNavigator';

type RegisterScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegisterScreen'>;

export default function Register() {
  const navigation = useNavigation<RegisterScreenNavigationProp>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pantalla de Registro</Text>
      <Text style={styles.subtitle}>Aquí puedes colocar tus inputs para crear un usuario.</Text>
      
      {/* Botón para regresar al Login */}
      <View style={styles.buttonContainer}>
        <Button 
          title="Volver al Login" 
          onPress={() => navigation.goBack()} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: 
  { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
},
  title: 
  { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 10 
},
  subtitle: 
  { 
    fontSize: 16, 
    color: '#666', 
    marginBottom: 20, 
    textAlign: 'center' 
},
  buttonContainer: 
  { 
    marginTop: 10, 
    width: '80%' 
}
});