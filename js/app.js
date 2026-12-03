// Usuarios de prueba del proyecto (mismo esquema visto en Reto5 y MarketTrack)
const base = [
    { user: 'admin', pass: '123', rol: 'Administrador', url: 'dashboard.html' },
    { user: 'cliente', pass: '123', rol: 'Cliente', url: 'index.html' },
    { user: 'programador', pass: '123', rol: 'Programador', url: 'dashboard.html' }
];

// Productos iniciales
const productos = [
    { id: 1, nombre: 'Audifonos Bluetooth', codigo: 'MT-001', categoria: 'Audio', precio: 399, stock: 45, descripcion: 'Audifonos inalambricos con conexion Bluetooth para escuchar tu musica, hacer llamadas y ver videos sin cables.', imagen: 'https://images.unsplash.com/photo-1559743345-24713f59f5e3?auto=format&fit=crop&w=600&q=80' },
    { id: 2, nombre: 'Reloj inteligente', codigo: 'MT-002', categoria: 'Tecnología', precio: 699, stock: 8, descripcion: 'Reloj inteligente que se conecta a tu celular para mostrarte la hora, notificaciones y llevar el control de tu actividad diaria.', imagen: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { id: 3, nombre: 'Bocina portatil', codigo: 'MT-003', categoria: 'Audio', precio: 499, stock: 32, descripcion: 'Bocina portatil con conexion Bluetooth, facil de llevar a donde quieras para escuchar tu musica favorita.', imagen: 'https://images.unsplash.com/photo-1549400854-b4300f444934?auto=format&fit=crop&w=600&q=80' },
    { id: 4, nombre: 'Cargador rapido', codigo: 'MT-004', categoria: 'Accesorios', precio: 199, stock: 120, descripcion: 'Cargador rapido para recargar la bateria de tu celular en menos tiempo.', imagen: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80' },
    { id: 5, nombre: 'Teclado inalambrico', codigo: 'MT-005', categoria: 'Accesorios', precio: 549, stock: 5, descripcion: 'Teclado inalambrico.', imagen: '' },
    { id: 6, nombre: 'Mouse inalambrico', codigo: 'MT-006', categoria: 'Accesorios', precio: 249, stock: 0, descripcion: 'Mouse inalambrico.', imagen: '' }
];

// Inicializar los datos persistentes, como en Reto5
if (localStorage.getItem('productosRegistrados') === null) localStorage.setItem('productosRegistrados', JSON.stringify([]));
if (localStorage.getItem('pedidos') === null) localStorage.setItem('pedidos', JSON.stringify([]));

// Sesión
function iniciarSesion(e) {
    e.preventDefault();
    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();
    const usuarioAutenticado = base.find(u => u.user === inputUser && u.pass === inputPass);
    if (usuarioAutenticado) {
        registrarAcceso();
        sessionStorage.setItem('sesionActiva', JSON.stringify(usuarioAutenticado));
        window.location.href = usuarioAutenticado.url;
    } else {
        document.getElementById('errorMsg').classList.remove('d-none');
    }
}
function cerrarSesion() {
    if (confirm('¿Estás seguro de que deseas cerrar la sesión?')) {
        sessionStorage.removeItem('sesionActiva');
        sessionStorage.removeItem('carrito');
        window.location.href = 'login.html';
    }
}
function saltarLoginSiAutenticado() {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    if (sesion) window.location.href = sesion.url;
}
function verificarAcceso(rolRequerido) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    if (!sesion) {
        alert('Debes iniciar sesión para entrar.');
        window.location.href = 'login.html';
        return false;
    }
    if (sesion.rol !== rolRequerido && sesion.rol !== 'Programador') {
        window.location.href = sesion.url;
        return false;
    }
    const info = document.getElementById('infoUsuario');
    if (info) info.textContent = `${sesion.user} (${sesion.rol})`;
    return true;
}
function registrarAcceso() {
    let accesos = JSON.parse(sessionStorage.getItem('historialAccesos')) || [];
    accesos.push(`Acceso ${accesos.length + 1}: ${new Date().toLocaleString()}`);
    sessionStorage.setItem('historialAccesos', JSON.stringify(accesos));
}

// Selección y detalle
function obtenerInventario() {
    return productos.concat(JSON.parse(localStorage.getItem('productosRegistrados')) || [], JSON.parse(sessionStorage.getItem('productosAPI')) || []);
}
function seleccionarProducto(id) { sessionStorage.setItem('productoSeleccionado', id); }
function obtenerProductoSeleccionado() {
    const id = Number(sessionStorage.getItem('productoSeleccionado')) || 1;
    return obtenerInventario().find(p => p.id === id) || productos[0];
}
function mostrarProducto() {
    const p = obtenerProductoSeleccionado();
    const img = document.getElementById('imgProducto');
    if (img) { img.src = p.imagen || ''; img.alt = p.nombre; }
    document.getElementById('nombreProducto').textContent = p.nombre;
    document.getElementById('codigoProducto').textContent = `Código: ${p.codigo}`;
    document.getElementById('descripcionProducto').textContent = p.descripcion || 'Sin descripción.';
    document.getElementById('precioProducto').textContent = `$${Number(p.precio).toFixed(2)}`;
}
function agregarAlCarrito() {
    const p = obtenerProductoSeleccionado();
    const cantidad = Math.max(1, parseInt(document.getElementById('cantidadProducto').value) || 1);
    if (p.stock < cantidad) { alert('No hay suficiente existencia de este producto.'); return; }
    let carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    const existente = carrito.find(i => i.id === p.id);
    if (existente) existente.cantidad += cantidad;
    else carrito.push({ id: p.id, cantidad: cantidad });
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
    alert('Producto agregado al carrito.');
}

// Carrito
function mostrarCarrito() {
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    const lista = document.getElementById('listaCarrito');
    if (!lista) return;
    let subtotal = 0;
    lista.innerHTML = '';
    if (carrito.length === 0) lista.innerHTML = '<tr><td colspan="5" class="text-center">Tu carrito está vacío</td></tr>';
    carrito.forEach(item => {
        const p = obtenerInventario().find(prod => prod.id === item.id);
        if (!p) return;
        subtotal += Number(p.precio) * item.cantidad;
        lista.innerHTML += `<tr><td><img src="${p.imagen || ''}" width="50" alt="${p.nombre}"></td><td>${p.nombre}</td><td>$${Number(p.precio).toFixed(2)}</td><td><input type="number" class="form-control form-control-sm" value="${item.cantidad}" min="1" max="${p.stock}" style="width:70px" onchange="cambiarCantidad(${p.id}, this.value)"></td><td><button class="btn btn-danger btn-sm" type="button" onclick="eliminarProducto(${p.id})">Eliminar</button></td></tr>`;
    });
    document.getElementById('subtotalCarrito').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('ivaCarrito').textContent = `$${(subtotal * .16).toFixed(2)}`;
    document.getElementById('totalCarrito').textContent = `$${(subtotal * 1.16).toFixed(2)}`;
}
function cambiarCantidad(id, valor) {
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    const item = carrito.find(i => i.id === id);
    const p = obtenerInventario().find(prod => prod.id === id);
    if (!item || !p) return;
    item.cantidad = Math.min(p.stock, Math.max(1, parseInt(valor) || 1));
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarCarrito();
}
function eliminarProducto(id) {
    const carrito = (JSON.parse(sessionStorage.getItem('carrito')) || []).filter(i => i.id !== id);
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarCarrito();
}
function mostrarTotalPedido() {
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    let subtotal = 0;
    carrito.forEach(item => {
        const p = obtenerInventario().find(prod => prod.id === item.id);
        if (p) subtotal += p.precio * item.cantidad;
    });
    const total = document.getElementById('totalPedido');
    if (total) total.textContent = `$${(subtotal * 1.16).toFixed(2)} MXN`;
}
function confirmarPedido(e) {
    e.preventDefault();
    const carrito = JSON.parse(sessionStorage.getItem('carrito')) || [];
    if (!carrito.length) { alert('Tu carrito está vacío.'); return; }
    const nombre = document.getElementById('nombreCliente').value.trim();
    const direccion = document.getElementById('direccionEntrega').value.trim();
    if (!nombre || !direccion) { alert('Completa el nombre y la dirección.'); return; }
    const inventario = obtenerInventario();
    for (const item of carrito) {
        const p = inventario.find(prod => prod.id === item.id);
        if (!p || p.stock < item.cantidad) { alert(`Existencia insuficiente para ${p ? p.nombre : 'un producto'}.`); return; }
    }
    let subtotal = 0;
    carrito.forEach(item => {
        const p = inventario.find(prod => prod.id === item.id);
        p.stock -= item.cantidad;
        subtotal += p.precio * item.cantidad;
    });
    const registrados = inventario.slice(productos.length);
    localStorage.setItem('productosRegistrados', JSON.stringify(registrados));
    const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    pedidos.push({ id: pedidos.length + 1, cliente: nombre, direccion: direccion, metodo: document.getElementById('metodoPago').value, total: (subtotal * 1.16).toFixed(2), fecha: new Date().toLocaleString() });
    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    sessionStorage.removeItem('carrito');
    alert('Pedido confirmado. Se guardó en este navegador.');
    window.location.href = 'index.html';
}

// Inventario y dashboard
function estadoStock(stock) {
    if (stock === 0) return { clase: 'rojo', texto: 'Agotado' };
    if (stock <= 10) return { clase: 'amarillo', texto: 'Stock bajo' };
    return { clase: 'verde', texto: 'Disponible' };
}
function mostrarInventario() {
    const lista = document.getElementById('listaInventario');
    if (!lista) return;
    lista.innerHTML = '';
    obtenerInventario().forEach(p => {
        const estado = estadoStock(Number(p.stock));
        lista.innerHTML += `<tr><td>${p.nombre}</td><td>${p.codigo}</td><td>${p.categoria}</td><td>$${Number(p.precio).toFixed(2)}</td><td>${p.stock}</td><td><span class="estado ${estado.clase}">${estado.texto}</span></td></tr>`;
    });
}
function mostrarDashboard() {
    const inventario = obtenerInventario();
    const unidades = inventario.reduce((total, p) => total + Number(p.stock), 0);
    const bajos = inventario.filter(p => p.stock > 0 && p.stock <= 10);
    const agotados = inventario.filter(p => p.stock === 0);
    document.getElementById('totalProductos').textContent = inventario.length;
    document.getElementById('totalUnidades').textContent = unidades.toLocaleString();
    document.getElementById('totalBajo').textContent = bajos.length;
    document.getElementById('totalAgotados').textContent = agotados.length;
    const lista = document.getElementById('listaReabastecer');
    lista.innerHTML = '';
    inventario.filter(p => p.stock <= 10).sort((a, b) => a.stock - b.stock).forEach(p => {
        lista.innerHTML += `<div class="alerta"><span>${p.nombre}</span><span class="estado ${estadoStock(p.stock).clase}">${p.stock} pzas</span></div>`;
    });
}
function guardarProducto() {
    const nombre = document.getElementById('nombreRegistro').value.trim();
    const codigo = document.getElementById('codigoRegistro').value.trim();
    const categoria = document.getElementById('categoriaRegistro').value;
    const precio = Number(document.getElementById('precioRegistro').value);
    const stock = Number(document.getElementById('stockRegistro').value);
    const descripcion = document.getElementById('descripcionRegistro').value.trim();
    if (!nombre || !codigo || categoria === 'Selecciona una opción' || document.getElementById('precioRegistro').value === '' || document.getElementById('stockRegistro').value === '') { alert('Completa todos los campos del producto.'); return; }
    if (precio < 0 || stock < 0 || !Number.isFinite(precio) || !Number.isInteger(stock)) { alert('Precio y stock deben ser valores válidos y no negativos; el stock debe ser entero.'); return; }
    const inventario = obtenerInventario();
    if (inventario.some(p => p.codigo.toLowerCase() === codigo.toLowerCase())) { alert('Ya existe un producto con ese código.'); return; }
    const registrados = JSON.parse(localStorage.getItem('productosRegistrados')) || [];
    registrados.push({ id: Date.now(), nombre, codigo, categoria, precio, stock, descripcion, imagen: '' });
    localStorage.setItem('productosRegistrados', JSON.stringify(registrados));
    alert('Producto guardado correctamente.');
    window.location.href = 'inventario.html';
}

// Consumo de API JSON con el patrón fetch -> json -> mostrarRopa de 12T
async function cargarProductosAPI() {
    const contenedor = document.getElementById('productosAPI');
    if (!contenedor) return;
    contenedor.innerHTML = '<p class="text-muted">Cargando productos de la API...</p>';
    try {
        const res = await fetch('https://dummyjson.com/products/category/smartphones');
        const data = await res.json();
        mostrarProductosAPI(data.products || []);
    } catch (error) {
        contenedor.innerHTML = '<p class="text-danger">No fue posible cargar los productos de la API. Los productos locales siguen disponibles.</p>';
    }
}
function mostrarProductosAPI(lista) {
    const contenedor = document.getElementById('productosAPI');
    let datos = '';
    lista.forEach(p => {
        datos += `<div class="col-12 col-md-6 col-lg-4 mb-3"><div class="card h-100"><img src="${p.thumbnail}" class="card-img-top p-3" alt="${p.title}" style="height:170px;object-fit:contain"><div class="card-body"><h5 class="card-title">${p.title}</h5><p>$${p.price}</p><button class="btn btn-primary btn-sm" onclick="guardarProductoAPI(${p.id}, '${String(p.title).replace(/'/g, "\\'")}', ${p.price}, '${p.thumbnail}')">Ver producto</button></div></div></div>`;
    });
    contenedor.innerHTML = datos || '<p>No hay productos disponibles.</p>';
}
function guardarProductoAPI(id, nombre, precio, imagen) {
    const api = JSON.parse(sessionStorage.getItem('productosAPI')) || [];
    let p = api.find(x => x.id === id);
    if (!p) {
        p = { id: 100000 + id, nombre, codigo: `API-${id}`, categoria: 'Tecnología', precio, stock: 10, descripcion: 'Producto obtenido de DummyJSON. Datos de demostración.', imagen };
        api.push(p);
        sessionStorage.setItem('productosAPI', JSON.stringify(api));
    }
    seleccionarProducto(p.id);
    window.location.href = 'producto.html';
}
