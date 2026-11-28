import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, Text, StyleSheet, Pressable, ScrollView, Switch, 
  ActivityIndicator, TextInput 
} from 'react-native';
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
  
  const [cargando, setCargando] = useState<boolean>(true);
  const [gastoEliminado, setGastoEliminado] = useState<{ gasto: Gasto, index: number } | null>(null);

  // --- ESTADOS DEL FORMULARIO ---
  const [nuevaDesc, setNuevaDesc] = useState<string>('');
  const [nuevoMonto, setNuevoMonto] = useState<string>('');
  const [nuevaCat, setNuevaCat] = useState<Categoria>('comida');
  
  // Para saber si el usuario ya interactuó con el campo y mostrar errores
  const [descTouched, setDescTouched] = useState<boolean>(false);
  const [montoTouched, setMontoTouched] = useState<boolean>(false);

  // --- EFECTOS ---
  useEffect(() => {
    const timer = setTimeout(() => setCargando(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!gastoEliminado) return;
    const timer = setTimeout(() => setGastoEliminado(null), 5000);
    return () => clearTimeout(timer);
  }, [gastoEliminado]);

  // --- ACCIONES ---
  const disminuirPresupuesto = () => setPresupuesto((prev) => (prev - 100 < 500 ? 500 : prev - 100));
  const aumentarPresupuesto = () => setPresupuesto((prev) => (prev + 100 > 5000 ? 5000 : prev + 100));

  const alternarPagado = (id: string) => {
    setGastos((prevGastos) =>
      prevGastos.map((gasto) => gasto.id === id ? { ...gasto, pagado: !gasto.pagado } : gasto)
    );
  };

  const eliminarGasto = (id: string) => {
    const indexOriginal = gastos.findIndex(g => g.id === id);
    if (indexOriginal === -1) return;
    setGastoEliminado({ gasto: gastos[indexOriginal], index: indexOriginal });
    setGastos((prevGastos) => prevGastos.filter((gasto) => gasto.id !== id));
  };

  const deshacerEliminacion = () => {
    if (!gastoEliminado) return;
    setGastos((prevGastos) => {
      const nuevoArreglo = [...prevGastos];
      nuevoArreglo.splice(gastoEliminado.index, 0, gastoEliminado.gasto);
      return nuevoArreglo;
    });
    setGastoEliminado(null);
  };

  // --- VALIDACIONES DEL FORMULARIO ---
  
  // Evaluar los errores en tiempo real
  const errorDesc = useMemo(() => {
    const descTrimmed = nuevaDesc.trim();
    if (descTrimmed.length < 3) return 'La descripción debe tener al menos 3 caracteres.';
    
    // Validar duplicados sin importar mayúsculas/minúsculas
    const existeDuplicado = gastos.some(g => 
      g.categoria === nuevaCat && 
      g.descripcion.toLowerCase() === descTrimmed.toLowerCase()
    );
    if (existeDuplicado) return 'Ya existe un gasto con esta descripción en esta categoría.';
    
    return '';
  }, [nuevaDesc, nuevaCat, gastos]);

  const errorMonto = useMemo(() => {
    // Validar que sea un número válido
    if (nuevoMonto === '' || isNaN(Number(nuevoMonto))) return 'El monto debe ser un número.';
    
    const num = Number(nuevoMonto);
    if (num <= 0) return 'El monto debe ser mayor a 0.';
    
    // Validar máximo 2 decimales
    if (nuevoMonto.includes('.')) {
      const decimales = nuevoMonto.split('.')[1];
      if (decimales && decimales.length > 2) return 'El monto solo puede tener máximo 2 decimales.';
    }
    
    return '';
  }, [nuevoMonto]);

  // El botón se deshabilita si hay errores o si los campos están vacíos
  const formInvalido = errorDesc !== '' || errorMonto !== '' || nuevaDesc === '' || nuevoMonto === '';

  const agregarGasto = () => {
    if (formInvalido) return;

    const nuevoGasto: Gasto = {
      // Generar un ID único usando la fecha actual y un número aleatorio
      id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      descripcion: nuevaDesc.trim(),
      categoria: nuevaCat,
      monto: Number(nuevoMonto),
      pagado: false, // Se agrega como pendiente
    };

    // Agregar al inicio de la lista
    setGastos(prev => [nuevoGasto, ...prev]);

    // Lógica del filtro: Si el filtro actual ocultaría el gasto, cambiamos a 'todas'
    if (filtroCategoria !== 'todas' && filtroCategoria !== nuevaCat) {
      setFiltroCategoria('todas');
    }

    // Limpiar formulario
    setNuevaDesc('');
    setNuevoMonto('');
    setNuevaCat('comida');
    setDescTouched(false);
    setMontoTouched(false);
  };

  // --- CÁLCULOS USEMEMO ---
  const gastosFiltrados = useMemo(() => {
    return gastos.filter((gasto) => {
      const coincideCategoria = filtroCategoria === 'todas' || gasto.categoria === filtroCategoria;
      const coincideEstado = !soloPendientes || !gasto.pagado;
      return coincideCategoria && coincideEstado;
    });
  }, [gastos, filtroCategoria, soloPendientes]);

  const totalVisible = useMemo(() => gastosFiltrados.reduce((acc, g) => acc + g.monto, 0), [gastosFiltrados]);

  const { totalGastado, totalPendiente } = useMemo(() => {
    let gastado = 0; let pendiente = 0;
    gastos.forEach(g => { gastado += g.monto; if (!g.pagado) pendiente += g.monto; });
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
      if (monto > mayorMonto) { mayorMonto = monto; mayorCategoria = cat; }
    });
    return { categoria: mayorCategoria, monto: mayorMonto === -1 ? 0 : mayorMonto };
  }, [gastos]);

  const obtenerMensajeVacio = () => {
    if (filtroCategoria === 'todas') return soloPendientes ? 'No hay gastos pendientes' : 'No hay gastos registrados';
    return soloPendientes ? `No hay gastos de ${filtroCategoria} pendientes` : `No hay gastos de ${filtroCategoria}`;
  };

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
      <Text style={styles.title}>Mis gastos</Text>
      
      <ScrollView style={styles.mainScroll}>
        {/* RESUMEN */}
        <View style={styles.resumenCard}>
          <View style={styles.resumenRow}>
            <Text style={styles.textoResumen}>Presupuesto: ${presupuesto.toFixed(2)}</Text>
            <View style={styles.botonesPresupuesto}>
              <Pressable style={[styles.botonAjuste, presupuesto <= 500 && styles.botonDeshabilitado]} onPress={disminuirPresupuesto} disabled={presupuesto <= 500}>
                <Text style={styles.textoBoton}>−100</Text>
              </Pressable>
              <Pressable style={[styles.botonAjuste, presupuesto >= 5000 && styles.botonDeshabilitado]} onPress={aumentarPresupuesto} disabled={presupuesto >= 5000}>
                <Text style={styles.textoBoton}>+100</Text>
              </Pressable>
            </View>
          </View>
          <Text style={styles.totalTexto}>Total: ${totalGastado.toFixed(2)} | Pendiente: ${totalPendiente.toFixed(2)} | Visible: ${totalVisible.toFixed(2)}</Text>
          <Text style={styles.porcentajeTexto}>Presupuesto usado: {porcentajeUsado.toFixed(1)}%</Text>
          <View style={styles.barraFondo}>
            <View style={[styles.barraProgreso, { width: `${Math.min(porcentajeUsado, 100)}%`, backgroundColor: colorBarra }]} />
          </View>
          {excedente > 0 && <Text style={styles.excedenteTexto}>Excedió el presupuesto por ${excedente.toFixed(2)}</Text>}
          <Text style={styles.mayorGastoTexto}>Mayor gasto: {categoriaMayorGasto.categoria} (${categoriaMayorGasto.monto.toFixed(2)})</Text>
        </View>

        {/* FORMULARIO DE AGREGAR GASTO */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Agregar nuevo gasto</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Descripción (ej. Almuerzo)"
            value={nuevaDesc}
            onChangeText={(txt) => { setNuevaDesc(txt); setDescTouched(true); }}
            onBlur={() => setDescTouched(true)}
          />
          {descTouched && errorDesc !== '' && <Text style={styles.errorText}>{errorDesc}</Text>}

          <TextInput
            style={styles.input}
            placeholder="Monto (ej. 150.50)"
            value={nuevoMonto}
            onChangeText={(txt) => { setNuevoMonto(txt); setMontoTouched(true); }}
            onBlur={() => setMontoTouched(true)}
            keyboardType="numeric"
          />
          {montoTouched && errorMonto !== '' && <Text style={styles.errorText}>{errorMonto}</Text>}

          <Text style={styles.label}>Categoría:</Text>
          <View style={styles.categoriasForm}>
            {ORDEN_CATEGORIAS.map(cat => (
              <Pressable
                key={cat}
                style={[styles.catBoton, nuevaCat === cat && { backgroundColor: COLORES_CATEGORIA[cat] }]}
                onPress={() => setNuevaCat(cat)}
              >
                <Text style={[styles.catTexto, nuevaCat === cat && { color: '#fff' }]}>{cat}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable 
            style={[styles.botonAgregar, formInvalido && styles.botonAgregarDeshabilitado]} 
            onPress={agregarGasto}
            disabled={formInvalido}
          >
            <Text style={styles.botonAgregarTexto}>Agregar gasto</Text>
          </Pressable>
        </View>

        {/* FILTROS */}
        <View style={styles.filtrosContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {FILTROS.map((filtro) => {
              const isActive = filtroCategoria === filtro.value;
              return (
                <Pressable key={filtro.value} style={[styles.filtroBoton, isActive && styles.filtroBotonActivo]} onPress={() => setFiltroCategoria(filtro.value)}>
                  <Text style={[styles.filtroTexto, isActive && styles.filtroTextoActivo]}>{filtro.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Solo pendientes</Text>
          <Switch value={soloPendientes} onValueChange={setSoloPendientes} />
        </View>

        {/* LISTA */}
        {gastosFiltrados.length === 0 ? (
          <View style={styles.emptyContainer}><Text style={styles.emptyText}>{obtenerMensajeVacio()}</Text></View>
        ) : (
          gastosFiltrados.map((gasto, index) => (
            <View key={gasto.id} style={styles.gastoCard}>
              <View style={styles.gastoHeader}>
                <Text style={styles.gastoIndex}>{index + 1}.</Text>
                <View style={styles.gastoInfo}>
                  <Text style={styles.gastoDescripcion}>{gasto.descripcion}</Text>
                  <Text style={[styles.gastoCategoria, { color: COLORES_CATEGORIA[gasto.categoria] }]}>{gasto.categoria.toUpperCase()}</Text>
                  <Text style={styles.gastoMonto}>${gasto.monto.toFixed(2)}</Text>
                  <Text style={[styles.gastoEstado, gasto.pagado ? styles.estadoPagado : styles.estadoPendiente]}>{gasto.pagado ? 'Pagado' : 'Pendiente'}</Text>
                </View>
              </View>
              <View style={styles.accionesContainer}>
                <Pressable style={[styles.botonAccion, styles.botonAlternar]} onPress={() => alternarPagado(gasto.id)}>
                  <Text style={styles.botonAccionTexto}>{gasto.pagado ? 'Marcar como pendiente' : 'Marcar como pagado'}</Text>
                </Pressable>
                <Pressable style={[styles.botonAccion, styles.botonEliminar]} onPress={() => eliminarGasto(gasto.id)}>
                  <Text style={styles.botonEliminarTexto}>Eliminar</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
        <View style={{ height: 80 }} /> {/* Espacio para que el banner de deshacer no tape el último gasto */}
      </ScrollView>

      {/* BANNER DESHACER */}
      {gastoEliminado && (
        <View style={styles.undoBanner}>
          <Text style={styles.undoTexto} numberOfLines={1}>Se eliminó «{gastoEliminado.gasto.descripcion}».</Text>
          <Pressable onPress={deshacerEliminacion} style={styles.undoBoton}>
            <Text style={styles.undoBotonTexto}>Deshacer</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 50 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  cargandoTexto: { marginTop: 15, fontSize: 16, color: '#666', fontWeight: '500' },
  mainScroll: { paddingHorizontal: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, paddingHorizontal: 20 },
  resumenCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 3, marginBottom: 15 },
  resumenRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  textoResumen: { fontSize: 16, fontWeight: '600' },
  botonesPresupuesto: { flexDirection: 'row' },
  botonAjuste: { backgroundColor: '#007AFF', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, marginLeft: 8 },
  botonDeshabilitado: { backgroundColor: '#ccc' },
  textoBoton: { color: '#fff', fontWeight: 'bold' },
  totalTexto: { fontSize: 13, color: '#333', marginBottom: 5 },
  porcentajeTexto: { fontSize: 14, fontWeight: 'bold', marginTop: 5, marginBottom: 5 },
  barraFondo: { height: 12, backgroundColor: '#e0e0e0', borderRadius: 6, overflow: 'hidden', marginBottom: 5 },
  barraProgreso: { height: '100%', borderRadius: 6 },
  excedenteTexto: { color: '#dc3545', fontWeight: 'bold', fontSize: 14, marginBottom: 5 },
  mayorGastoTexto: { fontSize: 13, fontStyle: 'italic', color: '#555', marginTop: 5 },
  // Formulario
  formCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  formTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 5, backgroundColor: '#fafafa' },
  errorText: { color: '#dc3545', fontSize: 12, marginBottom: 8, fontWeight: '500' },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 5, marginTop: 5 },
  categoriasForm: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 15 },
  catBoton: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 15, backgroundColor: '#eee' },
  catTexto: { fontSize: 12, fontWeight: '600', color: '#333', textTransform: 'capitalize' },
  botonAgregar: { backgroundColor: '#28a745', padding: 12, borderRadius: 8, alignItems: 'center' },
  botonAgregarDeshabilitado: { backgroundColor: '#a0c9a8' },
  botonAgregarTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  // Filtros y lista
  filtrosContainer: { marginBottom: 10, maxHeight: 40 },
  filtroBoton: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e0e0e0', marginRight: 10 },
  filtroBotonActivo: { backgroundColor: '#007AFF' },
  filtroTexto: { color: '#333', fontWeight: '500' },
  filtroTextoActivo: { color: '#fff' },
  switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 10, borderRadius: 10, marginBottom: 15 },
  switchLabel: { fontSize: 16, fontWeight: '500' },
  emptyContainer: { padding: 30, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#666', fontStyle: 'italic' },
  gastoCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  gastoHeader: { flexDirection: 'row', marginBottom: 10 },
  gastoIndex: { fontSize: 16, fontWeight: 'bold', color: '#666', marginRight: 10 },
  gastoInfo: { flex: 1 },
  gastoDescripcion: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  gastoCategoria: { fontSize: 12, fontWeight: 'bold', marginBottom: 2 },
  gastoMonto: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  gastoEstado: { fontSize: 12, fontWeight: 'bold', alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  estadoPagado: { backgroundColor: '#d4edda', color: '#155724' },
  estadoPendiente: { backgroundColor: '#fff3cd', color: '#856404' },
  accionesContainer: { flexDirection: 'row', gap: 10 },
  botonAccion: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1 },
  botonAlternar: { borderColor: '#007AFF', backgroundColor: '#fff' },
  botonEliminar: { borderColor: '#dc3545', backgroundColor: '#fff' },
  botonAccionTexto: { color: '#007AFF', fontWeight: '600' },
  botonEliminarTexto: { color: '#dc3545', fontWeight: '600' },
  undoBanner: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#333', borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, elevation: 5 },
  undoTexto: { color: '#fff', fontSize: 14, flex: 1, marginRight: 10 },
  undoBoton: { paddingVertical: 5, paddingHorizontal: 10 },
  undoBotonTexto: { color: '#81b0ff', fontWeight: 'bold', fontSize: 14 },
});