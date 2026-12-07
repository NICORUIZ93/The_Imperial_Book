import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const SCADA_HMI_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#6d28d9',
    'Módulo 0 de orientación y diagnóstico sobre PLCs y redes Modbus/OPC-UA.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver procedimiento paso a paso de Orientación'],
    ['¿Qué límite físico o normativo rige Orientación?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Arquitectura SCADA vs HMI local: tags, drivers y polling', 'Arquitectura SCADA', 'Fundamentos', '2 h', '#6d28d9',
    'Comunicación por excepción vs sondeo cíclico, ancho de banda y redundancia de servidores.',
    ['Arquitectura SCADA vs HMI local: tags, drivers y polling'],
    ['Resolver procedimiento paso a paso de Arquitectura SCADA'],
    ['¿Qué límite físico o normativo rige Arquitectura SCADA?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Arquitectura SCADA verificados.'
  ),
  m(2, 'Diseño HMI de alto rendimiento (Norma ISA-101)', 'HMI ISA-101', 'Aplicación', '2 h', '#6d28d9',
    'Fondo gris neutro, uso reservado de colores brillantes solo para anomalías y jerarquía Nivel 1–4.',
    ['Diseño HMI de alto rendimiento (Norma ISA-101)'],
    ['Resolver procedimiento paso a paso de HMI ISA-101'],
    ['¿Qué límite físico o normativo rige HMI ISA-101?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de HMI ISA-101 verificados.'
  ),
  m(3, 'Gestión de alarmas industriales sin fatiga (Norma ISA-18.2)', 'Alarmas ISA-18.2', 'Aplicación', '2 h', '#6d28d9',
    'Priorización, bandas muertas/retardos para evitar *chattering* y racionalización.',
    ['Gestión de alarmas industriales sin fatiga (Norma ISA-18.2)'],
    ['Resolver procedimiento paso a paso de Alarmas ISA-18.2'],
    ['¿Qué límite físico o normativo rige Alarmas ISA-18.2?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Alarmas ISA-18.2 verificados.'
  ),
  m(4, 'Historiadores de series temporales y trazabilidad de lotes', 'Historiadores', 'Integración', '2 h', '#6d28d9',
    'Compresión por banda muerta (*Swinging Door*), retención y auditoría regulatoria.',
    ['Historiadores de series temporales y trazabilidad de lotes'],
    ['Resolver procedimiento paso a paso de Historiadores'],
    ['¿Qué límite físico o normativo rige Historiadores?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Historiadores verificados.'
  ),
  m(5, 'KPIs de producción: cálculo de OEE (Disponibilidad × Rendimiento × Calidad)', 'OEE y MES', 'Integración', '2 h', '#6d28d9',
    'Identificación de las 6 grandes pérdidas e integración vertical hacia sistemas MES/ERP.',
    ['KPIs de producción: cálculo de OEE (Disponibilidad × Rendimiento × Calidad)'],
    ['Resolver procedimiento paso a paso de OEE y MES'],
    ['¿Qué límite físico o normativo rige OEE y MES?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de OEE y MES verificados.'
  ),
  m(6, 'Proyecto integrador: pantalla SCADA completa con alarmas y OEE', 'Proyecto SCADA', 'Experto', '2,5 h', '#6d28d9',
    'Panel Nivel 1–2 conectado vía OPC-UA/Modbus a simulación de proceso industrial.',
    ['Proyecto integrador: pantalla SCADA completa con alarmas y OEE'],
    ['Resolver procedimiento paso a paso de Proyecto SCADA'],
    ['¿Qué límite físico o normativo rige Proyecto SCADA?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Proyecto SCADA verificados.'
  ),
];
