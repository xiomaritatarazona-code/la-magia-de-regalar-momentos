
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './App.css'

function App() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState(['Todos'])
  const [categoria, setCategoria] = useState('Todos')
  const [listaCategorias, setListaCategorias] = useState([])
  const [carrito, setCarrito] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
const [sesion, setSesion] = useState(null)
const [rol, setRol] = useState('')
const [mostrarLogin, setMostrarLogin] = useState(false)
const [correo, setCorreo] = useState('')
const [contrasena, setContrasena] = useState('')
const [mensajeAuth, setMensajeAuth] = useState('')
const [cargandoAuth, setCargandoAuth] = useState(false)
const [productoEditando, setProductoEditando] = useState(null)
const [nuevoProducto, setNuevoProducto] = useState({
  nombre: '',
  descripcion: '',
  precio: '',
  costo: '',
  stock: '',
  categoria_id: '',
  imagen_url: '',
})

const [mensajeProducto, setMensajeProducto] = useState('')
const [guardandoProducto, setGuardandoProducto] = useState(false)
  const [datosCliente, setDatosCliente] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    fecha: '',
    pago: 'Yape',
    dedicatoria: '',
  })

  useEffect(() => {
    const cargarCatalogo = async () => {
      setCargando(true)
      setErrorCarga('')

      const { data: datosCategorias, error: errorCategorias } =
        await supabase
          .from('categorias')
          .select('id, nombre')
          .order('id')

      if (errorCategorias) {
        setErrorCarga(errorCategorias.message)
        setCargando(false)
        return
      }

      const { data: datosProductos, error: errorProductos } =
        await supabase
          .from('productos')
          .select('id, nombre, descripcion, precio, stock, categoria_id, imagen_url, activo')
          .eq('activo', true)
          .order('id')

      if (errorProductos) {
        setErrorCarga(errorProductos.message)
        setCargando(false)
        return
      }

      const catalogo = datosProductos.map((producto) => {
        const cat = datosCategorias.find(
          (item) => Number(item.id) === Number(producto.categoria_id)
        )

        return {
          ...producto,
          precio: Number(producto.precio),
          categoria: cat?.nombre || 'Otros',
          emoji: '🎁',
        }
      })

      setProductos(catalogo)
      setListaCategorias(datosCategorias)
      setCategorias([
        'Todos',
        ...datosCategorias.map((cat) => cat.nombre),
      ])

      setCargando(false)
    }

    cargarCatalogo()
  }, [])
useEffect(() => {
  const obtenerPerfil = async (usuario) => {
    if (!usuario) {
      setRol('')
      return
    }

    const { data, error } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('id', usuario.id)
      .single()

    if (error) {
      setRol('')
      console.error(error.message)
      return
    }

    setRol(data.rol)
  }

  supabase.auth.getSession().then(({ data }) => {
    setSesion(data.session)
    obtenerPerfil(data.session?.user)
  })

  const { data: listener } = supabase.auth.onAuthStateChange(
    (_evento, nuevaSesion) => {
      setSesion(nuevaSesion)

      if (!nuevaSesion) {
        setRol('')
      } else {
        obtenerPerfil(nuevaSesion.user)
      }
    }
  )

  return () => {
    listener.subscription.unsubscribe()
  }
}, [])
const iniciarSesion = async (e) => {
  e.preventDefault()
  setCargandoAuth(true)
  setMensajeAuth('')

  const { error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  })

  if (error) {
    setMensajeAuth('Correo o contraseña incorrectos.')
  } else {
    setMensajeAuth('Inicio de sesión correcto.')
    setMostrarLogin(false)
    setCorreo('')
    setContrasena('')
  }

  setCargandoAuth(false)
}

const cerrarSesion = async () => {
  await supabase.auth.signOut()
  setRol('')
  setSesion(null)
}

