import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Gasto, FiltroCategoria, Categoria } from '../utils/types/gastos';

const GASTOS_INICIALES: Gasto[] = [
  { id: '1', descripcion: 'Almuerzo en cafetería', categoria: 'comida', monto: 120.00, pagado: true },
  { id: '2', descripcion: 'Bus de la semana', categoria: 'transporte', monto: 150.00, pagado: true },
  { id: '3', descripcion: 'Impresión de proyecto', categoria: 'estudio', monto: 85.00, pagado: false },
  { id: '4', descripcion: 'Cine con amigos', categoria: 'ocio', monto: 180.00, pagado: false },
  { id: '5', descripcion: 'Libro de cálculo', categoria: 'estudio', monto: 450.00, pagado: false },
  { id: '6', descripcion: 'Taxi de regreso', categoria: 'transporte', monto: 90.00, pagado: true },
  { id: '7', descripcion: 'Cena', categoria: 'comida', monto: 140.00, pagado: false },
  { id: '8', descripcion: 'Suscripción de música', categoria: 'ocio', monto: 99.00, pagado: true },
];

// Arreglo para generar los filtros
const FILTROS: { label: string; value: FiltroCategoria }[] = [
  { label: 'Todas', value: 'todas' },
  { label: 'Comida', value: 'comida' },
  { label: 'Transporte', value: 'transporte' },
  { label: 'Ocio', value: 'ocio' },
  { label: 'Estudio', value: 'estudio' },
];

// Colores por categoría
const COLORES_CATEGORIA: Record<Categoria, string> = {
  comida: '#FF9500',
  transporte: '#007AFF',
  estudio: '#AF52DE',
  ocio: '#FF2D55',
};

export default function MisGastosScreen() {
  const [gastos, setGastos] = useState<Gasto[]>(GASTOS_INICIALES);
  const [presupuesto, setPresupuesto] = useState<number>(1500.00);
  const [filtroCategoria, setFiltroCategoria] = useState<FiltroCategoria>('todas');
  const [soloPendientes, setSoloPendientes] = useState<boolean>(false);

  const disminuirPresupuesto = () => {
    setPresupuesto((prev) => (prev - 100 < 500 ? 500 : prev - 100));
  };

  const aumentarPresupuesto = () => {
    setPresupuesto((prev) => (prev + 100 > 5000 ? 5000 : prev + 100));
  };

  // Función para alternar el estado del gasto SIN MUTAR
  const alternarPagado = (id: string) => {
    setGastos((prevGastos) =>
      prevGastos.map((gasto) =>
        gasto.id === id ? { ...gasto, pagado: !gasto.pagado } : gasto
      )
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis gastos de la semana</Text>
      
      {/* Tarjeta de resumen temporal */}
      <View style={styles.resumenCard}>
        <Text style={styles.textoResumen}>Presupuesto: ${presupuesto.toFixed(2)}</Text>
        <View style={styles.botonesPresupuesto}>
          <Pressable 
            style={[styles.botonAjuste, presupuesto <= 500 && styles.botonDeshabilitado]} 
            onPress={disminuirPresupuesto} disabled={presupuesto <= 500}
          >
            <Text style={styles.textoBoton}>−100</Text>
          </Pressable>
          <Pressable 
            style={[styles.botonAjuste, presupuesto >= 5000 && styles.botonDeshabilitado]} 
            onPress={aumentarPresupuesto} disabled={presupuesto >= 5000}
          >
            <Text style={styles.textoBoton}>+100</Text>
          </Pressable>
        </View>
      </View>

      {/* Filtros generados con map */}
      <View style={styles.filtrosContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTROS.map((filtro) => {
            const isActive = filtroCategoria === filtro.value;
            return (
              <Pressable
                key={filtro.value}
                style={[styles.filtroBoton, isActive && styles.filtroBotonActivo]}
                onPress={() => setFiltroCategoria(filtro.value)}
              >
                <Text style={[styles.filtroTexto, isActive && styles.filtroTextoActivo]}>
                  {filtro.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Lista de gastos generada con map */}
      <ScrollView style={styles.listaContainer}>
        {gastos.map((gasto, index) => (
          <View key={gasto.id} style={styles.gastoCard}>
            <View style={styles.gastoHeader}>
              <Text style={styles.gastoIndex}>{index + 1}.</Text>
              <View style={styles.gastoInfo}>
                <Text style={styles.gastoDescripcion}>{gasto.descripcion}</Text>
                <View style={styles.gastoDetalles}>
                  <Text style={[styles.gastoCategoria, { color: COLORES_CATEGORIA[gasto.categoria] }]}>
                    {gasto.categoria.toUpperCase()}
                  </Text>
                  <Text style={styles.gastoMonto}>${gasto.monto.toFixed(2)}</Text>
                  <Text style={[styles.gastoEstado, gasto.pagado ? styles.estadoPagado : styles.estadoPendiente]}>
                    {gasto.pagado ? 'Pagado' : 'Pendiente'}
                  </Text>
                </View>
              </View>
            </View>
            
            <Pressable 
              style={styles.botonAccion}
              onPress={() => alternarPagado(gasto.id)}
            >
              <Text style={styles.botonAccionTexto}>
                {gasto.pagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
              </Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  resumenCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 15,
  },
  textoResumen: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  botonesPresupuesto: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  botonAjuste: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  botonDeshabilitado: {
    backgroundColor: '#ccc',
  },
  textoBoton: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  filtrosContainer: {
    marginBottom: 15,
    maxHeight: 40,
  },
  filtroBoton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    marginRight: 10,
  },
  filtroBotonActivo: {
    backgroundColor: '#007AFF',
  },
  filtroTexto: {
    color: '#333',
    fontWeight: '500',
  },
  filtroTextoActivo: {
    color: '#fff',
  },
  listaContainer: {
    flex: 1,
  },
  gastoCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  gastoHeader: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  gastoIndex: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    marginRight: 10,
    marginTop: 2,
  },
  gastoInfo: {
    flex: 1,
  },
  gastoDescripcion: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  gastoDetalles: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  gastoCategoria: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  gastoMonto: {
    fontSize: 14,
    fontWeight: '600',
  },
  gastoEstado: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 5,
    overflow: 'hidden',
  },
  estadoPagado: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  estadoPendiente: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  botonAccion: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  botonAccionTexto: {
    color: '#007AFF',
    fontWeight: '600',
  },
});