
export interface Career {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  enrollmentDates: string;
  imageKey: string;
}

export const careers: Career[] = [
  {
    id: 'informatica',
    name: 'Informática',
    description: 'Formación en desarrollo de software, redes y sistemas de información.',
    longDescription: 'El egresado en Informática de la UPTJAA posee una sólida formación técnica y ética para el diseño, implementación y gestión de soluciones tecnológicas avanzadas. Aprenderás programación, bases de datos, redes de computadoras y seguridad informática para enfrentar los retos del mundo digital actual.',
    enrollmentDates: 'Del 15 al 30 de Septiembre, 2024',
    imageKey: 'informatica'
  },
  {
    id: 'contaduria',
    name: 'Contaduría',
    description: 'Gestión financiera, contable y auditoría para organizaciones.',
    longDescription: 'Nuestra carrera de Contaduría Pública prepara profesionales capaces de manejar la información financiera de manera transparente y eficiente. Estudiarás contabilidad de costos, auditoría, impuestos y gestión administrativa bajo los estándares internacionales.',
    enrollmentDates: 'Del 18 al 25 de Septiembre, 2024',
    imageKey: 'contaduria'
  },
  {
    id: 'turismo',
    name: 'Turismo',
    description: 'Desarrollo sustentable de la actividad turística y hotelera.',
    longDescription: 'El Programa Nacional de Formación en Turismo busca potenciar el desarrollo económico y cultural del país. Te formarás en gestión hotelera, planificación de rutas turísticas, gastronomía y atención al cliente con un enfoque en la preservación del patrimonio.',
    enrollmentDates: 'Del 20 al 28 de Septiembre, 2024',
    imageKey: 'turismo'
  },
  {
    id: 'administracion',
    name: 'Administración',
    description: 'Liderazgo y gestión estratégica de recursos organizacionales.',
    longDescription: 'La carrera de Administración forma líderes con visión global. Desarrollarás habilidades en planeación estratégica, marketing, recursos humanos y finanzas corporativas, preparándote para dirigir con éxito cualquier tipo de organización.',
    enrollmentDates: 'Del 16 al 22 de Septiembre, 2024',
    imageKey: 'administracion'
  },
  {
    id: 'ingenieria-industrial',
    name: 'Ingeniería Industrial',
    description: 'Optimización de procesos productivos y sistemas industriales.',
    longDescription: 'Como Ingeniero Industrial de la UPTJAA, serás un experto en la optimización de procesos. Estudiarás gestión de calidad, seguridad industrial, logística y cadena de suministro para mejorar la productividad y competitividad de la industria nacional.',
    enrollmentDates: 'Del 22 al 30 de Septiembre, 2024',
    imageKey: 'ingenieria-industrial'
  }
];
