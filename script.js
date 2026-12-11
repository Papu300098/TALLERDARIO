const CLAVE = 'tallerDatosV2';
const STOCK_MINIMO = 5;
const ESTADOS = ['Recibido', 'Pendiente de aprobación', 'En reparación', 'En pintura', 'En secado', 'Listo para entregar', 'Entregado'];
const ETAPAS = ['Antes', 'Durante', 'Después'];
const SECCIONES = [
  ['panel', 'Panel principal'], ['materiales', 'Materiales'], ['clientes', 'Clientes'],
  ['vehiculos', 'Vehículos y trabajos'], ['presupuestos', 'Presupuestos'], ['movimientos', 'Ingresos y gastos'],
  ['fotos', 'Fotos'], ['tareas', 'Agenda y entregas'], ['usuarios', 'Usuarios']
];

let datos = datosVacios();
let editando = {};
let temporizadorAviso;

function datosVacios() {
  return { usuarios: [], clientes: [], vehiculos: [], materiales: [], presupuestos: [], movimientos: [], fotos: [], tareas: [] };
}

const datosEjemplo = {
  usuarios: [
    { id: 1, nombre: 'Dueño del taller', usuario: 'admin', clave: 'admin123', rol: 'Administrador' },
    { id: 2, nombre: 'Empleado de prueba', usuario: 'empleado', clave: '1234', rol: 'Empleado' }
  ],
  clientes: [
    { id: 1, nombre: 'Martín', apellido: 'Gómez', telefono: '2235551234', email: 'martin@mail.com' },
    { id: 2, nombre: 'Laura', apellido: 'Fernández', telefono: '2235559876', email: '' },
    { id: 3, nombre: 'Diego', apellido: 'Ruiz', telefono: '2235554321', email: '' }
  ],
  vehiculos: [
    { id: 1, marca: 'Toyota', modelo: 'Corolla', anio: 2018, patente: 'AB123CD', color: 'Gris', clienteId: 1, danos: 'Abolladura en puerta delantera', trabajo: 'Reparar y pintar puerta', ingreso: '2026-10-12', entrega: '2026-10-21', estado: 'En pintura' },
    { id: 2, marca: 'Ford', modelo: 'Fiesta', anio: 2015, patente: 'AA456EF', color: 'Rojo', clienteId: 2, danos: 'Rayones en paragolpes', trabajo: 'Pintar paragolpes', ingreso: '2026-10-15', entrega: '2026-10-24', estado: 'En reparación' },
    { id: 3, marca: 'Volkswagen', modelo: 'Gol', anio: 2012, patente: 'AC789GH', color: 'Blanco', clienteId: 3, danos: 'Choque trasero', trabajo: 'Cambiar y pintar baúl', ingreso: '2026-10-18', entrega: '2026-10-30', estado: 'Pendiente de aprobación' },
    { id: 4, marca: 'Renault', modelo: 'Clio', anio: 2010, patente: 'AB321IJ', color: 'Negro', clienteId: 1, danos: 'Pintura desgastada', trabajo: 'Pintura completa', ingreso: '2026-10-05', entrega: '2026-10-17', estado: 'Listo para entregar' }
  ],
  materiales: [
    { id: 1, nombre: 'Pintura base gris', categoria: 'Pintura', cantidad: 8, precio: 18500, fecha: '2026-10-02' },
    { id: 2, nombre: 'Barniz bicomponente', categoria: 'Barniz', cantidad: 12, precio: 24000, fecha: '2026-10-08' },
    { id: 3, nombre: 'Masilla plástica', categoria: 'Masilla', cantidad: 3, precio: 6500, fecha: '2026-09-28' },
    { id: 4, nombre: 'Lija al agua P800', categoria: 'Lija', cantidad: 40, precio: 450, fecha: '2026-10-10' },
    { id: 5, nombre: 'Diluyente', categoria: 'Diluyente', cantidad: 2, precio: 5200, fecha: '2026-09-30' }
  ],
  presupuestos: [
    { id: 1, clienteId: 1, vehiculo: 'Toyota Corolla AB123CD', descripcion: 'Reparación y pintura de puerta delantera', materiales: 85000, manoObra: 120000, extras: 10000, emision: '2026-10-10', vencimiento: '2026-10-24', estado: 'Aprobado' },
    { id: 2, clienteId: 3, vehiculo: 'Volkswagen Gol AC789GH', descripcion: 'Cambio y pintura de baúl', materiales: 210000, manoObra: 150000, extras: 15000, emision: '2026-10-18', vencimiento: '2026-11-01', estado: 'Pendiente' }
  ],
  movimientos: [
    { id: 1, tipo: 'Ingreso', categoria: 'Pago de cliente', monto: 215000, fecha: '2026-10-10', detalle: 'Pago Corolla' },
    { id: 2, tipo: 'Ingreso', categoria: 'Pago de cliente', monto: 90000, fecha: '2026-10-16', detalle: 'Seña Fiesta' },
    { id: 3, tipo: 'Gasto', categoria: 'Materiales', monto: 85000, fecha: '2026-10-02', detalle: 'Pinturas' },
    { id: 4, tipo: 'Gasto', categoria: 'Repuestos', monto: 60000, fecha: '2026-10-08', detalle: 'Paragolpes Gol' },
    { id: 5, tipo: 'Gasto', categoria: 'Herramientas y mantenimiento', monto: 18000, fecha: '2026-10-12', detalle: 'Mantenimiento del compresor' },
    { id: 6, tipo: 'Gasto', categoria: 'Otros', monto: 25000, fecha: '2026-10-14', detalle: 'Servicios del taller' }
  ],
  fotos: [],
  tareas: [
    { id: 1, tipo: 'Turno de cliente', titulo: 'Turno Sr. Ruiz, ver presupuesto', fecha: '2026-10-20', hecha: false },
    { id: 2, tipo: 'Compra de materiales', titulo: 'Comprar masilla y diluyente', fecha: '2026-10-18', hecha: false },
    { id: 3, tipo: 'Ingreso programado', titulo: 'Ingreso Peugeot 208', fecha: '2026-10-22', hecha: false },
    { id: 4, tipo: 'Tarea pendiente', titulo: 'Pedir repuestos para el Gol', fecha: '2026-10-25', hecha: false }
  ]
};

