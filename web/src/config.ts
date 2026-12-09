/**
 * URL base de la API, tomada de VITE_API_URL.
 * - Desarrollo: "/backend" usa el proxy de Vite (ver vite.config.ts).
 * - Producción / Docker: URL completa de la API, por ejemplo https://api.ejemplo.com
 *   (requiere que la API permita el origen del cliente en CORS_ORIGINS).
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
