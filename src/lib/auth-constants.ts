
/**
 * Lista de cédulas autorizadas para acceder al panel de administración.
 * Solo estas personas tendrán permisos de administrador.
 */
export const ADMIN_CEDULAS = [
  "31964109", // Cédula del Administrador Principal (V-31964109)
  "27123456", // Admin de Respaldo
  "12345678", // Admin 2
  "20112233", // Admin 3
  "25445566", // Admin 4
  "28778899"  // Admin 5
];

export function isUserAdmin(cedula: string | null): boolean {
  if (!cedula) return false;
  // Limpiamos la cadena de prefijos como 'V-' o 'E-' para la comparación
  const cleanCedula = cedula.includes('-') ? cedula.split('-')[1] : cedula;
  return ADMIN_CEDULAS.includes(cleanCedula);
}