function cargarDatos() {
  let guardado = null;
  try { guardado = JSON.parse(localStorage.getItem(CLAVE)); }
  catch (error) { console.error('Datos guardados dañados', error); }
  datos = Object.assign(datosVacios(), guardado || structuredClone(datosEjemplo));
  guardarDatos();
}

function guardarDatos() {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); }
  catch (error) { avisar('No hay espacio en el navegador. Eliminá fotos para continuar.'); }
}

function guardarYRenderizar() { guardarDatos(); renderTodo(); }

function usuarioActual() {
  const id = sessionStorage.getItem('sesionTaller');
  return datos.usuarios.find((u) => u.id == id) || null;
}
function cerrarSesion() {
  sessionStorage.removeItem('sesionTaller');
  location.href = 'index.html';
}

const $ = (selector) => document.querySelector(selector);
const lista = (textos) => () => textos.map((t) => [t, t]);
const hoy = () => new Date().toLocaleDateString('sv');
const dinero = (n) => '$' + Number(n || 0).toLocaleString('es-AR');
const fechaCorta = (f) => (f ? f.split('-').reverse().join('/') : '');
const sumar = (registros) => registros.reduce((total, r) => total + r.monto, 0);
const totalPresupuesto = (p) => p.materiales + p.manoObra + p.extras;

function crear(etiqueta, propiedades = {}, hijos = []) {
  const elemento = document.createElement(etiqueta);
  Object.assign(elemento, propiedades);
  elemento.append(...[].concat(hijos));
  return elemento;
}
function nuevoId(entidad) { return Math.max(0, ...datos[entidad].map((r) => r.id)) + 1; }
function nombreCliente(id) {
  const c = datos.clientes.find((c) => c.id == id);
  return c ? c.nombre + ' ' + c.apellido : 'Sin cliente';
}
function descVehiculo(id) {
  const v = datos.vehiculos.find((v) => v.id == id);
  return v ? v.marca + ' ' + v.modelo + ' ' + v.patente : 'Sin vehículo';
}
function etiqueta(texto, clase) {
  return crear('span', { className: 'etiqueta ' + (clase || texto.toLowerCase()), textContent: texto });
}
function estadoFecha(fecha, hecha) {
  if (hecha) return 'hecha';
  if (fecha < hoy()) return 'atrasada';
  return (new Date(fecha) - new Date(hoy())) / 86400000 <= 3 ? 'proxima' : 'pendiente';
}
const TEXTO_ESTADO_FECHA = { hecha: 'Hecha', atrasada: 'Atrasada', proxima: 'Próxima', pendiente: 'Pendiente' };

function avisar(texto) {
  const aviso = $('#aviso');
  aviso.textContent = texto;
  aviso.classList.remove('oculto');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.add('oculto'), 3500);
}

function tarjeta(titulo, valor, detalle = '', destino = '', clase = '') {
  const t = crear('div', { className: 'tarjeta ' + clase }, [crear('span', { textContent: titulo }), crear('strong', { textContent: valor }), crear('small', { textContent: detalle })]);
  if (destino) { t.classList.add('enlace'); t.onclick = () => (location.href = destino + '.html'); }
  return t;
}

const opClientes = () => datos.clientes.map((c) => [c.id, c.nombre + ' ' + c.apellido]);
const CATEGORIAS_MOV = ['Pago de cliente', 'Materiales', 'Repuestos', 'Herramientas y mantenimiento', 'Otros'];

