/**
 * EJERCICIO 1 - COMPONENTE PADRE (Componente de Clase): ListaProductos
 *
 * Cumplimiento estricto de los requisitos del Ejercicio 1 y Contenidos Asociados:
 * 1. Componente de Clase (`extends Component`) que administra `this.state`.
 * 2. Métodos del ciclo de vida implementados:
 *    - `componentDidMount()`: Suscribe en tiempo real a la colección `productos` de Cloud Firestore.
 *    - `componentDidUpdate(prevProps, prevState)`: Detecta cambios en el carrito, sincroniza con el estado global y registra eventos.
 *    - `componentWillUnmount()`: Cancela la suscripción a Firestore para liberar recursos.
 * 3. Implementa `map()` para renderizar dinámicamente cada componente hijo `ProductoItem`.
 * 4. Comunicación Padre -> Hijo pasando datos vía `props` y Comunicación Hijo -> Padre mediante callbacks (`onAgregarAlCarrito`).
 * 5. Actualiza el carrito utilizando explícitamente `this.state` y `this.setState({})`, además de permitir guardar la orden real en Firestore (`pedidos`).
 */
import React, { Component } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import ProductoItem from './ProductoItem';

class ListaProductos extends Component {
  constructor(props) {
    super(props);

    // Inicialización de this.state en el Componente Padre
    this.state = {
      productos: [],
      carrito: props.carritoInicial || [],
      categoriaSeleccionada: 'Todas',
      busqueda: '',
      cargandoProductos: true,
      errorCarga: null,
      guardandoPedido: false,
      mensajePedido: null,
      bitacoraCicloVida: [
        `[${new Date().toLocaleTimeString()}] constructor(): Estado inicial del Padre configurado.`
      ]
    };

    this.unsubscribeProductos = null;

    // Enlace explícito (bind) de manejadores de eventos Hijo -> Padre
    this.handleAgregarAlCarrito = this.handleAgregarAlCarrito.bind(this);
    this.handleCambiarCantidad = this.handleCambiarCantidad.bind(this);
    this.handleEliminarDelCarrito = this.handleEliminarDelCarrito.bind(this);
    this.handleVaciarCarrito = this.handleVaciarCarrito.bind(this);
    this.handleConfirmarPedidoFirestore = this.handleConfirmarPedidoFirestore.bind(this);
  }

