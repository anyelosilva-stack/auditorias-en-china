/* Auditorias en China, prototipo.
   Este archivo NO envia datos a ningun lado ni cobra nada: solo mueve la pantalla.
   Los archivos que la persona elige se quedan en su propio equipo.
   Cuando el portal sea real, el pago lo hace la pasarela en su propia pagina. */
(function () {
  'use strict';

  var el = function (id) { return document.getElementById(id); };

  /* ---------- 1. Reporte de ejemplo: los tres resultados ---------- */
  var RESULTADOS = {
    aprobar: {
      sello: 'Aprobar',
      frase: 'Todo coincide con lo que el proveedor le dijo. Puede avanzar con la orden.',
      filas: [
        ['Registro oficial de la empresa', 'Confirmado', 'ok'],
        ['Licencia comercial', 'Vigente', 'ok'],
        ['Procesos legales en curso', 'Ninguno', 'ok'],
        ['Lista negra y morosidad', 'Sin registros', 'ok']
      ]
    },
    corregir: {
      sello: 'Corregir',
      frase: 'La empresa existe y está al día, pero tiene dos demandas abiertas. Pida explicaciones y garantías antes de girar.',
      filas: [
        ['Registro oficial de la empresa', 'Confirmado', 'ok'],
        ['Licencia comercial', 'Vigente', 'ok'],
        ['Procesos legales en curso', '2 demandas', 'ojo'],
        ['Lista negra y morosidad', 'Sin registros', 'ok']
      ]
    },
    detener: {
      sello: 'Detener',
      frase: 'La empresa figura en la lista nacional de morosidad. No le recomendamos enviar dinero.',
      filas: [
        ['Registro oficial de la empresa', 'Confirmado', 'ok'],
        ['Licencia comercial', 'Vigente', 'ok'],
        ['Procesos legales en curso', '5 demandas', 'ojo'],
        ['Lista negra y morosidad', 'Deudor moroso', 'mal']
      ]
    }
  };
  var ICONOS = { ok: ['i-check', 'Bien'], ojo: ['i-alerta', 'Para revisar'], mal: ['i-equis', 'Mal'] };

  var reporte = el('reporte');
  var filas = el('reporte-filas');
  var frase = el('reporte-frase');
  var sello = el('reporte-sello');
  var botonesVer = document.querySelectorAll('[data-ver]');

  function mostrarResultado(clave) {
    var r = RESULTADOS[clave];
    if (!r) return;
    reporte.dataset.veredicto = clave;
    frase.textContent = r.frase;
    sello.textContent = r.sello;
    filas.textContent = '';
    r.filas.forEach(function (f) {
      var li = document.createElement('li');
      var rotulo = document.createElement('span');
      rotulo.textContent = f[0];
      var valor = document.createElement('b');
      valor.textContent = f[1];
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'ico ico--' + f[2]);
      svg.setAttribute('aria-label', ICONOS[f[2]][1]);
      var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#' + ICONOS[f[2]][0]);
      svg.appendChild(use);
      li.appendChild(rotulo); li.appendChild(valor); li.appendChild(svg);
      filas.appendChild(li);
    });
    botonesVer.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ver === clave)); });
    sello.classList.remove('sello--golpe');
    void sello.offsetWidth; /* reinicia la animacion del sello */
    sello.classList.add('sello--golpe');
  }
  botonesVer.forEach(function (b) {
    b.addEventListener('click', function () { mostrarResultado(b.dataset.ver); });
  });

  /* ---------- 2. Catalogo ----------
     Precios no redondos por decision del dueno (2026-12-11): cotizacion 348, verificacion digital 359, auditorias 948 e inspecciones 689.
     El brochure oficial 2026 dice 350, 950 y 700.
     Cotizacion por categoria (abonable), marca propia (desde 5,000) y exportacion (desde 10,000): dichos por el dueno. */
  var DIA = 'por inspector y por día';
  var CONT = 'por inspector, por día y por contenedor';
  var SERVICIOS = {
    COT: {
      nombre: 'Cotización de productos e insumos', precio: 348, unidad: 'por categoría de producto', contador: 'Categorías',
      sinProveedor: true, archivos: true, abono: true, leyenda: 'Lo que necesita',
      producto: 'Producto que necesita cotizar', detalle: 'Cuéntenos el detalle', enlace: 'Enlace de algo parecido que haya visto'
    },
    DSA: { nombre: 'Verificación digital', precio: 359, unidad: 'por proveedor', contador: 'Proveedores' },
    OSA: { nombre: 'Auditoría en fábrica', precio: 948, unidad: 'por auditoría', contador: 'Fábricas', visita: true },
    CSA: { nombre: 'Auditoría social', precio: 948, unidad: 'por auditoría', contador: 'Fábricas', visita: true },
    PPI: { nombre: 'Inspección previa a la producción', precio: 689, unidad: DIA, contador: 'Días', visita: true },
    FAI: { nombre: 'Inspección de primeros artículos', precio: 689, unidad: DIA, contador: 'Días', visita: true },
    DPI: { nombre: 'Inspección durante la producción', precio: 689, unidad: DIA, contador: 'Días', visita: true },
    PM: { nombre: 'Monitoreo de la producción', precio: 689, unidad: DIA, contador: 'Días', visita: true },
    PSI: { nombre: 'Inspección pre-embarque', precio: 689, unidad: CONT, contador: 'Contenedores', visita: true },
    CLS: { nombre: 'Supervisión de carga de contenedor', precio: 689, unidad: CONT, contador: 'Contenedores', visita: true },
    LT: { nombre: 'Pruebas de laboratorio', precio: null },
    MARCA: {
      nombre: 'Creación de marca propia', precio: null, llamada: true, tarifa: 'Desde $5,000 USD, según su proyecto y su presupuesto',
      sinProveedor: true, archivos: true, presupuesto: true, leyenda: 'Su proyecto',
      producto: 'Producto o tipo de marca', detalle: 'Cuéntenos su proyecto'
    },
    EXPO: {
      nombre: 'Asesoría para exportar a China', precio: null, llamada: true, tarifa: 'Inversión mínima en nuestros servicios desde $10,000 USD',
      sinProveedor: true, archivos: true, presupuesto: true, leyenda: 'Su proyecto',
      producto: 'Producto que quiere exportar', detalle: 'Cuéntenos su proyecto'
    }
  };

  var ventana = el('pedido');
  var forma = el('pedido-forma');
  var actual = null;
  var cantidad = 1;

  function dinero(n) { return '$' + n.toLocaleString('en-US') + ' USD'; }

  function pintarPedido() {
    var s = SERVICIOS[actual];
    var zona = el('zona').value;
    var fuera = !!s.visita && (zona === 'otra' || zona === 'nose');
    var sinPrecio = s.precio === null;
    var sinProv = !!s.sinProveedor;

    el('pedido-ante').textContent = sinPrecio ? 'Su solicitud' : 'Su pedido';
    el('pedido-titulo').textContent = s.nombre;

    /* Campos que cambian segun el servicio */
    el('leyenda-proveedor').textContent = s.leyenda || 'El proveedor';
    el('campo-proveedor').hidden = sinProv;
    forma.proveedor.required = !sinProv;
    el('campo-zona').hidden = !s.visita;
    el('campo-enlace').hidden = !!s.llamada;
    el('rotulo-enlace').textContent = s.enlace || 'Página o enlace del proveedor';
    el('rotulo-producto').textContent = s.producto || 'Producto que va a comprar';
    el('campo-producto').classList.toggle('campo--ancho', sinProv);
    el('campo-detalle').hidden = !sinProv;
    el('rotulo-detalle').textContent = s.detalle || 'Cuéntenos el detalle';
    forma.detalle.required = !!s.llamada;
    el('campo-archivos').hidden = !s.archivos;
    el('campo-presupuesto').hidden = !s.presupuesto;
    forma.presupuesto.required = !!s.presupuesto;

    /* Resumen */
    el('contador').hidden = sinPrecio;
    el('resumen-total').hidden = !!s.llamada;
    el('resumen-abono').hidden = !s.abono;
    el('resumen-nota').hidden = !fuera;

    if (sinPrecio) {
      el('resumen-tarifa').textContent = s.tarifa || 'Este servicio se cotiza según su caso';
      el('total').textContent = 'A cotizar';
      el('pedido-pagar').textContent = s.llamada ? 'Pedir una llamada' : 'Enviar solicitud';
      el('pedido-seguro').textContent = s.llamada
        ? 'Le escribimos para agendar la llamada. No se cobra nada todavía.'
        : 'Le respondemos por correo con el valor. No se cobra nada todavía.';
      return;
    }

    el('resumen-tarifa').textContent = dinero(s.precio) + ' ' + s.unidad;
    el('contador-rotulo').textContent = s.contador;
    el('cantidad').textContent = cantidad;
    el('total').textContent = dinero(s.precio * cantidad);

    if (fuera) {
      el('resumen-nota').textContent = 'Fuera de Zhejiang, Jiangsu y Shanghái se suman viáticos y traslado. Le confirmamos ese valor por escrito antes de hacer cualquier cobro.';
      el('pedido-pagar').textContent = 'Enviar solicitud';
      el('pedido-seguro').textContent = 'Primero le confirmamos el valor final. No se cobra nada todavía.';
    } else {
      el('pedido-pagar').textContent = 'Pagar ' + dinero(s.precio * cantidad);
      el('pedido-seguro').textContent = 'Pago seguro en la pasarela. Este portal nunca ve ni guarda los datos de su tarjeta.';
    }
  }

  /* ---------- 3. Fotos, videos y archivos (en el prototipo no salen del equipo) ---------- */
  var archivos = [];
  var entradaArchivos = el('archivos');
  var listaArchivos = el('subidos');

  function peso(bytes) {
    if (bytes < 1048576) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }
  function pintarArchivos() {
    listaArchivos.textContent = '';
    archivos.forEach(function (a, i) {
      var li = document.createElement('li');
      var nombre = document.createElement('span');
      nombre.textContent = a.name; /* textContent: el nombre nunca se interpreta como codigo */
      var tam = document.createElement('small');
      tam.textContent = peso(a.size);
      var quitar = document.createElement('button');
      quitar.type = 'button';
      quitar.textContent = 'Quitar';
      quitar.setAttribute('aria-label', 'Quitar ' + a.name);
      quitar.addEventListener('click', function () { archivos.splice(i, 1); pintarArchivos(); });
      li.appendChild(nombre); li.appendChild(tam); li.appendChild(quitar);
      listaArchivos.appendChild(li);
    });
  }
  entradaArchivos.addEventListener('change', function () {
    Array.prototype.forEach.call(entradaArchivos.files, function (a) { archivos.push(a); });
    entradaArchivos.value = ''; /* permite volver a elegir y sumar mas */
    pintarArchivos();
  });

  /* ---------- 4. Abrir, calcular y cerrar el pedido ---------- */
  function abrirPedido(codigo) {
    if (!SERVICIOS[codigo]) return;
    actual = codigo;
    cantidad = 1;
    archivos = [];
    forma.reset();
    pintarArchivos();
    el('pedido-error').hidden = true;
    el('pedido-cuerpo').hidden = false;
    el('pedido-pie').hidden = false;
    el('pedido-listo').hidden = true;
    pintarPedido();
    ventana.showModal();
  }

  document.querySelectorAll('[data-pedir]').forEach(function (b) {
    b.addEventListener('click', function () { abrirPedido(b.dataset.pedir); });
  });
  el('menos').addEventListener('click', function () { if (cantidad > 1) { cantidad -= 1; pintarPedido(); } });
  el('mas').addEventListener('click', function () { if (cantidad < 30) { cantidad += 1; pintarPedido(); } });
  el('zona').addEventListener('change', pintarPedido);
  el('pedido-cerrar').addEventListener('click', function () { ventana.close(); });
  el('pedido-volver').addEventListener('click', function () { ventana.close(); });
  ventana.addEventListener('click', function (e) { if (e.target === ventana) ventana.close(); });

  forma.addEventListener('submit', function (e) {
    e.preventDefault();
    var falta = forma.querySelector(':invalid');
    if (falta) {
      el('pedido-error').textContent = 'Falta completar un dato para continuar. Revise el campo resaltado.';
      el('pedido-error').hidden = false;
      falta.focus();
      return;
    }
    var s = SERVICIOS[actual];
    var pagaYa = el('pedido-pagar').textContent.indexOf('Pagar') === 0;
    var texto;
    if (pagaYa) {
      texto = 'En el portal real, este botón abre la pasarela de pago y el pedido le llega a nuestro equipo con todos los datos y archivos. En esta versión no se envió ni se cobró nada.';
    } else if (s.llamada) {
      texto = 'En el portal real, su solicitud le llega a nuestro equipo y le escribimos para agendar la llamada. En esta versión no se envió nada.';
    } else {
      texto = 'En el portal real, la solicitud le llega a nuestro equipo y usted recibe por correo el valor confirmado con su enlace de pago. En esta versión no se envió nada.';
    }
    el('pedido-listo-texto').textContent = texto;
    el('pedido-cuerpo').hidden = true;
    el('pedido-pie').hidden = true;
    el('pedido-listo').hidden = false;
  });

  /* ---------- 5. Marcas "por confirmar" del prototipo ---------- */
  var botonMarcas = el('proto-marcas');
  botonMarcas.addEventListener('click', function () {
    var ocultas = document.body.classList.toggle('sin-marcas');
    botonMarcas.setAttribute('aria-pressed', String(ocultas));
    botonMarcas.textContent = ocultas ? 'Mostrar marcas' : 'Ocultar marcas';
  });
})();