const ENTIDADES = {
  materiales: {
    titulo: 'Materiales', singular: 'material',
    campos: [
      { n: 'nombre', t: 'Material', req: true },
      { n: 'categoria', t: 'Categoría', tipo: 'select', op: lista(['Pintura', 'Barniz', 'Masilla', 'Lija', 'Diluyente', 'Otro']) },
      { n: 'cantidad', t: 'Cantidad disponible', tipo: 'number', req: true },
      { n: 'precio', t: 'Precio de compra ($)', tipo: 'number', req: true },
      { n: 'fecha', t: 'Fecha de compra', tipo: 'date', req: true }
    ],
    columnas: [
      ['Material', (m) => m.nombre], ['Categoría', (m) => m.categoria],
      ['Stock', (m) => m.cantidad + ' u.'],
      ['Precio', (m) => dinero(m.precio)], ['Última compra', (m) => fechaCorta(m.fecha)]
    ],
    ordenes: [['Nombre A-Z', (a, b) => a.nombre.localeCompare(b.nombre)], ['Menor stock primero', (a, b) => a.cantidad - b.cantidad], ['Mayor precio', (a, b) => b.precio - a.precio]],
    texto: (m) => [m.nombre, m.categoria].join(' '),
    acciones: [['Registrar compra', registrarCompra]]
  },

  clientes: {
    titulo: 'Clientes', singular: 'cliente',
    campos: [
      { n: 'nombre', t: 'Nombre', req: true }, { n: 'apellido', t: 'Apellido', req: true },
      { n: 'telefono', t: 'Teléfono', tipo: 'tel', req: true }, { n: 'email', t: 'Correo (opcional)', tipo: 'email' }
    ],
    columnas: [
      ['Cliente', (c) => c.nombre + ' ' + c.apellido], ['Teléfono', (c) => c.telefono],
      ['Vehículos e historial', (c) => datos.vehiculos.filter((v) => v.clienteId == c.id).map((v) => v.patente + ': ' + v.trabajo + ' (' + v.estado + ')').join('; ') || 'Sin vehículos'],
      ['Presupuestos', (c) => datos.presupuestos.filter((p) => p.clienteId == c.id).map((p) => 'P-' + p.id + ' ' + dinero(totalPresupuesto(p)) + ' ' + p.estado).join('; ') || 'Ninguno']
    ],
    ordenes: [['Apellido A-Z', (a, b) => a.apellido.localeCompare(b.apellido)], ['Nombre A-Z', (a, b) => a.nombre.localeCompare(b.nombre)]],
    texto: (c) => [c.nombre, c.apellido, c.telefono, ...datos.vehiculos.filter((v) => v.clienteId == c.id).map((v) => v.patente)].join(' ')
  },

  vehiculos: {
    titulo: 'Vehículos y trabajos', singular: 'vehículo',
    campos: [
      { n: 'marca', t: 'Marca', req: true }, { n: 'modelo', t: 'Modelo', req: true },
      { n: 'anio', t: 'Año', tipo: 'number', req: true }, { n: 'patente', t: 'Patente', req: true }, { n: 'color', t: 'Color' },
      { n: 'clienteId', t: 'Cliente propietario', tipo: 'select', req: true, vacio: true, op: opClientes },
      { n: 'danos', t: 'Descripción de los daños', tipo: 'textarea' }, { n: 'trabajo', t: 'Trabajo solicitado', req: true },
      { n: 'ingreso', t: 'Fecha de ingreso', tipo: 'date', req: true }, { n: 'entrega', t: 'Entrega estimada', tipo: 'date', req: true },
      { n: 'estado', t: 'Estado', tipo: 'select', op: lista(ESTADOS), defecto: 'Recibido' }
    ],
    ordenes: [['Entrega más próxima', (a, b) => a.entrega.localeCompare(b.entrega)], ['Ingreso más reciente', (a, b) => b.ingreso.localeCompare(a.ingreso)]],
    texto: (v) => [v.marca, v.modelo, v.patente, v.trabajo, nombreCliente(v.clienteId)].join(' '),
    dibujar: dibujarTablero
  },

  presupuestos: {
    titulo: 'Presupuestos', singular: 'presupuesto',
    campos: [
      { n: 'clienteId', t: 'Cliente', tipo: 'select', req: true, vacio: true, op: opClientes },
      { n: 'vehiculo', t: 'Vehículo (marca, modelo, patente)', req: true },
      { n: 'descripcion', t: 'Descripción de las reparaciones', tipo: 'textarea', req: true },
      { n: 'materiales', t: 'Materiales y repuestos ($)', tipo: 'number', req: true },
      { n: 'manoObra', t: 'Mano de obra ($)', tipo: 'number', req: true },
      { n: 'extras', t: 'Costos adicionales ($)', tipo: 'number' },
      { n: 'emision', t: 'Fecha de emisión', tipo: 'date', req: true }, { n: 'vencimiento', t: 'Fecha de vencimiento', tipo: 'date', req: true },
      { n: 'estado', t: 'Estado', tipo: 'select', op: lista(['Pendiente', 'Aprobado', 'Rechazado']) }
    ],
    columnas: [
      ['Nº', (p) => 'P-' + p.id], ['Cliente', (p) => nombreCliente(p.clienteId)], ['Vehículo', (p) => p.vehiculo],
      ['Total', (p) => dinero(totalPresupuesto(p))], ['Vence', (p) => fechaCorta(p.vencimiento)], ['Estado', (p) => etiqueta(p.estado)]
    ],
    ordenes: [['Emisión más reciente', (a, b) => b.emision.localeCompare(a.emision)], ['Mayor total', (a, b) => totalPresupuesto(b) - totalPresupuesto(a)]],
    texto: (p) => [nombreCliente(p.clienteId), p.vehiculo, p.descripcion, p.estado].join(' '),
    acciones: [
      ['Aprobar', (p) => cambiarEstadoPresupuesto(p, 'Aprobado')],
      ['Rechazar', (p) => cambiarEstadoPresupuesto(p, 'Rechazado')]
    ]
  },

  movimientos: {
    titulo: 'Ingresos y gastos', singular: 'movimiento',
    campos: [
      { n: 'tipo', t: 'Tipo', tipo: 'select', op: lista(['Ingreso', 'Gasto']) },
      { n: 'categoria', t: 'Categoría', tipo: 'select', op: lista(CATEGORIAS_MOV) },
      { n: 'monto', t: 'Monto ($)', tipo: 'number', req: true }, { n: 'fecha', t: 'Fecha', tipo: 'date', req: true },
      { n: 'detalle', t: 'Detalle', req: true }
    ],
    columnas: [
      ['Fecha', (m) => fechaCorta(m.fecha)], ['Tipo', (m) => etiqueta(m.tipo)], ['Categoría', (m) => m.categoria],
      ['Detalle', (m) => m.detalle], ['Monto', (m) => (m.tipo === 'Gasto' ? '-' : '') + dinero(m.monto)]
    ],
    ordenes: [['Más recientes', (a, b) => b.fecha.localeCompare(a.fecha)], ['Mayor monto', (a, b) => b.monto - a.monto]],
    texto: (m) => [m.detalle, m.categoria, m.tipo].join(' '),
    filtros: [{ id: 'desde', t: 'Desde' }, { id: 'hasta', t: 'Hasta' }, { id: 'categoria', t: 'Categoría', op: CATEGORIAS_MOV }],
    coincide: (m, v) => (!v.desde || m.fecha >= v.desde) && (!v.hasta || m.fecha <= v.hasta) && (!v.categoria || m.categoria === v.categoria),
    resumen: (movimientos) => {
      const ingresos = sumar(movimientos.filter((m) => m.tipo === 'Ingreso'));
      const gastos = sumar(movimientos.filter((m) => m.tipo === 'Gasto'));
      return crear('div', { className: 'tarjetas' }, [tarjeta('Ingresos', dinero(ingresos)), tarjeta('Gastos', dinero(gastos)), tarjeta('Resultado estimado', dinero(ingresos - gastos), ingresos - gastos < 0 ? 'Resultado negativo' : 'Resultado positivo', '', 'destacada')]);
    }
  },

  usuarios: {
    titulo: 'Usuarios', singular: 'usuario',
    campos: [
      { n: 'nombre', t: 'Nombre completo', req: true }, { n: 'usuario', t: 'Nombre de usuario', req: true },
      { n: 'clave', t: 'Contraseña (mínimo 4 caracteres)', tipo: 'password', req: true },
      { n: 'rol', t: 'Rol', tipo: 'select', op: lista(['Administrador', 'Empleado']) }
    ],
    columnas: [['Nombre', (u) => u.nombre], ['Usuario', (u) => u.usuario], ['Rol', (u) => etiqueta(u.rol, u.rol === 'Administrador' ? 'aprobado' : 'pendiente')]],
    ordenes: [['Nombre A-Z', (a, b) => a.nombre.localeCompare(b.nombre)]],
    texto: (u) => [u.nombre, u.usuario, u.rol].join(' '),
    validar: (u, id) => {
      if (u.clave.length < 4) return 'La contraseña debe tener al menos 4 caracteres';
      if (datos.usuarios.some((o) => o.usuario === u.usuario && o.id != id)) return 'Ese nombre de usuario ya existe';
      const otrosAdmins = datos.usuarios.filter((o) => o.rol === 'Administrador' && o.id != id).length;
      if (u.rol !== 'Administrador' && !otrosAdmins) return 'Debe quedar al menos un administrador';
      return '';
    },
    puedeEliminar: (u) => {
      if (u.id == usuarioActual().id) return 'No podés eliminar tu propio usuario';
      if (u.rol === 'Administrador' && datos.usuarios.filter((o) => o.rol === 'Administrador').length === 1) return 'Debe quedar al menos un administrador';
      return '';
    }
  },

  tareas: {
    titulo: 'Agenda y entregas', singular: 'tarea', porDefecto: { hecha: false },
    campos: [
      { n: 'tipo', t: 'Tipo', tipo: 'select', op: lista(['Ingreso programado', 'Entrega', 'Turno de cliente', 'Compra de materiales', 'Tarea pendiente']) },
      { n: 'titulo', t: 'Detalle', req: true }, { n: 'fecha', t: 'Fecha', tipo: 'date', req: true }
    ],
    fuente: () => [...datos.tareas, ...datos.vehiculos.filter((v) => v.estado !== 'Entregado').map((v) => ({ virtual: true, id: 'e' + v.id, tipo: 'Entrega', titulo: 'Entrega de ' + descVehiculo(v.id), fecha: v.entrega, hecha: false }))],
    columnas: [
      ['Fecha', (t) => fechaCorta(t.fecha)], ['Tipo', (t) => t.tipo], ['Detalle', (t) => t.titulo],
      ['Estado', (t) => etiqueta(TEXTO_ESTADO_FECHA[estadoFecha(t.fecha, t.hecha)], estadoFecha(t.fecha, t.hecha))]
    ],
    ordenes: [['Fecha más próxima', (a, b) => a.fecha.localeCompare(b.fecha)]],
    texto: (t) => t.tipo + ' ' + t.titulo,
    claseFila: (t) => estadoFecha(t.fecha, t.hecha),
    acciones: [['Hecha / pendiente', (t) => { t.hecha = !t.hecha; guardarYRenderizar(); }]]
  }
};

