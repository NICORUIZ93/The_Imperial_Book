enum EstadoPedido {
  creado,
  asignado,
  enRuta,
  entregado,
  incidencia;

  String get wireValue => switch (this) {
    creado => 'CREADO',
    asignado => 'ASIGNADO',
    enRuta => 'EN_RUTA',
    entregado => 'ENTREGADO',
    incidencia => 'INCIDENCIA',
  };

  String get label => switch (this) {
    creado => 'Creado',
    asignado => 'Asignado',
    enRuta => 'En ruta',
    entregado => 'Entregado',
    incidencia => 'Incidencia',
  };

  List<EstadoPedido> get siguientes => switch (this) {
    asignado => [enRuta],
    enRuta => [entregado, incidencia],
    incidencia => [enRuta],
    creado || entregado => [],
  };

  static EstadoPedido fromWireValue(String value) => switch (value) {
    'CREADO' => creado,
    'ASIGNADO' => asignado,
    'EN_RUTA' => enRuta,
    'ENTREGADO' => entregado,
    'INCIDENCIA' => incidencia,
    _ => throw FormatException('Estado de pedido desconocido: $value'),
  };
}

class Pedido {
  const Pedido({
    required this.id,
    required this.cliente,
    required this.direccion,
    required this.valor,
    required this.estado,
    this.conductorId,
    this.conductor,
  });

  final int id;
  final String cliente;
  final String direccion;
  final int valor;
  final EstadoPedido estado;
  final int? conductorId;
  final String? conductor;

  factory Pedido.fromJson(Map<String, dynamic> json) => Pedido(
    id: json['id'] as int,
    cliente: json['cliente'] as String,
    direccion: json['direccion'] as String,
    valor: json['valor'] as int,
    estado: EstadoPedido.fromWireValue(json['estado'] as String),
    conductorId: json['conductorId'] as int?,
    conductor: json['conductor'] as String?,
  );

  Map<String, Object?> toJson() => {
    'id': id,
    'cliente': cliente,
    'direccion': direccion,
    'valor': valor,
    'estado': estado.wireValue,
    'conductorId': conductorId,
    'conductor': conductor,
  };

  Pedido conEstado(EstadoPedido nuevoEstado) => Pedido(
    id: id,
    cliente: cliente,
    direccion: direccion,
    valor: valor,
    estado: nuevoEstado,
    conductorId: conductorId,
    conductor: conductor,
  );
}
