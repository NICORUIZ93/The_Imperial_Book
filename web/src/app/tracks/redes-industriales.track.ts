import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const REDES_INDUSTRIALES_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0e7490',
    'Módulo 0 de orientación y diagnóstico sobre TCP/IP, puertos y tramas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver procedimiento paso a paso de Orientación'],
    ['¿Qué límite físico o normativo rige Orientación?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Pirámide de automatización y determinismo en tiempo real', 'Determinismo', 'Fundamentos', '1,5 h', '#0e7490',
    'Por qué Ethernet estándar no garantiza latencia acotada frente a buses cíclicos industriales.',
    ['Pirámide de automatización y determinismo en tiempo real'],
    ['Resolver procedimiento paso a paso de Determinismo'],
    ['¿Qué límite físico o normativo rige Determinismo?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Determinismo verificados.'
  ),
  m(2, 'Capa física RS-485 diferencial y protocolo Modbus RTU', 'Modbus RTU', 'Aplicación', '2,5 h', '#0e7490',
    'Par trenzado diferencial, terminación de 120 Ω, registros Coils/Holding Registers y cálculo CRC-16.',
    ['Capa física RS-485 diferencial y protocolo Modbus RTU'],
    ['Resolver procedimiento paso a paso de Modbus RTU'],
    ['¿Qué límite físico o normativo rige Modbus RTU?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Modbus RTU verificados.'
  ),
  m(3, 'Modbus TCP: encapsulación Ethernet y mapeo de registros', 'Modbus TCP', 'Aplicación', '2 h', '#0e7490',
    'Puerto 502, MBAP Header, *endianness* (Big/Little Endian en floats de 32 bits) y diagnóstico.',
    ['Modbus TCP: encapsulación Ethernet y mapeo de registros'],
    ['Resolver procedimiento paso a paso de Modbus TCP'],
    ['¿Qué límite físico o normativo rige Modbus TCP?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Modbus TCP verificados.'
  ),
  m(4, 'Bus CAN y CANopen en maquinaria móvil y robótica', 'CAN / CANopen', 'Integración', '2 h', '#0e7490',
    'Arbitraje no destructivo por ID, tramas PDO/SDO y robustez en entornos ruidosos.',
    ['Bus CAN y CANopen en maquinaria móvil y robótica'],
    ['Resolver procedimiento paso a paso de CAN / CANopen'],
    ['¿Qué límite físico o normativo rige CAN / CANopen?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de CAN / CANopen verificados.'
  ),
  m(5, 'Ethernet Industrial en tiempo real: Profinet y EtherCAT', 'Profinet/EtherCAT', 'Integración', '2,5 h', '#0e7490',
    'Procesamiento al vuelo en EtherCAT, clases RT/IRT en Profinet y topologías anillo.',
    ['Ethernet Industrial en tiempo real: Profinet y EtherCAT'],
    ['Resolver procedimiento paso a paso de Profinet/EtherCAT'],
    ['¿Qué límite físico o normativo rige Profinet/EtherCAT?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Profinet/EtherCAT verificados.'
  ),
  m(6, 'OPC-UA: modelado semántico de datos y seguridad OT', 'OPC-UA', 'Experto', '2 h', '#0e7490',
    'Espacio de direcciones orientado a objetos, certificados X.509 y puente hacia la nube.',
    ['OPC-UA: modelado semántico de datos y seguridad OT'],
    ['Resolver procedimiento paso a paso de OPC-UA'],
    ['¿Qué límite físico o normativo rige OPC-UA?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de OPC-UA verificados.'
  ),
  m(7, 'Segmentación OT/IT y diagnóstico de tráfico industrial', 'Seguridad OT', 'Experto', '2 h', '#0e7490',
    'Aislamiento de celdas PLC (Purdue Model), DMZ industrial y captura de paquetes.',
    ['Segmentación OT/IT y diagnóstico de tráfico industrial'],
    ['Resolver procedimiento paso a paso de Seguridad OT'],
    ['¿Qué límite físico o normativo rige Seguridad OT?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Seguridad OT verificados.'
  ),
];
