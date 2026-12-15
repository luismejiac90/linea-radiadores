/* =====================================================================
   RIS · Proyecto Línea de fabricación de radiadores para transformadores
   ARCHIVO ÚNICO DE CONTENIDO
   ---------------------------------------------------------------------
   Todas las cifras, fuentes, estados y responsables de la web viven aquí.
   Para actualizar el contenido, edite este archivo; la interfaz (app.js,
   styles.css, index.html) no necesita cambios.

   Convenciones
   - Montos: número + moneda ("USD" | "COP"). No escriba separadores.
   - null = dato pendiente: la interfaz muestra «Pendiente» y sigue operando.
   - cite: { s: id de fuente (ver SOURCES), loc: hoja!celda | página | diapositiva }
   - estado: una de las claves de STATUS.
   - tipo de dato: una de las claves de DATATYPE.
   ===================================================================== */

window.RIS = (function () {

  /* ---------- Estados y tipos de dato ---------- */
  const STATUS = {
    doc:   { label: "Documentado",             tone: "ok" },
    est:   { label: "Estimado",                tone: "info" },
    val:   { label: "En validación",           tone: "warn" },
    apr:   { label: "Pendiente de aprobación", short: "Por aprobar", tone: "hold" },
    pend:  { label: "Pendiente",               tone: "pend" },
    conc:  { label: "Conciliación en curso con SOE", short: "Conciliación SOE", tone: "warn" },
    wip:   { label: "Trabajo en curso con SOE", short: "En curso con SOE", tone: "warn" },
    disc:  { label: "Discrepancia: pendiente de validación", tone: "bad" },
    noadj: { label: "Archivo no adjunto",      tone: "pend" },
    cot:   { label: "Cotizado",                tone: "ok" },
    soe:   { label: "En Proceso SOE",          tone: "warn" },
    finr:  { label: "En proceso Financiero RELIANZ", short: "Financiero RELIANZ", tone: "warn" }
  };

  const DATATYPE = {
    req:  "Requisito RIS",
    prov: "Declarado por proveedor",
    ver:  "Resultado verificado",
    calc: "Cálculo RIS",
    vsm:  "Referencia VSM",
    corr: "Corrección confirmada RIS"
  };

  /* ---------- Fuentes ----------
     url: enlace interno corporativo (SharePoint/Drive). Déjelo "" hasta tenerlo.
     local: copia servida con esta web (solo PDFs de layout y VSM).         */
  const SOURCES = {
    matriz:  { file: "Matriz Maq.xlsx", note: "Citado en el encargo como «Matriz Maq(1).xlsx». Hojas: Equip List, Financial analysis, BC_Calc, Area adjustments.", url: "", local: "", status: "doc" },
    viaje:   { file: "Presupuesto viaje Shanghái enero 2027 (2).xlsx", note: "Preparado por Jair Orellano. Hojas usadas: Presupuesto 2, Cronograma 2.", url: "", local: "", status: "doc" },
    pintura: { file: "Matriz_comparativa_pintura_electrostatica_V6_SAT.xlsx", note: "Matriz V6, revisión 14-dic-2026 (oferta Hanna añadida).", url: "", local: "", status: "doc" },
    vsm:     { file: "VSM de la línea de radiadores (PDF)", note: "Mapa de flujo de valor. PDF original conservado sin cambios.", url: "", local: "fuentes/VSM_linea_radiadores.pdf", status: "doc" },
    layout:  { file: "Plano Steven - Radiator Production Line - SE Galapa.pdf", note: "Layout preliminar de Steven, versión RIS 3-2.", url: "", local: "fuentes/Plano_Steven_RIS_3-2_SE_Galapa.pdf", status: "doc" },
    pptx:    { file: "26-11 Transformer Radiator Manufacturing Line - RIS.pptx", note: "No adjunto en esta versión. Las imágenes de estación provienen de Equip List (columna G).", url: "", local: "", status: "noadj" },
    charter: { file: "Charter del proyecto", note: "No adjunto. Presupuesto aprobado registrado por RIS: USD 2.100.000.", url: "", local: "", status: "noadj" },
    compJair:{ file: "Comparativo de pintura enviado por Jair", note: "No adjunto en esta versión. Se usa la matriz V6.", url: "", local: "", status: "noadj" },
    horseQ:  { file: "Cotización resumen Horse Weld / Shanghai Trintfar (marzo 2026)", note: "Imagen incrustada en Equip List (filas 62-75). Validez declarada: 60 días.", url: "", local: "assets/eq/cot-horse-2.png", status: "doc" },
    sinospect:{ file: "Tarifas públicas de Sinospect", note: "Referencia externa preliminar para agencia de verificación. No es oferta.", url: "", local: "", status: "est" },
    primer:  { file: "Primer cambio.docx", note: "Definición del alcance: qué hace la planta, propósito, producto, composición y capacidad de diseño.", url: "", local: "", status: "doc" },
    siemens: { file: "Plano Siemens LDTXX610206 (ldtxx610206_198984.pdf)", note: "Radiador tipo tubo de referencia para el piloto: 18 elementos 1.500 × 520 mm, colectores DN80 L = 872 mm. Emisión 15/05/2024.", url: "", local: "fuentes/Plano_Siemens_LDTXX610206.pdf", status: "doc" },
    soe:     { file: "Flujo de solicitudes SOE (aclaración RIS, 14-dic-2026)", note: "SDC-176022, SDC-202759, SDC-200957 y SDC-202871.", url: "", local: "", status: "doc" },
    limpieza: { file: "Proceso de limpieza Radiadores.docx", note: "Etapas, tratamientos y tiempos estimados de la limpieza química por inmersión.", url: "", local: "", status: "doc" },
    ris:     { file: "Instrucción RIS del 15-dic-2026", note: "Correcciones y criterios confirmados por RIS para esta web (capacidades VSM, criterio SAT, procesos SOE, responsables).", url: "", local: "", status: "doc" }
  };

  /* ---------- Encabezado ---------- */
  const HEADER = {
    org: "RELIANZ Industrial Solutions (RIS)",
    title: "Proyecto Línea de fabricación de radiadores para transformadores",
    scope: "Radiadores tipo tubo para transformadores refrigerados por aceite. Tipo manzana: posible expansión futura.",
    location: "SE Galapa",
    budget: { v: 2100000, cur: "USD", cite: { s: "charter", loc: "Presupuesto aprobado" } },
    reference: "Referencia VSM: 200 radiadores/mes",
    startup: "Puesta en marcha: se definirá en el Plan Detallado de Trabajo (PDT)",
    updated: "15-dic-2026",
    mapUrl: "https://maps.app.goo.gl/WM7Lj1qRxMJZKDXq8",
    team: [ "Carlos Gavilanes", "Leinnss Betancour", "Jair Orellano", "Alfredo Granados", "Luis Duchesne", "Luis Mejia" ]
  };

  /* ---------- Decisiones para avanzar a compra ----------
     owner / prereq: null = por confirmar.  next: true marca la próxima decisión (encabezado). */
  const DECISIONS = [
    { id: "area", title: "Confirmar el área en SE Galapa", detail: "Aprobar la ubicación de la línea y las adecuaciones estimadas en USD 630.448 (COP 2.112 millones, base 2027, sin IVA, a TRM 3.350).", owner: "Infraestructura & Mantenimiento Relianz", prereq: "Layout RIS 3-2 revisado y datos de ingeniería pendientes (cargas, fundaciones, potencia disponible).", status: "apr", cite: { s: "matriz", loc: "Area adjustments!G53:H53" } },
    { id: "agencia", next: true, title: "Contratar la agencia independiente de verificación", detail: "Verificación documental, de identidad y capacidad, y testificación de un piloto en cada planta finalista, bajo SDC-202759. Valor estimado entre USD 3.500 y USD 5.000.", owner: "SOE", prereq: "Oferta formal de SOE y protocolo del piloto. La gestión se realizará con SGS o Bureau Veritas.", status: "soe", cite: { s: "ris", loc: "Ruta de validación" } },
    { id: "visita", title: "Visita de Relianz al Proveedor", detail: "Segunda instancia técnica, previa al despacho de la planta: participarán el ingeniero PMP, para verificar cumplimientos de alcance, cronograma y compromisos, así como un ingeniero de Mantenimiento, para revisar ensamble y operación, repuestos y requisitos de servicio, permitiendo la preparación para la instalación y la entrega a Operaciones SE.", owner: "SOE - Aviatur", prereq: "Revisión del informe del piloto de la agencia.", status: "soe", cite: { s: "viaje", loc: "Presupuesto 2!D15" } },
    { id: "finanzas", title: "Cerrar la conciliación financiera con SOE", detail: "Conciliar con el área financiera los ajustes necesarios para el año 2027 y los datos recibidos de los proveedores a través de SOE, y generar el cronograma de pagos para ver la distribución de gastos del proyecto.", owner: "RIS", prereq: "Ofertas completas de los proveedores seleccionados y ofertas del equipo COMEX e Impuestos.", status: "finr", cite: { s: "matriz", loc: "Equip List!H5 · Financial analysis!C70" } },
    { id: "adjudicacion", title: "Adjudicar los paquetes de compra", detail: "Composición del paquete de línea de fabricación de paneles de radiadores, paquete de línea de armado y soldadura de radiadores, paquete de línea de limpieza y pintura, paquete de herramientas y piscina para pruebas de calidad, y paquete de adecuaciones civiles del área seleccionada.", owner: "RIS", prereq: "Validaciones cerradas para definir piloto, visita, evaluación física y evaluación legal.", status: "pend", cite: { s: "ris", loc: "Criterio de adjudicación" } }
  ];

  /* ---------- 1. Equipos y proceso ----------
     Cada estación agrupa partidas de Equip List.
     item: [código, equipo, cant., automatización, "ancho×largo×alto m", precio unit. USD, precio total USD, características, observaciones, imagen, fila]  */
  /* Especificaciones obligatorias para todos los equipos (instrucción RIS, 15-dic-2026) */
  const SPEC_EQ = {
    title: "Especificaciones del equipo",
    items: [
      { k: "Alimentación eléctrica del equipo", v: "460 V ±10 %" },
      { k: "Frecuencia", v: "60 Hz" },
      { k: "Aire comprimido", v: "0,55 MPa · HR 85 %" },
      { k: "Agua de enfriamiento", v: "> 200 L/min, 5–30 °C" },
      { k: "Otras tensiones requeridas por el equipo", v: "230 V / 120 V ±10 %" }
    ],
    rule: "Ninguna máquina puede operar a 50 Hz ni a 415 V ±10 %."
  };

  const STATIONS = [
    {
      id: "mp", n: 1, name: "Materia prima: bobina y tubería", short: "Bobina y tubería", prov: { origen: "Nacional", nombre: "Acesco" },
      funcion: "Recepción de bobina de lámina de acero para la línea de paneles y de tubería para los colectores del radiador.",
      cantidad: "18 paneles + 2 tubos por radiador → 3.600 paneles y 400 tubos/mes (163,64 paneles y 18,18 tubos/día).",
      cantidadTipo: "vsm", cantidadCite: { s: "vsm", loc: "Calculation basis, pág. 1" },
      automatizacion: "Desbobinado automático (Línea 1).",
      capacidad: [ { v: "Bobina máx. 5.000 kg · Ø ext. 1.250 mm · Ø int. 480–520 mm", tipo: "prov", cite: { s: "matriz", loc: "Equip List!N9" } } ],
      dimensiones: { v: "Bobina: Ø ext. 1.250 mm · Ø int. 480–520 mm", tipo: "prov", cite: { s: "matriz", loc: "Equip List!N9" } },
      servicios: { v: "No aplica" },
      proveedor: "Acero y tubería: Acesco (nacional).",
      interfaces: "Entrada a desbobinadora (Línea 1) y a corte láser de tubos (Línea 2). Punto FIFO de tubería en el VSM.",
      estado: "cot", img: "assets/eq/tubos.jpg", imgs: [ { src: "assets/eq/tubos.jpg", cap: "Tubería (Equip List)" }, { src: "assets/eq/bobinas.jpg", cap: "Bobinas de acero" } ],
      fuentes: [ { s: "vsm", loc: "pág. 1" }, { s: "matriz", loc: "Equip List!fila 9" } ],
      notas: []
    },
    {
      id: "paneles", n: 2, name: "Línea de paneles (Línea 1)", short: "Línea de paneles", prov: { origen: "Internacional", nombre: "Horse Weld" },
      funcion: "Línea integrada que transforma la lámina en paneles de radiador: desbobinado, nivelación, laminado, estampado, volteo, soldadura por puntos y por costura, punzonado, refilado, nivelación y apilado.",
      cantidad: "01 línea que se compone de 17 ítems con 27 máquinas en total.",
      automatizacion: "Automática.",
      capacidad: [
        { v: "45 a 75 paneles/h, según la longitud del panel (capacidad de diseño)", tipo: "req", cite: { s: "primer", loc: "Capacidad de diseño" } },
        { v: "VSM original: 60 pcs/h · 1 operador", tipo: "vsm", cite: { s: "vsm", loc: "Radiator line, pág. 1" } }
      ],
      dimensiones: { v: "45 m largo × 4 m ancho; configuración en L o C según espacio. Área de equipos 101,8 m² (suma × 1,35).", tipo: "prov", cite: { s: "matriz", loc: "Equip List!J8, M8" } },
      servicios: { spec: true },
      proveedor: "Referencia: Horse Weld / Trinfar.",
      interfaces: "Entrada: bobina. Salida: racks de 40 paneles (paso 45 mm) hacia almacenamiento de paneles y ensamble.",
      estado: "cot", img: "assets/eq/linea1-paneles.jpg", wide: true, imgs: [ { src: "assets/eq/linea1-paneles.jpg", cap: "Línea de paneles (Línea 1)" } ],
      video: { src: "assets/video/operacion-linea1.mp4", poster: "assets/video/operacion-linea1-poster.jpg", cap: "Operación de la Línea 1 (3 min 41 s)" },
      precio: { v: 435289, cur: "USD", base: "Precio de lista antes del descuento de 7,65 % aplicado a Líneas 1 y 2", cite: { s: "matriz", loc: "Equip List!H8, G6" } },
      fuentes: [ { s: "matriz", loc: "Equip List!filas 8-25" }, { s: "horseQ", loc: "Equip List, imagen filas 62-75" } ],
      notas: [],
      items: [
        ["A", "Desbobinadora automática (5 t)", 1, "Automática", "1,6×0,7×1,189", 9000, 9000, "Ø ext. máx. 1.250 mm; Ø int. 480–520 mm; 5.000 kg; 3 kW", "", "uncoiler", 9],
        ["B", "Alimentación y nivelación", 1, "Automática", "0,968×1,955×0,968", 90000, 90000, "≥4 rodillos; anchos 310/480/520; ≥7,5 kW", "Precio del conjunto roll-forming (B, C y D)", "feeding", 10],
        ["C", "Laminado y aplanado", 1, "Automática", "1,9×2,062×1,168", null, null, "≥6 rodillos 40Cr; espesor 0,7–1,5 mm; ≥7,5 kW", "Incluido en el precio de B", "rolling", 11],
        ["D", "Conformado y prensa de estampado", 1, "Automática", "1,9×0,718×2,105", null, null, "≥1.800 kN (190 t); utillaje Cr12MoV HRC 58-62; ≥15 kW", "Incluido en el precio de B", "press", 12],
        ["E", "Volteo y ensamble de láminas", 1, "Automática", "3,2×2×1,8", 21715, 21715, "Giro 180°; 2,2 kW; 23 m/min; cerramiento perimetral", "", "turning", 13],
        ["F", "Pre-soldadura por puntos doble cabezal", 1, "Automática", "1,035×2,5×1,231", 5715, 5715, "63 kVA; longitud efectiva 3.500 mm", "Cambiar a tope neumático", "prespot", 14],
        ["G", "Soldadura por puntos gantry 12 cabezales", 1, "Automática", "1,56×2,8×2,105", 69286, 69286, "16 × 42 kVA; PLC Siemens; Schneider; servo Delta", "", "gantry", 15],
        ["H", "Chiller de agua", 2, "Automática", "0,7×1,525×1,5", 2143, 4286, "Distribuidor en acero inoxidable", "", "chiller", 16],
        ["I", "Soldadura de costura lateral doble", 1, "Automática", "3,286×0,75×1,715", 60000, 60000, "1–5 m/min; 12.000 N; 2 × 400 kVA", "", "seam", 17],
        ["J", "Chiller de agua", 2, "Automática", "0,7×1,525×1,5", 2143, 4286, "", "", "chiller", 18],
        ["K", "Soldadura de costura de extremos", 1, "Automática", "2,291×0,7×1,766", 35000, 35000, "1–5 m/min; 12.000 N; 2 × 400 kVA", "Columna P sin marcar", "endseam", 19],
        ["L", "Chiller de agua", 2, "Automática", "0,7×1,525×1,5", 2143, 4286, "", "Columna P sin marcar", "chiller", 20],
        ["M", "Punzonado de extremos + central hidráulica", 1, "Automática", "0,71×0,943×1,963", 25715, 25715, "160 t; error diagonal ≤ 2,0 mm", "", "punching", 21],
        ["N", "Refiladora de bordes", 1, "Automática", "1,157×0,818×1,144", 32000, 32000, "4 kW; 8 m/min", "Columna P sin marcar", "trimming", 22],
        ["O", "Laminado y nivelación final", 1, "Automática", "1,157×0,818×1,144", 18000, 18000, "4 kW; rodillo Ø105 mm 40Cr", "", "leveling", 23],
        ["P", "Apiladora de producto terminado", 1, "Automática", "4×6×3,439", 20000, 20000, "Rack de 40 piezas, paso 45 mm", "", "stacking", 24],
        ["Q", "Transportadores entre máquinas", 8, "Automática", "1,045×2×1,04", 4500, 36000, "22 m/min; 2 × 0,75 kW", "", "conveyor", 25]
      ]
    },
    {
      id: "laser", n: 3, name: "Corte láser de perfiles (Línea 2)", short: "Corte láser", prov: { origen: "Internacional", nombre: "Horse Weld" },
      funcion: "Corta los tubos colectores a longitud y abre las perforaciones para conectar paneles y accesorios según el diseño.",
      cantidad: "1 máquina.", automatizacion: "Automática.",
      capacidad: [ { v: "20 tubos/h · 2 operadores", tipo: "vsm", cite: { s: "vsm", loc: "Cutter laser machine, pág. 1" } } ],
      dimensiones: { v: "0,95 × 2,6 × 1,6 m (2,47 m²)", tipo: "prov", cite: { s: "matriz", loc: "Equip List!J27:M27" } },
      servicios: { spec: true },
      proveedor: "Referencia: Horse Weld / Trinfar.",
      interfaces: "Entrada: tubería. Salida: tubos a posicionamiento y ensamble, vía FIFO de tubería.",
      estado: "cot", img: "assets/eq/laser.jpg", imgs: [ { src: "assets/eq/laser.jpg", cap: "Corte láser de perfiles (Equip List)" } ],
      video: { src: "assets/video/corte-laser-perfiles.mp4", poster: "assets/video/corte-laser-perfiles-poster.jpg", cap: "Operación corte láser de perfiles (11 s)" },
      precio: { v: 32000, cur: "USD", base: "Precio de lista", cite: { s: "matriz", loc: "Equip List!H27" } },
      fuentes: [ { s: "matriz", loc: "Equip List!fila 27" }, { s: "vsm", loc: "pág. 1" } ], notas: []
    },
    {
      id: "ensamble", n: 4, name: "Posicionamiento y ensamble (Línea 2)", short: "Ensamble", prov: { origen: "Internacional", nombre: "Horse Weld" },
      funcion: "Posiciona y alinea los paneles con los tubos colectores y aplica puntos de soldadura para fijar el conjunto.",
      cantidad: "1 posicionador reversible.", automatizacion: "Semiautomática.",
      capacidad: [
        { v: "5 radiadores ensamblados/h", tipo: "corr", cite: { s: "ris", loc: "Corrección VSM" } },
        { v: "VSM original: 5 panels/h · 2 operadores", tipo: "vsm", cite: { s: "vsm", loc: "Assembly panels, pág. 1" } }
      ],
      dimensiones: { v: "2,5 × 5 × 1,8 m (12,5 m²)", tipo: "prov", cite: { s: "matriz", loc: "Equip List!J28:M28" } },
      servicios: { spec: true, extra: "Control con PLC Siemens." },
      proveedor: "Referencia: Horse Weld / Trinfar.",
      interfaces: "Entrada: paneles (racks) y tubos cortados. Salida: radiador punteado a soldadura (FIFO de soldadura).",
      estado: "cot", img: "assets/eq/posicionador-l2.jpg", imgs: [ { src: "assets/eq/posicionador-l2.jpg", cap: "Posicionamiento y ensamble (Línea 2)" } ],
      precio: { v: 45000, cur: "USD", base: "Precio de lista", cite: { s: "matriz", loc: "Equip List!H28" } },
      fuentes: [ { s: "matriz", loc: "Equip List!fila 28" }, { s: "vsm", loc: "pág. 1" }, { s: "ris", loc: "Corrección" } ], notas: []
    },
    {
      id: "soldadura", n: 5, name: "Soldadura de radiador (Línea 2)", short: "Soldadura", prov: { origen: "Internacional", nombre: "Horse Weld" },
      funcion: "Soldadura MIG/MAG de las uniones panel-colector: tramos curvos y circunferenciales (girth) y tramos rectos robotizados.",
      cantidad: "2 sistemas: soldadura circunferencial y soldadura recta.", automatizacion: "Automática (robotizada).",
      capacidad: [
        { v: "4 radiadores soldados/h", tipo: "corr", cite: { s: "ris", loc: "Corrección VSM" } },
        { v: "VSM original: 4 panels/h, «posible cuello de botella» · 1 operador", tipo: "vsm", cite: { s: "vsm", loc: "Welding panels, pág. 1" } },
        { v: "Ciclo por proceso < 15 min; 200–500 mm/min por antorcha", tipo: "prov", cite: { s: "matriz", loc: "Equip List!N30" } }
      ],
      dimensiones: { v: "Girth: 2,5 × 5 × 1,8 m · Recta: 5,5 × 4,5 × 2 m. Línea 2 completa: 20 × 5 m.", tipo: "prov", cite: { s: "matriz", loc: "Equip List!J26:L30" } },
      servicios: { spec: true },
      proveedor: "Referencia: Horse Weld / Trinfar.",
      interfaces: "Entrada: radiador punteado. Salida: prueba de hermeticidad.",
      estado: "cot", img: "assets/eq/soldadura-radiador-l2.jpg", wide: true, imgs: [ { src: "assets/eq/soldadura-radiador-l2.jpg", cap: "Soldadura de radiador (Línea 2)" } ],
      video: { src: "assets/video/operacion-linea2.mp4", poster: "assets/video/operacion-linea2-poster.jpg", cap: "Operación de la Línea 2 (52 s)" },
      precio: { v: 400000, cur: "USD", base: "242.000 (circunferencial) + 158.000 (recta), precio de lista", cite: { s: "matriz", loc: "Equip List!H29:H30" } },
      fuentes: [ { s: "matriz", loc: "Equip List!filas 29-30" }, { s: "vsm", loc: "pág. 1" } ],
      notas: [
        { t: "info", x: "Equipos verificados con el proveedor; antes se había cotizado un posicionador con soldadura manual (S29, S30). La soldadura recta figura como «New» en la columna P." }
      ],
      items: [
        ["C", "Soldadura circunferencial de tubos", 1, "Automática", "2,5×5×1,8", 242000, 242000, "MIG/MAG; 200–500 mm/min; 0,6 MPa", "", "girth", 29],
        ["D", "Soldadura recta robotizada", 1, "Automática", "5,5×4,5×2", 158000, 158000, "MIG/MAG; ciclo < 15 min", "Nuevo en presupuesto", "straight", 30]
      ]
    },
    {
      id: "hermeticidad", n: 6, name: "Prueba de hermeticidad (Línea 3)", short: "Hermeticidad", prov: { origen: "Nacional", nombre: "Metalmecánicos SOE" },
      funcion: "El radiador se conecta a una fuente de aire comprimido regulado, se presuriza al valor establecido en el procedimiento de prueba y se sumerge para inspección visual de fugas. La aceptación se basa en la ausencia de burbujas durante el tiempo de observación definido.",
      cantidad: "1 tanque.", automatizacion: "Manual.",
      capacidad: [ { v: "6 radiadores/h · 2 operadores", tipo: "vsm", cite: { s: "vsm", loc: "FAT test / Piscina, pág. 1" } } ],
      dimensiones: { v: "3,3 × 2 × 1,2 m (6,6 m²); tanque en acero inoxidable con refuerzos", tipo: "prov", cite: { s: "matriz", loc: "Equip List!J31:N31" } },
      servicios: { spec: true, only: ["Aire comprimido", "Agua de enfriamiento"] },
      proveedor: "En validación de la operación, pendiente recibir Análisis de costos y Diseño propuesto de la piscina por parte de HWE.",
      interfaces: "Entrada: soldadura. Salida: preparación química y pintura (FIFO de ensamble).",
      estado: "cot", img: "assets/eq/tanque-hermeticidad.jpg", imgs: [ { src: "assets/eq/tanque-hermeticidad.jpg", cap: "Tanque de inmersión para radiadores de transformador" } ],
      precio: { v: 12000, cur: "USD", base: "Estimado", cite: { s: "matriz", loc: "Equip List!H31" } },
      fuentes: [ { s: "matriz", loc: "Equip List!fila 31" }, { s: "vsm", loc: "pág. 1" } ],
      notas: [ { t: "info", x: "El VSM y el layout rotulan esta estación como «FAT TEST». Es la prueba de hermeticidad de producción, distinta del FAT contractual de los equipos." } ]
    },
    {
      id: "quimica", n: 7, name: "Limpieza química (Línea 4)", short: "Limpieza química", prov: { origen: "Nacional", nombre: "Equintec, INBRONCO, Morga & SIFAP" },
      funcion: "Tratamiento químico por inmersión (ataque/etching) como preparación superficial del radiador. El granallado está excluido.",
      cantidad: "06 tanques o pozos para desengrase, tratamientos y enjuagues.", automatizacion: "Manual.",
      capacidad: [ { v: "Un radiador por cada ciclo; el izaje posee una capacidad de 1 t.", tipo: "req", cite: { s: "ris", loc: "Limpieza química" } } ],
      proceso: {
        title: "Proceso de limpieza de radiadores",
        cite: { s: "limpieza", loc: "Tabla de etapas" },
        rows: [
          [1, "Desengrase", "120–180 s", "Eliminar aceites, grasas y contaminantes"],
          [2, "Primer enjuague", "30–60 s", "Retirar residuos del desengrasante"],
          [3, "Segundo enjuague", "30–60 s", "Reducir contaminación química residual"],
          [4, "Tratamiento con silano", "90–150 s", "Generar una capa de conversión para favorecer la adherencia"],
          [5, "Enjuague", "30–60 s", "Retirar residuos del tratamiento"],
          [6, "Enjuague con agua caliente", "30–60 s", "Completar la limpieza antes del secado"]
        ],
        total: "Tiempo total en tanques: 330–570 s (≈ 5,5 a 9,5 min por ciclo)"
      },
      dimensiones: { v: "Área: 25 m × 4 m × 3 m · cada tanque: 1,7 m × 2,8 m × 3,5 m", tipo: "req", cite: { s: "ris", loc: "Limpieza química" } },
      servicios: { list: [
        { k: "Alimentación eléctrica del equipo", v: "460 V ±10 %" },
        { k: "Frecuencia", v: "60 Hz" },
        { k: "Aire comprimido", v: "6 a 8 bar · HR 85 %" },
        { k: "Productos químicos", v: "Desengrasante y tratamiento con silano" },
        { k: "Cámara salina", v: "Por confirmar" }
      ] },
      proveedor: "Obra civil (adecuaciones). Proceso químico en evaluación con SOE.",
      interfaces: "Entrada: radiador probado. Salida: cabina de pintura.",
      estado: "soe", img: null,
      precio: { text: "Pendiente por Oferta Nacional" },
      fuentes: [ { s: "limpieza", loc: "Tabla de etapas" }, { s: "matriz", loc: "Equip List!fila 33 · Area adjustments!fila 10" }, { s: "pintura", loc: "Base de evaluación!C3" } ],
      notas: [ { t: "info", x: "Equip List (fila 33) registra la poza con valor 0: «Considerado en la obra civil»." } ]
    },
    {
      id: "pintura", n: 8, name: "Pintura electrostática (Línea 4)", short: "Pintura y curado", prov: { origen: "Nacional", nombre: "SIFAP" },
      funcion: "Aplicación electrostática de imprimante y acabado en colores diferentes (bicapa obligatoria), con horno de curado de ambas capas y puentes grúa para la transferencia entre etapas.",
      cantidad: "01 Cabina de pintura (contiene conveyor automático, 01 cabina de pintura manual y 01 horno de curado).",
      cantidadList: [
        { title: "Cabina", items: [ ["Modelo", "CL1 4500 2P"], ["Operación", "Aplicación manual"], ["Tecnología", "Equipos Sames Invocart VT"], ["Capacidad", "Caudal de 12.000 m³/h con 02 ciclones automáticos de extracción"], ["Control", "Tablero eléctrico con pantalla touch"], ["Filtros", "Limpieza automática por pulsos"] ] },
        { title: "Horno", items: [ ["Modelo", "HPB 904PD"], ["Operación", "Automático"], ["Tecnología", "Convección forzada"], ["Capacidad", "700.000 NTU/h"], ["Temperatura máxima", "220 °C"], ["Control", "Tablero eléctrico"] ] }
      ],
      automatizacion: "Línea semiautomática (línea de conveyor automática, aplicación de pintura manual y curado por lotes).",
      capacidad: [
        { v: "15 radiadores bicapa completamente curados por turno de 8 h (criterio SAT)", tipo: "req", cite: { s: "pintura", loc: "Base de evaluación!C4" } },
        { v: "2 turnos → 30 radiadores/día · 1,875 radiadores/h · takt 32 min", tipo: "calc", cite: { s: "pintura", loc: "Capacidad de producción!B10:B11" } },
        { v: "Curado: ambas capas completamente curadas dentro del criterio de 15 radiadores/turno", tipo: "req", cite: { s: "pintura", loc: "Capacidad de producción!B9" } },
        { v: "VSM original: 15 Radiator/h · 4 operadores (corregido al criterio SAT)", tipo: "vsm", cite: { s: "vsm", loc: "Coating and curate line, pág. 1" } }
      ],
      dimensiones: { v: "Área disponible 25 × 10 m · pieza máx. 1.500 × 520 × 900 mm · masa 280 kg", tipo: "req", cite: { s: "pintura", loc: "Base de evaluación!C12, C15, C16" } },
      servicios: { list: [
        { k: "Alimentación eléctrica del equipo", v: "460 V ±10 %" },
        { k: "Frecuencia", v: "60 Hz" },
        { k: "Aire comprimido", v: "6 a 7 bar · HR 85 %" },
        { k: "Gas", v: "Natural o GLP" },
        { k: "Otras tensiones requeridas", v: "220 V (pistolas de aspersión)" }
      ] },
      proveedor: "Equip List: SIFAP / Neumática del Caribe. Evaluación SOE: IMBronko, Equintec, Grupo Morga, SIFAP, Hebei Hanna.",
      interfaces: "Entrada: limpieza química. Salida: almacenamiento (FIFO) y despacho.",
      estado: "cot", img: "assets/eq/pintura-1.jpg", wide: true, gallery: true, imgs: [ { src: "assets/eq/pintura-1.jpg", cap: "Cabina de pintura y recuperación de polvo" }, { src: "assets/eq/pintura-2.jpg", cap: "Conveyor aéreo automático" }, { src: "assets/eq/pintura-3.jpg", cap: "Tableros de control y supervisión del horno de polimerizado" } ],
      precio: { v: 200000, cur: "USD", base: "Presupuesto de referencia (inversión total objetivo)", cite: { s: "pintura", loc: "Base de evaluación!C18" } },
      fuentes: [ { s: "pintura", loc: "Base de evaluación · Ofertas!fila 8" }, { s: "matriz", loc: "Equip List!filas 32-36" }, { s: "vsm", loc: "pág. 1" } ],
      notas: []
    },
    {
      id: "despacho", n: 9, name: "Fixture / Logística", short: "Fixture / Logística", prov: { origen: "Nacional", nombre: "Metalmecánicos SOE" },
      funcion: "Fixtures de manipulación e izaje, logística interna, almacenamiento temporal y despacho del radiador terminado al cliente.",
      cantidad: [ "35 bases de paneles.", "40 bases de radiadores.", "21 herramientas de colgado." ], automatizacion: "Manual.",
      capacidad: [ { v: "En proceso de cálculo en VSM · 1 operador en almacenamiento y 1 en despacho", tipo: "vsm", cite: { s: "vsm", loc: "Storage / Despacho, pág. 1" } } ],
      dimensiones: { v: "Dimensiones variables según cada ítem." }, servicios: { v: "No aplica" }, proveedor: "No aplica.",
      interfaces: "Entrada: pintura y curado (FIFO). Salida: cliente (flujo directo).",
      estado: "soe", img: null,
      fuentes: [ { s: "vsm", loc: "pág. 1" }, { s: "layout", loc: "RIS 3-2" } ], notas: []
    }
  ];

  /* ---------- 2. Análisis financiero ---------- */
  const FIN = {
    headline: [
      { id: "aprobado", label: "Presupuesto aprobado (charter)", v: 2100000, cur: "USD", status: "doc", base: "Referencia aprobada registrada en el charter.", cite: { s: "charter", loc: "Presupuesto aprobado" } },
      { id: "equip", label: "Estimado Equip List", v: 2024913, cur: "USD", delta: -75087, status: "conc", base: "Suma de equipos China netos de descuento, hermeticidad, pintura, otros, adecuaciones, logística e impuestos y contingencia 2,5 %.", cite: { s: "matriz", loc: "Equip List!H5" } },
      { id: "capex", label: "CAPEX «Línea completa»", v: 2134868, cur: "USD", status: "conc", base: "CAPEX reconciliado año 0 del modelo financiero.", cite: { s: "matriz", loc: "Financial analysis!C63" } },
      { id: "inicial", label: "Inversión inicial «Línea completa»", v: 2150868, cur: "USD", delta: 50868, status: "conc", base: "CAPEX + honorarios de puesta en marcha USD 6.000 + viaje a China USD 10.000.", cite: { s: "matriz", loc: "Financial analysis!C70" } }
    ],
    /* Base 1: Equip List */
    equipList: {
      cite: { s: "matriz", loc: "Equip List!H5 = H6+H31+H32+H37+H40+H45+H48" },
      rows: [
        { k: "Equipos China (Líneas 1 y 2) neto", v: 842485, note: "912.289 de lista − 7,65 % de descuento del proveedor", loc: "H6 = H7 − H7×G6", status: "doc" },
        { k: "Línea 3 · prueba de hermeticidad", v: 12000, loc: "H31", status: "est" },
        { k: "Línea 4 · preparación y pintura", v: 180000, note: "Matriz V6 usa USD 200.000 como referencia", loc: "H32", status: "wip" },
        { k: "Capacitación y puesta en marcha", v: 20000, loc: "I38", status: "est" },
        { k: "Viaje a fábrica", v: 20000, loc: "I39", status: "est" },
        { k: "Adecuaciones de infraestructura", v: 630418, note: "Area adjustments!H53 = 630.448 (diferencia de USD 30 en I42)", loc: "H40", status: "est" },
        { k: "Logística · 5 contenedores", v: 60000, loc: "I46", status: "val" },
        { k: "Impuestos de importación", v: 210621, loc: "I47", status: "val" },
        { k: "Contingencia 2,5 %", v: 49388, loc: "H48", status: "est" }
      ],
      total: 2024913
    },
    /* Base 2: Financial analysis, escenario Línea completa */
    model: {
      scenario: "Línea completa (List)",
      cite: { s: "matriz", loc: "Financial analysis!B50:C70" },
      capex: [
        { k: "Línea completa, hoja List (neto)", v: 842485, loc: "C52", status: "doc" },
        { k: "Periféricos: granalla, pintura C3, banco hidrostático (por cotizar)", v: 300000, loc: "C54", status: "pend" },
        { k: "Automatizaciones adicionales", v: 200000, loc: "C55", status: "conc", flag: "Conciliar con las estaciones automáticas ya incluidas en Equip List (soldadura robotizada, posicionador, línea de paneles)." },
        { k: "Facilidades detalladas (Area adjustments)", v: 630448, loc: "C56", status: "est" },
        { k: "Capacitación de operadores y técnicos", v: 20000, loc: "C59", status: "est" },
        { k: "Repuestos iniciales (3 % s/ equipo + periféricos + automatización)", v: 40275, loc: "C60", status: "est" },
        { k: "Contingencia (5 % s/ subtotal CAPEX)", v: 101660, loc: "C62", status: "est" }
      ],
      capexTotal: 2134868,
      additional: [
        { k: "Honorarios de puesta en marcha (2 ingenieros × USD 100/día × 30 días)", v: 6000, loc: "C67", status: "est", note: "30 días facturables provisionales (BC_Calc!D52)" },
        { k: "Gastos logísticos de puesta en marcha", v: null, loc: "C68", status: "pend", note: "6 de 6 insumos pendientes de cotización (BC_Calc!D71)" },
        { k: "Viaje de evaluación a China (2 viajeros)", v: 10000, loc: "C69", status: "est" }
      ],
      initialTotal: 2150868
    },
    /* Conciliación por concepto: Equip List vs modelo */
    recon: [
      { k: "Equipos China (Líneas 1 y 2)", el: 842485, fa: 842485, note: "Coinciden." },
      { k: "Hermeticidad, pintura y periféricos", el: 192000, fa: 300000, note: "EL: 12.000 + 180.000. Modelo: placeholder de periféricos que incluye granalla, excluida en la matriz V6." },
      { k: "Automatizaciones adicionales", el: 0, fa: 200000, note: "Marcado para conciliación con estaciones ya incluidas.", flag: true },
      { k: "Adecuaciones", el: 630418, fa: 630448, note: "Diferencia de USD 30 entre Equip List!I42 y Area adjustments!H4." },
      { k: "Capacitación y puesta en marcha", el: 20000, fa: 26000, note: "Modelo: capacitación 20.000 + honorarios 6.000. Logística de puesta en marcha pendiente." },
      { k: "Repuestos iniciales", el: 0, fa: 40275, note: "Solo en el modelo." },
      { k: "Viaje", el: 20000, fa: 10000, note: "Itinerario propuesto: USD 7.247 base por viajero (Presupuesto 2)." },
      { k: "Logística e impuestos de importación", el: 270621, fa: 0, note: "No figuran en el CAPEX del modelo. Pendientes de validación por SOE." },
      { k: "Contingencia", el: 49388, fa: 101660, note: "2,5 % en Equip List frente a 5 % en el modelo." }
    ],
    reconTotals: { el: 2024913, fa: 2150868 },
    pending: [
      { k: "Periféricos", x: "USD 300.000 por cotizar en el modelo; la granalla está excluida en la matriz de pintura V6.", status: "pend" },
      { k: "Automatización", x: "USD 200.000 adicionales en el modelo, a conciliar con las estaciones automáticas ya incluidas en Equip List.", status: "conc" },
      { k: "Adecuaciones", x: "COP 2.112 millones (base 2027, sin IVA) a TRM 3.350 = USD 630.448. Área pendiente de aprobación.", status: "apr" },
      { k: "Logística e impuestos", x: "USD 60.000 + USD 210.621 en Equip List, ausentes del CAPEX del modelo. Revisión de Stefany Zuluaga (SOE).", status: "val" },
      { k: "Contingencia", x: "2,5 % (Equip List) frente a 5 % (modelo).", status: "conc" },
      { k: "Puesta en marcha", x: "Honorarios con 30 días provisionales; gastos de traslado y estadía de los ingenieros del proveedor por cotizar.", status: "pend" },
      { k: "Viaje", x: "USD 20.000 (Equip List), USD 10.000 (modelo), USD 7.247 base por viajero (Presupuesto 2).", status: "val" }
    ],
    assumptions: [
      { k: "Tasa de descuento (WACC)", v: "15 % anual", loc: "BC_Calc!D6" },
      { k: "Horizonte", v: "10 años, sin valor terminal", loc: "Financial analysis!K29" },
      { k: "Método", v: "FCF descontado (unlevered)", loc: "Financial analysis!K27" },
      { k: "Moneda del modelo", v: "USD; tablas en USD miles", loc: "Financial analysis!B2" },
      { k: "Conversión COP/USD", v: "TRM 3.350 COP/USD", loc: "BC_Calc!D10" },
      { k: "Tasa impositiva", v: "35 %", loc: "BC_Calc!D7" },
      { k: "Precio de venta año 1", v: "4,5 USD/kg, +2,5 % anual", loc: "BC_Calc!D11:D12" },
      { k: "Volumen Siemens año 1", v: "255 t/año, +10 % anual", loc: "BC_Calc!D13:D14" },
      { k: "Volumen tipo manzana año 1 (sensibilidad)", v: "80 t/año, +5 % anual", loc: "BC_Calc!D15:D16" },
      { k: "Ramp-up año 1", v: "70 %", loc: "BC_Calc!D105" }
    ],
    /* Réplica de «Financial analysis»: NPV SUMMARY (J26:M44), USD miles salvo indicación. */
    npvSummary: [
      ["Método", "Discounted FCF (unlevered)", "", ""],
      ["Tasa de descuento (WACC)", "15 %", "15 %", ""],
      ["Horizonte", "10 años, sin valor terminal", "", ""],
      ["CAPEX base reconciliado", 2134.868, 2134.868, 0],
      ["Commissioning", 6, 6, 0],
      ["Logística de commissioning", "Pendiente", "Pendiente", "—"],
      ["Viaje China", 10, 10, 0],
      ["Inversión total", 2150.868, 2150.868, 0],
      ["Revenue Y10", 5083.420, 4385.958, -697.463],
      ["EBITDA Y10", 2170.954, 1798.150, -372.803],
      ["Margen EBITDA Y10", "42,7 %", "41,0 %", "−1,7 pp"],
      ["Net Present Value", 1007.232, 211.759, -795.472],
      ["Project IRR", "22,9 %", "16,7 %", "−6,2 pp"],
      ["Payback simple (años)", "4,8", "5,9", "+1,1"],
      ["Payback descontado (años)", "7,1", "9,3", "+2,1"],
      ["Año NPV acumulado positivo", "Y8", "Y10", "—"],
      ["NPV s/ CAPEX activos", 1023.232, 227.759, -795.472],
      ["TIR s/ CAPEX activos", "N/D", "16,9 %", "—"]
    ],
    /* HELM — referencia vs modelo (B36:H46), caso 3 HELM con Tesla, USD miles. Años 1, 2, 3, 5, 7, 10. */
    helm: {
      years: [1, 2, 3, 5, 7, 10],
      rows: [
        ["Revenue — referencia", 1055, 2177, 2899, 4918, 8482, 18317], ["Revenue — modelo", 1055, 2177, 2899, 4918, 8482, 18317],
        ["EBITDA — referencia", 144, 730, 1100, 2146, 4013, 9200], ["EBITDA — modelo", 198.6, 784.0, 1153.7, 2197.6, 4062.9, 8918.1],
        ["Net Income — referencia", -66, 338, 578, 1258, 2472, 5843], ["Net Income — modelo", -11.9, 372.8, 613.1, 1291.6, 2504.1, 5659.9],
        ["Free Cash Flow — referencia", 58, 456, 730, 1374, 2516, 5729], ["Free Cash Flow — modelo", 111.9, 491.1, 764.2, 1408.1, 2551.7, 5548.5]
      ],
      note: "Referencia = datos HELM suministrados (input). Modelo = cálculo formulado. Conciliación completa en BC_Calc filas 509-546."
    },
    capexDetail: [
      ["CAPEX detallado (sin partida de conciliación)", 2134.868, 0],
      ["CAPEX reconciliado al presupuesto HELM", 2134.868, 0],
      ["Diferencia (alcance pendiente + contingencia)", 0, null],
      ["Inversión inicial total conocida (CAPEX base + commissioning + viaje)", 2150.868, 16]
    ],
    capexDetailNote: "Base de evaluación: CAPEX reconciliado (BC_Calc!D89). Partida de conciliación provisional, pendiente de desglose y validación técnica; no es cotización. Logística de commissioning: 6 de 6 insumos pendientes.",
    /* Indicadores por escenario. Montos en USD miles. manzana: true = sensibilidad con tipo manzana. */
    scenarios: [
      { name: "Línea completa (List)", manzana: false, base: true, capex: 2134.868, inv: 2150.868, npv: 211.759, irr: 0.16728, pb: 5.868, pbd: 9.284, loc: "Financial analysis!L38:L41, M54" },
      { name: "Línea completa (List)", manzana: true, capex: 2134.868, inv: 2150.868, npv: 1007.232, irr: 0.22894, pb: 4.783, pbd: 7.149, loc: "Financial analysis!K38:K41, L54" },
      { name: "GSS-HAOSHUO (DDP)", manzana: false, capex: 1800.972, inv: 1816.972, npv: 548.706, irr: 0.20005, pb: 5.335, pbd: null, loc: "Financial analysis!fila 52" },
      { name: "GSS-HAOSHUO (DDP)", manzana: true, capex: 1800.972, inv: 1816.972, npv: 1334.793, irr: 0.26700, pb: 4.316, pbd: null, loc: "Financial analysis!fila 52" },
      { name: "HELM – CDM Trafo (Turquía), referencia", manzana: false, capex: 2105.145, inv: 2121.145, npv: 4725.406, irr: 0.37129, pb: 4.230, pbd: null, loc: "Financial analysis!fila 53", note: "Usa la proyección de demanda HELM, no la base BC." },
      { name: "HELM – CDM Trafo (Turquía), referencia", manzana: true, capex: 2105.145, inv: 2121.145, npv: 5520.851, irr: 0.41040, pb: 3.762, pbd: null, loc: "Financial analysis!fila 53", note: "Usa la proyección de demanda HELM, no la base BC." }
    ]
  };

  /* ---------- 3. Abastecimiento ---------- */
  const PROC = {
    A: {
      title: "Línea de paneles", status: "val", owner: "SOE · ofertas por SDC-176022; validación por SDC-202759",
      next: "Contratar la agencia y ejecutar el piloto en las plantas finalistas.",
      scope: "Línea automática de paneles: desbobinado a apilado (Equip List, Línea 1, fases 1 a 12 y transportadores).",
      offers: [
        { sup: "Horse Weld / Shanghai Trintfar", role: "Proveedor de referencia de Equip List · validación en China", status: "val",
          scope: "16 partidas de la Línea 1 con dimensiones, potencias y características (Equip List filas 9-25). Garantía 2 años; 3 años transformador y controlador de soldadura.",
          price: { v: 435289, cur: "USD", base: "Línea 1 de lista. Descuento de 7,65 % sobre Líneas 1 y 2 → neto ≈ USD 401.983" },
          incoterm: null,
          terms: "Pago 40 % anticipo, 50 % antes de embarque, 10 % instalado. Embarque 80 días hábiles. Puesta en marcha 1 mes, USD 100/persona/día más gastos a cargo del comprador.",
          ref: [ { s: "matriz", loc: "Equip List!H8, G6, B2, M2" }, { s: "horseQ", loc: "Cotización marzo 2026" }, { s: "soe", loc: "SDC-176022" } ],
          pending: [ "Incoterm de la oferta.", "Actualizar la cotización de marzo de 2026 (validez declarada de 60 días).", "Exigir en la oferta 460 V ±10 %, 60 Hz y tensiones auxiliares de 230/120 V ±10 % (no se acepta 50 Hz ni 415 V)." ] }
      ]
    },
    B: {
      title: "Ensamble y soldadura", status: "val", owner: "SOE · ofertas por SDC-176022; validación por SDC-202759",
      next: "Contratar la agencia de verificación.",
      scope: "Corte láser, posicionamiento y ensamble, y soldadura de paneles a tubos (Equip List, Línea 2).",
      lines: [
        { k: "Corte láser de tubos", v: 32000, loc: "H27", status: "val" },
        { k: "Posicionador reversible (posicionamiento y ensamble)", v: 45000, loc: "H28", status: "val" },
        { k: "Soldadura circunferencial", v: 242000, loc: "H29", status: "val" },
        { k: "Soldadura recta robotizada", v: 158000, loc: "H30", status: "val" }
      ],
      linesTotal: 477000, linesNote: "Precio de lista Horse Weld / Trinfar, Línea 2 (H26). Aplica el descuento de 7,65 % de Líneas 1 y 2.",
      agency: {
        title: "Etapa 1 · Verificación por agencia independiente (gestionada por SOE)",
        status: "apr",
        tasks: [ "Verificar documentación, identidad y capacidad de cada fabricante.", "Presenciar un piloto en cada planta según el plano Siemens del radiador tipo tubo.", "Piloto: fabricación de paneles, soldadura de paneles a tubos y prueba de hermeticidad.", "Registrar tiempos por operación, parámetros, resultados, desviaciones y evidencia." ],
        cost: { lo: 3640, hi: 4320, cur: "USD", base: "Referencia externa preliminar para dos plantas: revisión documental, una jornada de auditoría y una jornada de testificación por planta.", cite: { s: "sinospect", loc: "Tarifas públicas" } },
        caveat: "Oferta formal de SOE pendiente. El costo depende del protocolo y de la duración real del piloto."
      },
      trip: {
        title: "Etapa 2 · Visita de Relianz a las plantas finalistas",
        status: "apr",
        travelers: [ "Jair Orellano", "Persona de Mantenimiento (por designar)" ],
        plants: "Proveedor 1 y Proveedor 2 del cronograma (plantas finalistas).",
        itinerary: "Escenario 2: radicación de visa 12-ene-2027; viaje 22 al 31-ene-2027; visitas 25 al 28-ene-2027 (dos días por proveedor) y un día de reserva.",
        itineraryCite: { s: "viaje", loc: "Cronograma 2" },
        scen: [ { k: "Bajo", v: 4827 }, { k: "Base", v: 7247, ref: true }, { k: "Alto", v: 11644 } ],
        cite: { s: "viaje", loc: "Presupuesto 2!C15:E15" },
        caveat: "La hoja calcula un tiquete y viáticos de USD 90/día × 10 días: equivale a un viajero. Confirmar tarifas para ambos viajeros. TRM supuesta 4.000 COP/USD; CNY 7,1/USD.",
        data: [ "Planos generales", "Cargas", "Fundaciones", "Anclajes", "Accesos", "Servicios", "Repuestos", "Capacitación", "Puesta en marcha" ]
      },
      gates: [
        { k: "Piloto previo a compra", who: "Agencia independiente (SOE) en cada planta", status: "pend", ev: "Agencia no contratada." },
        { k: "Calificación de la muestra con Siemens", who: "RIS con Siemens", status: "pend", ev: "Sin evidencia disponible." },
        { k: "FAT contractual de los equipos", who: "Proveedor adjudicado, en origen", status: "pend", ev: "Posterior a la adjudicación." },
        { k: "SAT en Galapa", who: "Proveedor y RIS, en SE Galapa", status: "pend", ev: "Protocolo y criterios por acordar. Pintura: 15 radiadores bicapa curados/turno." }
      ]
    },
    C: {
      title: "Limpieza y pintura electrostática", status: "wip", owner: "SOE · SDC-200957 (nacional) y SDC-202871 (internacional). Comparativo: Jair Orellano.",
      next: "Recibir aclaraciones y ofertas homologadas; evaluar por cumplimiento técnico y mejor costo total instalado.",
      scope: "Tratamiento químico como preparación superficial (sin granallado), pintura electrostática bicapa y curado.",
      budget: { v: 200000, cur: "USD", cite: { s: "pintura", loc: "Base de evaluación!C18" } },
      reqs: [
        { k: "Espacio", v: "25 × 10 m", cite: { s: "pintura", loc: "Base de evaluación!C12" } },
        { k: "Criterio SAT", v: "15 radiadores con ambas capas aplicadas y completamente curadas por turno de 8 h", cite: { s: "pintura", loc: "Base de evaluación!C4" } },
        { k: "Pintura", v: "Bicapa: imprimante y acabado de colores diferentes", cite: { s: "pintura", loc: "Base de evaluación!C7" } },
        { k: "Pieza", v: "Máx. 1.500 × 520 × 900 mm; 280 kg", cite: { s: "pintura", loc: "Base de evaluación!C15:C16" } },
        { k: "Energía", v: "460 V ±10 %, 60 Hz (auxiliares 230/120 V ±10 %); horno eléctrico preferido", cite: { s: "pintura", loc: "Base de evaluación!C13, C20" } },
        { k: "Operación objetivo", v: "Junio de 2027 (matriz V6); la fecha del proyecto se fija en el PDT", cite: { s: "pintura", loc: "Base de evaluación!C19" } }
      ],
      hanna: {
        compared: { v: 293000, cur: "USD", delta: 93000, base: "Alcance comparado de pintura (Resumen de propuestas)", cite: { s: "pintura", loc: "Resumen de propuestas!I8" } },
        integral: { v: 416200, cur: "USD", base: "Oferta integral: FOB USD 407.200 + asistencia de instalación USD 9.000 (60 días × USD 150)", cite: { s: "pintura", loc: "Hanna - análisis!B3:B5" } },
        includes: "Seis tanques de pretratamiento, horno de secado 6,5 m, cabina 9,7 m automática con retoque, horno de curado 15,5 m, enfriamiento, 110 m de riel con polipastos de 1 t, PLC Siemens.",
        excludes: "No es precio instalado en Colombia: excluye flete, seguro, aduana, tributos, montaje y gastos de viaje y estadía del personal de asistencia.",
        issues: "Huella 51 × 16 m frente a 25 × 10 m; hornos a gas; pieza máx. 1.000 mm frente a 1.500 mm requeridos; pago 50 % anticipo y 50 % antes de embarque."
      },
      /* Ofertas. cop: precio sin IVA en COP; usd: conversión de la matriz (≈ 3.400 COP/USD implícito). */
      offers: [
        { sup: "IMBronko", loc: "Nacional", sdc: "SDC-200957", cop: 420000000, usd: 123529, area: "161 m² (22,5 × 4 m)", cap: "Declara 12–15/h; 15/turno en Resumen", lead: "14 semanas + instalación", src: "CT1639-02.pdf" },
        { sup: "Equintec", loc: "Nacional", sdc: "SDC-200957", cop: 595800000, usd: 175235, area: "250 m² (layout pendiente)", cap: "No cuantifica", lead: "11 + 3 semanas", src: "121235-8 ... 10122026.pdf", disc: "Hoja Ofertas registra COP 297.900.000" },
        { sup: "Grupo Morga, 1 cabina", loc: "Nacional", sdc: "SDC-200957", cop: 345250000, usd: 101544, area: "250 m² (layout pendiente)", cap: "Declara 25/turno", lead: "95 días hábiles", src: "Oferta Morga.pdf" },
        { sup: "Grupo Morga, 2 cabinas", loc: "Nacional", sdc: "SDC-200957", cop: 510800000, usd: 150235, area: "250 m² (layout pendiente)", cap: "Declara 15/turno", lead: "95 días hábiles", src: "Oferta Morga.pdf" },
        { sup: "SIFAP Tecnología", loc: "Nacional", sdc: "SDC-200957", cop: 705726010, usd: 207566, area: "224 m² (25 × 9 m)", cap: "21 piezas bicapa en 7 h", lead: "12 + 4 semanas", src: "COL142-26-00 ... pág. 28", disc: "Precio publicado con granallado: COP 886.186.010" },
        { sup: "Hebei Hanna Technology", loc: "Internacional", sdc: "SDC-202871", cop: null, usd: 293000, area: "816 m² (51 × 16 m)", cap: "No cuantifica", lead: "10 semanas + 12 de transporte; FOB", src: "Project Proposal 2026.12.14 págs. 9, 38-42" }
      ],
      offersCite: { s: "pintura", loc: "Resumen de propuestas · Ofertas · Capacidad de producción" },
      weights: [ { k: "Cumplimiento técnico", v: 35 }, { k: "Costo instalado homologado", v: 25 }, { k: "Productividad y escalabilidad", v: 20 }, { k: "Plazo", v: 10 }, { k: "Garantía y soporte", v: 10 } ]
    },
    D: {
      title: "Infraestructura y adecuación del área", status: "apr", owner: "Por confirmar",
      next: "Confirmar el área en SE Galapa.",
      scope: "Adecuaciones civiles, eléctricas, de aire comprimido y ventilación; reubicación del área de residuos y del cuarto de herramientas.",
      total: { v: 2112000000, cur: "COP", usd: 630448, base: "Base 2027 sin IVA (2026 + 10 %). TRM 3.350 COP/USD.", cite: { s: "matriz", loc: "Area adjustments!G53:H53" } },
      blocks: [
        { k: "Diseños e ingeniería de detalle", cop: 99000000, loc: "fila 3" },
        { k: "Reacondicionamiento del taller (cuarto de herramientas y almacén)", cop: 1270500000, loc: "fila 4", parts: "Civil 253 M (incluye anclajes 44 M y poza de limpieza 66 M) · aire comprimido 132 M · eléctrico 830,5 M (transformador 440/220 V 220 M, 8 UPS 264 M, tableros 220 M) · ventilación 55 M" },
        { k: "Reubicación del área de residuos HWE (nueva)", cop: 416900000, loc: "fila 25", parts: "Pavimento 140 m², muros, cerramiento, aguas lluvias, contención de derrames, iluminación" },
        { k: "Adecuación de cuarto de herramientas y almacén (actual área de residuos SE)", cop: 215600000, loc: "fila 36" },
        { k: "Renovación del cuarto de herramientas (taller SE, soldadura interior)", cop: 110000000, loc: "fila 46" }
      ],
      bySpecialty: [ { k: "Eléctrico", cop: 984500000 }, { k: "Civil", cop: 841500000 }, { k: "Aire comprimido", cop: 132000000 }, { k: "Diseños", cop: 99000000 }, { k: "Ventilación", cop: 55000000 } ],
      pendingEng: [ "Cargas y fundaciones de equipos (prensa 190 t, punzonadora 160 t, línea de 45 m).", "Anclajes por equipo (global de COP 44 M sin detalle).", "Potencia disponible en kVA para alimentar los equipos a 460 V ±10 %, 60 Hz, y auxiliares a 230/120 V ±10 %.", "Agua de enfriamiento > 200 L/min para soldadura por resistencia.", "Accesos, maniobras e izaje para descargue de cinco contenedores.", "Layout acotado de pintura dentro de 25 × 10 m." ],
      photos: [ "foto-1", "foto-2", "foto-3", "foto-4", "foto-5", "foto-6" ]
    },
    E: {
      title: "Logística e impuestos de importación", status: "val", owner: "SOE · estimación base en SDC-176022; revisión de Stefany Zuluaga",
      next: "Validación de SOE de los estimados de logística e impuestos.",
      scope: "Transporte internacional de equipos desde China en cinco contenedores e impuestos de importación.",
      lines: [
        { k: "Logística · 5 contenedores", v: 60000, cur: "USD", status: "val", cite: { s: "matriz", loc: "Equip List!I46" } },
        { k: "Impuestos de importación", v: 210621, cur: "USD", status: "val", cite: { s: "matriz", loc: "Equip List!I47" } }
      ],
      confirmed: [ "Cinco contenedores estimados para los equipos importados.", "Embarque Horse Weld: 80 días hábiles después del anticipo.", "Hanna: precio FOB; 12 semanas de transporte internacional declaradas." ],
      undefined: [ { k: "Incoterm", v: null, note: "Hanna FOB; Horse Weld sin dato." }, { k: "Transporte", v: null }, { k: "Nacionalización", v: null }, { k: "Entrega en SE Galapa", v: null } ]
    }
  };

  /* ---------- 4. Layout y VSM ---------- */
  const LAYOUT = {
    img: "assets/layout-ris-3-2.jpg", w: 4086, h: 2889,
    pdf: "layout", version: "RIS 3-2",
    note: "Layout preliminar. Cota de referencia 29.980 mm en el costado izquierdo.",
    /* zonas en % de la imagen: [x, y, ancho, alto] */
    zones: [
      { id: "paneles", k: "Fabricación de paneles", r: [15, 63, 77, 16] },
      { id: "almpan", k: "Almacenamiento de paneles", r: [16, 50.5, 26.5, 8.5] },
      { id: "ensamble", k: "Ensamble de paneles", r: [20.5, 36.3, 12, 6.3] },
      { id: "soldadura", k: "Soldadura de radiadores", r: [17.5, 7, 27.5, 26] },
      { id: "laser", k: "Corte láser de perfiles", r: [69, 46.8, 19.5, 12.4] },
      { id: "hermeticidad", k: "Prueba de hermeticidad («FAT TEST»)", r: [55.5, 47.3, 9.6, 12.6] },
      { id: "pintura", k: "Pintura y curado", r: [48.5, 6.5, 44.5, 25.5] }
    ]
  };

  const VSM = {
    img: "assets/vsm-linea.png", pdf: "vsm",
    demand: 200, days: 22, shifts: 2, hours: 8,
    takt: 105.6,
    taktNote: "Takt teórico del VSM: 22 días × 2 turnos × 8 h = 21.120 min/mes ÷ 200 radiadores = 105,6 min/radiador, sin pérdidas.",
    basis: "18 paneles + 2 tubos por radiador → 3.600 paneles y 400 tubos/mes (163,64 paneles y 18,18 tubos/día).",
    updateNote: "Actualización del 15-dic-2026: capacidades de paneles, ensamble, soldadura y pintura corregidas según confirmación RIS y el documento «Primer cambio». El PDF original se conserva sin cambios.",
    /* Flujo principal. fifo: buffer antes de la estación. feeder: alimentación lateral. */
    steps: [
      { k: "Línea de paneles", op: 1, cap: "45 a 75 paneles/h según longitud", radh: 45 / 18, orig: "60 pcs/h", corr: true },
      { fifo: "FIFO", k: "Ensamble", op: 2, cap: "5 radiadores ensamblados/h", radh: 5, orig: "5 panels/h", corr: true },
      { fifo: "FIFO · soldadura", k: "Soldadura de paneles", op: 1, cap: "4 radiadores soldados/h", radh: 4, orig: "4 panels/h (posible cuello de botella)", corr: true,
        feeder: { k: "Corte láser de tubos", op: 2, cap: "20 tubos/h", radh: 20 / 2, fifo: "FIFO · tubería" } },
      { k: "Prueba de hermeticidad («FAT TEST»)", op: 2, cap: "6 radiadores/h", radh: 6, orig: null },
      { fifo: "FIFO · ensamble", k: "Pintura y curado", op: 4, cap: "15 radiadores bicapa curados/turno", radh: 15 / 8, orig: "15 Radiator/h", corr: true },
      { fifo: "FIFO", k: "Almacenamiento", op: 1, cap: null, radh: null, orig: null },
      { fifo: "Directo", k: "Despacho", op: 1, cap: null, radh: null, orig: null }
    ]
  };

  /* ---------- Alcance (fuente: Primer cambio.docx) ---------- */
  const SCOPE = {
    title: "Planta de producción de radiadores para transformadores",
    what: "La planta convierte bobinas de acero y tubería en radiadores terminados para transformadores refrigerados por aceite. Conforma y suelda los paneles, los une a los tubos colectores, verifica la hermeticidad del conjunto y aplica el recubrimiento protector antes del despacho.",
    service: "En servicio, el aceite caliente del transformador circula por los canales internos del radiador. Los paneles transfieren el calor del aceite al aire ambiente y ayudan a mantener el transformador dentro de su rango de temperatura de operación.",
    why: "RELIANZ Industrial Solutions busca establecer en el área designada de SE Galapa una capacidad local de fabricación para atender a fabricantes de transformadores en Colombia y América. Siemens Energy será el primer cliente. El proyecto busca reducir la dependencia de importaciones, acortar los tiempos de abastecimiento y facilitar la atención de reposiciones y garantías desde Colombia.",
    goal: "Entregar a Producción una línea instalada, probada y lista para operar, con personal capacitado y documentación técnica para Operaciones y Mantenimiento.",
    benefits: [ "Menor dependencia de importaciones", "Tiempos de abastecimiento más cortos", "Reposiciones y garantías desde Colombia" ],
    firstClient: "Siemens Energy",
    product: "Radiadores tipo tubo: paneles de acero conformados y soldados a dos tubos colectores. Anchos de panel de 310, 480 y 520 mm (520 mm máximo); longitud configurable hasta 3.000 mm.",
    widths: [310, 480, 520], maxLength: 3000,
    future: "Radiadores tipo manzana: posible expansión futura, fuera del alcance actual.",
    specs: [
      { k: "Producto", v: "Radiador completo de paneles de acero con tubos colectores de entrada y retorno de aceite." },
      { k: "Configuración de referencia del VSM", v: "18 paneles y 2 tubos colectores por radiador. La configuración se ajusta al plano de cada referencia." },
      { k: "Dimensiones y masa para dimensionar la pintura", v: "Hasta 1.500 × 520 × 900 mm y aproximadamente 280 kg por radiador." },
      { k: "Preparación superficial", v: "Tratamiento químico previo a la aplicación del recubrimiento." },
      { k: "Recubrimiento exterior", v: "Pintura electrostática bicapa, con imprimante y acabado, seguida de curado." },
      { k: "Control de calidad", v: "Verificación dimensional según el plano aplicable, inspección de soldaduras y prueba de hermeticidad antes del recubrimiento." },
      { k: "Condición de entrega", v: "Radiador ensamblado, soldado, probado, pintado, curado e inspeccionado para despacho." }
    ],
    stages: [
      { k: "Fabricación de paneles", v: "Línea automática de desbobinado, alimentación, nivelación, conformado, volteo, soldadura por puntos y por costura, recorte, enderezado y apilado.", st: "paneles" },
      { k: "Preparación de tubos", v: "Corte láser de los tubos colectores y de las aberturas requeridas para el ensamble.", st: "laser" },
      { k: "Ensamble y soldadura", v: "Posicionadores y dispositivos para alinear y puntear paneles y accesorios (tubos, bridas, refuerzos); estaciones que completan las soldaduras rectas y circunferenciales a la tubería superior e inferior.", st: "soldadura" },
      { k: "Prueba de hermeticidad", v: "Piscina de pruebas para detectar fugas en el conjunto soldado antes del acabado superficial.", st: "hermeticidad" },
      { k: "Preparación, pintura y curado", v: "Tratamiento químico, secado, cabina de aplicación electrostática, transporte de piezas y horno de curado.", st: "pintura" },
      { k: "Manejo y despacho", v: "Medios de manipulación e izaje con áreas de inspección final, almacenamiento temporal y despacho.", st: "despacho" }
    ],
    design: { monthly: 200, days: 22, shifts: 2, hours: 8, takt: 105.6 },
    capacity: [
      { k: "Producción de paneles", v: "45 a 75 paneles/h", n: "según la longitud" },
      { k: "Ensamble de paneles y tubos colectores", v: "5 radiadores/h", n: "ensamblados" },
      { k: "Soldadura del conjunto", v: "4 radiadores/h", n: "soldados" },
      { k: "Pintura electrostática y curado", v: "15 radiadores/turno de 8 h", n: "con imprimante y acabado completamente curados; criterio de aceptación en planta (SAT)" }
    ],
    drawing: { img: "assets/plano-siemens-ldtxx610206.png", src: "siemens", code: "LDTXX610206",
      facts: [ "18 elementos de 1 × 1.500 × 520 mm", "Tubos colectores DN80, L = 872 mm", "Bridas PS-655, orejas de izaje 10 × 60 × 70", "Plano de referencia para el piloto de validación" ] },
    cite: { s: "primer", loc: "Alcance" }
  };

  /* ---------- Flujo de solicitudes en SOE ---------- */
  const SOE = [
    { id: "SDC-176022", k: "Ofertas internacionales de equipos", v: "Línea de paneles de radiadores, máquinas de soldadura, corte láser de tuberías y posicionadores; además, la estimación base de gastos de importación y logística internacional.", pk: ["A", "B", "E"] },
    { id: "SDC-202759", k: "Inspector internacional en China", v: "Ofertas del servicio de inspección independiente para verificar fabricantes y testificar el piloto.", pk: ["A", "B"] },
    { id: "SDC-200957", k: "Pintura electrostática · nacional", v: "Ofertas nacionales de soluciones de pintura electrostática.", pk: ["C"] },
    { id: "SDC-202871", k: "Pintura electrostática · internacional", v: "Ofertas internacionales de soluciones de pintura electrostática.", pk: ["C"] }
  ];

  return { STATUS, DATATYPE, SOURCES, HEADER, DECISIONS, SPEC_EQ, STATIONS, FIN, PROC, LAYOUT, VSM, SCOPE, SOE };
})();