function crearCampo(c) {
  let entrada;
  if (c.tipo === 'textarea') entrada = crear('textarea', { rows: 2 });
  else if (c.tipo === 'select') entrada = crear('select');
  else entrada = crear('input', { type: c.tipo || 'text' });
  entrada.name = c.n;
  if (c.tipo === 'number') { entrada.min = 0; entrada.step = 'any'; }
  if (c.tipo === 'file') entrada.accept = 'image/*';
  return crear('label', {}, [c.t + (c.req ? ' *' : ''), entrada, crear('small', { className: 'error' })]);
}

function llenarSelects(formulario, campos) {
  campos.filter((c) => c.tipo === 'select').forEach((c) => {
    const select = formulario.elements[c.n];
    const previo = select.value;
    select.innerHTML = '';
    if (c.vacio) select.append(crear('option', { value: '', textContent: 'Elegir...' }));
    c.op().forEach(([valor, texto]) => select.append(crear('option', { value: valor, textContent: texto })));
    select.value = previo;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  });
}

function validarFormulario(formulario, campos) {
  let todoCorrecto = true;
  campos.forEach((c) => {
    const entrada = formulario.elements[c.n];
    const valor = entrada.value.trim();
    let mensaje = '';
    if (c.req && !valor) mensaje = 'Campo obligatorio';
    else if (valor && c.tipo === 'number' && Number(valor) < 0) mensaje = 'No puede ser negativo';
    else if (valor && c.tipo === 'email' && !valor.includes('@')) mensaje = 'Correo no válido';
    else if (valor && c.tipo === 'tel' && valor.replace(/\D/g, '').length < 6) mensaje = 'Teléfono no válido';
    entrada.parentElement.querySelector('.error').textContent = mensaje;
    entrada.classList.toggle('invalido', mensaje !== '');
    if (mensaje) todoCorrecto = false;
  });
  return todoCorrecto;
}

function crearFormulario(entidad) {
  const cfg = ENTIDADES[entidad];
  const formulario = crear('form', { id: 'form-' + entidad, className: 'formulario oculto', noValidate: true });
  formulario.append(crear('h3'));
  cfg.campos.forEach((c) => formulario.append(crearCampo(c)));
  formulario.append(crear('div', { className: 'acciones' }, [
    crear('button', { type: 'submit', textContent: 'Guardar' }),
    crear('button', { type: 'button', className: 'sec', textContent: 'Cancelar', onclick: () => formulario.classList.add('oculto') })
  ]));
  formulario.onsubmit = (evento) => { evento.preventDefault(); guardarFormulario(entidad); };
  return formulario;
}

function abrirFormulario(entidad, registro) {
  const cfg = ENTIDADES[entidad];
  const formulario = $('#form-' + entidad);
  llenarSelects(formulario, cfg.campos);
  formulario.reset();
  cfg.campos.forEach((c) => {
    const valor = registro ? registro[c.n] : c.defecto || (c.tipo === 'date' ? hoy() : null);
    if (valor !== null) formulario.elements[c.n].value = valor;
  });
  formulario.querySelectorAll('.error').forEach((e) => (e.textContent = ''));
  formulario.querySelectorAll('.invalido').forEach((e) => e.classList.remove('invalido'));
  editando[entidad] = registro ? registro.id : null;
  formulario.querySelector('h3').textContent = (registro ? 'Editar ' : 'Nuevo ') + cfg.singular;
  formulario.classList.remove('oculto');
  formulario.scrollIntoView({ behavior: 'smooth' });
}

