
/**
 * Lista de cédulas autorizadas para acceder al panel de administración.
 * Al registrarse con estas cédulas, el sistema les otorga el rol de admin en Firestore.
 * 31964109 está marcado como Administrador Superior del sistema (Jose Fermin).
 */
export const ADMIN_CEDULAS = [
  "31964109", // Jose Fermin - Administrador Superior
  "12342687", // Administrador Autorizado
  "11903627", // Danni Lissett Fermin Lopres - Administrador
  "27123456", // Administrador Autorizado
  "23125142", // Administrador Adicional
  "12345678", // Administrador de Prueba
  "26262626"  // Administrador de Prueba
];

/**
 * Verifica si una cédula pertenece a la lista de administradores.
 * Maneja formatos con o sin guion (ej: V-31964109 o 31964109).
 */
export function isUserAdmin(cedula: string | null): boolean {
  if (!cedula) return false;
  // Extraer solo los números de la cédula para comparar
  const cleanCedula = cedula.includes('-') ? cedula.split('-')[1] : cedula;
  return ADMIN_CEDULAS.includes(cleanCedula.trim());
}
