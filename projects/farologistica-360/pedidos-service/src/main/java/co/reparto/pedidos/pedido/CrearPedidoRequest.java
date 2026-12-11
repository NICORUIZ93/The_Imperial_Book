package co.reparto.pedidos.pedido;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record CrearPedidoRequest(
        @NotBlank String cliente,
        @NotBlank String direccion,
        @Positive long valor) {
}