function guardarFormulario(entidad) {
  const cfg = ENTIDADES[entidad];
  const formulario = $('#form-' + entidad);
  if (!validarFormulario(formulario, cfg.campos)) return;
  const nuevo = {};
  cfg.campos.forEach((c) => {
    const valor = formulario.elements[c.n].value.trim();
    nuevo[c.n] = c.tipo === 'number' ? Number(valor || 0) : valor;
  });
  const problema = cfg.validar ? cfg.validar(nuevo, editando[entidad]) : '';
  if (problema) return avisar(problema);
  if (editando[entidad]) {
    Object.assign(datos[entidad].find((r) => r.id == editando[entidad]), nuevo);
  } else {
    datos[entidad].push(Object.assign({ id: nuevoId(entidad) }, cfg.porDefecto, nuevo));
  }
  formulario.classList.add('oculto');
  guardarYRenderizar();
  avisar('Guardado correctamente');
}

function eliminarRegistro(entidad, registro) {
  const motivo = ENTIDADES[entidad].puedeEliminar ? ENTIDADES[entidad].puedeEliminar(registro) : '';
  if (motivo) return avisar(motivo);
  datos[entidad] = datos[entidad].filter((r) => r.id !== registro.id);
  guardarYRenderizar();
}

function crearSeccionEntidad(entidad) {
  const cfg = ENTIDADES[entidad];
  return crear('section', { id: 's-' + entidad, className: 'seccion oculto' }, [
    crear('header', {}, [crear('h2', { textContent: cfg.titulo }), crear('button', { className: 'btn-nuevo', textContent: 'Nuevo ' + cfg.singular, onclick: () => abrirFormulario(entidad) })]),
    crearFormulario(entidad), crearBarra(entidad), crear('div', { id: 'lista-' + entidad })
  ]);
}

function crearBarra(entidad) {
  const cfg = ENTIDADES[entidad];
  const barra = crear('div', { id: 'barra-' + entidad, className: 'barra' });
  const buscador = crear('input', { type: 'search', placeholder: 'Escribí para buscar...' });
  buscador.dataset.f = 'buscar';
  barra.append(crear('label', {}, ['Buscar', buscador]));
  if (cfg.ordenes) {
    const orden = crear('select');
    cfg.ordenes.forEach((o, i) => orden.append(crear('option', { value: i, textContent: o[0] })));
    orden.dataset.f = 'orden';
    barra.append(crear('label', {}, ['Ordenar por', orden]));
  }
  (cfg.filtros || []).forEach((filtro) => {
    const control = filtro.op ? crear('select') : crear('input', { type: 'date' });
    if (filtro.op) {
      control.append(crear('option', { value: '', textContent: 'Todas' }));
      filtro.op.forEach((o) => control.append(crear('option', { value: o, textContent: o })));
    }
    control.dataset.f = filtro.id;
    barra.append(crear('label', {}, [filtro.t, control]));
  });
  barra.oninput = () => renderLista(entidad);
  return barra;
}

function renderLista(entidad) {
  const cfg = ENTIDADES[entidad];
  const contenedor = $('#lista-' + entidad);
  const filtros = {};
  document.querySelectorAll('#barra-' + entidad + ' [data-f]').forEach((c) => (filtros[c.dataset.f] = c.value));
  const buscado = (filtros.buscar || '').toLowerCase();
  const registros = (cfg.fuente ? cfg.fuente() : datos[entidad]).filter((r) => cfg.texto(r).toLowerCase().includes(buscado) && (!cfg.coincide || cfg.coincide(r, filtros)));
  if (cfg.ordenes) registros.sort(cfg.ordenes[filtros.orden || 0][1]);
  contenedor.innerHTML = '';
  if (cfg.resumen) contenedor.append(cfg.resumen(registros));
  (cfg.dibujar || dibujarTabla)(entidad, registros, contenedor);
}

function dibujarTabla(entidad, registros, contenedor) {
  const cfg = ENTIDADES[entidad];
  if (!registros.length) {
    contenedor.append(crear('p', { className: 'vacio', textContent: 'No hay resultados. Usá el botón "Nuevo ' + cfg.singular + '" o cambiá la búsqueda.' }));
    return;
  }
  const encabezado = crear('tr', {}, [...cfg.columnas.map((c) => crear('th', { textContent: c[0] })), crear('th', { textContent: 'Acciones' })]);
  const cuerpo = crear('tbody');
  registros.forEach((r) => {
    const fila = crear('tr', { className: cfg.claseFila ? cfg.claseFila(r) : '' });
    cfg.columnas.forEach((c) => {
      const celda = crear('td', {}, [c[1](r)]);
      celda.dataset.label = c[0];
      fila.append(celda);
    });
    const celdaAcciones = crear('td', {}, [crearAcciones(entidad, r)]);
    celdaAcciones.dataset.label = 'Acciones';
    fila.append(celdaAcciones);
    cuerpo.append(fila);
  });
  contenedor.append(crear('div', { className: 'tabla-scroll' }, [crear('table', {}, [crear('thead', {}, [encabezado]), cuerpo])]));
}

function crearAcciones(entidad, registro) {
  const cfg = ENTIDADES[entidad];
  const caja = crear('div', { className: 'acciones' });
  if (registro.virtual) return caja;
  (cfg.acciones || []).forEach(([texto, funcion]) => caja.append(crear('button', { className: 'sec', textContent: texto, onclick: () => funcion(registro) })));
  caja.append(
    crear('button', { className: 'sec', textContent: 'Editar', onclick: () => abrirFormulario(entidad, registro) }),
    crear('button', { className: 'peligro', textContent: 'Eliminar', onclick: () => eliminarRegistro(entidad, registro) })
  );
  return caja;
}

