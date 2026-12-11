/* Auditorias en China, prototipo.
   Este archivo NO envia datos a ningun lado ni cobra nada: solo mueve la pantalla.
   Cuando el portal sea real, el pago lo hace la pasarela en su propia pagina. */
(function () {
  'use strict';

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

  var reporte = document.getElementById('reporte');
  var filas = document.getElementById('reporte-filas');
  var frase = document.getElementById('reporte-frase');
  var sello = document.getElementById('reporte-sello');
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

  /* ---------- 2. Catalogo (precios de la presentacion oficial 2026) ---------- */
  var DIA = 'por inspector y por día';
  var CONT = 'por inspector, por día y por contenedor';
  var SERVICIOS = {
    DSA: { nombre: 'Verificación digital', precio: 350, unidad: 'por proveedor', contador: 'Proveedores', visita: false },
    OSA: { nombre: 'Auditoría en fábrica', precio: 950, unidad: 'por auditoría', contador: 'Fábricas', visita: true },
    CSA: { nombre: 'Auditoría social', precio: 950, unidad: 'por auditoría', contador: 'Fábricas', visita: true },
    PPI: { nombre: 'Inspección previa a la producción', precio: 700, unidad: DIA, contador: 'Días', visita: true },
    FAI: { nombre: 'Inspección de primeros artículos', precio: 700, unidad: DIA, contador: 'Días', visita: true },
    DPI: { nombre: 'Inspección durante la producción', precio: 700, unidad: DIA, contador: 'Días', visita: true },
    PM: { nombre: 'Monitoreo de la producción', precio: 700, unidad: DIA, contador: 'Días', visita: true },
    PSI: { nombre: 'Inspección pre-embarque', precio: 700, unidad: CONT, contador: 'Contenedores', visita: true },
    CLS: { nombre: 'Supervisión de carga de contenedor', precio: 700, unidad: CONT, contador: 'Contenedores', visita: true },
    LT: { nombre: 'Pruebas de laboratorio', precio: null, visita: false },
    COT: { nombre: 'Cotización de productos e insumos', precio: null, visita: false, sinProveedor: true },
    MARCA: { nombre: 'Creación de marca y empaque', precio: null, visita: false, sinProveedor: true }
  };

  var ventana = document.getElementById('pedido');
  var forma = document.getElementById('pedido-forma');
  var el = function (id) { return document.getElementById(id); };
  var actual = null;
  var cantidad = 1;

  function dinero(n) { return '$' + n.toLocaleString('en-US') + ' USD'; }

  function pintarPedido() {
    var s = SERVICIOS[actual];
    var zona = el('zona').value;
    var fuera = s.visita && (zona === 'otra' || zona === 'nose');
    var cotiza = s.precio === null;

    el('pedido-ante').textContent = cotiza ? 'Su solicitud' : 'Su pedido';
    el('pedido-titulo').textContent = s.nombre;
    el('campo-zona').hidden = !s.visita;
    var sinProv = !!s.sinProveedor;
    el('leyenda-proveedor').textContent = sinProv ? 'Su proyecto' : 'El proveedor';
    el('campo-proveedor').hidden = sinProv;
    el('campo-enlace').hidden = sinProv;
    el('campo-detalle').hidden = !sinProv;
    forma.proveedor.required = !sinProv;
    el('campo-producto').classList.toggle('campo--ancho', sinProv);
    el('contador').hidden = cotiza;

    if (cotiza) {
      el('resumen-tarifa').textContent = 'Este servicio se cotiza según su caso';
      el('total').textContent = 'A cotizar';
      el('resumen-nota').hidden = true;
      el('pedido-pagar').textContent = 'Enviar solicitud';
      el('pedido-seguro').textContent = 'Le respondemos por correo con el valor. No se cobra nada todavía.';
      return;
    }

    el('resumen-tarifa').textContent = dinero(s.precio) + ' ' + s.unidad;
    el('contador-rotulo').textContent = s.contador;
    el('cantidad').textContent = cantidad;
    el('total').textContent = dinero(s.precio * cantidad);

    el('resumen-nota').hidden = !fuera;
    if (fuera) {
      el('resumen-nota').textContent = 'Fuera de Zhejiang, Jiangsu y Shanghái se suman viáticos y traslado. Le confirmamos ese valor por escrito antes de cobrarle.';
      el('pedido-pagar').textContent = 'Enviar solicitud';
      el('pedido-seguro').textContent = 'Primero le confirmamos el valor final. No se cobra nada todavía.';
    } else {
      el('pedido-pagar').textContent = 'Pagar ' + dinero(s.precio * cantidad);
      el('pedido-seguro').textContent = 'Pago seguro en la pasarela. Este portal nunca ve ni guarda los datos de su tarjeta.';
    }
  }

  function abrirPedido(codigo) {
    if (!SERVICIOS[codigo]) return;
    actual = codigo;
    cantidad = 1;
    forma.reset();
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
    var pagaYa = el('pedido-pagar').textContent.indexOf('Pagar') === 0;
    el('pedido-listo-texto').textContent = pagaYa
      ? 'En el portal real, este botón abre la pasarela de pago y el pedido le llega a nuestro equipo con todos los datos. En esta versión no se envió ni se cobró nada.'
      : 'En el portal real, la solicitud le llega a nuestro equipo y usted recibe por correo el valor confirmado con su enlace de pago. En esta versión no se envió nada.';
    el('pedido-cuerpo').hidden = true;
    el('pedido-pie').hidden = true;
    el('pedido-listo').hidden = false;
  });

  /* ---------- 3. Marcas "por confirmar" del prototipo ---------- */
  var botonMarcas = el('proto-marcas');
  botonMarcas.addEventListener('click', function () {
    var ocultas = document.body.classList.toggle('sin-marcas');
    botonMarcas.setAttribute('aria-pressed', String(ocultas));
    botonMarcas.textContent = ocultas ? 'Mostrar marcas' : 'Ocultar marcas';
  });
})();
