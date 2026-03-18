export function sumarUnDia(fecha: string): Date {
  const nuevaFecha = new Date(fecha); // Copia para no mutar la original
  nuevaFecha.setDate(nuevaFecha.getDate() + 1);
  return nuevaFecha;
}