function registrarCompra(material) {
  const anterior = $('#form-compra');
  if (anterior) anterior.remove();
  const campos = [
    { n: 'cantidad', t: 'Unidades compradas', tipo: 'number', req: true },
    { n: 'precio', t: 'Precio por unidad ($)', tipo: 'number', req: true }
  ];
  const formulario = crear('form', { id: 'form-compra', className: 'formulario', noValidate: true });
  formulario.append(crear('h3', { textContent: 'Registrar compra de "' + material.nombre + '"' }));
  campos.forEach((c) => formulario.append(crearCampo(c)));
  formulario.elements.precio.value = material.precio;
  formulario.append(crear('div', { className: 'acciones' }, [
    crear('button', { type: 'submit', textContent: 'Registrar compra' }),
    crear('button', { type: 'button', className: 'sec', textContent: 'Cancelar', onclick: () => formulario.remove() })
  ]));
  formulario.onsubmit = (evento) => {
    evento.preventDefault();
    if (!validarFormulario(formulario, campos)) return;
    const cantidad = Number(formulario.elements.cantidad.value);
    if (!(cantidad > 0)) {
      formulario.elements.cantidad.classList.add('invalido');
      formulario.elements.cantidad.parentElement.querySelector('.error').textContent = 'Ingresá una cantidad mayor a 0';
      return;
    }
    const precio = Number(formulario.elements.precio.value);
    material.cantidad += cantidad;
    material.precio = precio;
    material.fecha = hoy();
    datos.movimientos.push({ id: nuevoId('movimientos'), tipo: 'Gasto', categoria: 'Materiales', monto: cantidad * precio, fecha: hoy(), detalle: 'Compra de ' + material.nombre });
    formulario.remove();
    guardarYRenderizar();
    avisar('Compra registrada. El gasto se cargó en Ingresos y gastos.');
  };
  $('#s-materiales header').after(formulario);
  formulario.scrollIntoView({ behavior: 'smooth' });
  formulario.elements.cantidad.focus();
}

function dibujarTablero(entidad, registros, contenedor) {
  const tablero = crear('div', { className: 'tablero' });
  ESTADOS.forEach((estado) => {
    const columna = crear('div', { className: 'columna' }, [crear('h3', { textContent: estado })]);
    columna.ondragover = (e) => { e.preventDefault(); columna.classList.add('sobre'); };
    columna.ondragleave = () => columna.classList.remove('sobre');
    columna.ondrop = (e) => {
      e.preventDefault();
      cambiarEstadoVehiculo(e.dataTransfer.getData('text/plain'), estado);
    };
    registros.filter((v) => v.estado === estado).forEach((v) => columna.append(crearFicha(v)));
    tablero.append(columna);
  });
  contenedor.append(tablero);
}

const fichasAbiertas = new Set();

function crearFicha(v) {
  const ficha = crear('article', { className: 'ficha', draggable: true });
  ficha.ondragstart = (e) => e.dataTransfer.setData('text/plain', v.id);
  const selector = crear('select', { onchange: () => cambiarEstadoVehiculo(v.id, selector.value) });
  ESTADOS.forEach((e) => selector.append(crear('option', { value: e, textContent: e, selected: e === v.estado })));
  const atrasada = v.estado !== 'Entregado' && v.entrega < hoy();
  const abierta = fichasAbiertas.has(v.id);
  const flecha = crear('span', { className: 'flecha', textContent: abierta ? '▾' : '▸' });
  const detalle = crear('div', { className: 'ficha-detalle' + (abierta ? '' : ' oculto') }, [
    crear('strong', { textContent: v.patente }),
    crear('p', { textContent: v.anio + ', ' + v.color }),
    crear('p', { textContent: v.trabajo }),
    crear('p', {}, ['Entrega: ', crear('span', { className: atrasada ? 'atrasada' : '', textContent: fechaCorta(v.entrega) + (atrasada ? ' (atrasada)' : '') })]),
    selector, crearAcciones('vehiculos', v)
  ]);
  const alternar = () => {
    const ahora = detalle.classList.toggle('oculto') === false;
    flecha.textContent = ahora ? '▾' : '▸';
    if (ahora) fichasAbiertas.add(v.id); else fichasAbiertas.delete(v.id);
  };
  const cabecera = crear('div', { className: 'ficha-cabecera', tabIndex: 0, onclick: alternar }, [
    flecha,
    crear('div', {}, [
      crear('strong', { textContent: nombreCliente(v.clienteId) }),
      crear('p', { textContent: v.marca + ' ' + v.modelo })
    ])
  ]);
  cabecera.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(); }
  };
  ficha.append(cabecera, detalle);
  return ficha;
}

function cambiarEstadoVehiculo(id, estado) {
  const vehiculo = datos.vehiculos.find((v) => v.id == id);
  if (!vehiculo || vehiculo.estado === estado) return;
  vehiculo.estado = estado;
  guardarYRenderizar();
  avisar(vehiculo.patente + ' pasó a "' + estado + '"');
}

function cambiarEstadoPresupuesto(presupuesto, estado) {
  presupuesto.estado = estado;
  guardarYRenderizar();
}

const CAMPOS_FOTOS = [
  { n: 'clienteId', t: 'Cliente', tipo: 'select', req: true, vacio: true, op: opClientes },
  { n: 'etapa', t: 'Etapa', tipo: 'select', req: true, op: lista(ETAPAS) },
  { n: 'archivo', t: 'Fotografía', tipo: 'file', req: true }
];

function crearSeccionFotos() {
  const formulario = crear('form', { id: 'form-fotos', className: 'formulario', noValidate: true });
  CAMPOS_FOTOS.forEach((c) => formulario.append(crearCampo(c)));
  formulario.append(crear('div', { className: 'acciones' }, [crear('button', { type: 'submit', textContent: 'Subir foto' })]));
  formulario.onsubmit = subirFoto;
  const selector = crear('select', { id: 'ver-cliente', onchange: renderFotos });
  const barra = crear('div', { className: 'barra' }, [crear('label', {}, ['Ver fotos de', selector])]);
  return crear('section', { id: 's-fotos', className: 'seccion oculto' }, [
    crear('header', {}, [crear('h2', { textContent: 'Historial fotográfico' })]), formulario, barra, crear('div', { id: 'galeria' })
  ]);
}

