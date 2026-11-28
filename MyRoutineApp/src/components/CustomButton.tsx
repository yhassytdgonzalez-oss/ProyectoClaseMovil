// src/components/CustomButton.tsx
import React from 'react';
import { Pressable, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';

// 1. Analizamos y definimos las props del componente
interface CustomButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'danger'; // Estilos predefinidos
  style?: StyleProp<ViewStyle>;               // Para márgenes o flex externos
  textStyle?: StyleProp<TextStyle>;           // Para estilos de texto extra
}

export default function CustomButton({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
  style,
  textStyle,
}: CustomButtonProps) {
  
  // Determinamos los estilos según la variante
  const buttonStyles = [
    styles.baseButton,
    variant === 'primary' && styles.primaryButton,
    variant === 'outline' && styles.outlineButton,
    variant === 'danger' && styles.dangerButton,
    disabled && styles.disabledButton,
    style,
  ];

  const textStyles = [
    styles.baseText,
    variant === 'primary' && styles.primaryText,
    variant === 'outline' && styles.outlineText,
    variant === 'danger' && styles.dangerText,
    disabled && styles.disabledText,
    textStyle,
  ];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      // Efecto visual al presionar
      style={({ pressed }) => [        ...buttonStyles,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={textStyles}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  baseButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pressed: {
    opacity: 0.7,
  },
  
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  primaryText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

  outlineButton: {
    backgroundColor: '#fff',
    borderColor: '#007AFF',
  },
  outlineText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },

  dangerButton: {
    backgroundColor: '#fff',
    borderColor: '#dc3545',
  },
  dangerText: {
    color: '#dc3545',
    fontWeight: '600',
    fontSize: 14,
  },

  disabledButton: {
    backgroundColor: '#e0e0e0',
    borderColor: '#ccc',
  },
  disabledText: {
    color: '#999',
  },

  baseText: {
    textAlign: 'center',
  },
});