const guardarProducto = async (e) => {
  e.preventDefault()
  setGuardandoProducto(true)
  setMensajeProducto('')

  const { data, error } = await supabase
    .from('productos')
    .insert([{
      nombre: nuevoProducto.nombre,
      descripcion: nuevoProducto.descripcion,
      precio: Number(nuevoProducto.precio),
      costo: Number(nuevoProducto.costo || 0),
      stock: Number(nuevoProducto.stock || 0),
      categoria_id: Number(nuevoProducto.categoria_id),
      imagen_url: nuevoProducto.imagen_url || null,
      activo: true,
    }])
    .select()
    .single()

  if (error) {
    setMensajeProducto('Error al guardar: ' + error.message)
  } else {
    const { data: categoriaData } = await supabase
      .from('categorias')
      .select('nombre')
      .eq('id', data.categoria_id)
      .single()

    setProductos((anteriores) => [
      ...anteriores,
      {
        ...data,
        precio: Number(data.precio),
        categoria: categoriaData?.nombre || 'Otros',
        emoji: '🎁',
      },
    ])

    setMensajeProducto('¡Producto registrado correctamente! 🎉')

    setNuevoProducto({
      nombre: '',
      descripcion: '',
      precio: '',
      costo: '',
      stock: '',
      categoria_id: '',
      imagen_url: '',
    })
  }

  setGuardandoProducto(false)
}
const actualizarProducto = async (e) => {
  e.preventDefault()
  setGuardandoProducto(true)
  setMensajeProducto('')

  const { data, error } = await supabase
    .from('productos')
    .update({
      nombre: nuevoProducto.nombre,
      descripcion: nuevoProducto.descripcion,
      precio: Number(nuevoProducto.precio),
      costo: Number(nuevoProducto.costo || 0),
      stock: Number(nuevoProducto.stock || 0),
      categoria_id: Number(nuevoProducto.categoria_id),
      imagen_url: nuevoProducto.imagen_url || null,
    })
    .eq('id', productoEditando)
    .select()
    .single()

  if (error) {
    setMensajeProducto('Error al actualizar: ' + error.message)
  } else {
    const categoriaData = listaCategorias.find(
      (cat) => cat.id === data.categoria_id
    )

    setProductos((anteriores) =>
      anteriores.map((producto) =>
        String(producto.id) === String(data.id)
          ? {
              ...data,
              precio: Number(data.precio),
              categoria: categoriaData?.nombre || 'Otros',
              emoji: '🎁',
            }
          : producto
      )
    )

    setMensajeProducto('¡Producto actualizado correctamente! 🎉')
    setProductoEditando(null)

    setNuevoProducto({
      nombre: '',
      descripcion: '',
      precio: '',
      costo: '',
      stock: '',
      categoria_id: '',
      imagen_url: '',
    })
  }

  setGuardandoProducto(false)
}
const eliminarProductoCatalogo = async (id, nombre) => {
  const confirmar = window.confirm(
    `¿Deseas retirar "${nombre}" del catálogo?`
  )

  if (!confirmar) return

  const { error } = await supabase
    .from('productos')
    .update({ activo: false })
    .eq('id', id)

  if (error) {
    alert('Error: ' + error.message)
    return
  }

  setProductos((anteriores) =>
    anteriores.filter(
      (producto) => String(producto.id) !== String(id)
    )
  )

  alert('Producto retirado del catálogo correctamente.')
}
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
    setCarrito(
      carrito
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

    setDatosCliente((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  const productosFiltrados = categoria === 'Todos'
    ? productos
    : productos.filter((producto) => producto.categoria === categoria)

  const totalProductos = carrito.reduce(
    (suma, item) => suma + item.cantidad,
    0
  )

  const total = carrito.reduce(
    (suma, item) => suma + item.precio * item.cantidad,
    0
  )

  const enviarPedidoWhatsApp = (e) => {
    e.preventDefault()

    if (carrito.length === 0) {
      alert('Agrega al menos un producto al carrito.')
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

  return (
    <div className="tienda">
{mostrarLogin && (
  <div className="formulario-pedido">
    <h2>Acceso de administradora 🔐</h2>

    <form onSubmit={iniciarSesion}>
      <label>Correo electrónico</label>
      <input
        type="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        placeholder="Tu correo"
        required
      />

      <label>Contraseña</label>
      <input
        type="password"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
        placeholder="Tu contraseña"
        required
      />

      <button type="submit" disabled={cargandoAuth}>
        {cargandoAuth ? 'Ingresando...' : 'Iniciar sesión'}
      </button>

      {mensajeAuth && <p>{mensajeAuth}</p>}

      <button
        type="button"
        onClick={() => setMostrarLogin(false)}
      >
        Cancelar
      </button>
    </form>
  </div>
)}
      <div className="barra-superior">
        {sesion && rol === 'admin' && (
  <section className="formulario-pedido">
    <h2>¡Bienvenida a tu administración! 🎀</h2>
    <p>Has ingresado como administradora.</p>

    <button onClick={cerrarSesion}>
      Cerrar sesión
    </button>
  </section>
)}

{sesion && rol !== 'admin' && (
  <p>Verificando permisos de administración...</p>
)}
{sesion && rol === 'admin' && (
  <section className="catalogo" id="administracion">
    <span className="etiqueta">PANEL PRIVADO</span>
    <h2>Administración de productos 🎀</h2>

    <p>
      Desde aquí podrás gestionar los productos de tu tienda.
    </p>

<form
  onSubmit={productoEditando ? actualizarProducto : guardarProducto}
  className="formulario-pedido"
>
<h3>{productoEditando ? 'Editar producto ✏️' : 'Agregar nuevo producto 🎁'}</h3>

  <label>Nombre del producto *</label>
  <input
    value={nuevoProducto.nombre}
    onChange={(e) => setNuevoProducto({...nuevoProducto, nombre: e.target.value})}
    required
  />

  <label>Descripción</label>
  <textarea
    value={nuevoProducto.descripcion}
    onChange={(e) => setNuevoProducto({...nuevoProducto, descripcion: e.target.value})}
  />

  <label>Precio de venta (S/) *</label>
  <input
    type="number"
    min="0.01"
    step="0.01"
    value={nuevoProducto.precio}
    onChange={(e) => setNuevoProducto({...nuevoProducto, precio: e.target.value})}
    required
  />

  <label>Costo (S/)</label>
  <input
    type="number"
    min="0"
    step="0.01"
    value={nuevoProducto.costo}
    onChange={(e) => setNuevoProducto({...nuevoProducto, costo: e.target.value})}
  />

  <label>Stock disponible</label>
  <input
    type="number"
    min="0"
    step="1"
    value={nuevoProducto.stock}
    onChange={(e) => setNuevoProducto({...nuevoProducto, stock: e.target.value})}
  />

  <label>Categoría *</label>
  <select
    value={nuevoProducto.categoria_id}
    onChange={(e) => setNuevoProducto({...nuevoProducto, categoria_id: e.target.value})}
    required
  >
    <option value="">Selecciona una categoría</option>
    {listaCategorias.map((cat) => (
      <option key={cat.id} value={cat.id}>{cat.nombre}</option>
    ))}
  </select>

  <label>Enlace de fotografía</label>
  <input
    type="url"
    value={nuevoProducto.imagen_url}
    onChange={(e) => setNuevoProducto({...nuevoProducto, imagen_url: e.target.value})}
    placeholder="https://..."
  />

  <button type="submit" disabled={guardandoProducto}>
  {guardandoProducto
  ? 'Guardando...'
  : productoEditando
    ? 'Actualizar producto'
    : 'Guardar producto'}
  </button>

  {mensajeProducto && <p>{mensajeProducto}</p>}
</form>

    <h3>Productos registrados: {productos.length}</h3>

    <div className="productos">
      {productos.map((producto) => (
        <article className="producto" key={producto.id}>
          <div className="producto-info">
            <span>{producto.categoria}</span>
            <h3>{producto.nombre}</h3>
            <p>Precio: S/ {producto.precio.toFixed(2)}</p>
            <p>Stock: {producto.stock}</p>
            <button
  type="button"
  onClick={() => {
    setProductoEditando(producto.id)

    setNuevoProducto({
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: producto.precio ?? '',
      costo: producto.costo ?? '',
      stock: producto.stock ?? '',
      categoria_id: producto.categoria_id ?? '',
      imagen_url: producto.imagen_url || '',
    })

    setMensajeProducto('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }}
>
  ✏️ Editar
          </button>
          </div>
        </article>
      ))}
    </div>
  </section>
)}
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
          <button
  type="button"
  onClick={() => setMostrarLogin(true)}
>
  🔐 Administración
</button>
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

          <div className="portada-imagen">
            🎁💐🎀
          </div>
        </section>

        <section className="catalogo" id="catalogo">
          <span className="etiqueta">NUESTROS PRODUCTOS</span>
          <h2>Encuentra el regalo perfecto</h2>
          <p className="subtitulo">
            Detalles especiales para cada ocasión.
          </p>

          <div className="categorias">
            {categorias.map((cat) => (
              <button
                key={cat}
                className={
                  categoria === cat
                    ? 'categoria activa'
                    : 'categoria'
                }
                onClick={() => setCategoria(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {cargando ? (
            <p>Cargando nuestros regalos... 🎀</p>
          ) : errorCarga ? (
            <p>
              No se pudo cargar el catálogo: {errorCarga}
            </p>
          ) : productosFiltrados.length === 0 ? (
            <p>No hay productos disponibles en esta categoría.</p>
          ) : (
            <div className="productos">
              {productosFiltrados.map((producto) => (
                <article className="producto" key={producto.id}>
                  <div className="producto-imagen">
                    {producto.imagen_url ? (
                      <img
                        src={producto.imagen_url}
                        alt={producto.nombre}
                      />
                    ) : (
                      producto.emoji
                    )}
                  </div>

                  <div className="producto-info">
                    <span>{producto.categoria}</span>
                    <h3>{producto.nombre}</h3>

                    <p>{producto.descripcion}</p>

                    <strong>
                      S/ {producto.precio.toFixed(2)}
                    </strong>

                    <button
                      onClick={() => agregarCarrito(producto)}
                    >
                      Agregar al carrito
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="resumen-carrito" id="carrito">
          <h2>Tu carrito de compras 🛍️</h2>
          <p>{totalProductos} producto(s) agregado(s)</p>

          {carrito.length === 0 ? (
            <p>
              Tu carrito está vacío. ¡Elige un regalo especial!
            </p>
          ) : (
            <div className="lista-carrito">
              {carrito.map((item) => (
                <div key={item.id} className="item-carrito">
                  <p>
                    <strong>{item.nombre}</strong>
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
                  <option value="Transferencia bancaria">
                    Transferencia bancaria
                  </option>
                  <option value="Pago contra entrega">
                    Pago contra entrega
                  </option>
                </select>

                <label htmlFor="dedicatoria">
                  Dedicatoria o mensaje especial
                </label>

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
        <p>
          Gracias por permitirnos ser parte de tus momentos especiales.
        </p>
        <p>Pedidos por WhatsApp: +51 957 278 952</p>
        <p>© 2026 - Todos los derechos reservados.</p>
      </footer>

    </div>
  )
}

export default App
