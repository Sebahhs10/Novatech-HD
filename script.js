// ============================================
// DATOS DINÁMICOS (Conectados a MySQL)
// ============================================
const API_BASE = 'http://ikjfuxba2kdu3sfktqcbdzbk.134.209.6.203.sslip.io';
const API_PRODUCTOS = `${API_BASE}/api/productos`;
const API_PEDIDOS = `${API_BASE}/api/pedidos`;

let pedidos = [];
let productos = [];
let eventosInventarioInicializados = false;
let paginaActualInventario = 1;
let filasPorPaginaInventario = 10;
let ordenInventario = { campo: null, direccion: 'asc' };
let paginaActualPedidos = 1;
let filasPorPaginaPedidos = 10;
let ordenPedidos = { campo: null, direccion: 'asc' };
let datosPedidosActuales = [];

// Historial de movimientos (Temporalmente en LocalStorage hasta crear tabla en MySQL)
const CLAVE_MOVIMIENTOS = 'novatech_movimientos_v1';
let movimientosInventario = cargarLista(CLAVE_MOVIMIENTOS, []);

function cargarLista(clave, valorInicial) {
    try {
        const guardado = localStorage.getItem(clave);
        return guardado ? JSON.parse(guardado) : valorInicial;
    } catch (error) {
        return valorInicial;
    }
}

function guardarMovimientos() {
    localStorage.setItem(CLAVE_MOVIMIENTOS, JSON.stringify(movimientosInventario));
}

function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[caracter]));
}

