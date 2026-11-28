export type Categoria = 'comida' | 'transporte' | 'estudio' | 'ocio';

export type Gasto = {
  id: string;
  descripcion: string;
  categoria: Categoria;
  monto: number;
  pagado: boolean;
};

export type FiltroCategoria = Categoria | 'todas';