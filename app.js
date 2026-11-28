/* ==========================================================================
   CONFIGURACIÓN SNACKPAW
   Aquí puedes actualizar precios, agregar nuevos premios o cambiar WhatsApp.
   ========================================================================== */
const SNACKPAW_CONFIG = {
  nombre: 'SnackPaw',
  whatsappNumero: '525512648356',
  whatsappVisible: '55 1264 8356',
  instagramUrl: 'https://www.instagram.com/snackpaw.mx/',
  instagramHandle: '@snackpaw.mx',
  moneda: 'MXN',
  productos: [
    {
      clave: 'higado',
      nombre: 'Hígado de Pollo',
      subtitulo: 'Deshidratado 100% natural · 1 solo ingrediente',
      presentacion: 'Bolsa de 50 g',
      precio: 60,
      categoria: 'Deshidratados',
      mascotas: 'Perros y Gatos',
      acento: 'honey',
      imagen: 'images/higado-pollo.jpg',
      beneficios: [
        'Textura crocante de un solo ingrediente, sin harinas ni sal',
        'Alto en hierro, proteínas y vitamina A natural',
        'Ideal para entrenamiento, paseos y premios diarios'
      ]
    },
    {
      clave: 'mollejas',
      nombre: 'Mollejas de Pollo',
      subtitulo: 'Deshidratadas 100% natural · 1 solo ingrediente',
      presentacion: 'Bolsa de 50 g',
      precio: 60,
      categoria: 'Deshidratados',
      mascotas: 'Perros y Gatos',
      acento: 'blue',
      imagen: 'images/mollejas-pollo.jpg',
      beneficios: [
        'Músculo magro, bajo en grasa y cero conservadores',
        'Rico en proteína limpia, zinc y vitamina B12',
        'Bocados firmes que disfrutan tanto perros como gatos'
      ]
    }
  ]
};

const STORAGE_KEY = 'snackpaw_carrito_v2';
let filtroActivo = 'Todos';
let carrito = cargarCarrito();
let toastTimer = null;

function cargarCarrito() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
  } catch {
    // Funciona en memoria si el navegador bloquea almacenamiento local.
  }
}

function fmtMXN(monto) {
  return `$${Number(monto || 0).toLocaleString('es-MX')} ${SNACKPAW_CONFIG.moneda}`;
}

function obtenerProducto(clave) {
  return SNACKPAW_CONFIG.productos.find((p) => p.clave === clave);
}

function calcularResumen() {
  let total = 0;
  let piezas = 0;
  const lineas = [];

  for (const prod of SNACKPAW_CONFIG.productos) {
    const qty = carrito[prod.clave] || 0;
    if (qty > 0) {
      const subtotal = qty * prod.precio;
      total += subtotal;
      piezas += qty;
      lineas.push({ producto: prod, cantidad: qty, subtotal });
    }
  }
  return { total, piezas, lineas };
}

function mostrarToast(mensaje) {
  const el = document.getElementById('toast');
  el.textContent = mensaje;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2400);
}

/* ==========================================================================
   Filtros (se muestran automáticamente cuando tengas 4 o más productos)
   ========================================================================== */
function renderFiltros() {
  const bar = document.getElementById('filter-bar');
  const categorias = ['Todos', ...new Set(SNACKPAW_CONFIG.productos.map((p) => p.categoria))];

  if (SNACKPAW_CONFIG.productos.length < 4 || categorias.length <= 2) {
    bar.classList.remove('is-visible');
    bar.innerHTML = '';
    return;
  }

  bar.classList.add('is-visible');
  bar.innerHTML = categorias
    .map(
      (cat) => `
      <button type="button" class="filter-btn ${cat === filtroActivo ? 'is-active' : ''}" data-filter="${cat}">
        ${cat}
      </button>`
    )
    .join('');

  bar.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filtroActivo = btn.dataset.filter;
      renderFiltros();
      renderProductos();
    });
  });
}

/* ==========================================================================
   Renderizado de productos
   ========================================================================== */