function mostrarToast(mensaje, tipo = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${tipo === 'error' ? 'toast-error' : ''}`;
    toast.textContent = mensaje;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

// ============================================
// CONEXIÓN AL BACKEND (NODE.JS + MYSQL)
// ============================================
async function cargarDatosDesdeMySQL() {
    try {
        const resProductos = await fetch(API_PRODUCTOS);
        const dataProductos = await resProductos.json();
        
        productos = dataProductos.map(prod => ({
            ...prod,
            stockMinimo: prod.stock_minimo
        }));

        const resPedidos = await fetch(API_PEDIDOS);
        pedidos = await resPedidos.json();

        console.log('✅ Datos cargados correctamente desde MySQL');

        actualizarEstadisticas();
        actualizarEstadisticasInventario();
        renderizarDashboardAnalitico();

        if (document.getElementById('tabla-pedidos')) {
            inicializarManejoPedidos();
        }

        if (document.getElementById('tabla-inventario')) {
            actualizarVistaInventario();

            if (!eventosInventarioInicializados) {
                eventosInventarioInicializados = true;
                document.getElementById('formProducto')?.addEventListener('submit', guardarProducto);
                document.getElementById('productoStock')?.addEventListener('input', actualizarPreviewEstado);
                document.getElementById('productoMinimo')?.addEventListener('input', actualizarPreviewEstado);
                document.getElementById('modalProducto')?.addEventListener('click', e => {
                    if (e.target.id === 'modalProducto') cerrarModalProducto();
                });
                document.addEventListener('keydown', e => {
                    if (e.key === 'Escape') cerrarModalProducto();
                });
                document.getElementById('formMovimiento')?.addEventListener('submit', evento => { 
                    evento.preventDefault(); 
                    moverStock(document.getElementById('tipoMovimiento').value); 
                });
                ['buscadorInventario', 'filtroCategoria', 'filtroEstadoInventario'].forEach(id =>
                    document.getElementById(id)?.addEventListener(id === 'buscadorInventario' ? 'input' : 'change', () => {
                        paginaActualInventario = 1;
                        mostrarInventario();
                    })
                );
                document.getElementById('selectFilasPorPagina')?.addEventListener('change', evento => {
                    filasPorPaginaInventario = Number(evento.target.value) || 10;
                    paginaActualInventario = 1;
                    mostrarInventario();
                });
                document.getElementById('tipoMovimiento')?.addEventListener('change', evento => {
                    sincronizarTipoMovimientoUI(evento.target.value);
                });
                ['movimientoSku', 'movimientoCantidad'].forEach(id =>
                    document.getElementById(id)?.addEventListener(id === 'movimientoCantidad' ? 'input' : 'change', actualizarPreviewMovimiento)
                );
            }
        }
    } catch (error) {
        console.error("❌ Error conectando al servidor backend:", error);
    }
}

// ============================================
// FUNCIONES DE PEDIDOS
// ============================================
function inicializarManejoPedidos() {
    const contenedorTabla = document.querySelector('.table-container');
    const tbody = document.getElementById('tabla-pedidos');
    
    if (!tbody || !contenedorTabla) return; 

    if (!document.getElementById('buscadorPedidos')) {
        const controlesHTML = `
            <div class="dt-top" style="margin-bottom: 15px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;">
                <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
                    <div class="dataTables_filter">
                        <input type="text" id="buscadorPedidos" placeholder="🔍 Buscar por Código, Cliente o Producto..." style="width: 300px; padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 10px;">
                    </div>
                    <div class="dataTables_length">
                        <select id="filtroEstadoPedidos" style="padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 10px; background: #fff;">
                            <option value="todos">Todos los estados</option>
                            <option value="entregado">Entregado</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="enviado">Enviado</option>
                            <option value="cancelado">Cancelado</option>
                        </select>
                    </div>
                </div>
                <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#475569;font-weight:500;">
                    Mostrar
                    <select id="selectFilasPedidos" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-weight:600;color:#0f172a;">
                        <option value="10" selected>10</option>
                        <option value="25">25</option>
                        <option value="50">50</option>
                    </select>
                    por página
                </label>
            </div>
        `;
        contenedorTabla.insertAdjacentHTML('beforebegin', controlesHTML);
        document.getElementById('buscadorPedidos').addEventListener('input', filtrarPedidos);
        document.getElementById('filtroEstadoPedidos').addEventListener('change', filtrarPedidos);
        document.getElementById('selectFilasPedidos').addEventListener('change', function(e) {
            filasPorPaginaPedidos = Number(e.target.value) || 10;
            paginaActualPedidos = 1;
            renderizarTablaPedidos(datosPedidosActuales);
        });
    }

    paginaActualPedidos = 1;
    renderizarTablaPedidos(pedidos);
}

function filtrarPedidos() {
    const textoBuscado = (document.getElementById('buscadorPedidos')?.value || '').toLowerCase();
    const estadoSeleccionado = document.getElementById('filtroEstadoPedidos')?.value || 'todos';

    const pedidosFiltrados = pedidos.filter(pedido => {
        const coincideTexto = pedido.cliente.toLowerCase().includes(textoBuscado) ||
                              pedido.codigo.toLowerCase().includes(textoBuscado) ||
                              pedido.producto.toLowerCase().includes(textoBuscado);
        const coincideEstado = (estadoSeleccionado === 'todos') || (pedido.estado === estadoSeleccionado);
        return coincideTexto && coincideEstado;
    });
    paginaActualPedidos = 1;
    renderizarTablaPedidos(pedidosFiltrados);
}

function ordenarPedidosPor(campo) {
    if (ordenPedidos.campo === campo) {
        ordenPedidos.direccion = ordenPedidos.direccion === 'asc' ? 'desc' : 'asc';
    } else {
        ordenPedidos.campo = campo;
        ordenPedidos.direccion = 'asc';
    }
    paginaActualPedidos = 1;
    document.querySelectorAll('.dt-sortable-ped').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
        if (th.dataset.sort === campo) th.classList.add(`sort-${ordenPedidos.direccion}`);
    });
    renderizarTablaPedidos(datosPedidosActuales);
}

function cambiarPaginaPedidos(pagina) {
    paginaActualPedidos = pagina;
    renderizarTablaPedidos(datosPedidosActuales);
}

function renderizarPaginacionPedidos(totalItems, totalPaginas, inicio, fin) {
    const infoEl = document.getElementById('dtInfoPedidos');
    const controlsEl = document.getElementById('dtPaginacionPedidos');
    if (infoEl) {
        infoEl.textContent = totalItems
            ? `Mostrando ${inicio + 1}–${fin} de ${totalItems} pedidos`
            : 'Mostrando 0 de 0 pedidos';
    }
    if (!controlsEl) return;
    if (totalPaginas <= 1) {
        controlsEl.innerHTML = totalItems ? '<button type="button" class="dt-page-btn active" disabled>1</button>' : '';
        return;
    }

    const paginas = [];
    for (let i = 1; i <= totalPaginas; i++) {
        if (i === 1 || i === totalPaginas || Math.abs(i - paginaActualPedidos) <= 1) {
            paginas.push(i);
        } else if (paginas[paginas.length - 1] !== '...') {
            paginas.push('...');
        }
    }

    let html = `<button type="button" class="dt-page-btn dt-arrow" ${paginaActualPedidos === 1 ? 'disabled' : ''} onclick="cambiarPaginaPedidos(${paginaActualPedidos - 1})" aria-label="Página anterior">‹</button>`;
    paginas.forEach(p => {
        if (p === '...') {
            html += '<span class="dt-ellipsis">…</span>';
        } else {
            html += `<button type="button" class="dt-page-btn ${p === paginaActualPedidos ? 'active' : ''}" onclick="cambiarPaginaPedidos(${p})">${p}</button>`;
        }
    });
    html += `<button type="button" class="dt-page-btn dt-arrow" ${paginaActualPedidos === totalPaginas ? 'disabled' : ''} onclick="cambiarPaginaPedidos(${paginaActualPedidos + 1})" aria-label="Página siguiente">›</button>`;
    controlsEl.innerHTML = html;
}

function renderizarTablaPedidos(datos) {
    const tbody = document.getElementById('tabla-pedidos');
    if (!tbody) return;

    datosPedidosActuales = [...datos];
    if (ordenPedidos.campo) {
        const dir = ordenPedidos.direccion === 'asc' ? 1 : -1;
        datosPedidosActuales.sort((a, b) => {
            const valA = a[ordenPedidos.campo];
            const valB = b[ordenPedidos.campo];
            if (['cantidad', 'precio', 'total'].includes(ordenPedidos.campo)) {
                return (Number(valA || 0) - Number(valB || 0)) * dir;
            }
            return String(valA || '').localeCompare(String(valB || ''), 'es', { sensitivity: 'base' }) * dir;
        });
    }

    const totalItems = datosPedidosActuales.length;
    const totalPaginas = Math.max(1, Math.ceil(totalItems / filasPorPaginaPedidos));
    if (paginaActualPedidos > totalPaginas) paginaActualPedidos = totalPaginas;

    const inicio = (paginaActualPedidos - 1) * filasPorPaginaPedidos;
    const fin = Math.min(inicio + filasPorPaginaPedidos, totalItems);
    const paginaDatos = datosPedidosActuales.slice(inicio, fin);

    renderizarPaginacionPedidos(totalItems, totalPaginas, inicio, fin);

    tbody.innerHTML = '';
    if (paginaDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 24px; color: #64748b;">No se encontraron pedidos.</td></tr>`;
        return;
    }

    paginaDatos.forEach(pedido => {
        const fila = document.createElement('tr');
        const estadoClass = { 'entregado': 'estado-entregado', 'pendiente': 'estado-pendiente', 'enviado': 'estado-enviado', 'cancelado': 'estado-cancelado' }[pedido.estado] || '';
        fila.innerHTML = `
            <td><strong>${escaparHTML(pedido.codigo)}</strong></td>
            <td>
                <div class="cliente-cell" style="display: flex; align-items: center; gap: 10px;">
                    <div class="cliente-avatar" style="width: 30px; height: 30px; background-color: #667eea; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">${escaparHTML(pedido.cliente.charAt(0))}</div>
                    <span class="cliente-nombre">${escaparHTML(pedido.cliente)}</span>
                </div>
            </td>
            <td>${escaparHTML(pedido.producto)}</td>
            <td>${pedido.cantidad}</td>
            <td>S/ ${parseFloat(pedido.precio).toFixed(2)}</td>
            <td><strong>S/ ${parseFloat(pedido.total).toFixed(2)}</strong></td>
            <td><span class="estado ${estadoClass}">${escaparHTML(pedido.estado).toUpperCase()}</span></td>
        `;
        tbody.appendChild(fila);
    });
}