  /**
   * Ciclo de Vida 1: componentDidMount
   * Se ejecuta al montar el componente en el DOM; conecta en vivo con Cloud Firestore.
   */
  componentDidMount() {
    this.registrarEventoCicloVida(
      'componentDidMount(): Suscribiendo catálogo en tiempo real desde Firestore...'
    );

    const productosRef = collection(db, 'productos');
    this.unsubscribeProductos = onSnapshot(
      productosRef,
      (snapshot) => {
        const lista = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));

        // Uso explícito de this.setState({})
        this.setState({
          productos: lista,
          cargandoProductos: false,
          errorCarga: null
        });

        this.registrarEventoCicloVida(
          `Firestore Snapshot: ${lista.length} productos recibidos desde la nube.`
        );
      },
      (error) => {
        this.setState({
          cargandoProductos: false,
          errorCarga: 'Error al conectar con Firestore: ' + error.message
        });
      }
    );
  }

  /**
   * Ciclo de Vida 2: componentDidUpdate
   * Detecta actualizaciones en el carrito o props externas y sincroniza el estado superior.
   */
  componentDidUpdate(prevProps, prevState) {
    // Si el carrito cambió desde la vista DetalleProducto (/producto/:id), sincronizamos
    if (prevProps.carritoInicial !== this.props.carritoInicial && this.props.carritoInicial) {
      if (JSON.stringify(this.props.carritoInicial) !== JSON.stringify(this.state.carrito)) {
        this.setState({ carrito: this.props.carritoInicial });
      }
    }

    // Si este componente Padre actualizó this.state.carrito, notificamos al contenedor App
    if (prevState.carrito !== this.state.carrito) {
      const totalUnidades = this.state.carrito.reduce((acc, item) => acc + item.cantidad, 0);
      if (this.props.onActualizarCarritoGlobal) {
        this.props.onActualizarCarritoGlobal(this.state.carrito);
      }
      this.registrarEventoCicloVida(
        `componentDidUpdate(): Carrito actualizado (${totalUnidades} unidades totales).`
      );
    }
  }

  /**
   * Ciclo de Vida 3: componentWillUnmount
   * Limpia la suscripción activa de Firestore cuando el usuario navega a otra vista.
   */
  componentWillUnmount() {
    if (this.unsubscribeProductos) {
      this.unsubscribeProductos();
    }
  }

  registrarEventoCicloVida(mensaje) {
    const marcaTiempo = new Date().toLocaleTimeString();
    this.setState((estadoPrevio) => ({
      bitacoraCicloVida: [
        `[${marcaTiempo}] ${mensaje}`,
        ...estadoPrevio.bitacoraCicloVida.slice(0, 7)
      ]
    }));
  }

  /**
   * Callback de comunicación Hijo -> Padre:
   * Recibe el objeto `producto` desde `ProductoItem` y actualiza el carrito con `this.setState({})`.
   */
  handleAgregarAlCarrito(producto) {
    const carritoActual = [...this.state.carrito];
    const indiceExistente = carritoActual.findIndex((item) => item.id === producto.id);

    if (indiceExistente >= 0) {
      const cantidadActual = carritoActual[indiceExistente].cantidad;
      if (cantidadActual < (producto.stock || 99)) {
        carritoActual[indiceExistente] = {
          ...carritoActual[indiceExistente],
          cantidad: cantidadActual + 1
        };
      }
    } else {
      carritoActual.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: Number(producto.precio || 0),
        imagen: producto.imagen,
        sku: producto.sku,
        stock: producto.stock || 99,
        cantidad: 1
      });
    }

    // Actualización requerida con this.setState({})
    this.setState({
      carrito: carritoActual,
      mensajePedido: null
    });
  }

  handleCambiarCantidad(productoId, delta) {
    const nuevoCarrito = this.state.carrito
      .map((item) => {
        if (item.id !== productoId) return item;
        const nuevaCantidad = item.cantidad + delta;
        if (nuevaCantidad > item.stock) return item;
        return { ...item, cantidad: nuevaCantidad };
      })
      .filter((item) => item.cantidad > 0);

    this.setState({ carrito: nuevoCarrito });
  }

  handleEliminarDelCarrito(productoId) {
    const nuevoCarrito = this.state.carrito.filter((item) => item.id !== productoId);
    this.setState({ carrito: nuevoCarrito });
  }

  handleVaciarCarrito() {
    this.setState({ carrito: [], mensajePedido: null });
  }

  /**
   * Registra el pedido actual del carrito directamente en Cloud Firestore (`pedidos`).
   */
  async handleConfirmarPedidoFirestore() {
    if (this.state.carrito.length === 0) return;

    this.setState({ guardandoPedido: true, mensajePedido: null });
    try {
      const totalCLP = this.state.carrito.reduce(
        (acc, item) => acc + item.precio * item.cantidad,
        0
      );
      const valorDolar = this.props.indicadorDolar?.valor || null;
      const totalUSD = valorDolar ? Number((totalCLP / valorDolar).toFixed(2)) : null;

      const docRef = await addDoc(collection(db, 'pedidos'), {
        items: this.state.carrito.map(({ id, nombre, sku, precio, cantidad }) => ({
          id,
          nombre,
          sku,
          precio,
          cantidad
        })),
        totalUnidades: this.state.carrito.reduce((acc, i) => acc + i.cantidad, 0),
        totalCLP,
        totalUSD,
        clienteEmail: this.props.usuarioActual?.email || 'invitado@iplacex.cl',
        creadoEn: serverTimestamp(),
        fechaTexto: new Date().toLocaleString('es-CL')
      });

      this.setState({
        carrito: [],
        guardandoPedido: false,
        mensajePedido: {
          tipo: 'success',
          texto: `¡Pedido guardado exitosamente en Cloud Firestore! Código de orden: ${docRef.id}`
        }
      });
    } catch (error) {
      this.setState({
        guardandoPedido: false,
        mensajePedido: {
          tipo: 'danger',
          texto: 'No se pudo registrar el pedido en Firestore: ' + error.message
        }
      });
    }
  }

  render() {
    const {
      productos,
      carrito,
      categoriaSeleccionada,
      busqueda,
      cargandoProductos,
      errorCarga,
      guardandoPedido,
      mensajePedido,
      bitacoraCicloVida
    } = this.state;

    const valorDolar = this.props.indicadorDolar?.valor || null;

    // Categorías dinámicas obtenidas de los productos cargados
    const categorias = ['Todas', ...new Set(productos.map((p) => p.categoria).filter(Boolean))];

    // Filtrado por categoría y texto de búsqueda
    const productosFiltrados = productos.filter((p) => {
      const coincideCat =
        categoriaSeleccionada === 'Todas' || p.categoria === categoriaSeleccionada;
      const termino = busqueda.trim().toLowerCase();
      const coincideTexto =
        !termino ||
        p.nombre?.toLowerCase().includes(termino) ||
        p.marca?.toLowerCase().includes(termino) ||
        p.descripcion?.toLowerCase().includes(termino);
      return coincideCat && coincideTexto;
    });

    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    const totalMontoCLP = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const totalMontoUSD = valorDolar ? (totalMontoCLP / valorDolar).toFixed(2) : null;

    return (
      <div className="container py-4">
        {/* Encabezado del Ejercicio 1 */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <span className="badge bg-primary mb-1">EJERCICIO 1 • CATÁLOGO Y CARRITO</span>
            <h2 className="fw-bold mb-0">Lista de Productos y Comunicación de Componentes</h2>
            <p className="text-secondary small mb-0">
              Componente Padre de Clase (<code>ListaProductos</code>) + Componente Hijo Funcional (
              <code>ProductoItem</code>) con <code>map()</code>, <code>props</code>, callbacks y{' '}
              <code>this.setState(&#123;&#125;)</code>.
            </p>
          </div>
          {valorDolar && (
            <div className="badge bg-white text-dark border shadow-sm p-2 px-3">
              <i className="bi bi-globe-americas text-primary me-1"></i>
              Dólar Observado (Axios): <strong>${valorDolar.toLocaleString('es-CL')} CLP</strong>
            </div>
          )}
        </div>

        {/* Barra de búsqueda y filtro por categoría */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3 align-items-center">
              <div className="col-md-6">
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Buscar producto por nombre, marca o característica..."
                    value={busqueda}
                    onChange={(e) => this.setState({ busqueda: e.target.value })}
                  />
                  {busqueda && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => this.setState({ busqueda: '' })}
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex flex-wrap gap-2 justify-content-md-end">
                  {categorias.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => this.setState({ categoriaSeleccionada: cat })}
                      className={`btn btn-sm ${
                        categoriaSeleccionada === cat ? 'btn-primary' : 'btn-outline-primary'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Columna izquierda: Grilla de productos usando map() */}
          <div className="col-lg-8">
            {errorCarga && (
              <div className="alert alert-danger">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {errorCarga}
              </div>
            )}

            {cargandoProductos ? (
              <div className="text-center py-5 bg-white rounded shadow-sm">
                <div className="spinner-border text-primary mb-3" role="status"></div>
                <p className="text-muted mb-0">
                  Cargando catálogo en tiempo real desde Cloud Firestore...
                </p>
              </div>
            ) : productosFiltrados.length === 0 ? (
              <div className="alert alert-info">
                No se encontraron productos que coincidan con el filtro aplicado.
              </div>
            ) : (
              <div className="row g-3">
                {/* Implementación explícita de map() para listar componentes Hijo */}
                {productosFiltrados.map((producto) => {
                  const itemEnCarrito = carrito.find((item) => item.id === producto.id);
                  return (
                    <ProductoItem
                      key={producto.id}
                      producto={producto}
                      cantidadEnCarrito={itemEnCarrito ? itemEnCarrito.cantidad : 0}
                      valorDolar={valorDolar}
                      onAgregarAlCarrito={this.handleAgregarAlCarrito}
                    />
                  );
                })}
              </div>
            )}

            {/* Monitor educativo del Ciclo de Vida del Componente de Clase */}
            <div className="card border-0 shadow-sm mt-4">
              <div className="card-header bg-white fw-semibold small d-flex justify-content-between align-items-center">
                <span>
                  <i className="bi bi-terminal-fill text-primary me-2"></i>
                  Registro de Ciclo de Vida y Eventos (Componente de Clase Padre)
                </span>
                <span className="badge bg-secondary">React.Component</span>
              </div>
              <div className="card-body p-2">
                <div className="lifecycle-console p-3">
                  {bitacoraCicloVida.map((linea, idx) => (
                    <div key={idx} className="mb-1">
                      {linea}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Columna derecha: Carrito de Compras gestionado con this.state y this.setState({}) */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm sticky-top" style={{ top: '5rem' }}>
              <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center py-3">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-cart4 me-2"></i>Carrito de Compras
                </h5>
                <span className="badge bg-light text-primary fs-6">{totalUnidades}</span>
              </div>

              <div className="card-body">
                {mensajePedido && (
                  <div className={`alert alert-${mensajePedido.tipo} small`}>
                    {mensajePedido.texto}
                  </div>
                )}

                {carrito.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <i className="bi bi-bag-x fs-1 d-block mb-2 opacity-50"></i>
                    <p className="mb-1 fw-semibold">Tu carrito está vacío</p>
                    <small>
                      Haz clic en <strong>Agregar</strong> en cualquier producto hijo para actualizar
                      el estado del padre con <code>this.setState(&#123;&#125;)</code>.
                    </small>
                  </div>
                ) : (
                  <>
                    <ul className="list-group list-group-flush mb-3">
                      {carrito.map((item) => (
                        <li
                          key={item.id}
                          className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center gap-2"
                        >
                          <div className="flex-grow-1">
                            <div className="fw-semibold small">{item.nombre}</div>
                            <div className="text-muted small">
                              ${item.precio.toLocaleString('es-CL')} x {item.cantidad} ={' '}
                              <strong className="text-dark">
                                ${(item.precio * item.cantidad).toLocaleString('es-CL')}
                              </strong>
                            </div>
                          </div>

                          <div className="btn-group btn-group-sm" role="group">
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              onClick={() => this.handleCambiarCantidad(item.id, -1)}
                              title="Disminuir cantidad"
                            >
                              -
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              onClick={() => this.handleCambiarCantidad(item.id, 1)}
                              title="Aumentar cantidad"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => this.handleEliminarDelCarrito(item.id)}
                              title="Eliminar ítem"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="bg-light rounded p-3 mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-secondary">Unidades totales:</span>
                        <strong>{totalUnidades}</strong>
                      </div>
                      <div className="d-flex justify-content-between align-items-baseline">
                        <span className="fw-bold">Total a Pagar:</span>
                        <span className="fs-5 fw-bold text-primary">
                          ${totalMontoCLP.toLocaleString('es-CL')} CLP
                        </span>
                      </div>
                      {totalMontoUSD && (
                        <div className="text-end small text-success">
                          Equivalente aprox.: USD ${totalMontoUSD}
                        </div>
                      )}
                    </div>

                    <div className="d-grid gap-2">
                      <button
                        type="button"
                        className="btn btn-success fw-semibold"
                        disabled={guardandoPedido}
                        onClick={this.handleConfirmarPedidoFirestore}
                      >
                        {guardandoPedido ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Registrando en Firestore...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-cloud-upload me-2"></i>
                            Confirmar Pedido en Firestore
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={this.handleVaciarCarrito}
                      >
                        <i className="bi bi-x-circle me-1"></i>Vaciar Carrito
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ListaProductos;