function renderProductos() {
  const grid = document.getElementById('productos-grid');
  const visibles =
    filtroActivo === 'Todos'
      ? SNACKPAW_CONFIG.productos
      : SNACKPAW_CONFIG.productos.filter((p) => p.categoria === filtroActivo);

  const checkSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

  grid.innerHTML = visibles
    .map((prod) => {
      const qty = carrito[prod.clave] || 0;
      const isHoney = prod.acento === 'honey';
      const controlHtml =
        qty === 0
          ? `<button type="button" class="btn-add" data-action="inc" data-clave="${prod.clave}">
               <span aria-hidden="true">+</span> Agregar
             </button>`
          : `<div class="qty-stepper" aria-label="Cantidad de ${prod.nombre}">
               <button type="button" class="qty-btn" data-action="dec" data-clave="${prod.clave}" aria-label="Quitar una bolsa">−</button>
               <span class="qty-value">${qty}</span>
               <button type="button" class="qty-btn" data-action="inc" data-clave="${prod.clave}" aria-label="Agregar una bolsa">+</button>
             </div>`;

      return `
        <article class="product-card">
          <div class="product-accent-bar ${isHoney ? 'product-accent-bar--honey' : ''}"></div>
          <div class="product-stage">
            <div class="product-stage-tags">
              <span class="tag-pill ${isHoney ? 'tag-pill--honey' : ''}">${prod.presentacion}</span>
              <span class="tag-pill tag-pill--pet">${prod.mascotas}</span>
            </div>
            <img src="${prod.imagen}" alt="${prod.nombre} SnackPaw (${prod.presentacion})" class="product-photo" loading="eager" />
          </div>
          <div class="product-body">
            <div class="product-header">
              <h3 class="product-name">${prod.nombre}</h3>
              <div class="product-price">$${prod.precio}<small>${SNACKPAW_CONFIG.moneda}</small></div>
            </div>
            <p class="product-sub">${prod.subtitulo}</p>
            <ul class="product-benefits">
              ${prod.beneficios.map((b) => `<li>${checkSvg}<span>${b}</span></li>`).join('')}
            </ul>
            <div class="product-footer">
              <span class="product-weight-note">${prod.presentacion} · Empaque resellable</span>
              ${controlHtml}
            </div>
          </div>
        </article>`;
    })
    .join('');
}

/* ==========================================================================
   Mensaje de WhatsApp con pago y zona de entrega
   ========================================================================== */
function construirTextoWhatsApp() {
  const resumen = calcularResumen();
  if (resumen.piezas === 0) {
    return '¡Hola SnackPaw! Me interesa conocer disponibilidad de sus premios naturales (Hígado de Pollo 50 g y Mollejas de Pollo 50 g).';
  }

  const entrega = document.getElementById('select-entrega').value;
  const pago = document.getElementById('select-pago').value;
  const nombre = document.getElementById('input-nombre').value.trim();

  const lineas = ['¡Hola SnackPaw! Me gustaría hacer el siguiente pedido:', ''];
  resumen.lineas.forEach(({ producto, cantidad, subtotal }) => {
    lineas.push(`• ${cantidad}x ${producto.nombre} (${producto.presentacion}) — ${fmtMXN(subtotal)}`);
  });
  lineas.push('', `Total estimado: ${fmtMXN(resumen.total)}`);

  lineas.push('');
  if (nombre) lineas.push(`Nombre / Mascota: ${nombre}`);
  lineas.push(`Entrega: ${entrega}`);
  lineas.push(`Forma de pago: ${pago}`);
  lineas.push('', '¿Me confirmas disponibilidad y horario? ¡Gracias!');
  return lineas.join('\n');
}

function construirUrlWhatsApp(textoPersonalizado) {
  const texto = textoPersonalizado || construirTextoWhatsApp();
  return `https://wa.me/${SNACKPAW_CONFIG.whatsappNumero}?text=${encodeURIComponent(texto)}`;
}

/* ==========================================================================
   Renderizado de la barra inferior y el modal del pedido
   ========================================================================== */
function renderCarrito() {
  const resumen = calcularResumen();

  document.getElementById('cart-total').textContent = fmtMXN(resumen.total);
  document.getElementById('cart-count').textContent = `(${resumen.piezas} ${resumen.piezas === 1 ? 'bolsa' : 'bolsas'})`;

  const waUrl = construirUrlWhatsApp();
  document.getElementById('btn-wa-bar').setAttribute('href', waUrl);
  document.getElementById('btn-modal-wa').setAttribute('href', waUrl);

  // Actualizar contenido del modal
  const itemsWrap = document.getElementById('modal-items');
  const formWrap = document.getElementById('modal-form');
  const previewWrap = document.getElementById('wa-preview-wrap');
  const btnClear = document.getElementById('btn-clear-cart');

  document.getElementById('modal-total').textContent = fmtMXN(resumen.total);

  if (resumen.piezas === 0) {
    itemsWrap.innerHTML =
      '<div class="modal-empty">Aún no agregas bolsas. Toca <strong>+ Agregar</strong> en el menú para armar tu pedido.</div>';
    formWrap.style.display = 'none';
    previewWrap.style.display = 'none';
    btnClear.style.display = 'none';
  } else {
    itemsWrap.innerHTML = resumen.lineas
      .map(
        ({ producto, cantidad, subtotal }) => `
        <div class="modal-item-row">
          <div>
            <div class="modal-item-title">${producto.nombre}</div>
            <div class="modal-item-sub">${producto.presentacion} · ${fmtMXN(subtotal)}</div>
          </div>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-action="dec" data-clave="${producto.clave}" aria-label="Quitar uno">−</button>
            <span class="qty-value">${cantidad}</span>
            <button type="button" class="qty-btn" data-action="inc" data-clave="${producto.clave}" aria-label="Agregar uno">+</button>
          </div>
        </div>`
      )
      .join('');
    formWrap.style.display = 'flex';
    previewWrap.style.display = 'block';
    btnClear.style.display = 'inline-block';
    document.getElementById('wa-preview').textContent = construirTextoWhatsApp();
  }
}