function actualizarEstadisticas() {
    if (!document.getElementById('totalPedidos')) return;
    const totalPedidos = pedidos.length;
    const clientesUnicos = new Set(pedidos.map(p => p.cliente));
    const totalVentas = pedidos.reduce((sum, p) => sum + parseFloat(p.total), 0);
    const entregados = pedidos.filter(p => p.estado === 'entregado').length;

    document.getElementById('totalPedidos').textContent = totalPedidos;
    document.getElementById('totalClientes').textContent = clientesUnicos.size;
    document.getElementById('totalVentas').textContent = `S/ ${totalVentas.toFixed(2)}`;
    document.getElementById('estadoEntregado').textContent = entregados;
}

// ============================================
// FUNCIONES DE INVENTARIO Y CRUD (MODAL)
// ============================================
function estadoProducto(prod) {
    if (prod.stock === 0) return { texto: 'Agotado', clase: 'stock-agotado' };
    if (prod.stock < prod.stockMinimo) return { texto: 'Stock bajo', clase: 'stock-bajo' };
    return { texto: 'Disponible', clase: 'stock-disponible' };
}

function obtenerInventarioFiltrado() {
    const busqueda = (document.getElementById('buscadorInventario')?.value || '').trim().toLowerCase();
    const categoria = document.getElementById('filtroCategoria')?.value || 'todas';
    const estado = document.getElementById('filtroEstadoInventario')?.value || 'todos';

    const filtrados = productos.filter(prod => {
        const coincideTexto = `${prod.sku} ${prod.nombre} ${prod.categoria}`.toLowerCase().includes(busqueda);
        const coincideCategoria = categoria === 'todas' || prod.categoria === categoria;
        const actual = prod.stock === 0 ? 'agotado' : prod.stock < prod.stockMinimo ? 'bajo' : 'disponible';
        return coincideTexto && coincideCategoria && (estado === 'todos' || actual === estado);
    });

    if (ordenInventario.campo) {
        const dir = ordenInventario.direccion === 'asc' ? 1 : -1;
        filtrados.sort((a, b) => {
            let valA = a[ordenInventario.campo];
            let valB = b[ordenInventario.campo];
            if (ordenInventario.campo === 'estado') {
                valA = a.stock === 0 ? 0 : a.stock < a.stockMinimo ? 1 : 2;
                valB = b.stock === 0 ? 0 : b.stock < b.stockMinimo ? 1 : 2;
            }
            if (typeof valA === 'number' && typeof valB === 'number') return (valA - valB) * dir;
            return String(valA || '').localeCompare(String(valB || ''), 'es', { sensitivity: 'base' }) * dir;
        });
    }
    return filtrados;
}

function ordenarInventarioPor(campo) {
    if (ordenInventario.campo === campo) {
        ordenInventario.direccion = ordenInventario.direccion === 'asc' ? 'desc' : 'asc';
    } else {
        ordenInventario.campo = campo;
        ordenInventario.direccion = 'asc';
    }
    paginaActualInventario = 1;
    document.querySelectorAll('.dt-sortable').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
        if (th.dataset.sort === campo) th.classList.add(`sort-${ordenInventario.direccion}`);
    });
    mostrarInventario();
}

function cambiarPaginaInventario(pagina) {
    paginaActualInventario = pagina;
    mostrarInventario();
}

function renderizarPaginacionInventario(totalItems, totalPaginas, inicio, fin) {
    const infoEl = document.getElementById('dtInfoInventario');
    const controlsEl = document.getElementById('dtPaginacionInventario');
    if (infoEl) {
        infoEl.textContent = totalItems
            ? `Mostrando ${inicio + 1}–${fin} de ${totalItems} productos`
            : 'Mostrando 0 de 0 productos';
    }
    if (!controlsEl) return;
    if (totalPaginas <= 1) {
        controlsEl.innerHTML = totalItems ? '<button type="button" class="dt-page-btn active" disabled>1</button>' : '';
        return;
    }

    const paginas = [];
    for (let i = 1; i <= totalPaginas; i++) {
        if (i === 1 || i === totalPaginas || Math.abs(i - paginaActualInventario) <= 1) {
            paginas.push(i);
        } else if (paginas[paginas.length - 1] !== '...') {
            paginas.push('...');
        }
    }

    let html = `<button type="button" class="dt-page-btn dt-arrow" ${paginaActualInventario === 1 ? 'disabled' : ''} onclick="cambiarPaginaInventario(${paginaActualInventario - 1})" aria-label="Página anterior">‹</button>`;
    paginas.forEach(p => {
        if (p === '...') {
            html += '<span class="dt-ellipsis">…</span>';
        } else {
            html += `<button type="button" class="dt-page-btn ${p === paginaActualInventario ? 'active' : ''}" onclick="cambiarPaginaInventario(${p})">${p}</button>`;
        }
    });
    html += `<button type="button" class="dt-page-btn dt-arrow" ${paginaActualInventario === totalPaginas ? 'disabled' : ''} onclick="cambiarPaginaInventario(${paginaActualInventario + 1})" aria-label="Página siguiente">›</button>`;
    controlsEl.innerHTML = html;
}

