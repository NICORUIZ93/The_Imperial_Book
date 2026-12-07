import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const REDES_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0e7490',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Capas TCP/IP, Direccionamiento IP y Subredes CIDR', 'IP y CIDR', 'Fundamentos', '2 h', '#0e7490',
    'Encapsulación por capas, direcciones privadas RFC 1918 y máscaras `/24`, `/16`.',
    ['Capas TCP/IP, Direccionamiento IP y Subredes CIDR'],
    ['Resolver ejemplo paso a paso de IP y CIDR', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de IP y CIDR?'],
    ['Cuaderno'],
    'Ejercicios de IP y CIDR verificados.'
  ),
  m(2, 'TCP vs UDP y ciclo de vida de sockets', 'TCP vs UDP', 'Aplicación', '2 h', '#0e7490',
    'Three-way handshake (`SYN`, `SYN-ACK`, `ACK`), retransmisiones, estados `LISTEN` y `TIME_WAIT`.',
    ['TCP vs UDP y ciclo de vida de sockets'],
    ['Resolver ejemplo paso a paso de TCP vs UDP', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de TCP vs UDP?'],
    ['Cuaderno'],
    'Ejercicios de TCP vs UDP verificados.'
  ),
  m(3, 'DNS: Resolución de nombres y registros clave', 'DNS', 'Aplicación', '1,5 h', '#0e7490',
    'Registros `A`, `AAAA`, `CNAME`, `MX`, `TXT`, caché TTL y diagnóstico con `dig`.',
    ['DNS: Resolución de nombres y registros clave'],
    ['Resolver ejemplo paso a paso de DNS', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de DNS?'],
    ['Cuaderno'],
    'Ejercicios de DNS verificados.'
  ),
  m(4, 'HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)', 'HTTP y TLS', 'Integración', '2 h', '#0e7490',
    'Métodos idempotentes, cabeceras, certificados X.509, cifrado asimétrico inicial y clave de sesión simétrica.',
    ['HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)'],
    ['Resolver ejemplo paso a paso de HTTP y TLS', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de HTTP y TLS?'],
    ['Cuaderno'],
    'Ejercicios de HTTP y TLS verificados.'
  ),
  m(5, 'NAT, Firewalls, Proxies Inversos y Diagnóstico', 'NAT y Proxies', 'Integración', '1,5 h', '#0e7490',
    'Diferencia entre proxy directo e inverso (Nginx), balanceo L4 vs L7 y flujo de diagnóstico por capas.',
    ['NAT, Firewalls, Proxies Inversos y Diagnóstico'],
    ['Resolver ejemplo paso a paso de NAT y Proxies', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de NAT y Proxies?'],
    ['Cuaderno'],
    'Ejercicios de NAT y Proxies verificados.'
  ),
];
