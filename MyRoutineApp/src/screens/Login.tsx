import React from 'react';
import { View, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/StackNavigator';

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'LoginScreen'>;

export default function Login() {
  const navigation = useNavigation<LoginScreenNavigationProp>();

  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer}>
        <Button
          title="Ir a Registro"
          onPress={() => navigation.navigate('RegisterScreen')}
        />
      </View>
      <View style={styles.buttonContainer}>
        <Button
          title="Ingresar a la App (Tabs)"
          color="#2196F3"
          onPress={() => navigation.navigate('MainTabs')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: 
  { flex: 1, 
    justifyContent: 'center', 
    padding: 20 
},
  buttonContainer: 
  { 
    marginVertical: 10 
}
});