function subirFoto(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  if (!validarFormulario(formulario, CAMPOS_FOTOS)) return;
  const lector = new FileReader();
  lector.onload = () => {
    const imagen = new Image();
    imagen.onload = () => {
      const escala = Math.min(1, 600 / imagen.width);
      const lienzo = crear('canvas', { width: imagen.width * escala, height: imagen.height * escala });
      lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      const clienteId = Number(formulario.elements.clienteId.value);
      datos.fotos.push({ id: nuevoId('fotos'), clienteId: clienteId, etapa: formulario.elements.etapa.value, src: lienzo.toDataURL('image/jpeg', 0.6) });
      formulario.reset();
      $('#ver-cliente').value = clienteId;
      guardarYRenderizar();
      avisar('Foto agregada');
    };
    imagen.onerror = () => avisar('El archivo no es una imagen válida');
    imagen.src = lector.result;
  };
  lector.readAsDataURL(formulario.elements.archivo.files[0]);
}

function clienteDeFoto(f) {
  const v = datos.vehiculos.find((v) => v.id == f.vehiculoId);
  const id = f.clienteId || (v ? v.clienteId : '');
  return datos.clientes.some((c) => c.id == id) ? id : '';
}

function renderFotos() {
  llenarSelects($('#form-fotos'), CAMPOS_FOTOS);
  const selector = $('#ver-cliente');
  const previo = selector.value;
  selector.innerHTML = '';
  selector.append(crear('option', { value: '', textContent: 'Elegir cliente...' }));
  opClientes().forEach(([id, nombre]) => selector.append(crear('option', { value: id, textContent: nombre })));
  if (datos.fotos.some((f) => !clienteDeFoto(f))) selector.append(crear('option', { value: 'sin', textContent: 'Sin cliente (fotos anteriores)' }));
  selector.value = previo;
  if (selector.selectedIndex < 0) selector.selectedIndex = 0;

  const galeria = $('#galeria');
  galeria.innerHTML = '';
  if (!selector.value) {
    galeria.append(crear('p', { className: 'vacio', textContent: datos.fotos.length ? 'Elegí un cliente para ver sus fotos.' : 'Todavía no hay fotos. Elegí un cliente y subí la primera.' }));
    return;
  }
  const nombre = selector.value === 'sin' ? 'Sin cliente (fotos anteriores)' : nombreCliente(selector.value);
  const fotosCliente = datos.fotos.filter((f) => (clienteDeFoto(f) || 'sin') == selector.value);
  const columnas = crear('div', { className: 'fotos-columnas' });
  ETAPAS.forEach((etapa) => {
    const columna = crear('div', { className: 'foto-columna' }, [crear('h4', { textContent: etapa })]);
    const fotos = fotosCliente.filter((f) => f.etapa === etapa);
    if (!fotos.length) columna.append(crear('p', { className: 'vacio', textContent: 'Sin fotos' }));
    fotos.forEach((f) => columna.append(crear('figure', {}, [
      crear('img', { src: f.src, alt: etapa + ' de ' + nombre }),
      crear('figcaption', { textContent: f.vehiculo || '' }),
      crear('button', { className: 'peligro', textContent: 'Eliminar', onclick: () => eliminarFoto(f.id) })
    ])));
    columnas.append(columna);
  });
  galeria.append(crear('div', { className: 'panel' }, [crear('h3', { textContent: nombre }), columnas]));
}

function eliminarFoto(id) {
  datos.fotos = datos.fotos.filter((f) => f.id !== id);
  guardarYRenderizar();
}

function kpi(titulo, valor, detalle, destino) {
  return crear('a', { className: 'kpi', href: destino + '.html' }, [
    crear('span', { textContent: titulo }), crear('strong', { textContent: valor }), crear('small', { textContent: detalle })
  ]);
}

function bloque(titulo, contenido, destino = '') {
  const cabecera = crear('div', { className: 'bloque-cab' }, [crear('h3', { textContent: titulo })]);
  if (destino) cabecera.append(crear('a', { href: destino + '.html', textContent: 'Ver todo' }));
  return crear('section', { className: 'bloque' }, [cabecera, contenido]);
}

function itemLista(titulo, detalle, derecha) {
  return crear('li', {}, [crear('div', {}, [crear('span', { textContent: titulo }), crear('small', { textContent: detalle })]), derecha]);
}

function listaBloque(items, vacio) {
  return items.length ? crear('ul', { className: 'lista' }, items) : crear('p', { className: 'vacio', textContent: vacio });
}

function renderPanel() {
  const panel = $('#s-panel');
  const mes = hoy().slice(0, 7);
  const movimientosMes = datos.movimientos.filter((m) => m.fecha.startsWith(mes));
  const aprobadosMes = datos.presupuestos.filter((p) => p.estado === 'Aprobado' && p.emision.startsWith(mes));
  const enTaller = datos.vehiculos.filter((v) => v.estado !== 'Entregado');
  const entregas = [...enTaller].sort((a, b) => a.entrega.localeCompare(b.entrega)).slice(0, 5);
  const agenda = datos.tareas.filter((t) => !t.hecha).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 5);
  const pocoStock = datos.materiales.filter((m) => m.cantidad <= STOCK_MINIMO).sort((a, b) => a.cantidad - b.cantidad);
  const fecha = new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });

  panel.innerHTML = '';
  panel.append(
    crear('header', {}, [
      crear('div', {}, [
        crear('h2', { textContent: 'Panel principal' }),
        crear('p', { className: 'ayuda', textContent: 'Hola, ' + usuarioActual().nombre + '. Esto es lo que pasa hoy en el taller.' })
      ]),
      crear('span', { className: 'fecha', textContent: fecha })
    ]),
    crear('div', { className: 'cuadricula kpis' }, [
      kpi('Vehículos en el taller', enTaller.length, 'Sin contar los entregados', 'vehiculos'),
      kpi('Presupuestos por aprobar', datos.presupuestos.filter((p) => p.estado === 'Pendiente').length, 'Esperando respuesta', 'presupuestos'),
      kpi('Ingresos estimados del mes', dinero(sumar(aprobadosMes.map((p) => ({ monto: totalPresupuesto(p) })))), 'Cobrado: ' + dinero(sumar(movimientosMes.filter((m) => m.tipo === 'Ingreso'))), 'movimientos'),
      kpi('Gastos del mes', dinero(sumar(movimientosMes.filter((m) => m.tipo === 'Gasto'))), 'Registrados en el mes', 'movimientos')
    ]),
    crear('div', { className: 'cuadricula tres' }, [
      bloque('Próximas entregas', listaBloque(entregas.map((v) => {
        const estado = estadoFecha(v.entrega, false);
        return itemLista(descVehiculo(v.id), nombreCliente(v.clienteId) + ' · ' + fechaCorta(v.entrega), etiqueta(TEXTO_ESTADO_FECHA[estado], estado));
      }), 'No hay entregas pendientes.'), 'vehiculos'),
      bloque('Agenda', listaBloque(agenda.map((t) => {
        const estado = estadoFecha(t.fecha, t.hecha);
        return itemLista(t.titulo, t.tipo + ' · ' + fechaCorta(t.fecha), etiqueta(TEXTO_ESTADO_FECHA[estado], estado));
      }), 'No hay tareas pendientes.'), 'tareas'),
      bloque('Materiales con poco stock', listaBloque(pocoStock.map((m) => itemLista(m.nombre, m.categoria, crear('strong', { textContent: m.cantidad + ' u.' }))), 'El stock está en orden.'), 'materiales')
    ])
  );
}

