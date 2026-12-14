const dinero = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

export const formatoDinero = (valor: number | null | undefined) => dinero.format(valor ?? 0);
