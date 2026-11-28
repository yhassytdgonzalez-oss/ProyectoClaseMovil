import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Switch, ActivityIndicator } from 'react-native';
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

const FILTROS: { label: string; value: FiltroCategoria }[] = [
  { label: 'Todas', value: 'todas' },
  { label: 'Comida', value: 'comida' },
  { label: 'Transporte', value: 'transporte' },
  { label: 'Ocio', value: 'ocio' },
  { label: 'Estudio', value: 'estudio' },
];

const ORDEN_CATEGORIAS: Categoria[] = ['comida', 'transporte', 'ocio', 'estudio'];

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

  // NUEVOS ESTADOS
  const [cargando, setCargando] = useState<boolean>(true);
  // Guarda el gasto eliminado junto con su índice original en el arreglo completo
  const [gastoEliminado, setGastoEliminado] = useState<{ gasto: Gasto, index: number } | null>(null);

  // 1. Carga simulada: se ejecuta UNA SOLA VEZ
  useEffect(() => {
    const timer = setTimeout(() => {
      setCargando(false);
    }, 1500);

    // Función de limpieza
    return () => clearTimeout(timer);
  }, []);

  // Temporizador para el aviso de "Deshacer"
  useEffect(() => {
    if (!gastoEliminado) return;

    const timer = setTimeout(() => {
      setGastoEliminado(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [gastoEliminado]);

  const disminuirPresupuesto = () => {
    setPresupuesto((prev) => (prev - 100 < 500 ? 500 : prev - 100));
  };

  const aumentarPresupuesto = () => {
    setPresupuesto((prev) => (prev + 100 > 5000 ? 5000 : prev + 100));
  };

  const alternarPagado = (id: string) => {
    setGastos((prevGastos) =>
      prevGastos.map((gasto) =>
        gasto.id === id ? { ...gasto, pagado: !gasto.pagado } : gasto
      )
    );
  };

  const eliminarGasto = (id: string) => {
    const indexOriginal = gastos.findIndex(g => g.id === id);
    if (indexOriginal === -1) return;

    const gastoBorrado = gastos[indexOriginal];
    
    // Guardamos el gasto y su posición
    setGastoEliminado({ gasto: gastoBorrado, index: indexOriginal });
    
    // Lo quitamos del estado
    setGastos((prevGastos) => prevGastos.filter((gasto) => gasto.id !== id));
  };

  // Función para deshacer
  const deshacerEliminacion = () => {
    if (!gastoEliminado) return;

    setGastos((prevGastos) => {
      // Creamos una copia del arreglo para no mutar el estado original
      const nuevoArreglo = [...prevGastos];
      // Insertamos el gasto en la posición exacta donde estaba
      nuevoArreglo.splice(gastoEliminado.index, 0, gastoEliminado.gasto);
      return nuevoArreglo;
    });

    // Ocultamos el aviso inmediatamente
    setGastoEliminado(null);
  };

  const gastosFiltrados = useMemo(() => {
    return gastos.filter((gasto) => {
      const coincideCategoria = filtroCategoria === 'todas' || gasto.categoria === filtroCategoria;
      const coincideEstado = !soloPendientes || !gasto.pagado;
      return coincideCategoria && coincideEstado;
    });
  }, [gastos, filtroCategoria, soloPendientes]);

  const totalVisible = useMemo(() => {
    return gastosFiltrados.reduce((acc, gasto) => acc + gasto.monto, 0);
  }, [gastosFiltrados]);

  const { totalGastado, totalPendiente } = useMemo(() => {
    let gastado = 0;
    let pendiente = 0;
    gastos.forEach(g => {
      gastado += g.monto;
      if (!g.pagado) pendiente += g.monto;
    });
    return { totalGastado: gastado, totalPendiente: pendiente };
  }, [gastos]);

  const { porcentajeUsado, colorBarra, excedente } = useMemo(() => {
    const porcentaje = (totalGastado / presupuesto) * 100;
    let color = '#28a745';
    if (porcentaje > 100) color = '#dc3545';
    else if (porcentaje >= 70) color = '#ffc107';

    const excedio = totalGastado > presupuesto ? totalGastado - presupuesto : 0;

    return { porcentajeUsado: porcentaje, colorBarra: color, excedente: excedio };
  }, [totalGastado, presupuesto]);

  const categoriaMayorGasto = useMemo(() => {
    const totalesPorCategoria = gastos.reduce((acc, gasto) => {
      acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.monto;
      return acc;
    }, {} as Record<Categoria, number>);

    let mayorCategoria: Categoria = ORDEN_CATEGORIAS[0];
    let mayorMonto = -1;

    ORDEN_CATEGORIAS.forEach(cat => {
      const monto = totalesPorCategoria[cat] || 0;
      if (monto > mayorMonto) {
        mayorMonto = monto;
        mayorCategoria = cat;
      }
    });

    return { categoria: mayorCategoria, monto: mayorMonto === -1 ? 0 : mayorMonto };
  }, [gastos]);

  const obtenerMensajeVacio = () => {
    if (filtroCategoria === 'todas') {
      return soloPendientes ? 'No hay gastos pendientes' : 'No hay gastos registrados';
    } else {
      return soloPendientes 
        ? `No hay gastos de ${filtroCategoria} pendientes` 
        : `No hay gastos de ${filtroCategoria}`;
    }
  };

  // Si está cargando, mostramos el indicador
  if (cargando) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.cargandoTexto}>Cargando gastos…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis gastos de la semana</Text>
      
      <View style={styles.resumenCard}>
        <View style={styles.resumenRow}>
          <Text style={styles.textoResumen}>Presupuesto: ${presupuesto.toFixed(2)}</Text>
          <View style={styles.botonesPresupuesto}>
            <Pressable 
              style={[styles.botonAjuste, presupuesto <= 500 && styles.botonDeshabilitado]} 
              onPress={disminuirPresupuesto} 
              disabled={presupuesto <= 500}
            >
              <Text style={styles.textoBoton}>−100</Text>
            </Pressable>
            <Pressable 
              style={[styles.botonAjuste, presupuesto >= 5000 && styles.botonDeshabilitado]} 
              onPress={aumentarPresupuesto} 
              disabled={presupuesto >= 5000}
            >
              <Text style={styles.textoBoton}>+100</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.totalesContainer}>
          <Text style={styles.totalTexto}>Total gastado: ${totalGastado.toFixed(2)}</Text>
          <Text style={styles.totalTexto}>Pendiente: ${totalPendiente.toFixed(2)}</Text>
          <Text style={styles.totalTexto}>Total visible: ${totalVisible.toFixed(2)}</Text>
        </View>

        <Text style={styles.porcentajeTexto}>
          Presupuesto usado: {porcentajeUsado.toFixed(1)}%
        </Text>
        
        <View style={styles.barraFondo}>
          <View 
            style={[
              styles.barraProgreso, 
              { width: `${Math.min(porcentajeUsado, 100)}%`, backgroundColor: colorBarra }
            ]} 
          />
        </View>

        {excedente > 0 && (
          <Text style={styles.excedenteTexto}>
            Excedió el presupuesto por ${excedente.toFixed(2)}
          </Text>
        )}

        <Text style={styles.mayorGastoTexto}>
          Mayor gasto: {categoriaMayorGasto.categoria} (${categoriaMayorGasto.monto.toFixed(2)})
        </Text>
      </View>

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

      <View style={styles.switchContainer}>
        <Text style={styles.switchLabel}>Solo pendientes</Text>
        <Switch
          value={soloPendientes}
          onValueChange={setSoloPendientes}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={soloPendientes ? '#007AFF' : '#f4f3f4'}
        />
      </View>

      <ScrollView style={styles.listaContainer}>
        {gastosFiltrados.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{obtenerMensajeVacio()}</Text>
          </View>
        ) : (
          gastosFiltrados.map((gasto, index) => (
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
              
              <View style={styles.accionesContainer}>
                <Pressable 
                  style={[styles.botonAccion, styles.botonAlternar]}
                  onPress={() => alternarPagado(gasto.id)}
                >
                  <Text style={styles.botonAccionTexto}>
                    {gasto.pagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
                  </Text>
                </Pressable>
                
                <Pressable 
                  style={[styles.botonAccion, styles.botonEliminar]}
                  onPress={() => eliminarGasto(gasto.id)}
                >
                  <Text style={styles.botonEliminarTexto}>Eliminar</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* AVISO DE DESHACER */}
      {gastoEliminado && (
        <View style={styles.undoBanner}>
          <Text style={styles.undoTexto} numberOfLines={1}>
            Se eliminó «{gastoEliminado.gasto.descripcion}».
          </Text>
          <Pressable onPress={deshacerEliminacion} style={styles.undoBoton}>
            <Text style={styles.undoBotonTexto}>Deshacer</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5', paddingTop: 50 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  cargandoTexto: { marginTop: 15, fontSize: 16, color: '#666', fontWeight: '500' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
  resumenCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, marginBottom: 15 },
  resumenRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  textoResumen: { fontSize: 16, fontWeight: '600' },
  botonesPresupuesto: { flexDirection: 'row' },
  botonAjuste: { backgroundColor: '#007AFF', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, marginLeft: 8 },
  botonDeshabilitado: { backgroundColor: '#ccc' },
  textoBoton: { color: '#fff', fontWeight: 'bold' },
  totalesContainer: { marginBottom: 10, gap: 2 },
  totalTexto: { fontSize: 14, color: '#333' },
  porcentajeTexto: { fontSize: 14, fontWeight: 'bold', marginTop: 5, marginBottom: 5 },
  barraFondo: { height: 12, backgroundColor: '#e0e0e0', borderRadius: 6, overflow: 'hidden', marginBottom: 5 },
  barraProgreso: { height: '100%', borderRadius: 6 },
  excedenteTexto: { color: '#dc3545', fontWeight: 'bold', fontSize: 14, marginBottom: 5 },
  mayorGastoTexto: { fontSize: 14, fontStyle: 'italic', color: '#555', marginTop: 5 },
  filtrosContainer: { marginBottom: 10, maxHeight: 40 },
  filtroBoton: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e0e0e0', marginRight: 10 },
  filtroBotonActivo: { backgroundColor: '#007AFF' },
  filtroTexto: { color: '#333', fontWeight: '500' },
  filtroTextoActivo: { color: '#fff' },
  switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 10, borderRadius: 10, marginBottom: 15 },
  switchLabel: { fontSize: 16, fontWeight: '500' },
  listaContainer: { flex: 1 },
  emptyContainer: { padding: 30, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: '#666', fontStyle: 'italic', textAlign: 'center' },
  gastoCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  gastoHeader: { flexDirection: 'row', marginBottom: 10 },
  gastoIndex: { fontSize: 16, fontWeight: 'bold', color: '#666', marginRight: 10, marginTop: 2 },
  gastoInfo: { flex: 1 },
  gastoDescripcion: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  gastoDetalles: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  gastoCategoria: { fontSize: 12, fontWeight: 'bold' },
  gastoMonto: { fontSize: 14, fontWeight: '600' },
  gastoEstado: { fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5, overflow: 'hidden' },
  estadoPagado: { backgroundColor: '#d4edda', color: '#155724' },
  estadoPendiente: { backgroundColor: '#fff3cd', color: '#856404' },
  accionesContainer: { flexDirection: 'row', gap: 10, marginTop: 5 },
  botonAccion: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1 },
  botonAlternar: { borderColor: '#007AFF', backgroundColor: '#fff' },
  botonEliminar: { borderColor: '#dc3545', backgroundColor: '#fff' },
  botonAccionTexto: { color: '#007AFF', fontWeight: '600' },
  botonEliminarTexto: { color: '#dc3545', fontWeight: '600' },
  undoBanner: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#333', borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  undoTexto: { color: '#fff', fontSize: 14, flex: 1, marginRight: 10 },
  undoBoton: { paddingVertical: 5, paddingHorizontal: 10 },
  undoBotonTexto: { color: '#81b0ff', fontWeight: 'bold', fontSize: 14 },
});