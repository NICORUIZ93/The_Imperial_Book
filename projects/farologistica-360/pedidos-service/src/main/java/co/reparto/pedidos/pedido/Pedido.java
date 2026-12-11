package co.reparto.pedidos.pedido;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "pedidos")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cliente_id", nullable = false)
    private String clienteId;

    @Column(nullable = false)
    private String cliente;

    @Column(nullable = false)
    private String direccion;

    @Column(nullable = false)
    private long valor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoPedido estado = EstadoPedido.CREADO;

    private Long conductorId;

    private String conductor;

    @Version
    private long version;

    protected Pedido() {
    }

    public Pedido(String clienteId, String cliente, String direccion, long valor) {
        this.clienteId = clienteId;
        this.cliente = cliente;
        this.direccion = direccion;
        this.valor = valor;
    }

    public Long getId() {
        return id;
    }

    public String getClienteId() {
        return clienteId;
    }

    public String getCliente() {
        return cliente;
    }

    public String getDireccion() {
        return direccion;
    }

    public long getValor() {
        return valor;
    }

    public EstadoPedido getEstado() {
        return estado;
    }

    public Long getConductorId() {
        return conductorId;
    }

    public String getConductor() {
        return conductor;
    }

    public void asignar(long idConductor, String nombreConductor) {
        if (estado != EstadoPedido.CREADO) {
            throw new TransicionPedidoInvalidaException(estado, EstadoPedido.ASIGNADO);
        }
        this.conductorId = idConductor;
        this.conductor = nombreConductor;
        this.estado = EstadoPedido.ASIGNADO;
    }

    public void cambiarEstado(EstadoPedido siguiente) {
        if (!estado.permite(siguiente)) {
            throw new TransicionPedidoInvalidaException(estado, siguiente);
        }
        this.estado = siguiente;
    }
}