function cambiarCantidad(clave, delta) {
  const actual = carrito[clave] || 0;
  const nuevo = Math.max(0, actual + delta);
  if (nuevo === 0) delete carrito[clave];
  else carrito[clave] = nuevo;
  guardarCarrito();
  renderProductos();
  renderCarrito();
  if (delta > 0 && actual === 0) {
    const prod = obtenerProducto(clave);
    if (prod) mostrarToast(`Agregaste ${prod.nombre}`);
  }
}

function abrirModal() {
  renderCarrito();
  const modal = document.getElementById('modal-pedido');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function cerrarModal() {
  const modal = document.getElementById('modal-pedido');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

async function copiarTexto(texto) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(texto);
      mostrarToast('Pedido copiado. Pégalo en WhatsApp.');
      return;
    }
  } catch {
    // Fallback abajo
  }
  const ta = document.createElement('textarea');
  ta.value = texto;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    mostrarToast('Pedido copiado. Pégalo en WhatsApp.');
  } catch {
    mostrarToast('Selecciona el recuadro verde para copiar tu pedido.');
  }
  document.body.removeChild(ta);
}

/* ==========================================================================
   Inicialización
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderFiltros();
  renderProductos();
  renderCarrito();

  // Clics en tarjetas de productos
  document.getElementById('productos-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    cambiarCantidad(btn.dataset.clave, btn.dataset.action === 'inc' ? 1 : -1);
  });

  // Clics dentro del modal (+ / -)
  document.getElementById('modal-items').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    cambiarCantidad(btn.dataset.clave, btn.dataset.action === 'inc' ? 1 : -1);
  });

  // Atajo "Probar 1 de cada uno ($120)"
  document.getElementById('btn-combo-duo').addEventListener('click', () => {
    carrito.higado = (carrito.higado || 0) + 1;
    carrito.mollejas = (carrito.mollejas || 0) + 1;
    guardarCarrito();
    renderProductos();
    renderCarrito();
    mostrarToast('¡Agregaste 1 Hígado + 1 Mollejas ($120 MXN)!');
  });

  // Abrir / cerrar modal (botón, clic afuera o tecla Escape)
  document.getElementById('btn-ver-pedido').addEventListener('click', abrirModal);
  document.getElementById('btn-cerrar-modal').addEventListener('click', cerrarModal);
  document.getElementById('modal-pedido').addEventListener('click', (e) => {
    if (e.target.id === 'modal-pedido') cerrarModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarModal();
  });

  // Campos de entrega/pago actualizan vista previa y URL en vivo
  ['select-entrega', 'select-pago', 'input-nombre'].forEach((id) => {
    const el = document.getElementById(id);
    const sync = () => {
      document.getElementById('wa-preview').textContent = construirTextoWhatsApp();
      const url = construirUrlWhatsApp();
      document.getElementById('btn-wa-bar').setAttribute('href', url);
      document.getElementById('btn-modal-wa').setAttribute('href', url);
    };
    el.addEventListener('input', sync);
    el.addEventListener('change', sync);
  });

  // Copiar y limpiar
  document.getElementById('btn-copy-order').addEventListener('click', () => {
    copiarTexto(construirTextoWhatsApp());
  });
  document.getElementById('btn-clear-cart').addEventListener('click', () => {
    carrito = {};
    guardarCarrito();
    renderProductos();
    renderCarrito();
    mostrarToast('Pedido reiniciado.');
  });

  // Botón "Avísame" de Jabones Naturales
  document.getElementById('btn-soon-wa').setAttribute(
    'href',
    construirUrlWhatsApp('¡Hola SnackPaw! Me gustaría que me avisen cuando lancen los Jabones Naturales para Perro.')
  );
});
