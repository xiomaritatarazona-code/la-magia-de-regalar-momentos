import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './App.css'
function App() {
  const [categoria, setCategoria] = useState('Todos')
  const [carrito, setCarrito] = useState([])

  const [datosCliente, setDatosCliente] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    fecha: '',
    pago: 'Yape',
    dedicatoria: '',
  })

  const productos = [
    { id: 1, nombre: 'Caja sorpresa', precio: 45, categoria: 'Cajas', emoji: '🎁' },
    { id: 2, nombre: 'Ramo de flores', precio: 55, categoria: 'Flores', emoji: '💐' },
    { id: 3, nombre: 'Desayuno sorpresa', precio: 65, categoria: 'Desayunos', emoji: '🥐' },
    { id: 4, nombre: 'Taza personalizada', precio: 25, categoria: 'Personalizados', emoji: '☕' },
    { id: 5, nombre: 'Peluches especiales', precio: 35, categoria: 'Regalos', emoji: '🧸' },
    { id: 6, nombre: 'Canasta de regalo', precio: 75, categoria: 'Cajas', emoji: '💝' },
  ]

  const categorias = [
    'Todos', 'Cajas', 'Flores', 'Desayunos', 'Personalizados', 'Regalos'
  ]

  const agregarCarrito = (producto) => {
    const existe = carrito.find((item) => item.id === producto.id)

    if (existe) {
      setCarrito(carrito.map((item) =>
        item.id === producto.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ))
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }])
    }
  }

  const aumentarCantidad = (id) => {
    setCarrito(carrito.map((item) =>
      item.id === id
        ? { ...item, cantidad: item.cantidad + 1 }
        : item
    ))
  }

  const disminuirCantidad = (id) => {
    setCarrito(carrito
      .map((item) =>
        item.id === id
          ? { ...item, cantidad: item.cantidad - 1 }
          : item
      )
      .filter((item) => item.cantidad > 0)
    )
  }

  const eliminarProducto = (id) => {
    setCarrito(carrito.filter((item) => item.id !== id))
  }

  const actualizarDato = (e) => {
    const { name, value } = e.target

    setDatosCliente({
      ...datosCliente,
      [name]: value,
    })
  }

  const enviarPedidoWhatsApp = (e) => {
    e.preventDefault()

    if (carrito.length === 0) {
      alert('Agrega al menos un producto a tu carrito.')
      return
    }

    const detalleProductos = carrito.map((item) =>
      `• ${item.nombre} x ${item.cantidad} = S/ ${(item.precio * item.cantidad).toFixed(2)}`
    ).join('\n')

    const mensaje = `
🎀 *LA MAGIA DE REGALAR MOMENTOS*
✨ NUEVO PEDIDO ✨

👤 *DATOS DEL CLIENTE*
Nombre: ${datosCliente.nombre}
Teléfono: ${datosCliente.telefono}
Dirección: ${datosCliente.direccion}
Fecha de entrega: ${datosCliente.fecha}

🛍️ *PRODUCTOS*
${detalleProductos}

💰 *TOTAL: S/ ${total.toFixed(2)}*

💳 Método de pago: ${datosCliente.pago}

💌 Dedicatoria:
${datosCliente.dedicatoria || 'Sin dedicatoria'}

¡Hola! Deseo confirmar este pedido. 🎁
    `.trim()

    const numeroWhatsApp = '51957278952'
    const enlace = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`

    window.open(enlace, '_blank', 'noopener,noreferrer')
  }

  const productosFiltrados = categoria === 'Todos'
    ? productos
    : productos.filter((p) => p.categoria === categoria)

  const totalProductos = carrito.reduce(
    (suma, item) => suma + item.cantidad, 0
  )

  const total = carrito.reduce(
    (suma, item) => suma + item.precio * item.cantidad, 0
  )

  return (
    <div className="tienda">
      <div className="barra-superior">
        ✨ Cada detalle cuenta una historia especial ✨
      </div>

      <header className="encabezado">
        <div className="logo">
          <span>🎀</span>
          <div>
            <h1>La magia de regalar momentos</h1>
            <p>Detalles hechos con amor</p>
          </div>
        </div>

        <nav>
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Catálogo</a>
          <a href="#nosotros">Nosotros</a>
          <a href="#contacto">Contacto</a>
        </nav>

        <a href="#carrito" className="boton-carrito">
          🛒 Carrito ({totalProductos})
        </a>
      </header>

      <main>
        <section className="portada" id="inicio">
          <div className="portada-texto">
            <span className="etiqueta">REGALA EMOCIONES</span>
            <h2>Momentos únicos,<br /> regalos inolvidables</h2>
            <p>
              Creamos detalles personalizados para sorprender,
              emocionar y celebrar a las personas que más quieres.
            </p>
            <a href="#catalogo" className="boton-principal">
              Descubrir regalos
            </a>
          </div>
          <div className="portada-imagen">🎁💐🎀</div>
        </section>

        <section className="catalogo" id="catalogo">
          <span className="etiqueta">NUESTROS PRODUCTOS</span>
          <h2>Encuentra el regalo perfecto</h2>
          <p className="subtitulo">Detalles especiales para cada ocasión.</p>

          <div className="categorias">
            {categorias.map((cat) => (
              <button
                key={cat}
                className={categoria === cat ? 'categoria activa' : 'categoria'}
                onClick={() => setCategoria(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="productos">
            {productosFiltrados.map((producto) => (
              <article className="producto" key={producto.id}>
                <div className="producto-imagen">{producto.emoji}</div>
                <div className="producto-info">
                  <span>{producto.categoria}</span>
                  <h3>{producto.nombre}</h3>
                  <strong>S/ {producto.precio.toFixed(2)}</strong>
                  <button onClick={() => agregarCarrito(producto)}>
                    Agregar al carrito
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="resumen-carrito" id="carrito">
          <h2>Tu carrito de compras 🛍️</h2>
          <p>{totalProductos} producto(s) agregado(s)</p>

          {carrito.length === 0 ? (
            <p>Tu carrito está vacío. ¡Elige un regalo especial!</p>
          ) : (
            <div className="lista-carrito">
              {carrito.map((item) => (
                <div key={item.id} className="item-carrito">
                  <p>
                    {item.emoji} <strong>{item.nombre}</strong>
                  </p>

                  <p>Precio: S/ {item.precio.toFixed(2)}</p>

                  <div className="controles-cantidad">
                    <button onClick={() => disminuirCantidad(item.id)}>
                      −
                    </button>
                    <strong>{item.cantidad}</strong>
                    <button onClick={() => aumentarCantidad(item.id)}>
                      +
                    </button>
                  </div>

                  <p>
                    Subtotal: S/ {(item.precio * item.cantidad).toFixed(2)}
                  </p>

                  <button onClick={() => eliminarProducto(item.id)}>
                    🗑️ Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}

          <h2>Total: S/ {total.toFixed(2)}</h2>

          {carrito.length > 0 && (
            <section className="formulario-pedido">
              <span className="etiqueta">¡YA CASI ES TUYO!</span>
              <h2>Completa tu pedido 💝</h2>
              <p>Déjanos tus datos para preparar tu regalo especial.</p>

              <form onSubmit={enviarPedidoWhatsApp}>
                <label htmlFor="nombre">Nombre completo *</label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={datosCliente.nombre}
                  onChange={actualizarDato}
                  placeholder="Escribe tu nombre"
                  required
                />

                <label htmlFor="telefono">Tu número de teléfono *</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  value={datosCliente.telefono}
                  onChange={actualizarDato}
                  placeholder="Ejemplo: 987654321"
                  required
                />

                <label htmlFor="direccion">Dirección de entrega *</label>
                <input
                  id="direccion"
                  name="direccion"
                  type="text"
                  value={datosCliente.direccion}
                  onChange={actualizarDato}
                  placeholder="Indica la dirección de entrega"
                  required
                />

                <label htmlFor="fecha">Fecha de entrega *</label>
                <input
                  id="fecha"
                  name="fecha"
                  type="date"
                  value={datosCliente.fecha}
                  onChange={actualizarDato}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />

                <label htmlFor="pago">Método de pago *</label>
                <select
                  id="pago"
                  name="pago"
                  value={datosCliente.pago}
                  onChange={actualizarDato}
                  required
                >
                  <option value="Yape">Yape</option>
                  <option value="Plin">Plin</option>
                  <option value="Transferencia bancaria">Transferencia bancaria</option>
                  <option value="Pago contra entrega">Pago contra entrega</option>
                </select>

                <label htmlFor="dedicatoria">Dedicatoria o mensaje especial</label>
                <textarea
                  id="dedicatoria"
                  name="dedicatoria"
                  value={datosCliente.dedicatoria}
                  onChange={actualizarDato}
                  placeholder="Escribe aquí tu dedicatoria..."
                  rows="4"
                />

                <button type="submit" className="boton-whatsapp">
                  💬 Enviar pedido por WhatsApp
                </button>
              </form>

              <p className="nota-pedido">
                Al continuar, se abrirá WhatsApp para enviar tu pedido.
                La compra quedará pendiente de confirmación.
              </p>
            </section>
          )}
        </section>

        <section className="nosotros" id="nosotros">
          <h2>Regalar es crear recuerdos</h2>
          <p>
            En La magia de regalar momentos preparamos cada detalle
            con dedicación, creatividad y mucho amor.
          </p>
        </section>
      </main>

      <footer id="contacto">
        <h2>La magia de regalar momentos 🎀</h2>
        <p>Gracias por permitirnos ser parte de tus momentos especiales.</p>
        <p>Pedidos por WhatsApp: +51 957 278 952</p>
        <p>© 2026 - Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}

export default App