function mostrarInventario() {
    const tbody = document.getElementById('tabla-inventario');
    if (!tbody) return;

    const filtrados = obtenerInventarioFiltrado();
    const totalItems = filtrados.length;
    const totalPaginas = Math.max(1, Math.ceil(totalItems / filasPorPaginaInventario));
    if (paginaActualInventario > totalPaginas) paginaActualInventario = totalPaginas;

    const inicio = (paginaActualInventario - 1) * filasPorPaginaInventario;
    const fin = Math.min(inicio + filasPorPaginaInventario, totalItems);
    const paginaDatos = filtrados.slice(inicio, fin);

    renderizarPaginacionInventario(totalItems, totalPaginas, inicio, fin);

    tbody.innerHTML = '';
    if (!paginaDatos.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:28px;color:#64748b">No hay productos que coincidan con los filtros aplicados.</td></tr>';
        return;
    }

    paginaDatos.forEach(prod => {
        const estadoActual = estadoProducto(prod);
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><strong>${escaparHTML(prod.sku)}</strong></td>
            <td>${escaparHTML(prod.nombre)}</td>
            <td><span class="categoria">${escaparHTML(prod.categoria)}</span></td>
            <td><strong>${prod.stock}</strong></td>
            <td>${prod.stockMinimo}</td>
            <td><span class="estado ${estadoActual.clase}">${estadoActual.texto.toUpperCase()}</span></td>
            <td class="inventory-actions">
                <button class="btn-table" onclick="editarProducto('${escaparHTML(prod.sku)}')">Editar</button> 
                <button class="btn-table btn-danger" onclick="eliminarProducto('${escaparHTML(prod.sku)}')">Eliminar</button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

function actualizarEstadisticasInventario() {
    const total = productos.length;
    const disponibles = productos.filter(p => p.stock >= p.stockMinimo).length;
    const bajoStock = productos.filter(p => p.stock > 0 && p.stock < p.stockMinimo).length;
    const agotados = productos.filter(p => p.stock === 0).length;
    const unidadesTotales = productos.reduce((sum, p) => sum + p.stock, 0);
    const alertas = bajoStock + agotados;

    if (document.getElementById('totalProductos')) document.getElementById('totalProductos').textContent = total;
    if (document.getElementById('productosDisponibles')) document.getElementById('productosDisponibles').textContent = disponibles;
    if (document.getElementById('productosStockBajo')) document.getElementById('productosStockBajo').textContent = bajoStock;
    if (document.getElementById('productosAgotados')) document.getElementById('productosAgotados').textContent = agotados;
    if (document.getElementById('unidadesTotales')) document.getElementById('unidadesTotales').textContent = unidadesTotales;
    if (document.getElementById('alertasInventario')) document.getElementById('alertasInventario').textContent = alertas;
    if (document.getElementById('reporteReposicion')) document.getElementById('reporteReposicion').textContent = alertas;
}

function abrirModalProducto(skuEditar = null) {
    const modal = document.getElementById('modalProducto');
    const form = document.getElementById('formProducto');
    if (!modal || !form) return;

    form.reset();
    document.getElementById('skuOriginal').value = '';
    document.getElementById('formProductoTitulo').textContent = 'Nuevo producto';
    document.getElementById('guardarProductoBtn').textContent = 'Guardar producto';

    if (skuEditar) {
        const prod = productos.find(p => p.sku === skuEditar);
        if (!prod) return;
        document.getElementById('skuOriginal').value = prod.sku;
        document.getElementById('productoSku').value = prod.sku;
        document.getElementById('productoNombre').value = prod.nombre;
        document.getElementById('productoCategoria').value = prod.categoria;
        document.getElementById('productoStock').value = prod.stock;
        document.getElementById('productoMinimo').value = prod.stockMinimo;
        document.getElementById('formProductoTitulo').textContent = 'Editar producto';
        document.getElementById('guardarProductoBtn').textContent = 'Guardar cambios';
    }

    actualizarPreviewEstado();
    modal.hidden = false;
    document.getElementById('productoNombre').focus();
}

function cerrarModalProducto() {
    const modal = document.getElementById('modalProducto');
    if (modal) modal.hidden = true;
}

function ajustarNumero(inputId, delta) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const actual = parseInt(input.value, 10) || 0;
    input.value = Math.max(0, actual + delta);
    actualizarPreviewEstado();
}

function actualizarPreviewEstado() {
    const badge = document.getElementById('previewEstadoBadge');
    if (!badge) return;
    const stock = parseInt(document.getElementById('productoStock')?.value, 10) || 0;
    const minimo = parseInt(document.getElementById('productoMinimo')?.value, 10) || 0;
    const estado = estadoProducto({ stock, stockMinimo: minimo });
    badge.className = `estado ${estado.clase}`;
    badge.textContent = estado.texto.toUpperCase();
}

function generarSkuAutomatico() {
    const cat = document.getElementById('productoCategoria').value || 'GEN';
    const nombre = document.getElementById('productoNombre').value.trim();
    const prefijoCat = cat.normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, 3).toUpperCase();
    const prefijoNom = nombre ? nombre.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() : 'PRD';
    const sufijo = Math.floor(100 + Math.random() * 900);
    document.getElementById('productoSku').value = `${prefijoCat}-${prefijoNom}-${sufijo}`;
}

async function guardarProducto(evento) {
    evento.preventDefault();
    const btn = document.getElementById('guardarProductoBtn');
    const sku = document.getElementById('productoSku').value.trim().toUpperCase();
    const nombre = document.getElementById('productoNombre').value.trim();
    const categoria = document.getElementById('productoCategoria').value;
    const stock = Number(document.getElementById('productoStock').value);
    const stockMinimo = Number(document.getElementById('productoMinimo').value);
    const skuOriginal = document.getElementById('skuOriginal').value;

    const esEdicion = Boolean(skuOriginal);
    const url = esEdicion ? `${API_PRODUCTOS}/${encodeURIComponent(skuOriginal)}` : API_PRODUCTOS;
    const method = esEdicion ? 'PUT' : 'POST';

    btn.disabled = true;
    btn.textContent = 'Guardando...';

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sku, nombre, categoria, stock, stockMinimo })
        });

        if (response.ok) {
            cerrarModalProducto();
            await cargarDatosDesdeMySQL();
            mostrarToast(esEdicion ? '✅ Producto actualizado en MySQL' : '✅ Producto registrado en MySQL');
        } else {
            mostrarToast('❌ Error: el SKU ya existe o hubo un problema.', 'error');
        }
    } catch (error) {
        console.error('Error de conexión:', error);
        mostrarToast('❌ No se pudo conectar con el servidor.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = esEdicion ? 'Guardar cambios' : 'Guardar producto';
    }
}

