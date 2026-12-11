import 'package:farologistica360/models/pedido.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('matches the server order-state transition graph', () {
    expect(EstadoPedido.asignado.siguientes, [EstadoPedido.enRuta]);
    expect(EstadoPedido.enRuta.siguientes, [
      EstadoPedido.entregado,
      EstadoPedido.incidencia,
    ]);
    expect(EstadoPedido.incidencia.siguientes, [EstadoPedido.enRuta]);
    expect(EstadoPedido.creado.siguientes, isEmpty);
    expect(EstadoPedido.entregado.siguientes, isEmpty);
  });

  test('round-trips the API order representation', () {
    final order = Pedido.fromJson({
      'id': 42,
      'cliente': 'Ana',
      'direccion': 'Calle 1',
      'valor': 10000,
      'estado': 'EN_RUTA',
      'conductorId': 1,
      'conductor': 'Conductor local',
    });

    expect(Pedido.fromJson(order.toJson()).estado, EstadoPedido.enRuta);
    expect(order.conductorId, 1);
  });
}