function renderTodo() {
  if ($('#s-panel')) renderPanel();
  Object.keys(ENTIDADES).forEach((e) => { if ($('#lista-' + e)) renderLista(e); });
  if ($('#galeria')) renderFotos();
}

function crearLogin() {
  if (usuarioActual()) { location.href = 'panel.html'; return; }
  const camposLogin = [{ n: 'usuario', t: 'Usuario', req: true }, { n: 'clave', t: 'Contraseña', tipo: 'password', req: true }];
  const camposRegistro = [
    { n: 'nombre', t: 'Nombre completo', req: true },
    { n: 'usuario', t: 'Nombre de usuario', req: true },
    { n: 'clave', t: 'Contraseña (mínimo 4 caracteres)', tipo: 'password', req: true },
    { n: 'repetir', t: 'Repetir contraseña', tipo: 'password', req: true }
  ];
  const titulo = crear('h2', { textContent: 'Ingresar al sistema' });
  const ayuda = crear('p', { className: 'ayuda', textContent: 'Usuario de prueba: admin / admin123' });
  const formLogin = crear('form', { className: 'formulario', noValidate: true });
  const formRegistro = crear('form', { className: 'formulario oculto', noValidate: true });
  camposLogin.forEach((c) => formLogin.append(crearCampo(c)));
  camposRegistro.forEach((c) => formRegistro.append(crearCampo(c)));

  const alternar = () => {
    formLogin.classList.toggle('oculto');
    formRegistro.classList.toggle('oculto');
    ayuda.classList.toggle('oculto');
    titulo.textContent = formLogin.classList.contains('oculto') ? 'Crear cuenta' : 'Ingresar al sistema';
  };
  formLogin.append(crear('div', { className: 'acciones' }, [
    crear('button', { type: 'submit', textContent: 'Ingresar' }),
    crear('button', { type: 'button', className: 'sec', textContent: 'Crear cuenta', onclick: alternar })
  ]));
  formRegistro.append(crear('div', { className: 'acciones' }, [
    crear('button', { type: 'submit', textContent: 'Registrarme' }),
    crear('button', { type: 'button', className: 'sec', textContent: 'Volver', onclick: alternar })
  ]));

  formLogin.onsubmit = (evento) => {
    evento.preventDefault();
    if (!validarFormulario(formLogin, camposLogin)) return;
    const usuario = datos.usuarios.find((u) => u.usuario === formLogin.elements.usuario.value.trim() && u.clave === formLogin.elements.clave.value);
    if (!usuario) return avisar('Usuario o contraseña incorrectos');
    sessionStorage.setItem('sesionTaller', usuario.id);
    location.href = 'panel.html';
  };

  formRegistro.onsubmit = (evento) => {
    evento.preventDefault();
    if (!validarFormulario(formRegistro, camposRegistro)) return;
    const nombreUsuario = formRegistro.elements.usuario.value.trim();
    const clave = formRegistro.elements.clave.value.trim();
    if (clave.length < 4) return avisar('La contraseña debe tener al menos 4 caracteres');
    if (clave !== formRegistro.elements.repetir.value.trim()) return avisar('Las contraseñas no coinciden');
    if (datos.usuarios.some((u) => u.usuario === nombreUsuario)) return avisar('Ese nombre de usuario ya existe');
    const nuevoUsuario = { id: nuevoId('usuarios'), nombre: formRegistro.elements.nombre.value.trim(), usuario: nombreUsuario, clave: clave, rol: 'Empleado' };
    datos.usuarios.push(nuevoUsuario);
    guardarDatos();
    sessionStorage.setItem('sesionTaller', nuevoUsuario.id);
    location.href = 'panel.html';
  };

  $('#login').append(titulo, formLogin, formRegistro, ayuda);
}

function iniciar() {
  cargarDatos();
  const pagina = document.body.dataset.pagina;
  if (pagina === 'inicio') return crearLogin();
  const usuario = usuarioActual();
  if (!usuario) { location.href = 'index.html'; return; }
  if (pagina === 'usuarios' && usuario.rol !== 'Administrador') { location.href = 'panel.html'; return; }
  SECCIONES.filter(([id]) => id !== 'usuarios' || usuario.rol === 'Administrador').forEach(([id, titulo]) => {
    const enlace = crear('a', { href: id + '.html', textContent: titulo });
    if (id === pagina) enlace.classList.add('activo');
    $('#nav').append(enlace);
  });
  $('#usuario-activo').textContent = usuario.nombre + ' (' + usuario.rol + ')';
  $('#btn-salir').onclick = cerrarSesion;
  $('#boton-menu').onclick = () => $('#menu').classList.toggle('abierto');
  let seccion;
  if (pagina === 'panel') seccion = crear('section', { id: 's-panel', className: 'seccion' });
  else if (pagina === 'fotos') seccion = crearSeccionFotos();
  else seccion = crearSeccionEntidad(pagina);
  seccion.classList.remove('oculto');
  $('#contenido').append(seccion);
  renderTodo();
}

iniciar();