function editarProducto(sku) {
    abrirModalProducto(sku);
}

async function eliminarProducto(sku) {
    if (!confirm(`¿Eliminar definitivamente el producto ${sku} de la base de datos?`)) return;
    try {
        const response = await fetch(`${API_PRODUCTOS}/${encodeURIComponent(sku)}`, { method: 'DELETE' });
        if (response.ok) {
            await cargarDatosDesdeMySQL();
            mostrarToast(`🗑️ Producto ${sku} eliminado`);
        } else {
            mostrarToast('❌ No se pudo eliminar el producto.', 'error');
        }
    } catch (error) {
        console.error('Error eliminando:', error);
        mostrarToast('❌ Error de conexión al eliminar.', 'error');
    }
}

function registrarMovimiento(sku, tipo, cantidad, motivo) {
    const prod = productos.find(p => p.sku === sku);
    movimientosInventario.unshift({ id: `MOV-${Date.now()}`, fecha: new Date().toISOString(), sku, producto: prod ? prod.nombre : sku, tipo, cantidad, motivo: motivo || (tipo === 'entrada' ? 'Reposición de stock' : 'Salida de stock') });
    guardarMovimientos();
    renderizarHistorial();
}

async function moverStock(tipo) {
    const sku = document.getElementById('movimientoSku').value;
    const cantidad = Number(document.getElementById('movimientoCantidad').value);
    const motivo = document.getElementById('movimientoMotivo').value.trim();
    const prod = productos.find(p => p.sku === sku);
    
    if (!prod || cantidad <= 0) return;
    if (tipo === 'salida' && cantidad > prod.stock) {
        mostrarToast(`⚠️ Stock insuficiente. Disponible: ${prod.stock} unidades.`, 'error');
        return;
    }
    
    const nuevoStock = prod.stock + (tipo === 'entrada' ? cantidad : -cantidad);
    
    try {
        const response = await fetch(`${API_PRODUCTOS}/${encodeURIComponent(sku)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sku: prod.sku,
                nombre: prod.nombre,
                categoria: prod.categoria,
                stock: nuevoStock,
                stockMinimo: prod.stockMinimo
            })
        });

        if (response.ok) {
            registrarMovimiento(sku, tipo, cantidad, motivo); 
            document.getElementById('formMovimiento').reset();
            await cargarDatosDesdeMySQL();
            mostrarToast(`✅ ${tipo.toUpperCase()} registrada. Stock actualizado.`);
        }
    } catch (error) {
        console.error('Error actualizando stock:', error);
        mostrarToast('❌ Error actualizando stock.', 'error');
    }
}

function actualizarSelectorProductos() {
    const select = document.getElementById('movimientoSku');
    if (!select) return;
    const seleccionado = select.value;
    select.innerHTML = '<option value="">Seleccionar producto...</option>' + productos.map(p => `<option value="${escaparHTML(p.sku)}">${escaparHTML(p.sku)} — ${escaparHTML(p.nombre)}</option>`).join('');
    if (productos.some(p => p.sku === seleccionado)) select.value = seleccionado;
}

function renderizarHistorial() {
    const tbody = document.getElementById('tabla-movimientos');
    if (!tbody) return;
    const movimientos = movimientosInventario.slice(0, 50);
    tbody.innerHTML = movimientos.length ? '' : '<tr><td colspan="6" style="text-align:center;padding:20px;color:#7f8c8d">Aún no hay movimientos registrados.</td></tr>';
    movimientos.forEach(m => {
        const fila = document.createElement('tr');
        const fecha = new Date(m.fecha).toLocaleString('es-PE', { timeZone: 'America/Lima' });
        fila.innerHTML = `<td>${escaparHTML(fecha)}</td><td><strong>${escaparHTML(m.sku)}</strong></td><td>${escaparHTML(m.producto)}</td><td><span class="estado ${m.tipo === 'entrada' ? 'stock-disponible' : 'estado-enviado'}">${m.tipo.toUpperCase()}</span></td><td>${m.cantidad}</td><td>${escaparHTML(m.motivo)}</td>`;
        tbody.appendChild(fila);
    });
}

function sincronizarTipoMovimientoUI(tipo) {
    const select = document.getElementById('tipoMovimiento');
    if (select && select.value !== tipo) select.value = tipo;
    document.querySelectorAll('.mov-type-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tipo === tipo);
    });
    const submitBtn = document.getElementById('movimientoSubmit');
    if (submitBtn) {
        submitBtn.textContent = tipo === 'entrada' ? '📥 Registrar entrada' : '📤 Registrar salida';
        submitBtn.classList.toggle('is-salida', tipo === 'salida');
    }
    actualizarPreviewMovimiento();
}

function actualizarPreviewMovimiento() {
    const box = document.getElementById('movimientoPreview');
    if (!box) return;
    const sku = document.getElementById('movimientoSku')?.value;
    const tipo = document.getElementById('tipoMovimiento')?.value || 'entrada';
    const cantidad = Number(document.getElementById('movimientoCantidad')?.value || 0);
    const prod = productos.find(p => p.sku === sku);

    if (!prod) {
        box.innerHTML = '<span class="preview-muted">Selecciona un producto para ver su stock actual y la proyección del movimiento.</span>';
        box.className = 'mov-preview';
        return;
    }

    const delta = tipo === 'entrada' ? cantidad : -cantidad;
    const resultante = prod.stock + delta;
    const invalido = tipo === 'salida' && cantidad > prod.stock;
    box.className = `mov-preview ${invalido ? 'is-error' : tipo === 'entrada' ? 'is-entrada' : 'is-salida'}`;
    box.innerHTML = `
        <div><small>Stock actual</small><strong>${prod.stock} uds.</strong></div>
        <span class="preview-arrow">→</span>
        <div><small>Stock proyectado</small><strong>${invalido ? 'Insuficiente' : `${resultante} uds.`}</strong></div>
    `;
}

function actualizarReportesInventario() {
    if (!document.getElementById('reportesInventario')) return;
    const totalUnidades = productos.reduce((suma, producto) => suma + Number(producto.stock || 0), 0);
    const entradas = movimientosInventario.filter(m => m.tipo === 'entrada');
    const salidas = movimientosInventario.filter(m => m.tipo === 'salida');
    const cantEntradas = entradas.reduce((s, m) => s + Number(m.cantidad || 0), 0);
    const cantSalidas = salidas.reduce((s, m) => s + Number(m.cantidad || 0), 0);

    document.getElementById('reporteUnidades').textContent = totalUnidades.toLocaleString('es-PE');
    document.getElementById('reporteEntradas').textContent = entradas.length.toLocaleString('es-PE');
    document.getElementById('reporteSalidas').textContent = salidas.length.toLocaleString('es-PE');
    if (document.getElementById('reporteCantidadEntradas')) {
        document.getElementById('reporteCantidadEntradas').textContent = `${cantEntradas.toLocaleString('es-PE')} unidades ingresadas`;
    }
    if (document.getElementById('reporteCantidadSalidas')) {
        document.getElementById('reporteCantidadSalidas').textContent = `${cantSalidas.toLocaleString('es-PE')} unidades retiradas`;
    }

    const total = Math.max(1, productos.length);
    const disp = productos.filter(p => p.stock >= p.stockMinimo).length;
    const bajo = productos.filter(p => p.stock > 0 && p.stock < p.stockMinimo).length;
    const agot = productos.filter(p => p.stock === 0).length;

    const pDisp = Math.round((disp / total) * 100);
    const pBajo = Math.round((bajo / total) * 100);
    const pAgot = Math.max(0, 100 - pDisp - pBajo);

    if (document.getElementById('barraDisponibles')) document.getElementById('barraDisponibles').style.width = `${pDisp}%`;
    if (document.getElementById('barraStockBajo')) document.getElementById('barraStockBajo').style.width = `${pBajo}%`;
    if (document.getElementById('barraAgotados')) document.getElementById('barraAgotados').style.width = `${pAgot}%`;
    if (document.getElementById('leyendaSalud')) {
        document.getElementById('leyendaSalud').innerHTML = `
            <span><i class="dot-ok"></i> Disponibles: <strong>${disp}</strong> (${pDisp}%)</span>
            <span><i class="dot-warn"></i> Stock bajo: <strong>${bajo}</strong> (${pBajo}%)</span>
            <span><i class="dot-err"></i> Agotados: <strong>${agot}</strong> (${pAgot}%)</span>
        `;
    }

    const catBox = document.getElementById('resumenCategorias');
    if (catBox) {
        const porCat = {};
        productos.forEach(p => {
            porCat[p.categoria] = (porCat[p.categoria] || 0) + Number(p.stock || 0);
        });
        catBox.innerHTML = Object.entries(porCat)
            .sort((a, b) => b[1] - a[1])
            .map(([cat, uds]) => `<div class="cat-chip"><span>${escaparHTML(cat)}</span><strong>${uds} uds.</strong></div>`)
            .join('') || '<span style="color:#64748b;font-size:13px">Sin datos de categorías</span>';
    }
}

function exportarReporteInventario() {
    if (!productos.length) {
        mostrarToast('⚠️ No hay productos para exportar.', 'error');
        return;
    }
    const filas = [['SKU', 'Producto', 'Categoria', 'Stock', 'Stock Minimo', 'Estado']];
    productos.forEach(p => {
        const est = estadoProducto(p).texto;
        filas.push([p.sku, `"${String(p.nombre).replace(/"/g, '""')}"`, p.categoria, p.stock, p.stockMinimo, est]);
    });
    const csv = '\uFEFF' + filas.map(f => f.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `novatech_inventario_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    mostrarToast('📄 Reporte CSV descargado correctamente.');
}

function actualizarVistaInventario() {
    mostrarInventario();
    actualizarEstadisticasInventario();
    actualizarSelectorProductos();
    actualizarPreviewMovimiento();
    renderizarHistorial();
    actualizarReportesInventario();
    const ultima = document.getElementById('ultimaActualizacion');
    if (ultima) ultima.textContent = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });
}

function actualizarInventario() {
    cargarDatosDesdeMySQL().then(() => {
        mostrarToast('✅ Inventario sincronizado con MySQL');
    });
}

// ============================================
// DASHBOARD ANALÍTICO, STOCK CRÍTICO Y RECORDATORIOS
// ============================================
const CLAVE_RECORDATORIOS = 'novatech_recordatorios_v1';

function renderizarDashboardAnalitico() {
    if (!document.getElementById('chartEstadosPedidos')) return;
    renderizarGraficaPedidos();
    renderizarGraficaCategorias();
    renderizarStocksCriticos();
    renderizarRecordatorios();
}

function renderizarGraficaPedidos() {
    const svgEl = document.getElementById('chartEstadosPedidos');
    const legendEl = document.getElementById('leyendaEstadosPedidos');
    const centerEl = document.getElementById('chartPedidosTotal');
    if (!svgEl || !legendEl) return;

    const estados = [
        { key: 'entregado', label: 'Entregados', color: '#10b981' },
        { key: 'enviado', label: 'Enviados', color: '#0ea5e9' },
        { key: 'pendiente', label: 'Pendientes', color: '#f59e0b' },
        { key: 'cancelado', label: 'Cancelados', color: '#ef4444' }
    ];

    const total = pedidos.length || 1;
    if (centerEl) centerEl.textContent = pedidos.length;

    const radio = 54;
    const circunferencia = 2 * Math.PI * radio;
    let offset = 0;

    svgEl.innerHTML = `<circle cx="70" cy="70" r="${radio}" fill="none" stroke="#e2e8f0" stroke-width="18"></circle>`;
    legendEl.innerHTML = '';

    estados.forEach(est => {
        const items = pedidos.filter(p => p.estado === est.key);
        const count = items.length;
        const monto = items.reduce((s, p) => s + Number(p.total || 0), 0);
        const pct = pedidos.length ? Math.round((count / total) * 100) : 0;
        const segmento = (count / total) * circunferencia;

        if (count > 0) {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '70');
            circle.setAttribute('cy', '70');
            circle.setAttribute('r', String(radio));
            circle.setAttribute('fill', 'none');
            circle.setAttribute('stroke', est.color);
            circle.setAttribute('stroke-width', '18');
            circle.setAttribute('stroke-dasharray', `${segmento} ${circunferencia - segmento}`);
            circle.setAttribute('stroke-dashoffset', String(-offset));
            circle.setAttribute('transform', 'rotate(-90 70 70)');
            svgEl.appendChild(circle);
            offset += segmento;
        }

        legendEl.innerHTML += `
            <div class="legend-row">
                <span class="legend-label"><i style="background:${est.color}"></i>${est.label}</span>
                <span class="legend-val"><strong>${count}</strong> (${pct}%) · S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
        `;
    });
}

function renderizarGraficaCategorias() {
    const cont = document.getElementById('chartStockCategorias');
    if (!cont) return;
    if (!productos.length) {
        cont.innerHTML = '<p class="empty-msg">Sin datos de inventario.</p>';
        return;
    }

    const mapa = {};
    productos.forEach(p => {
        const cat = p.categoria || 'Otros';
        if (!mapa[cat]) mapa[cat] = { unidades: 0, alertas: 0, total: 0 };
        mapa[cat].unidades += Number(p.stock || 0);
        mapa[cat].total += 1;
        if (p.stock === 0 || p.stock < p.stockMinimo) mapa[cat].alertas += 1;
    });

    const entradas = Object.entries(mapa).sort((a, b) => b[1].unidades - a[1].unidades);
    const maxUnidades = Math.max(1, ...entradas.map(([, d]) => d.unidades));
    const colores = ['#0284c7', '#2563eb', '#0d9488', '#7c3aed', '#0891b2', '#4f46e5'];

    cont.innerHTML = entradas.map(([cat, data], idx) => {
        const ancho = Math.max(4, Math.round((data.unidades / maxUnidades) * 100));
        const color = colores[idx % colores.length];
        return `
            <div class="cat-bar-item">
                <div class="cat-bar-head">
                    <span><strong>${escaparHTML(cat)}</strong> <small>(${data.total} prod.)</small></span>
                    <span><strong>${data.unidades}</strong> uds.${data.alertas ? ` · <em class="cat-alert">${data.alertas} alerta(s)</em>` : ''}</span>
                </div>
                <div class="cat-bar-track">
                    <div class="cat-bar-fill" style="width:${ancho}%; background:${color};"></div>
                </div>
            </div>
        `;
    }).join('');
}

function renderizarStocksCriticos() {
    const cont = document.getElementById('listaStockCritico');
    const badge = document.getElementById('badgeStockCritico');
    if (!cont) return;

    const criticos = productos
        .filter(p => p.stock === 0 || p.stock < p.stockMinimo)
        .sort((a, b) => (a.stock - b.stock) || ((a.stock / Math.max(1, a.stockMinimo)) - (b.stock / Math.max(1, b.stockMinimo))));

    if (badge) badge.textContent = `${criticos.length} en alerta`;

    if (!criticos.length) {
        cont.innerHTML = '<div class="empty-ok">✅ Todo el catálogo supera su stock mínimo.</div>';
        return;
    }

    cont.innerHTML = criticos.slice(0, 8).map(p => {
        const agotado = p.stock === 0;
        const pct = Math.min(100, Math.round((p.stock / Math.max(1, p.stockMinimo)) * 100));
        return `
            <div class="critical-item ${agotado ? 'is-agotado' : 'is-bajo'}">
                <div class="critical-main">
                    <div class="critical-title">
                        <span class="critical-badge ${agotado ? 'badge-red' : 'badge-amber'}">${agotado ? 'CRÍTICO · AGOTADO' : 'STOCK BAJO'}</span>
                        <strong>${escaparHTML(p.nombre)}</strong>
                    </div>
                    <small>${escaparHTML(p.sku)} · ${escaparHTML(p.categoria)} · Stock: <strong>${p.stock}</strong> / Mín: ${p.stockMinimo}</small>
                    <div class="critical-meter"><span style="width:${pct}%"></span></div>
                </div>
                <a class="critical-action" href="inventario.html">Reponer →</a>
            </div>
        `;
    }).join('');
}

function obtenerRecordatorios() {
    const porDefecto = [
        { id: 'rem-1', texto: 'Revisar reposición de productos agotados en almacén', prioridad: 'alta', hecho: false },
        { id: 'rem-2', texto: 'Confirmar despacho de pedidos en estado pendiente', prioridad: 'media', hecho: false },
        { id: 'rem-3', texto: 'Verificar tickets críticos en Mesa de Incidencias', prioridad: 'normal', hecho: false }
    ];
    return cargarLista(CLAVE_RECORDATORIOS, porDefecto);
}

function guardarRecordatorios(lista) {
    localStorage.setItem(CLAVE_RECORDATORIOS, JSON.stringify(lista));
}

function renderizarRecordatorios() {
    const cont = document.getElementById('listaRecordatorios');
    if (!cont) return;
    const lista = obtenerRecordatorios();

    if (!lista.length) {
        cont.innerHTML = '<p class="empty-msg">No hay recordatorios pendientes.</p>';
        return;
    }

    cont.innerHTML = lista.map(r => `
        <div class="reminder-item ${r.hecho ? 'is-done' : ''}">
            <label class="reminder-check">
                <input type="checkbox" ${r.hecho ? 'checked' : ''} onchange="alternarRecordatorio('${escaparHTML(r.id)}')">
                <span>${escaparHTML(r.texto)}</span>
            </label>
            <div class="reminder-meta">
                <span class="rem-prio prio-${escaparHTML(r.prioridad)}">${escaparHTML(r.prioridad.toUpperCase())}</span>
                <button type="button" class="rem-del" onclick="eliminarRecordatorio('${escaparHTML(r.id)}')" aria-label="Eliminar recordatorio">✕</button>
            </div>
        </div>
    `).join('');
}

function agregarRecordatorio(texto, prioridad) {
    const lista = obtenerRecordatorios();
    lista.unshift({ id: `rem-${Date.now()}`, texto, prioridad: prioridad || 'media', hecho: false });
    guardarRecordatorios(lista);
    renderizarRecordatorios();
    mostrarToast('📌 Recordatorio agregado');
}

function alternarRecordatorio(id) {
    const lista = obtenerRecordatorios().map(r => r.id === id ? { ...r, hecho: !r.hecho } : r);
    guardarRecordatorios(lista);
    renderizarRecordatorios();
}

function eliminarRecordatorio(id) {
    const lista = obtenerRecordatorios().filter(r => r.id !== id);
    guardarRecordatorios(lista);
    renderizarRecordatorios();
}

// ============================================
// SISTEMA DE SESIONES Y UTILERÍA
// ============================================
function mostrarInfoSistema() {
    const elUltimaAct = document.getElementById('ultimaActualizacion');
    if (elUltimaAct) elUltimaAct.textContent = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });
    
    if(document.getElementById('estadoPipeline')) {
        document.getElementById('estadoPipeline').textContent = '✅ Exitoso';
        document.getElementById('estadoPipeline').className = 'text-success';
    }
    if(document.getElementById('estadoContenedor')) {
        document.getElementById('estadoContenedor').textContent = '✅ Activo (DB Conectada)';
        document.getElementById('estadoContenedor').className = 'text-success';
    }
}

function gestionarSesion() {
    const usuarioActivo = localStorage.getItem('usuarioNovaTech');
    const esPaginaLogin = window.location.pathname.toLowerCase().includes('login.html');

    if (!usuarioActivo && !esPaginaLogin) {
        window.location.href = 'Login.html';
        return;
    }
    if (usuarioActivo && esPaginaLogin) {
        window.location.href = 'index.html';
        return;
    }
    if (usuarioActivo && !esPaginaLogin) {
        const sidebarBottom = document.querySelector('.sidebar-bottom');
        if (sidebarBottom && !document.getElementById('btnCerrarSesion')) {
            const perfilHTML = `
                <div class="admin-profile" style="display:flex; align-items:center; gap:10px; background:rgba(255,255,255,0.05); padding:10px; border-radius:10px; margin-bottom:10px;">
                    <div class="avatar" style="width:30px; height:30px; background:#667eea; border-radius:50%; display:grid; place-items:center; color:white;">${usuarioActivo.charAt(0).toUpperCase()}</div>
                    <div><strong style="color:white; font-size:12px;">${usuarioActivo}</strong><small style="color:#94a2b5; font-size:10px; display:block;">Conectado</small></div>
                </div>
                <button id="btnCerrarSesion" class="logout-button" style="width:100%; text-align:left; background:transparent; color:#b8c4d4; border:1px solid rgba(255,255,255,0.1); padding:8px; border-radius:8px; cursor:pointer;"><span>🚪</span> Cerrar sesión</button>
            `;
            sidebarBottom.insertAdjacentHTML('afterbegin', perfilHTML);
            document.getElementById('btnCerrarSesion').addEventListener('click', function() {
                localStorage.removeItem('usuarioNovaTech');
                window.location.href = 'Login.html';
            });
        }
    }
}

function inicializarLogin() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); 
        const user = document.getElementById('username').value.trim();
        const pass = document.getElementById('password').value;
        const loginError = document.getElementById('loginError');
        
        if (user === 'admin' && pass === '12345') {
            loginError.style.color = '#27ae60';
            loginError.textContent = 'Acceso concedido...';
            localStorage.setItem('usuarioNovaTech', 'Administrador'); 
            setTimeout(() => window.location.href = 'index.html', 800);
        } else {
            loginError.style.color = '#b33d3d'; 
            loginError.textContent = 'Usuario o contraseña incorrectos.';
        }
    });
}

// ============================================
// INICIALIZAR EVENTOS DEL DOM
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    gestionarSesion();

    if (document.getElementById('version')) {
        document.getElementById('version').textContent = '2.1.0';
        mostrarInfoSistema();
    }
    
    if (document.getElementById('loginForm')) {
        inicializarLogin();
    } else {
        const formRec = document.getElementById('formRecordatorio');
        if (formRec) {
            renderizarRecordatorios();
            formRec.addEventListener('submit', function(e) {
                e.preventDefault();
                const textoEl = document.getElementById('recordatorioTexto');
                const prioEl = document.getElementById('recordatorioPrioridad');
                const texto = textoEl?.value.trim();
                if (!texto) return;
                agregarRecordatorio(texto, prioEl?.value || 'media');
                formRec.reset();
            });
        }
        cargarDatosDesdeMySQL();
    }
});