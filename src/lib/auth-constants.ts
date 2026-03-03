
/**
 * Lista de cédulas autorizadas para acceder al panel de administración.
 * Solo estas 5 personas tendrán permisos de administrador.
 */
export const ADMIN_CEDULAS = [
  "27123456", // Admin de Prueba (Usar para testeo)
  "12345678", // Admin 2
  "20112233", // Admin 3
  "25445566", // Admin 4
  "28778899"  // Admin 5
];

export function isUserAdmin(cedula: string | null): boolean {
  if (!cedula) return false;
  return ADMIN_CEDULAS.includes(cedula);
}
