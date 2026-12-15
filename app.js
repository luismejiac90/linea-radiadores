/* RIS · Línea de radiadores — interfaz. El contenido vive en data.js. */
{
const R = window.RIS;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const PEND = '<span class="pendv">Pendiente</span>';

const money = (v, cur = "USD") => v == null ? PEND : `${esc(cur)} ${nf.format(Math.round(v))}`;
const copM = v => v == null ? PEND : `COP ${nf.format(Math.round(v / 1e6 * 10) / 10)} millones`;
const k$ = v => v == null ? "—" : `${nf1.format(v)}`;
const pct = v => v == null ? "—" : `${nf1.format(v * 100)} %`;
const badge = (k, short) => { const s = R.STATUS[k] || R.STATUS.pend; return `<span class="badge t-${s.tone}" title="${esc(s.label)}">${esc(short && s.short || s.label)}</span>`; };
const dtag = k => k ? `<span class="dt dt-${esc(k)}">${esc(R.DATATYPE[k] || k)}</span>` : "";
const srcHref = s => { const S = R.SOURCES[s]; return S ? (S.url || S.local || "") : ""; };
const cite = c => {
  if (!c) return "";
  const S = R.SOURCES[c.s]; if (!S) return "";
  const t = `${S.file}${c.loc ? " · " + c.loc : ""}`;
  const h = srcHref(c.s);
  return h ? `<a class="cite" href="${esc(h)}" target="_blank" rel="noopener" title="Abrir fuente">${esc(t)}</a>`
           : `<span class="cite" title="${esc(S.note)}">${esc(t)}</span>`;
};
const val = (x, fmt = v => esc(v)) => x == null ? PEND : fmt(x);

/* ---------------- Header ---------------- */
const H = R.HEADER, SC = R.SCOPE;
$("#h-org").textContent = H.org;
$("#h-title").textContent = H.title;
const nextDec = R.DECISIONS.find(d => d.next) || R.DECISIONS[0];
$("#h-facts").innerHTML = [
  ["Producto", "Radiadores", esc("Para transformadores refrigerados por aceite")],
  ["Ubicación", "SE Galapa", `${esc("Área pendiente por aprobación del equipo SE y directivos")}<br><a class="hlink" href="${esc(H.mapUrl)}" target="_blank" rel="noopener">Ver ubicación en Google Maps ↗</a>`],
  ["Equipo del proyecto", H.team.length > 1 ? `<ul class="team">${H.team.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : esc(H.team[0]), ""],
  ["Próxima decisión", `<a href="#abastecimiento" class="hlink">${esc(nextDec.title)}</a>`, esc(nextDec.owner ? "Responsable: " + nextDec.owner : "Responsable por confirmar")]
].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}${c ? `<small>${c}</small>` : ""}</dd></div>`).join("");
$("#h-meta").textContent = `Capacidad de diseño: 200 radiadores/mes · ${H.startup} · Actualizado: ${H.updated}`;

/* ---------------- Alcance ---------------- */
const D0 = SC.design;
$("#scope").innerHTML = `
  <div class="wrap">
    <div class="sc-hero">
      <div class="sc-intro">
        <span class="eyebrow">Alcance del proyecto</span>
        <h2>${esc(SC.title)}</h2>
        <p class="sc-lead">${esc(SC.what)}</p>
        <p>${esc(SC.service)}</p>
      </div>
      <aside class="sc-site">
        <img src="assets/brand/se-solid.png" alt="Surface Engineering" class="se-logo">
        <div><b>Área designada en SE Galapa</b><span>Primer cliente: ${esc(SC.firstClient)}</span><span>Mercado: fabricantes de transformadores en Colombia y América</span></div>
      </aside>
    </div>
    <div class="sc-cards">
      <article class="sc-card c1"><span class="ic">¿Para qué?</span><p>${esc(SC.why)}</p>
        <ul class="ticks">${SC.benefits.map(b => `<li>${esc(b)}</li>`).join("")}</ul></article>
      <article class="sc-card c2"><span class="ic">Meta de implementación</span><p>${esc(SC.goal)}</p>
        <div class="takt"><b>${D0.monthly}</b><span>radiadores tipo tubo terminados al mes</span></div>
        <p class="small">${D0.days} días de operación · ${D0.shifts} turnos de ${D0.hours} h · un radiador terminado cada <b>${nf1.format(D0.takt)} min</b> de tiempo programado.</p></article>
      <article class="sc-card c3"><span class="ic">¿Qué fabrica?</span><p>${esc(SC.product)}</p>
        <div class="widths" aria-label="Anchos de panel">${SC.widths.map(w => `<div style="--h:${(w / 520 * 100).toFixed(0)}%"><i></i><b>${w}</b><span>mm</span></div>`).join("")}<div class="len"><b>≤ ${nf.format(SC.maxLength)}</b><span>mm de longitud</span></div></div>
        <p class="small muted">${esc(SC.future)}</p></article>
    </div>
    <h3 class="sc-h">Capacidad de diseño por etapa</h3>
    <div class="caps">${SC.capacity.map(c => `<div class="cap"><span>${esc(c.k)}</span><b>${esc(c.v)}</b><small>${esc(c.n)}</small></div>`).join("")}</div>
    <h3 class="sc-h">Cómo está compuesta la planta</h3>
    <ol class="stages">${SC.stages.map(s => `<li><button data-goto="${s.st}"><b>${esc(s.k)}</b><span>${esc(s.v)}</span></button></li>`).join("")}</ol>
    <p class="small muted sc-src">${cite(SC.cite)}</p>
  </div>`;
$$("#scope [data-goto]").forEach(b => b.addEventListener("click", () => openStation(b.dataset.goto)));
function openStation(id) { go("equipos"); const d = $("#st-" + id); if (!d) return; d.open = true; d.scrollIntoView(); $("summary", d).focus({ preventScroll: true }); }

/* ---------------- Tab 1: Equipos y proceso ---------------- */
function fieldRow(label, content) { return `<dt>${label}</dt><dd>${content}</dd>`; }
function specHTML(extra, only) {
  const S = R.SPEC_EQ;
  const its = only ? S.items.filter(i => only.includes(i.k)) : S.items;
  return `<div class="spec"><b>${esc(S.title)}</b> ${dtag("req")} ${cite({ s: "ris", loc: "Especificación de equipos" })}
    <ul>${its.map(i => `<li><span>${esc(i.k)}:</span> <b>${esc(i.v)}</b></li>`).join("")}</ul>
    ${only ? "" : `<p class="spec-rule">${esc(S.rule)}</p>`}${extra ? `<p class="small muted">${esc(extra)}</p>` : ""}</div>`;
}
function typed(x) { if (x && x.list) return `<div class="spec"><b>Especificaciones del equipo</b><ul>${x.list.map(i => `<li><span>${esc(i.k)}:</span> <b>${esc(i.v)}</b></li>`).join("")}</ul></div>`; if (x && x.spec) return specHTML(x.extra, x.only); return x == null ? PEND : `<span class="line">${esc(x.v)} ${dtag(x.tipo)} ${cite(x.cite)}</span>`; }
function procesoHTML(p) {
  return `<div class="proc-tbl"><div class="proc-h"><b>${esc(p.title)}</b> ${cite(p.cite)}</div>
    <div class="scroll"><table class="stack"><thead><tr><th class="num">Etapa</th><th>Tratamiento</th><th>Tiempo estimado</th><th>Función</th></tr></thead>
    <tbody>${p.rows.map(r => `<tr><td class="num"><span class="stepn">${r[0]}</span></td><td><b>${esc(r[1])}</b></td><td class="nowrap">${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("")}</tbody></table></div>
    ${p.total ? `<p class="small muted proc-tot">${esc(p.total)}</p>` : ""}</div>`;
}
function renderStation(s) {
  const caps = s.capacidad ? s.capacidad.map(typed).join("") : PEND;
  const items = s.items ? `
    <details class="more"><summary>Partidas de Equip List (${s.items.length})</summary>
    <div class="scroll tablebox"><table class="stack">
      <thead><tr><th></th><th>Cód.</th><th>Equipo</th><th class="num">Cant.</th><th>Dimensiones (m)</th><th class="num">Precio unit. (USD)</th><th class="num">Total (USD)</th><th>Características declaradas</th><th>Fila</th></tr></thead>
      <tbody>${s.items.map(i => `<tr>
        <td><img class="thumb" src="assets/eq/${esc(i[9])}.jpg" alt="${esc(i[1])}" loading="lazy" data-zoom="${esc(i[1])}"></td>
        <td>${esc(i[0])}</td><td>${esc(i[1])}${i[8] ? `<br><span class="small muted">${esc(i[8])}</span>` : ""}</td>
        <td class="num">${i[2]}</td><td>${esc(i[4])}</td>
        <td class="num">${i[5] == null ? "—" : nf.format(i[5])}</td><td class="num">${i[6] == null ? "—" : nf.format(i[6])}</td>
        <td class="small">${esc(i[7])}</td><td>${i[10]}</td></tr>`).join("")}</tbody>
    </table></div></details>` : "";
  const notes = s.notas && s.notas.length ? `<ul class="notes">${s.notas.map(n => `<li class="${n.t === "disc" ? "disc" : ""}">${n.t === "disc" ? "<b>Pendiente de validación.</b> " : ""}${esc(n.x)}</li>`).join("")}</ul>` : "";
  return `
  <details class="card" id="st-${s.id}">
    <summary>
      <span class="num">${s.n}</span>
      <div><h3>${esc(s.name)}</h3><p>${esc(s.funcion.split(". ")[0].replace(/\.$/, ""))}.</p></div>
      <span>${badge(s.estado)} <span class="chev" aria-hidden="true">›</span></span>
    </summary>
    <div class="card-body ${s.img && !s.wide ? "" : "noimg"}">
      <div>
        <dl class="fields">
          ${fieldRow("Función", esc(s.funcion))}
          ${fieldRow("Cantidad", (Array.isArray(s.cantidad) ? `<ul class="qtylist">${s.cantidad.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : val(s.cantidad)) + (s.cantidadList ? `<div class="qtygrid">${[].concat(s.cantidadList).map(L => `<div class="spec qty"><b>${esc(L.title)}</b><ul>${L.items.map(i => `<li><span>${esc(i[0])}:</span> <b>${esc(i[1])}</b></li>`).join("")}</ul></div>`).join("")}</div>` : "") + (s.cantidadTipo ? " " + dtag(s.cantidadTipo) + cite(s.cantidadCite) : ""))}
          ${fieldRow("Automatización", val(s.automatizacion))}
          ${fieldRow("Capacidad y unidad", caps + (s.proceso ? procesoHTML(s.proceso) : ""))}
          ${fieldRow("Dimensiones", typed(s.dimensiones))}
          ${fieldRow("Servicios", typed(s.servicios))}
          ${s.prov ? fieldRow("Proveedor", `<b>${esc(s.prov.origen)} | ${esc(s.prov.nombre)}</b>`) : ""}${fieldRow("Proveedor de referencia", val(s.proveedor))}
          ${s.precio ? fieldRow("Valor", s.precio.text ? `<span class="pend-txt">${esc(s.precio.text)}</span>` : `${money(s.precio.v, s.precio.cur)} <span class="small muted">· ${esc(s.precio.base)}</span> ${cite(s.precio.cite)}`) : ""}
          ${fieldRow("Interfaces", val(s.interfaces))}
          ${fieldRow("Estado", badge(s.estado))}
          ${fieldRow("Fuente", s.fuentes.map(cite).join(" "))}
        </dl>
        ${notes}
        ${s.wide ? `<div class="media-wide${s.gallery ? " gal" : ""}">${(s.imgs || []).map(f => `<figure class="fig"><img src="${esc(f.src)}" alt="${esc(f.cap)}" loading="lazy" data-zoom="${esc(f.cap)}"><figcaption>${esc(f.cap)}</figcaption></figure>`).join("")}${s.video ? `<figure class="fig vid"><video controls preload="none" playsinline poster="${esc(s.video.poster)}" src="${esc(s.video.src)}"></video><figcaption>${esc(s.video.cap)}</figcaption></figure>` : ""}</div>` : ""}
        ${items}
      </div>
      ${s.img && !s.wide ? `<div class="figs">${(s.imgs || [{ src: s.img, cap: "Imagen: Equip List, columna G o figura incrustada." }]).map(f => `<figure class="fig"><img src="${esc(f.src)}" alt="${esc(f.cap || s.name)}" loading="lazy" data-zoom="${esc(f.cap || s.name)}"><figcaption>${esc(f.cap)}</figcaption></figure>`).join("")}${s.video ? `<figure class="fig vid side"><video controls preload="none" playsinline poster="${esc(s.video.poster)}" src="${esc(s.video.src)}"></video><figcaption>${esc(s.video.cap)}</figcaption></figure>` : ""}</div>` : ""}
    </div>
  </details>`;
}
$("#panel-equipos").innerHTML = `
  <div class="sec">
    <h2>Flujo de proceso: de bobina y tubería al radiador terminado</h2>
    <p class="lead">Nueve estaciones de la línea de radiadores según la hoja «Equip List». Seleccione una estación para abrir su ficha.</p>
    <div class="flow" role="list">${R.STATIONS.map(s => `<button role="listitem" data-st="${s.id}"><span class="n">${String(s.n).padStart(2, "0")}</span><span class="nm">${esc(s.short)}</span>${badge(s.estado, true)}${s.prov ? `<span class="pv"><b>Proveedor:</b> ${esc(s.prov.origen)} | ${esc(s.prov.nombre)}</span>` : ""}</button>`).join("")}</div>
    <div class="legend"><b>Tipo de dato:</b> ${Object.keys(R.DATATYPE).map(dtag).join(" ")}</div>
    <div class="spec-banner">${specHTML("Aplica a todos los equipos de la línea; la ficha de cada estación lo repite en «Servicios».")}</div>
    <p class="small muted" style="margin-top:8px">«Resultado verificado» se usará cuando exista evidencia de piloto, FAT o SAT; hoy ninguna cifra tiene ese estado. ${cite({ s: "pptx", loc: "imágenes y explicaciones técnicas" })}</p>
  </div>
  <div class="sec">
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:end">
      <h2 style="margin:0">Fichas por estación</h2>
      <div><button class="btn" id="open-all">Abrir todas</button> <button class="btn" id="close-all">Cerrar todas</button></div>
    </div>
    ${R.STATIONS.map(renderStation).join("")}
  </div>
  <div class="sec panel">
    <h3>Estructura general del proceso de los equipos y sus líneas</h3>
    <p class="small muted">Línea 1: fabricación de paneles (pasos 01 a 10) · Línea 2: corte de perfilería y soldadura de módulos (11 y 12) · Línea 3: prueba de hermeticidad (13) · Línea 4: alistamiento y pintura (14).</p>
    <img src="assets/eq/estructura-proceso.jpg" alt="Flujo de fabricación de radiadores, líneas 1 a 4" style="max-width:100%;cursor:zoom-in" data-zoom="Estructura general del proceso">
  </div>`;
$$(".flow button").forEach(b => b.addEventListener("click", () => {
  const d = $("#st-" + b.dataset.st); d.open = true;
  $$(".flow button").forEach(x => x.classList.toggle("on", x === b));
  d.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  $("summary", d).focus({ preventScroll: true });
}));
$("#open-all").onclick = () => $$("#panel-equipos details.card").forEach(d => d.open = true);
$("#close-all").onclick = () => $$("#panel-equipos details.card").forEach(d => d.open = false);

/* ---------------- Tab 2: Financiero (réplica de «Financial analysis») ---------------- */
const F = R.FIN;
const approved = F.headline[0].v;
const CL = { ink: "#231f20", y: "#fbbb00", yd: "#b88600", grey: "#c4c7cc", grid: "#e6e4dd", mute: "#6b6e73" };

/* Gráfico combinado: barras + líneas, eje derecho opcional. Dibujado al ancho del contenedor. */
function comboChart(el, cfg) {
  const draw = () => {
    const W = el.clientWidth || 600, H = cfg.h || 300, m = { t: 16, r: cfg.right ? 56 : 16, b: 48, l: 62 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b, n = cfg.cats.length;
    const allL = [...cfg.bars.flatMap(b => b.data), ...cfg.lines.filter(l => !l.right).flatMap(l => l.data), 0];
    let lo = Math.min(...allL), hi = Math.max(...allL);
    const raw = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(raw || 1)), step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    const y = v => m.t + ih - (v - lo) / (hi - lo) * ih;
    const rr = cfg.right ? cfg.right.max : 1, yr = v => m.t + ih - v / rr * ih;
    const bw = iw / n, x = i => m.l + bw * i + bw / 2;
    const tk = []; for (let t = lo; t <= hi + step / 2; t += step) tk.push(t);
    let s = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(cfg.title)}">`;
    s += tk.map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="${CL.grid}"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end" font-size="12" fill="${CL.mute}">${esc(cfg.fmt(t))}</text>`).join("");
    if (lo < 0) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="${CL.ink}"/>`;
    if (cfg.right) s += [0, .25, .5, .75, 1].map(f => `<text x="${W - m.r + 8}" y="${yr(f * rr) + 4}" font-size="12" fill="${CL.yd}">${esc(cfg.right.fmt(f * rr))}</text>`).join("");
    const nb = cfg.bars.length, w = Math.min(46, bw * 0.7 / nb);
    cfg.bars.forEach((b, j) => b.data.forEach((v, i) => {
      const bx = x(i) - w * nb / 2 + j * w, y0 = y(0), y1 = y(v);
      s += `<rect x="${bx + 1}" y="${Math.min(y0, y1)}" width="${w - 2}" height="${Math.max(1, Math.abs(y1 - y0))}" fill="${b.color}" rx="2"><title>${esc(b.name)} ${esc(cfg.cats[i])}: ${esc(cfg.fmt(v))}</title></rect>`;
    }));
    cfg.lines.forEach(l => {
      const Y = l.right ? yr : y;
      s += `<polyline fill="none" stroke="${l.color}" stroke-width="3" points="${l.data.map((v, i) => `${x(i)},${Y(v)}`).join(" ")}"/>`;
      s += l.data.map((v, i) => `<circle cx="${x(i)}" cy="${Y(v)}" r="4" fill="${l.color}" stroke="#fff" stroke-width="1.5"><title>${esc(l.name)} ${esc(cfg.cats[i])}: ${esc((l.right ? cfg.right.fmt : cfg.fmt)(v))}</title></circle>`).join("");
    });
    const every = n > 8 && W < 520 ? 2 : 1;
    s += cfg.cats.map((c, i) => i % every ? "" : `<text x="${x(i)}" y="${H - m.b + 18}" text-anchor="middle" font-size="12" fill="${CL.mute}">${esc(c)}</text>`).join("");
    s += `</svg>`;
    el.innerHTML = s;
  };
  draw(); const ro = new ResizeObserver(draw); ro.observe(el); el._redraw = draw;
}
const legend = items => `<div class="clegend">${items.map(([n, c, t]) => `<span><i class="${t || "sq"}" style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>`;

function kpi(h) {
  const d = h.delta != null ? `<span class="delta ${h.delta > 0 ? "up" : "dn"}">${h.delta > 0 ? "▲ " : "▼ "}USD ${nf.format(Math.abs(h.delta))} ${h.delta > 0 ? "por encima" : "por debajo"} del aprobado</span>` : "";
  return `<div class="kpi ${h.id === "aprobado" ? "ref" : ""}"><span class="lab">${esc(h.label)}</span><span class="val">${money(h.v, h.cur)}</span>${d}${badge(h.status)}<span class="base">${esc(h.base)}</span>${cite(h.cite)}</div>`;
}
const rowsTable = (rows, total, totalLabel, cur = "USD") => `
  <div class="scroll tablebox"><table class="stack"><thead><tr><th>Partida</th><th class="num">${cur}</th><th>Estado</th><th>Celda</th></tr></thead><tbody>
  ${rows.map(r => `<tr class="${r.flag ? "flag" : ""}"><td>${esc(r.k)}${r.note ? `<br><span class="small muted">${esc(r.note)}</span>` : ""}${r.flag ? `<br><span class="chip">Para conciliación</span> <span class="small">${esc(r.flag)}</span>` : ""}</td><td class="num">${r.v == null ? PEND : nf.format(r.v)}</td><td>${badge(r.status)}</td><td class="small">${esc(r.loc)}</td></tr>`).join("")}
  ${total != null ? `<tr class="tot"><td>${esc(totalLabel)}</td><td class="num">${nf.format(total)}</td><td></td><td></td></tr>` : ""}
  </tbody></table></div>`;
const k1 = v => typeof v === "number" ? nf1.format(v) : esc(v);
const capexK = F.model.capex.map(r => ({ k: r.k, v: r.v / 1000, p: r.v / F.model.capexTotal, flag: r.flag }));
const YR = ["Y0", "Y1", "Y2", "Y3", "Y4", "Y5", "Y6", "Y7", "Y8", "Y9", "Y10"];
let finCase = "con";

$("#panel-financiero").innerHTML = `
  <div class="sec xl-head">
    <div>
      <span class="eyebrow">Financial analysis · Matriz Maq.xlsx</span>
      <h2>Resumen de costos — Línea de radiadores para transformadores</h2>
      <p class="small muted">Valores en USD. Todo formulado desde BC_Calc. Inversión = CAPEX + commissioning + logística. ${cite({ s: "matriz", loc: "Financial analysis!B1:B2" })}</p>
    </div>
    <div class="xl-sel">
      <div><span>Escenario de inversión</span><b>${esc(F.model.scenario)}</b></div>
      <div><span>Configuración radiadores de manzana</span>
        <div class="seg" role="radiogroup" aria-label="Configuración de radiadores de manzana">
          <button role="radio" aria-checked="true" data-case="con">Con manzana <small>(selección del Excel)</small></button>
          <button role="radio" aria-checked="false" data-case="sin">Solo tubo</button>
        </div></div>
    </div>
  </div>

  <div class="sec kpis">${F.headline.map(kpi).join("")}</div>

  <div class="sec two">
    <div class="panel"><h3>Revenue &amp; EBITDA (USD MM)</h3><div class="chart" id="ch-rev"></div>${legend([["Revenue", CL.ink], ["EBITDA", CL.y, "ln"]])}</div>
    <div class="panel"><h3>Free cash flow profile (USD '000)</h3><div class="chart" id="ch-fcf"></div>${legend([["Annual FCF", CL.y], ["Cumulative discounted FCF (NPV build)", CL.ink, "ln"]])}</div>
  </div>

  <div class="sec two">
    <div class="panel"><h3>P&amp;L snapshot (USD '000)</h3><div class="scroll" id="tb-pl"></div></div>
    <div class="panel"><h3>NPV summary</h3>
      <div class="scroll tablebox"><table><thead><tr><th>Métrica</th><th class="num">Con manzana</th><th class="num">Solo tubo</th><th class="num">Δ (sin − con)</th></tr></thead><tbody>
      ${F.npvSummary.map(r => `<tr class="${/Net Present|IRR/.test(r[0]) ? "hl" : ""}"><td>${esc(r[0])}</td><td class="num">${k1(r[1])}</td><td class="num">${k1(r[2])}</td><td class="num">${k1(r[3])}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="small muted">USD miles salvo indicación. Método FCF descontado; horizonte 10 años sin valor terminal. ${cite({ s: "matriz", loc: "Financial analysis!J26:M47" })}</p></div>
  </div>

  <div class="sec two wideR">
    <div class="panel"><h3>CAPEX breakdown</h3>
      <div class="scroll tablebox"><table><thead><tr><th>Componente</th><th class="num">USD '000</th><th class="num">% CAPEX</th><th style="width:28%"></th></tr></thead><tbody>
      ${capexK.map(r => `<tr class="${r.flag ? "flag" : ""}"><td>${esc(r.k)}${r.flag ? ' <span class="chip">Para conciliación</span>' : ""}</td><td class="num">${nf1.format(r.v)}</td><td class="num">${nf1.format(r.p * 100)} %</td><td><span class="mini"><i style="width:${(r.p / 0.4 * 100).toFixed(1)}%"></i></span></td></tr>`).join("")}
      <tr class="tot"><td>CAPEX total reconciliado — Año 0</td><td class="num">${nf1.format(F.model.capexTotal / 1000)}</td><td class="num">100 %</td><td></td></tr></tbody></table></div>
      <h4 style="margin-top:16px">Additional initial investment</h4>
      <div class="scroll tablebox"><table><thead><tr><th>Componente</th><th class="num">USD '000</th></tr></thead><tbody>
      ${F.model.additional.map(r => `<tr><td>${esc(r.k)}</td><td class="num">${r.v == null ? PEND : nf1.format(r.v / 1000)}</td></tr>`).join("")}
      <tr class="tot"><td>Total inversión inicial desembolsada</td><td class="num">${nf1.format(F.model.initialTotal / 1000)}</td></tr></tbody></table></div>
      <h4 style="margin-top:16px">CAPEX detallado vs reconciliado</h4>
      <div class="scroll tablebox"><table><thead><tr><th>Concepto</th><th class="num">USD '000</th><th class="num">Δ vs detallado</th></tr></thead><tbody>
      ${F.capexDetail.map(r => `<tr><td>${esc(r[0])}</td><td class="num">${nf1.format(r[1])}</td><td class="num">${r[2] == null ? "" : nf1.format(r[2])}</td></tr>`).join("")}</tbody></table></div>
      <p class="small muted">${esc(F.capexDetailNote)} ${cite({ s: "matriz", loc: "Financial analysis!B50:D78" })}</p></div>
    <div class="panel"><h3>Comparativo de escenarios (con vs sin manzana)</h3>
      <div class="scroll tablebox"><table class="stack"><thead><tr><th>Escenario</th><th class="num">CAPEX</th><th class="num">NPV con</th><th class="num">NPV sin</th><th class="num">TIR con</th><th class="num">TIR sin</th><th class="num">Payback con</th><th class="num">Payback sin</th></tr></thead><tbody>
      ${[2, 4, 0].map(i => { const a = F.scenarios[i + 1], b = F.scenarios[i]; return `<tr class="${b.base ? "hl" : ""}"><td>${esc(b.name)}</td><td class="num">${nf1.format(a.capex)}</td><td class="num">${nf1.format(a.npv)}</td><td class="num">${nf1.format(b.npv)}</td><td class="num">${pct(a.irr)}</td><td class="num">${pct(b.irr)}</td><td class="num">${nf1.format(a.pb)}</td><td class="num">${nf1.format(b.pb)}</td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="small muted">USD miles; payback en años. Inversión total = CAPEX + USD 16 mil de puesta en marcha y viaje. «Con» = con radiadores tipo manzana (Tesla en el modelo), que se tratan como sensibilidad. La fila resaltada es el escenario seleccionado. ${cite({ s: "matriz", loc: "Financial analysis!J50:S54" })}</p>
      <h4 style="margin-top:16px">Gráfico de NPV por escenario (USD '000)</h4>
      <div class="chart" id="ch-scn"></div>${legend([["Con manzana", CL.ink], ["Solo tubo", CL.y]])}
      <details class="more"><summary>HELM — referencia vs modelo (USD '000)</summary>
        <div class="scroll tablebox"><table><thead><tr><th>USD '000</th>${F.helm.years.map(y => `<th class="num">${y}</th>`).join("")}</tr></thead><tbody>
        ${F.helm.rows.map(r => `<tr class="${/modelo/.test(r[0]) ? "" : "muted"}"><td>${esc(r[0])}</td>${r.slice(1).map(v => `<td class="num">${nf1.format(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="small muted">${esc(F.helm.note)} ${cite({ s: "matriz", loc: "Financial analysis!B36:H46" })}</p></details>
    </div>
  </div>

  <div class="sec panel">
    <h3>Volume &amp; capacity utilization</h3>
    <div class="two">
      <div><div class="scroll" id="tb-vol"></div><p class="small muted">Capacidad por turno calibrada con HELM (Y7 ≈ 92 %); segundo turno cuando el volumen supera la capacidad de un turno. ${cite({ s: "matriz", loc: "Financial analysis!B80:H93" })}</p></div>
      <div><h4>Volumen vs capacidad instalada (ton) · utilización %</h4><div class="chart" id="ch-vol"></div>${legend([["Volumen vendido (ton)", CL.ink], ["Capacidad instalada (ton/año)", CL.grey], ["Utilización %", CL.y, "ln"]])}</div>
    </div>
  </div>

  <div class="sec">
    <h2>Conciliación con el presupuesto aprobado</h2>
    <p class="lead">Equip List queda USD 75.087 por debajo de la referencia aprobada; la inversión inicial del modelo queda USD 50.868 por encima. ${badge("conc")}</p>
    <div class="scroll tablebox"><table class="stack"><thead><tr><th>Concepto</th><th class="num">Equip List (USD)</th><th class="num">Modelo (USD)</th><th class="num">Diferencia (USD)</th><th>Observación</th></tr></thead><tbody>
      ${F.recon.map(r => `<tr class="${r.flag ? "flag" : ""}"><td>${esc(r.k)}${r.flag ? ' <span class="chip">Para conciliación</span>' : ""}</td><td class="num">${nf.format(r.el)}</td><td class="num">${nf.format(r.fa)}</td><td class="num">${(r.fa - r.el) > 0 ? "+" : ""}${nf.format(r.fa - r.el)}</td><td class="small">${esc(r.note)}</td></tr>`).join("")}
      <tr class="tot"><td>Total</td><td class="num">${nf.format(F.reconTotals.el)}</td><td class="num">${nf.format(F.reconTotals.fa)}</td><td class="num">+${nf.format(F.reconTotals.fa - F.reconTotals.el)}</td><td class="small">Modelo = inversión inicial (CAPEX + puesta en marcha + viaje).</td></tr>
    </tbody></table></div>
    <div class="two" style="margin-top:16px">
      <details class="panel more"><summary>Desglose Equip List (USD)</summary>${rowsTable(F.equipList.rows, F.equipList.total, "Total Equip List")}<p class="small">${cite(F.equipList.cite)}</p></details>
      <div class="panel"><h3>Partidas pendientes</h3><ul class="plist">${F.pending.map(p => `<li><b>${esc(p.k)}</b><span class="x">${esc(p.x)}</span>${badge(p.status)}</li>`).join("")}</ul></div>
    </div>
    <details class="more"><summary>Supuestos del modelo</summary>
      <div class="scroll tablebox"><table class="stack"><thead><tr><th>Supuesto</th><th>Valor</th><th>Celda</th></tr></thead><tbody>
      ${F.assumptions.map(a => `<tr><td>${esc(a.k)}</td><td>${esc(a.v)}</td><td class="small">${esc(a.loc)}</td></tr>`).join("")}</tbody></table></div>
    </details>
  </div>`;

function renderFin() {
  const cs = F.cases[finCase];
  const yi = [1, 2, 3, 5, 7, 10], vi = [1, 3, 5, 7, 8, 10];
  const r1 = a => a / 1000;
  const pl = [["Revenue", cs.revenue], ["COGS", cs.cogs.map(v => -v)], ["Gross Profit", cs.gp], ["Gross Margin %", null, i => cs.gp[i] / cs.revenue[i]], ["EBITDA", cs.ebitda], ["EBITDA Margin %", null, i => cs.ebitda[i] / cs.revenue[i]], ["Net Income", cs.ni], ["Free Cash Flow", cs.fcf]];
  $("#tb-pl").innerHTML = `<table><thead><tr><th>USD '000</th>${yi.map(y => `<th class="num">${y}</th>`).join("")}</tr></thead><tbody>${pl.map(([k, a, f]) => `<tr class="${/Margin/.test(k) ? "muted" : ""}"><td>${k}</td>${yi.map(i => `<td class="num">${a ? nf1.format(r1(a[i])) : pct(f(i))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const vr = [["Volumen vendido (ton)", cs.vol, v => nf1.format(v)], ["Capacidad instalada (ton/año)", cs.cap, v => nf1.format(v)], ["Turnos", cs.shifts, v => nf.format(v)], ["Utilización de capacidad", cs.util, pct], ["Capacidad disponible (ton/año)", cs.capfree, v => nf1.format(v)], ["Revenue (USD '000)", cs.revenue, v => nf1.format(v / 1000)], ["EBITDA (USD '000)", cs.ebitda, v => nf1.format(v / 1000)], ["Margen EBITDA %", null]];
  $("#tb-vol").innerHTML = `<table><thead><tr><th>Año</th>${vi.map(y => `<th class="num">${y}</th>`).join("")}</tr></thead><tbody>${vr.map(([k, a, f]) => `<tr><td>${k}</td>${vi.map(i => `<td class="num">${a ? f(a[i]) : pct(cs.ebitda[i] / cs.revenue[i])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  comboChart($("#ch-rev"), { title: "Revenue y EBITDA", cats: YR.slice(1), bars: [{ name: "Revenue", data: cs.revenue.slice(1).map(v => v / 1e6), color: CL.ink }], lines: [{ name: "EBITDA", data: cs.ebitda.slice(1).map(v => v / 1e6), color: CL.y }], fmt: v => nf1.format(v) });
  comboChart($("#ch-fcf"), { title: "Perfil de flujo de caja libre", cats: YR, bars: [{ name: "Annual FCF", data: cs.fcf.map(v => v / 1000), color: CL.y }], lines: [{ name: "Cumulative discounted FCF", data: cs.dfcfcum.map(v => v / 1000), color: CL.ink }], fmt: v => nf.format(v) });
  const maxV = Math.max(...cs.cap) * 1.1;
  comboChart($("#ch-vol"), { title: "Volumen vs capacidad", cats: YR.slice(1), bars: [{ name: "Volumen", data: cs.vol.slice(1), color: CL.ink }, { name: "Capacidad", data: cs.cap.slice(1), color: CL.grey }], lines: [{ name: "Utilización", data: cs.util.slice(1), color: CL.y, right: true }], right: { max: 1, fmt: v => nf.format(v * 100) + " %" }, fmt: v => nf.format(v) });
}
comboChart($("#ch-scn"), { title: "NPV por escenario", h: 240, cats: ["GSS-HAOSHUO", "HELM ref.", "Línea completa"], bars: [{ name: "Con manzana", data: [F.scenarios[3].npv, F.scenarios[5].npv, F.scenarios[1].npv], color: CL.ink }, { name: "Solo tubo", data: [F.scenarios[2].npv, F.scenarios[4].npv, F.scenarios[0].npv], color: CL.y }], lines: [], fmt: v => nf.format(v) });
$$(".seg button").forEach(b => b.addEventListener("click", () => {
  finCase = b.dataset.case; $$(".seg button").forEach(x => x.setAttribute("aria-checked", x === b)); renderFin();
}));
renderFin();

/* ---------------- Tab 3: Abastecimiento ---------------- */
const P = R.PROC;
function pkgHead(key, p, extra) {
  return `<div class="pkg-head">
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>${key}. ${esc(p.title)}</h3>${badge(p.status)}</div>
    <p>${esc(p.scope)}</p>
    <dl class="pkgfacts">
      ${extra.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}
      <div><dt>Responsable</dt><dd>${esc(p.owner || "Por confirmar")}</dd></div>
      <div><dt>Siguiente decisión</dt><dd>${esc(p.next)}</dd></div>
    </dl></div>`;
}
function offerCard(o) {
  return `<div class="offer">
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h4>${esc(o.sup)}</h4>${badge(o.status)}</div>
    <span class="small muted">${esc(o.role)}</span>
    <div class="price">${money(o.price.v, o.price.cur)}<small>${esc(o.price.base)}</small></div>
    <dl class="fields">
      ${fieldRow("Alcance", esc(o.scope))}
      ${fieldRow("Incoterm", val(o.incoterm))}
      ${fieldRow("Condiciones", val(o.terms))}
      ${fieldRow("Referencia", o.ref.map(cite).join(" "))}
      ${fieldRow("Pendiente SOE", `<ul style="margin:0;padding-left:18px">${o.pending.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`)}
    </dl></div>`;
}
const A = P.A, B = P.B, C = P.C, D = P.D, E = P.E;
const pkgs = {
  A: () => pkgHead("A", A, [["Proveedor de referencia", "Horse Weld / Shanghai Trintfar"], ["Proceso SOE", "SDC-176022 (ofertas) · SDC-202759 (inspección)"], ["Precio", money(435289) + " lista"], ["Incoterm", PEND]]) +
    `<div class="two">${A.offers.map(offerCard).join("")}
      <div class="panel"><h4>Equipos de la línea de paneles</h4>
        <div class="minigal">${R.EQUIP.rows.filter(r => r.r >= 9 && r.r <= 25 && r.img).map(r => `<figure><img src="assets/eq/${esc(r.img)}.jpg" alt="${esc(r.eq)}" loading="lazy" data-zoom="${esc(r.eq)}"><figcaption><b>${esc(r.no)}</b> ${esc(r.eq)}</figcaption></figure>`).join("")}</div>
        <button class="btn" data-jumpel="1">Ver la lista completa de equipos ↓</button>
        <details class="more"><summary>Cotización resumen Horse Weld (marzo 2026)</summary><img src="assets/eq/cot-horse-2.png" alt="Cotización resumen Horse Weld" style="max-width:100%;cursor:zoom-in" data-zoom="Cotización resumen Horse Weld"></details>
      </div></div>`,
  B: () => pkgHead("B", B, [["Proveedor de referencia", "Horse Weld / Trinfar"], ["Proceso SOE", "SDC-176022 (ofertas) · SDC-202759 (inspección)"], ["Precio", money(B.linesTotal)], ["Incoterm", PEND]]) +
    `<div class="panel"><h4>Desglose de la Línea 2</h4>${rowsTable(B.lines.map(l => ({ ...l, loc: "Equip List!" + l.loc })), B.linesTotal, "Total Línea 2 (lista)")}<p class="small muted" style="margin-top:6px">${esc(B.linesNote)}</p></div>
     <h3 class="sec">Ruta de validación en China (paneles + ensamble y soldadura) · SDC-202759</h3>
     <div class="two">
       <div class="panel"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h4>${esc(B.agency.title)}</h4>${badge(B.agency.status)}</div>
         <ul>${B.agency.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
         <div class="price">USD ${nf.format(B.agency.cost.lo)}–${nf.format(B.agency.cost.hi)}<small>${esc(B.agency.cost.base)} ${cite(B.agency.cost.cite)}</small></div>
         <p class="small" style="margin-top:8px">${badge("est")} ${esc(B.agency.caveat)}</p></div>
       <div class="panel"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h4>${esc(B.trip.title)}</h4>${badge(B.trip.status)}</div>
         <p><b>Viajeros propuestos:</b> ${B.trip.travelers.map(esc).join(" y ")}.</p><p class="small"><b>Plantas:</b> ${esc(B.trip.plants)}</p>
         <p class="small">${esc(B.trip.itinerary)} ${cite(B.trip.itineraryCite)}</p>
         <div class="range">${B.trip.scen.map(s => `<div class="${s.ref ? "ref" : ""}"><b>USD ${nf.format(s.v)}</b><span>${esc(s.k)}${s.ref ? " · referencia preliminar" : ""}</span></div>`).join("")}</div>
         <p class="small">${cite(B.trip.cite)}</p>
         <p class="small">${badge("val")} ${esc(B.trip.caveat)}</p>
         <p style="margin:8px 0 2px"><b>Datos a levantar para el montaje en Galapa:</b></p>
         <ul class="taglist">${B.trip.data.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
     </div>
     <h3 class="sec">Secuencia de aprobaciones</h3>
     <ol class="steps">${B.gates.map(g => `<li><h4>${esc(g.k)}</h4>${badge(g.status)}<p>${esc(g.who)}</p><p class="small muted">Evidencia: ${esc(g.ev)}</p></li>`).join("")}</ol>`,
  C: () => pkgHead("C", C, [["Presupuesto de referencia", money(C.budget.v) + " " + cite(C.budget.cite)], ["Procesos SOE", "SDC-200957 nacional · SDC-202871 internacional"], ["Ofertas en evaluación", String(C.offers.length)], ["Incoterm", "Hanna FOB · nacionales n/a"]]) +
    `<div class="two">
      <div class="panel"><h4>Requisitos y criterio SAT</h4><dl class="fields">${C.reqs.map(r => fieldRow(esc(r.k), `${esc(r.v)} ${dtag("req")} ${cite(r.cite)}`)).join("")}</dl>
        <p class="small" style="margin-top:10px">Selección por cumplimiento técnico y mejor costo total instalado entre las alternativas viables. ${badge("wip")}</p></div>
      <div class="panel"><h4>Hebei Hanna Technology · SDC-202871</h4>
        <div class="price">${money(C.hanna.compared.v)}<small>${esc(C.hanna.compared.base)}: USD ${nf.format(C.hanna.compared.delta)} sobre la referencia de USD 200.000. ${cite(C.hanna.compared.cite)}</small></div>
        <hr style="border:0;border-top:1px solid var(--line2);margin:12px 0">
        <div class="price" style="font-size:24px">${money(C.hanna.integral.v)}<small>${esc(C.hanna.integral.base)} ${cite(C.hanna.integral.cite)}</small></div>
        <dl class="fields" style="margin-top:10px">${fieldRow("Incluye", esc(C.hanna.includes))}${fieldRow("Exclusiones", esc(C.hanna.excludes))}${fieldRow("Brechas", esc(C.hanna.issues))}</dl></div>
    </div>
    <h3 class="sec">Ofertas comparadas ${badge("wip")}</h3>
    <div class="scroll tablebox"><table class="stack"><thead><tr><th>Proveedor</th><th>Origen · proceso</th><th class="num">Precio sin IVA (COP)</th><th class="num">USD (matriz)</th><th>Huella</th><th>Capacidad declarada</th><th>Plazo</th><th>Fuente</th></tr></thead><tbody>
      ${C.offers.map(o => `<tr><td><b>${esc(o.sup)}</b>${o.disc ? `<br><span class="badge t-bad">Discrepancia</span> <span class="small">${esc(o.disc)}</span>` : ""}</td><td>${esc(o.loc)} · ${esc(o.sdc)}</td><td class="num">${o.cop == null ? "—" : nf.format(o.cop)}</td><td class="num">${nf.format(o.usd)}</td><td>${esc(o.area)}</td><td>${esc(o.cap)} ${dtag("prov")}</td><td class="small">${esc(o.lead)}</td><td class="small">${esc(o.src)}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="small muted">${cite(C.offersCite)}. La columna USD usa la conversión de la matriz (≈ 3.400 COP/USD implícito); la TRM de evaluación está pendiente. Ninguna capacidad está verificada: todas quedan sujetas a SAT. El comparativo enviado por Jair no está adjunto en esta versión.</p>
    <div class="panel sec"><h4>Pesos de la evaluación ponderada</h4>${C.weights.map(w => `<div class="bar"><span>${esc(w.k)}</span><span class="trk"><span class="fill y" style="width:${w.v / 35 * 100}%"></span></span><span class="v">${w.v} %</span></div>`).join("")}<p class="small muted">Puntajes por proveedor: pendientes. ${cite({ s: "pintura", loc: "Evaluación ponderada" })}</p></div>`,
  D: () => pkgHead("D", D, [["Estimación", copM(D.total.v) + `<br><span class="small muted">≈ USD ${nf.format(D.total.usd)}</span>`], ["Base", esc(D.total.base)], ["Aprobación del área", badge("apr")], ["Layout", "Steven, RIS 3-2"]]) +
    `<div class="two">
      <div class="panel"><h4>Adecuaciones por bloque ${cite(D.total.cite)}</h4>
        <div class="scroll tablebox"><table class="stack"><thead><tr><th>Bloque</th><th class="num">COP millones (2027)</th><th>Fila</th></tr></thead><tbody>
        ${D.blocks.map(b => `<tr><td>${esc(b.k)}${b.parts ? `<br><span class="small muted">${esc(b.parts)}</span>` : ""}</td><td class="num">${nf1.format(b.cop / 1e6)}</td><td class="small">${esc(b.loc)}</td></tr>`).join("")}
        <tr class="tot"><td>Total</td><td class="num">${nf1.format(D.total.v / 1e6)}</td><td></td></tr></tbody></table></div></div>
      <div class="panel"><h4>Por especialidad</h4>
        ${D.bySpecialty.map(s => `<div class="bar"><span>${esc(s.k)}</span><span class="trk"><span class="fill y" style="width:${(s.cop / D.bySpecialty[0].cop * 100).toFixed(1)}%"></span></span><span class="v">${nf1.format(s.cop / 1e6)}</span></div>`).join("")}
        <p class="small muted">COP millones, base 2027 sin IVA. ${cite({ s: "matriz", loc: "Area adjustments!F56:I61" })}</p>
        <h4 style="margin-top:14px">Datos de ingeniería pendientes ${badge("pend")}</h4>
        <ul>${D.pendingEng.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    </div>
    <div class="panel sec"><h4>Área propuesta y registro fotográfico</h4>
      <div class="photos">${D.photos.map(p => `<img src="assets/area/${p}.jpg" alt="Área SE Galapa" loading="lazy" data-zoom="Área SE Galapa">`).join("")}<img src="assets/area/plano-area.jpg" alt="Plano de áreas de almacén" loading="lazy" data-zoom="Plano de áreas (Area adjustments)"></div>
      <p class="small muted">${cite({ s: "matriz", loc: "Area adjustments, imágenes incrustadas" })} · Interfaces de instalación y zonas en la pestaña Planos &amp; Flujo VSM.</p></div>`,
  E: () => pkgHead("E", E, [["Estimación base", "SDC-176022"], ["Logística", money(E.lines[0].v)], ["Impuestos", money(E.lines[1].v)], ["Total estimado", money(E.lines[0].v + E.lines[1].v)]]) +
    `<div class="two">
      <div class="panel"><h4>Estimados ${badge("val")}</h4>
        <dl class="fields">${E.lines.map(l => fieldRow(esc(l.k), `${money(l.v, l.cur)} ${cite(l.cite)}`)).join("")}</dl>
        <p class="small" style="margin-top:8px">Pendientes de validación por SOE; revisión a cargo de Stefany Zuluaga. No figuran en el CAPEX del modelo financiero.</p>
        <h4>Alcance confirmado</h4><ul>${E.confirmed.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="panel"><h4>Por definir</h4>
        <dl class="fields">${E.undefined.map(u => fieldRow(esc(u.k), `${val(u.v)}${u.note ? `<br><span class="small muted">${esc(u.note)}</span>` : ""}`)).join("")}</dl></div>
    </div>`
};
const PKC = { A: "#fbbb00", B: "#e35930", C: "#7697ce", D: "#7d3d34", E: "#008e3b" };
$("#panel-abastecimiento").innerHTML = `
  <div class="sec dec-wrap">
    <h2>Decisiones para avanzar a compra</h2>
    <ol class="dec-list">${R.DECISIONS.map(d => `
      <li class="${d.next ? "next" : ""}">
        <div class="dec-top">${badge(d.status)}${d.next ? '<span class="chip">Próxima</span>' : ""}</div>
        <h3>${esc(d.title)}</h3>
        <p>${esc(d.detail)}</p>
        <div class="kv"><b>Responsable:</b> ${d.owner ? esc(d.owner) : "Por confirmar"}</div>
        <div class="kv"><b>Requisito previo:</b> ${d.prereq ? esc(d.prereq) : "Por confirmar"}</div>
      </li>`).join("")}</ol>
  </div>

  <div class="sec">
    <h2>Flujo de solicitudes en SOE</h2>
    <p class="lead">Cuatro solicitudes de cotización (SDC) ordenan la gestión de compras del proyecto. ${cite({ s: "soe", loc: "aclaración RIS" })}</p>
    <ol class="soe">${R.SOE.map(x => `<li><span class="sdc">${esc(x.id)}</span><h3>${esc(x.k)}</h3><p>${esc(x.v)}</p>
      <div class="pks">${x.pk.map(k => `<button class="pkchip" data-jump="${k}" style="--c:${PKC[k]}">${k} · ${esc(P[k].title)}</button>`).join("")}</div></li>`).join("")}</ol>
  </div>

  <div class="sec">
    <h2>Paquetes de compra</h2>
    <p class="lead">Seleccione un paquete para ver alcance, estado, proveedor, referencia, precio, Incoterm, responsable y siguiente decisión.</p>
    <div class="pkgnav" role="tablist" aria-label="Paquetes de abastecimiento">
      ${Object.keys(pkgs).map((k, i) => { const sdc = R.SOE.filter(x => x.pk.includes(k)).map(x => x.id); return `<button role="tab" id="pk-${k}" aria-selected="${i === 0}" aria-controls="pkg-panel" tabindex="${i === 0 ? 0 : -1}" data-pk="${k}" style="--c:${PKC[k]}">
        <span class="lt">${k}</span><span class="tt">${esc(P[k].title)}</span><span class="st">${badge(P[k].status, true)}</span><span class="sd">${sdc.length ? esc(sdc.join(" · ")) : "Sin SDC asociada"}</span></button>`; }).join("")}
    </div>
    <div id="pkg-panel" role="tabpanel" tabindex="0" aria-labelledby="pk-A"></div>
  </div>

  <div class="sec" id="equip-list">
    <div class="el-head">
      <div><h2>Lista de equipos (Equip List)</h2>
        <p class="lead">Réplica de la hoja «Equip List» con las imágenes del archivo Matriz Maq. Precios en USD.</p></div>
      <div class="seg" role="radiogroup" aria-label="Vista de la lista">
        <button role="radio" aria-checked="true" data-elv="tabla">Tabla</button><button role="radio" aria-checked="false" data-elv="tarjetas">Tarjetas</button>
      </div>
    </div>
    <div class="el-notes">
      <div><b>Garantía</b><p>${esc(R.EQUIP.notes.warranty)}</p></div>
      <div><b>Especificaciones del equipo (RIS)</b><p>${esc(R.EQUIP.notes.power)}</p></div>
      <div><b>Condiciones comerciales</b><p>${esc(R.EQUIP.notes.terms)}</p></div>
    </div>
    <div id="el-body"></div>
    <p class="small muted">${cite({ s: "matriz", loc: "Equip List!B2:S48" })} Texto original del Excel. Las filas de grupo suman sus partidas; la Línea 1 + Línea 2 aplica el descuento de 7,65 % del proveedor.</p>
  </div>`;

const EL = R.EQUIP.rows;
const isGroup = r => !/^[A-Q]$/.test(r.no);
const n0 = v => v == null || v === "" ? "" : (typeof v === "number" ? nf.format(Math.round(v)) : esc(v));
const n2 = v => v == null || v === "" ? "" : (typeof v === "number" ? v.toLocaleString("es-CO", { maximumFractionDigits: 2 }) : esc(v));
const yes = v => v == null ? "" : `<span class="yn ${/yes/i.test(v) ? "y" : /new/i.test(v) ? "n" : ""}">${esc(v)}</span>`;
function elTable() {
  return `<div class="scroll tablebox eltable"><table>
    <thead><tr><th>No.</th><th>Line</th><th>Equipment / System</th><th>Role on the production line</th><th class="num">Qty</th><th>Image</th><th class="num">Quoted price (USD)</th><th class="num">Total (USD)</th><th class="num">W (m)</th><th class="num">L (m)</th><th class="num">H (m)</th><th class="num">Area (m²)</th><th>Features</th><th>Automatic / Manual</th><th>In budget</th><th>Install. &amp; comm.</th><th>Supplier / Model</th><th>Remarks / scope</th></tr></thead>
    <tbody>${EL.map(r => r.sub ? `<tr class="sub"><td></td><td colspan="5">${esc(r.line)}</td><td class="num">${n0(r.price)}</td><td colspan="11"></td></tr>` : `
      <tr class="${isGroup(r) ? "grp lvl" + String(r.no).split(".").length : ""}">
        <td><b>${esc(r.no)}</b></td><td>${esc(r.line)}</td><td>${esc(r.eq)}</td><td class="small">${esc(r.role)}</td>
        <td class="num">${r.qty === "Disc" ? `Desc. ${(r.disc * 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })} %` : n2(r.qty)}</td>
        <td>${r.img ? `<img class="elimg" src="assets/eq/${esc(r.img)}.jpg" alt="${esc(r.eq)}" loading="lazy" data-zoom="${esc(r.eq)}">` : ""}</td>
        <td class="num">${n0(r.price)}</td><td class="num">${n0(r.unit)}</td>
        <td class="num">${n2(r.w)}</td><td class="num">${n2(r.l)}</td><td class="num">${n2(r.h)}</td><td class="num">${n2(r.area)}</td>
        <td class="small">${esc(r.feat)}</td><td>${esc(r.auto)}</td><td>${yes(r.budget)}</td><td>${yes(r.inst)}</td><td>${esc(r.sup)}</td><td class="small">${esc(r.rem)}</td></tr>`).join("")}
    </tbody></table></div>`;
}
function elCards() {
  let html = "", open = false;
  EL.forEach(r => {
    if (r.sub) return;
    if (isGroup(r)) { if (open) html += "</div>"; html += `<h3 class="elg"><span>${esc(r.no)}</span> ${esc(r.line || "")}${r.eq ? " · " + esc(r.eq) : ""} <em>${r.price != null ? "USD " + nf.format(Math.round(r.price)) : ""}</em></h3><div class="elcards">`; open = true; return; }
    html += `<article class="elc">${r.img ? `<img src="assets/eq/${esc(r.img)}.jpg" alt="${esc(r.eq)}" loading="lazy" data-zoom="${esc(r.eq)}">` : `<div class="noimg">Sin imagen</div>`}
      <div class="b"><span class="code">${esc(r.no)}</span><h4>${esc(r.eq)}</h4>
      <p class="small">${esc(r.role || "")}</p>
      <dl><dt>Cant.</dt><dd>${n2(r.qty)}</dd><dt>Precio</dt><dd>${r.price != null ? "USD " + nf.format(Math.round(r.price)) : "—"}</dd><dt>Dimensiones</dt><dd>${[r.w, r.l, r.h].some(v => v != null) ? [r.w, r.l, r.h].map(v => v == null ? "—" : n2(v)).join(" × ") + " m" : "—"}</dd><dt>Tipo</dt><dd>${esc(r.auto || "—")}</dd></dl></div></article>`;
  });
  return html + (open ? "</div>" : "");
}
function showEL(v) { $$("[data-elv]").forEach(b => b.setAttribute("aria-checked", b.dataset.elv === v)); $("#el-body").innerHTML = v === "tabla" ? elTable() : elCards(); }
$$("[data-elv]").forEach(b => b.addEventListener("click", () => showEL(b.dataset.elv)));
showEL("tabla");

function showPkg(k, focus) {
  $$(".pkgnav button").forEach(b => { const on = b.dataset.pk === k; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  const pp = $("#pkg-panel"); pp.setAttribute("aria-labelledby", "pk-" + k); pp.style.setProperty("--c", PKC[k]); pp.innerHTML = pkgs[k]();
}
$$(".pkgnav button").forEach(b => b.addEventListener("click", () => showPkg(b.dataset.pk)));
arrowNav($(".pkgnav"), "button", b => showPkg(b.dataset.pk, true));
$$(".pkchip").forEach(b => b.addEventListener("click", () => { showPkg(b.dataset.jump); $(".pkgnav").scrollIntoView(); }));
document.addEventListener("click", e => { const j = e.target.closest("[data-jumpel]"); if (j) $("#equip-list").scrollIntoView(); });
showPkg("A");

/* ---------------- Tab 3: Planos & Flujo VSM ---------------- */
const L = R.LAYOUT, V = R.VSM;
const demandH = V.demand / (V.days * V.shifts * V.hours);
const capRows = V.steps.flatMap(s => [s.feeder ? { ...s.feeder, k: s.feeder.k } : null, s]).filter(Boolean);
$("#panel-layout-vsm").innerHTML = `
  <div class="sec">
    <h2>Planos &amp; Flujo VSM</h2>
    <p class="lead">En esta sección encontrará datos del área con sus equipos y el flujo de valor del proceso.</p>
    <details class="sc-more" style="margin:0 0 18px">
      <summary>Especificaciones del producto a fabricar | (Hacer clic y Desplegar para ver más detalles)</summary>
      <div class="sc-spec">
        <dl class="fields">${SC.specs.map(x => `<dt>${esc(x.k)}</dt><dd>${esc(x.v)}</dd>`).join("")}</dl>
        <figure class="fig"><img src="${esc(SC.drawing.img)}" alt="Plano Siemens ${esc(SC.drawing.code)} del radiador tipo tubo" data-zoom="Plano Siemens ${esc(SC.drawing.code)}">
          <figcaption><ul>${SC.drawing.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul>${srcHref("siemens") ? `<a class="btn pri" href="${esc(srcHref("siemens"))}" target="_blank" rel="noopener">Abrir PDF del plano</a>` : ""}</figcaption></figure>
      </div>
      <p class="small muted" style="padding:0 18px 14px;margin:0">${cite({ s: "siemens", loc: SC.drawing.code })}</p>
    </details>
    <div class="vtabs" role="tablist" aria-label="Vista">
      <button class="btn pri" role="tab" aria-selected="true" data-v="lay" id="vt-lay">Layout ${esc(L.version)} · SE Galapa</button>
      <button class="btn" role="tab" aria-selected="false" data-v="vsm" id="vt-vsm" tabindex="-1">VSM de la línea</button>
    </div>
    <div id="v-lay">
      <div class="viewer" id="viewer-lay">
        <div class="vbar"><button class="btn" data-z="in" aria-label="Acercar">＋</button><button class="btn" data-z="out" aria-label="Alejar">－</button><button class="btn" data-z="fit">Ajustar</button><span class="sp"></span>
          <button class="btn" data-z="full">Ampliar</button>${srcHref(L.pdf) ? `<a class="btn pri" href="${esc(srcHref(L.pdf))}" target="_blank" rel="noopener">Abrir PDF original</a>` : ""}</div>
        <div class="stage"><div class="canvas"><img src="${esc(L.img)}" alt="Layout RIS 3-2 de la línea de radiadores en SE Galapa" draggable="false">
          ${L.zones.map(z => `<button class="hot" style="left:${z.r[0]}%;top:${z.r[1]}%;width:${z.r[2]}%;height:${z.r[3]}%" data-zone="${z.id}" aria-label="${esc(z.k)}"><span>${esc(z.k)}</span></button>`).join("")}
        </div></div>
        <div class="zlist" role="group" aria-label="Zonas">${L.zones.map(z => `<button data-zone="${z.id}">${esc(z.k)}</button>`).join("")}</div>
      </div>
      <p class="small muted" style="margin-top:8px">${esc(L.note)} Arrastre para desplazar, use la rueda o los botones para ampliar; seleccione una zona para centrarla. ${cite({ s: "layout", loc: L.version })}</p>
      <div class="panel" id="zone-info" aria-live="polite"><p class="muted" style="margin:0">Seleccione una zona para ver la estación vinculada.</p></div>
    </div>
    <div id="v-vsm" hidden>
      <div class="updnote"><b>Nota de actualización.</b> ${esc(V.updateNote)}</div>
      <div class="kpis">
        <div class="kpi ref"><span class="lab">Demanda de referencia</span><span class="val">${V.demand} radiadores/mes</span>${cite({ s: "vsm", loc: "Customer requirements" })}</div>
        <div class="kpi"><span class="lab">Takt teórico</span><span class="val">${nf1.format(V.takt)} min/radiador</span><span class="base">${esc(V.taktNote)}</span></div>
        <div class="kpi"><span class="lab">Ritmo requerido</span><span class="val">${(demandH).toLocaleString("es-CO", { maximumFractionDigits: 2 })} rad/h</span><span class="base">200 ÷ (22 × 2 × 8 h)</span></div>
        <div class="kpi"><span class="lab">Base de cálculo</span><span class="val" style="font-size:22px">18 paneles + 2 tubos</span><span class="base">${esc(V.basis)}</span></div>
      </div>
      <h3 class="sec">Flujo de materia prima a despacho (vista corregida)</h3>
      <div class="vsmflow">
        <div class="vst" style="flex-basis:120px"><h4>Proveedor</h4><div class="b">Bobina de acero y tubería</div></div>
        ${V.steps.map(s => `${s.fifo ? `<div class="fifo"><i>${esc(s.fifo)}</i></div>` : '<div class="fifo"></div>'}
          <div class="vst ${s.corr ? "corr" : ""}"><h4>${esc(s.k)}</h4><div class="b">
            <span>Operadores: ${s.op}</span>
            <span class="cap">${s.cap ? esc(s.cap) : PEND}</span>
            ${s.corr ? `<span class="orig">${esc(s.orig)}</span>${dtag("corr")}` : ""}
          </div>${s.feeder ? `<div class="feeder"><b>${esc(s.feeder.k)}</b><br>${esc(s.feeder.cap)} · ${s.feeder.op} operadores<br><span class="chip">${esc(s.feeder.fifo)}</span></div>` : ""}</div>`).join("")}
        <div class="fifo"></div><div class="vst" style="flex-basis:110px"><h4>Cliente</h4><div class="b">Control de producción PULL</div></div>
      </div>
      <h3 class="sec">Capacidad equivalente frente al ritmo requerido</h3>
      <div class="bars">${capRows.filter(s => s.radh).map(s => `<div class="bar"><span>${esc(s.k)}</span><span class="trk"><span class="fill y" style="width:${Math.min(100, s.radh / 10 * 100).toFixed(1)}%"></span><span class="mark" style="left:${(demandH / 10 * 100).toFixed(2)}%" title="Ritmo requerido"></span></span><span class="v">${s.radh.toLocaleString("es-CO", { maximumFractionDigits: 2 })} rad/h</span></div>`).join("")}
        <p class="small muted" style="margin:6px 0 0">Radiadores por hora equivalentes: paneles ÷ 18, tubos ÷ 2, pintura 15 por turno ÷ 8 h. La línea roja marca el ritmo requerido de ${demandH.toLocaleString("es-CO", { maximumFractionDigits: 2 })} rad/h. Escala hasta 10 rad/h. ${dtag("calc")} Almacenamiento y despacho: capacidad pendiente.</p></div>
      <h3 class="sec">VSM original</h3>
      <div class="viewer" id="viewer-vsm">
        <div class="vbar"><button class="btn" data-z="in" aria-label="Acercar">＋</button><button class="btn" data-z="out" aria-label="Alejar">－</button><button class="btn" data-z="fit">Ajustar</button><span class="sp"></span>
          <button class="btn" data-z="full">Ampliar</button>${srcHref(V.pdf) ? `<a class="btn pri" href="${esc(srcHref(V.pdf))}" target="_blank" rel="noopener">Abrir PDF original</a>` : ""}</div>
        <div class="stage" style="height:min(60vh,560px)"><div class="canvas"><img src="${esc(V.img)}" alt="VSM original de la línea de radiadores" draggable="false"></div></div>
      </div>
      <p class="small muted" style="margin-top:8px">Imagen del PDF original sin modificaciones. ${cite({ s: "vsm", loc: "pág. 1" })}</p>
    </div>
  </div>`;

/* Zoom/pan viewer */
function viewer(root, natW) {
  const stage = $(".stage", root), cv = $(".canvas", root);
  let s = 1, x = 0, y = 0, fitS = 1, w = natW;
  const apply = () => { cv.style.width = w + "px"; cv.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
  const clamp = () => { const sw = stage.clientWidth, sh = stage.clientHeight, cw = w * s, ch = cv.offsetHeight * s;
    x = cw <= sw ? (sw - cw) / 2 : Math.min(0, Math.max(sw - cw, x)); y = ch <= sh ? (sh - ch) / 2 : Math.min(0, Math.max(sh - ch, y)); };
  const fit = () => { if (!stage.clientWidth) return; const img = $("img", cv); const ratio = img.naturalHeight / img.naturalWidth || 0.7;
    fitS = Math.min(stage.clientWidth / w, stage.clientHeight / (w * ratio)); s = fitS; clamp(); apply(); };
  const zoomAt = (f, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) => {
    const ns = Math.max(fitS, Math.min(fitS * 8, s * f)); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; clamp(); apply(); };
  const focusRect = r => { const img = $("img", cv); const H = w * img.naturalHeight / img.naturalWidth;
    const rw = r[2] / 100 * w, rh = r[3] / 100 * H; s = Math.max(fitS, Math.min(fitS * 8, Math.min(stage.clientWidth / rw, stage.clientHeight / rh) * 0.55));
    x = stage.clientWidth / 2 - (r[0] / 100 * w + rw / 2) * s; y = stage.clientHeight / 2 - (r[1] / 100 * H + rh / 2) * s; clamp(); apply(); };
  $$("[data-z]", root).forEach(b => b.addEventListener("click", () => {
    const z = b.dataset.z; if (z === "in") zoomAt(1.4); else if (z === "out") zoomAt(1 / 1.4); else if (z === "fit") fit();
    else if (z === "full") openModal($("img", cv).alt, `<img src="${$("img", cv).getAttribute("src")}" alt="">`); }));
  stage.addEventListener("wheel", e => { e.preventDefault(); const b = stage.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
  let drag = null;
  stage.addEventListener("pointerdown", e => { if (e.target.closest(".hot")) return; drag = { px: e.clientX, py: e.clientY, x, y }; stage.setPointerCapture(e.pointerId); stage.classList.add("drag"); });
  stage.addEventListener("pointermove", e => { if (!drag) return; x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; clamp(); apply(); });
  const end = () => { drag = null; stage.classList.remove("drag"); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  stage.tabIndex = 0; stage.setAttribute("aria-label", "Visor: flechas para desplazar, + y − para ampliar");
  stage.addEventListener("keydown", e => { const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (m) { e.preventDefault(); x += m[0]; y += m[1]; clamp(); apply(); } else if (e.key === "+" || e.key === "=") zoomAt(1.3); else if (e.key === "-") zoomAt(1 / 1.3); else if (e.key === "0") fit(); });
  const img = $("img", cv); if (img.complete) fit(); else img.addEventListener("load", fit);
  const ro = new ResizeObserver(() => { if (s <= fitS * 1.001) fit(); else { clamp(); apply(); } }); ro.observe(stage);
  return { fit, focusRect };
}
const vLay = viewer($("#viewer-lay"), 1200), vVsm = viewer($("#viewer-vsm"), 1200);
const stById = Object.fromEntries(R.STATIONS.map(s => [s.id, s]));
function selectZone(id) {
  const z = L.zones.find(q => q.id === id); if (!z) return;
  $$("#v-lay [data-zone]").forEach(b => b.classList.toggle("on", b.dataset.zone === id));
  vLay.focusRect(z.r);
  const st = stById[id];
  $("#zone-info").innerHTML = st ? `<h4>${esc(z.k)}</h4><p>${esc(st.funcion)}</p><p>${(st.capacidad || []).map(typed).join("")}</p><button class="btn" data-goto="${st.id}">Ver ficha de la estación</button>`
    : `<h4>${esc(z.k)}</h4><p>Buffer de paneles entre la Línea 1 y el ensamble (racks de 40 paneles).</p>`;
  const g = $("[data-goto]", $("#zone-info")); if (g) g.onclick = () => { go("equipos"); const d = $("#st-" + g.dataset.goto); d.open = true; d.scrollIntoView(); };
}
$$("#v-lay [data-zone]").forEach(b => b.addEventListener("click", () => selectZone(b.dataset.zone)));
function showView(v, focus) {
  $$(".vtabs button").forEach(b => { const on = b.dataset.v === v; b.setAttribute("aria-selected", on); b.classList.toggle("pri", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  $("#v-lay").hidden = v !== "lay"; $("#v-vsm").hidden = v !== "vsm";
  (v === "lay" ? vLay : vVsm).fit();
}
$$(".vtabs button").forEach(b => b.addEventListener("click", () => showView(b.dataset.v)));
arrowNav($(".vtabs"), "button", b => showView(b.dataset.v, true));

/* ---------------- Sources ---------------- */
$("#panel-financiero").insertAdjacentHTML("beforeend", `
  <div class="sec panel" id="fuentes">
    <h2>Fuentes</h2>
    <p class="muted">Cada cifra indica archivo y hoja, celda o página. Los enlaces internos se configuran en <code>data.js</code> (campo <code>url</code>) para apuntar al repositorio corporativo autorizado.</p>
    <div class="scroll"><table class="stack" id="sources"></table></div>
  </div>`);
$("#sources").innerHTML = `<thead><tr><th>Archivo</th><th>Contenido</th><th>Estado</th><th>Acceso</th></tr></thead><tbody>${
  Object.entries(R.SOURCES).map(([k, s]) => `<tr><td><b>${esc(s.file)}</b></td><td class="small">${esc(s.note)}</td><td>${badge(s.status)}</td><td>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">Enlace interno</a>` : s.local ? `<a href="${esc(s.local)}" target="_blank" rel="noopener">Abrir copia</a>` : '<span class="muted small">Enlace interno por configurar</span>'}</td></tr>`).join("")}</tbody>`;

/* ---------------- Modal (zoom de imágenes) ---------------- */
let lastFocus = null;
function openModal(title, html) { lastFocus = document.activeElement; $("#modal-t").textContent = title; $("#modal-body").innerHTML = html; $("#modal").hidden = false; $("#modal-x").focus(); }
function closeModal() { $("#modal").hidden = true; $("#modal-body").innerHTML = ""; if (lastFocus) lastFocus.focus(); }
$("#modal-x").onclick = closeModal;
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.id === "modal-body") closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });
document.addEventListener("click", e => { const im = e.target.closest("img[data-zoom]"); if (im) openModal(im.dataset.zoom, `<img src="${im.getAttribute("src")}" alt="${esc(im.alt)}">`); });

/* ---------------- Tabs + hash ---------------- */
function arrowNav(container, sel, act) {
  container.addEventListener("keydown", e => {
    const items = $$(sel, container); const i = items.indexOf(document.activeElement); if (i < 0) return;
    let n = null; if (e.key === "ArrowRight") n = (i + 1) % items.length; else if (e.key === "ArrowLeft") n = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") n = 0; else if (e.key === "End") n = items.length - 1;
    if (n != null) { e.preventDefault(); act(items[n]); }
  });
}
const TABS = ["home", "equipos", "abastecimiento", "layout-vsm", "financiero"];
function go(id, focus) {
  if (!TABS.includes(id)) id = "home";
  $$("#tablist [role=tab]").forEach(b => { const on = b.dataset.tab === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  TABS.forEach(t => $("#panel-" + t).hidden = t !== id);
  if (location.hash.slice(1) !== id) { try { history.replaceState(null, "", "#" + id); } catch (e) {} }
  try { localStorage.setItem("ris-tab", id); } catch (e) {}
  if (id === "layout-vsm") requestAnimationFrame(() => { vLay.fit(); vVsm.fit(); });
}
$$("#tablist [role=tab]").forEach(b => b.addEventListener("click", () => go(b.dataset.tab)));
arrowNav($("#tablist"), "[role=tab]", b => go(b.dataset.tab, true));
addEventListener("hashchange", () => go(location.hash.slice(1)));
go(location.hash.slice(1) || "home");
}
