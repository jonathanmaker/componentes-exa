/**
 * Servicio HTTP con Axios (Contenidos avanzados del encargo: HTTP con axios)
 * Consulta en tiempo real la API pública de Mindicador Chile (https://mindicador.cl/api/dolar)
 * para mostrar la conversión real CLP -> USD de los productos y del carrito de compras.
 */
import axios from 'axios';

const clienteHttp = axios.create({
  baseURL: 'https://mindicador.cl/api',
  timeout: 8000
});

/**
 * Obtiene el valor vigente del Dólar Observado en pesos chilenos (CLP).
 * @returns {Promise<{ valor: number, fecha: string, fuente: string }>}
 */
export async function obtenerIndicadorDolar() {
  const respuesta = await clienteHttp.get('/dolar');
  const serie = respuesta.data?.serie?.[0];

  if (!serie || typeof serie.valor !== 'number') {
    throw new Error('Formato inesperado en respuesta de mindicador.cl');
  }

  return {
    valor: serie.valor,
    fecha: serie.fecha,
    fuente: 'mindicador.cl (vía Axios HTTP)'
  };
}
