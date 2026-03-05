
/**
 * Lista de cédulas autorizadas para acceder al panel de administración.
 * Al registrarse con estas cédulas, el sistema les otorga el rol de admin en Firestore.
 * 31964109 está marcado como Administrador Superior del sistema (Jose Fermin).
 */
export const ADMIN_CEDULAS = [
  "31964109", // Jose Fermin - Administrador Superior
  "27123456", // Danni Lissett Fermin Lopres - Administrador
  "23125142", // Administrador Adicional
  "12345678", 
  "26262626"
];

export function isUserAdmin(cedula: string | null): boolean {
  if (!cedula) return false;
  const cleanCedula = cedula.includes('-') ? cedula.split('-')[1] : cedula;
  return ADMIN_CEDULAS.includes(cleanCedula);
}
