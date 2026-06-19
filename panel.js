/* ════════════════════════════════════════
   PANEL.JS — HuellasFelices Dashboard
════════════════════════════════════════ */

/* ── Auth guard ── */
const hfUser = JSON.parse(sessionStorage.getItem('hf_user') || 'null');
if (!hfUser) location.href = 'index.html';

/* ── Mostrar usuario ── */
document.getElementById('u-name').textContent = hfUser?.nombre || '—';
document.getElementById('u-role').textContent = hfUser?.rol   || '—';

function logout() {
  sessionStorage.removeItem('hf_user');
  location.href = 'index.html';
}

/* ════ NAVEGACIÓN ════ */
const secciones = ['inicio','clientes','solicitantes','reportes','busqueda','ubicacion'];
const titulos   = {
  inicio:'Inicio', clientes:'Clientes', solicitantes:'Solicitantes',
  reportes:'Reportes de Adopción', busqueda:'Búsqueda', ubicacion:'Ubicación'
};

function goSection(s) {
  secciones.forEach(x => {
    document.getElementById('sec-'+x)?.classList.toggle('active', x===s);
    document.querySelector(`[data-s="${x}"]`)?.classList.toggle('active', x===s);
  });
  document.getElementById('topbar-title').textContent = titulos[s] || s;
  if (s==='inicio')    renderInicio();
  if (s==='clientes')  renderClientes();
  if (s==='solicitantes') renderSolicitantes();
  if (s==='reportes')  renderReportes();
  // Cerrar sidebar en móvil
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
  }
}

/* ════ SIDEBAR TOGGLE ════ */
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (window.innerWidth <= 768) {
    sb.classList.toggle('open');
  } else {
    sb.classList.toggle('closed');
    document.querySelector('.main').classList.toggle('full');
    document.querySelector('.topbar').classList.toggle('full');
  }
}

/* ════ CARRUSEL ════ */
let cIdx = 0;
const slides = document.querySelectorAll('.c-slide');
const dotsC  = document.getElementById('cDots');

(function initCarousel() {
  slides.forEach((_,i) => {
    const d = document.createElement('button');
    d.className = 'c-dot' + (i===0?' on':'');
    d.onclick = () => goSlide(i);
    dotsC.appendChild(d);
  });
  setInterval(() => cSlide(1), 4500);
})();

function cSlide(dir) { goSlide((cIdx + dir + slides.length) % slides.length); }
function goSlide(i) {
  cIdx = i;
  document.getElementById('cTrack').style.transform = `translateX(-${cIdx*100}%)`;
  document.querySelectorAll('.c-dot').forEach((d,j) => d.classList.toggle('on', j===cIdx));
}

/* ════ INICIO ════ */
function renderInicio() {
  const cli = DB.getClientes();
  const sol = DB.getSolicitantes();
  const ado = DB.getAdopciones();
  const usr = DB.getUsuarios();
  document.getElementById('s-cli').textContent = cli.length;
  document.getElementById('s-sol').textContent = sol.length;
  document.getElementById('s-ado').textContent = ado.length;
  document.getElementById('s-usr').textContent = usr.length;

  const tbody = document.getElementById('tb-ult-ado');
  const ultimas = [...ado].reverse().slice(0,5);
  if (!ultimas.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty">Sin registros aún</td></tr>';
  } else {
    tbody.innerHTML = ultimas.map(a =>
      `<tr><td>${a.mascota||'—'}</td><td>${a.especie||'—'}</td><td>${a.nombre||'—'}</td><td>${a.fecha}</td></tr>`
    ).join('');
  }
}

/* ════ CLIENTES ════ */
function guardarCliente() {
  const nombre  = document.getElementById('c-nombre').value.trim();
  const tel     = document.getElementById('c-tel').value.trim();
  const email   = document.getElementById('c-email').value.trim();
  const dir     = document.getElementById('c-dir').value.trim();
  const mascota = document.getElementById('c-mascota').value;
  const notas   = document.getElementById('c-notas').value.trim();
  const err     = document.getElementById('c-err');
  err.textContent = '';
  if (!nombre||!tel||!email||!dir) { err.textContent='Completa los campos obligatorios.'; return; }
  DB.insertarCliente({ nombre, tel, email, dir, mascota, notas });
  ['c-nombre','c-tel','c-email','c-dir','c-notas'].forEach(id => document.getElementById(id).value='');
  renderClientes();
}

function renderClientes() {
  const list  = DB.getClientes();
  const tbody = document.getElementById('tb-cli');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">No hay clientes registrados</td></tr>'; return;
  }
  tbody.innerHTML = [...list].reverse().map((c,i) =>
    `<tr>
      <td>${list.length - i}</td>
      <td>${c.nombre}</td><td>${c.tel}</td><td>${c.email}</td>
      <td>${c.mascota}</td><td>${c.fecha}</td>
      <td><button class="del-btn" onclick="eliminarCliente('${c.id}')">🗑 Eliminar</button></td>
    </tr>`
  ).join('');
}

function eliminarCliente(id) {
  if (!confirm('¿Eliminar este cliente?')) return;
  DB.eliminarCliente(id); renderClientes();
}

/* ════ SOLICITANTES ════ */
function guardarSolicitante() {
  const nombre  = document.getElementById('s-nombre').value.trim();
  const tel     = document.getElementById('s-tel').value.trim();
  const email   = document.getElementById('s-email').value.trim();
  const mascota = document.getElementById('s-mascota').value.trim();
  const dir     = document.getElementById('s-dir').value.trim();
  const motivo  = document.getElementById('s-motivo').value.trim();
  const err     = document.getElementById('s-err');
  err.textContent = '';
  if (!nombre||!tel||!email||!mascota||!dir) { err.textContent='Completa los campos obligatorios.'; return; }
  DB.insertarSolicitante({ nombre, tel, email, mascota, dir, motivo });
  ['s-nombre','s-tel','s-email','s-mascota','s-dir','s-motivo'].forEach(id => document.getElementById(id).value='');
  renderSolicitantes();
}

function renderSolicitantes() {
  const list  = DB.getSolicitantes();
  const tbody = document.getElementById('tb-sol');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">No hay solicitudes registradas</td></tr>'; return;
  }
  tbody.innerHTML = [...list].reverse().map((s,i) =>
    `<tr>
      <td>${list.length - i}</td>
      <td>${s.nombre}</td><td>${s.tel}</td><td>${s.mascota}</td>
      <td><span class="status-badge st-${s.estado}">${s.estado}</span>
          <select class="act-sel" onchange="cambiarEstado('${s.id}',this.value)">
            <option>Pendiente</option><option>Aprobado</option><option>Rechazado</option>
          </select>
      </td>
      <td>${s.fecha}</td>
      <td><button class="del-btn" onclick="eliminarSolicitante('${s.id}')">🗑 Eliminar</button></td>
    </tr>`
  ).join('');
  // restaurar selects al estado actual
  list.reverse().forEach(s => {
    const sel = document.querySelector(`select[onchange*="${s.id}"]`);
    if (sel) sel.value = s.estado;
  });
}

function cambiarEstado(id, estado) {
  DB.actualizarEstadoSol(id, estado);
  renderSolicitantes();
}

function eliminarSolicitante(id) {
  if (!confirm('¿Eliminar esta solicitud?')) return;
  DB.eliminarSolicitante(id); renderSolicitantes();
}

/* ════ ADOPCIONES / REPORTES ════ */
let chartInstance = null;

function guardarAdopcion() {
  const nombre  = document.getElementById('a-nombre').value.trim();
  const mascota = document.getElementById('a-mascota').value.trim();
  const especie = document.getElementById('a-especie').value;
  const notas   = document.getElementById('a-notas').value.trim();
  const err     = document.getElementById('a-err');
  err.textContent = '';
  if (!nombre||!mascota) { err.textContent='Completa los campos obligatorios.'; return; }
  DB.insertarAdopcion({ nombre, mascota, especie, notas });
  ['a-nombre','a-mascota','a-notas'].forEach(id => document.getElementById(id).value='');
  renderReportes();
}

function renderReportes() {
  const ado = DB.getAdopciones();
  const perros = ado.filter(a=>a.especie==='Perro').length;
  const gatos  = ado.filter(a=>a.especie==='Gato').length;
  const otros  = ado.filter(a=>a.especie==='Otro').length;

  document.getElementById('r-total').textContent = ado.length;
  document.getElementById('r-perro').textContent = perros;
  document.getElementById('r-gato').textContent  = gatos;
  document.getElementById('r-otro').textContent  = otros;

  // Tabla
  const tbody = document.getElementById('tb-ado');
  if (!ado.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">Sin adopciones registradas</td></tr>';
  } else {
    tbody.innerHTML = [...ado].reverse().map((a,i) =>
      `<tr>
        <td>${ado.length - i}</td>
        <td>${a.nombre}</td><td>${a.mascota}</td><td>${a.especie}</td>
        <td>${a.notas||'—'}</td><td>${a.fecha}</td>
        <td><button class="del-btn" onclick="eliminarAdopcion('${a.id}')">🗑 Eliminar</button></td>
      </tr>`
    ).join('');
  }

  // Gráfica
  const empty = document.getElementById('chart-empty');
  const canvas = document.getElementById('chartEspecies');
  if (!ado.length) { empty.style.display='block'; canvas.style.display='none'; return; }
  empty.style.display='none'; canvas.style.display='block';
  dibujarChart(perros, gatos, otros);
}

function dibujarChart(perros, gatos, otros) {
  const canvas = document.getElementById('chartEspecies');
  const ctx    = canvas.getContext('2d');
  const W = canvas.offsetWidth || 500;
  canvas.width  = W;
  canvas.height = 220;

  const datos  = [perros, gatos, otros];
  const labels = ['🐶 Perros','🐱 Gatos','🐾 Otros'];
  const colores = ['#e07b39','#4a90d9','#5aad5a'];
  const max    = Math.max(...datos, 1);
  const padL=60, padB=40, padT=20, padR=20;
  const areaW = W - padL - padR;
  const areaH = canvas.height - padT - padB;
  const bW    = Math.min((areaW / datos.length) * 0.55, 80);
  const gap   = areaW / datos.length;

  ctx.clearRect(0,0,W,canvas.height);

  // ejes
  ctx.strokeStyle='#f0d9c8'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(padL,padT); ctx.lineTo(padL,padT+areaH); ctx.lineTo(padL+areaW,padT+areaH); ctx.stroke();

  // barras
  datos.forEach((val,i) => {
    const bH = val===0 ? 0 : Math.max(4, (val/max)*areaH);
    const x  = padL + gap*i + gap/2 - bW/2;
    const y  = padT + areaH - bH;
    ctx.fillStyle = colores[i];
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x,y,bW,bH,6) : ctx.rect(x,y,bW,bH);
    ctx.fill();
    // valor
    ctx.fillStyle='#3d2b1f'; ctx.font='bold 13px Nunito,sans-serif'; ctx.textAlign='center';
    if (val>0) ctx.fillText(val, x+bW/2, y-6);
    // label
    ctx.fillStyle='#9e7f6a'; ctx.font='13px Nunito,sans-serif';
    ctx.fillText(labels[i], x+bW/2, padT+areaH+22);
  });
}

function eliminarAdopcion(id) {
  if (!confirm('¿Eliminar este registro?')) return;
  DB.eliminarAdopcion(id); renderReportes();
}

/* ════ BÚSQUEDA ════ */
function buscar() {
  const q   = document.getElementById('buscar-input').value.trim().toLowerCase();
  const fCli= document.getElementById('f-cli').checked;
  const fSol= document.getElementById('f-sol').checked;
  const fAdo= document.getElementById('f-ado').checked;
  const fUsr= document.getElementById('f-usr').checked;
  const div = document.getElementById('buscar-results');

  if (!q) { div.innerHTML='<p class="empty">Escribe algo para buscar en el sistema...</p>'; return; }

  const match = (obj) => Object.values(obj).some(v => String(v).toLowerCase().includes(q));
  let html = '';

  if (fCli) {
    const res = DB.getClientes().filter(match);
    if (res.length) {
      html += `<div class="res-group"><h4>👥 Clientes (${res.length})</h4>`;
      res.forEach(c => html += `<div class="res-item"><strong>${c.nombre}</strong> · ${c.email} · ${c.tel} · ${c.mascota}</div>`);
      html += '</div>';
    }
  }
  if (fSol) {
    const res = DB.getSolicitantes().filter(match);
    if (res.length) {
      html += `<div class="res-group"><h4>📋 Solicitantes (${res.length})</h4>`;
      res.forEach(s => html += `<div class="res-item"><strong>${s.nombre}</strong> · ${s.mascota} · <span class="status-badge st-${s.estado}">${s.estado}</span></div>`);
      html += '</div>';
    }
  }
  if (fAdo) {
    const res = DB.getAdopciones().filter(match);
    if (res.length) {
      html += `<div class="res-group"><h4>🏠 Adopciones (${res.length})</h4>`;
      res.forEach(a => html += `<div class="res-item"><strong>${a.nombre}</strong> adoptó a <strong>${a.mascota}</strong> (${a.especie}) · ${a.fecha}</div>`);
      html += '</div>';
    }
  }
  if (fUsr) {
    const res = DB.getUsuarios().filter(match);
    if (res.length) {
      html += `<div class="res-group"><h4>👤 Usuarios (${res.length})</h4>`;
      res.forEach(u => html += `<div class="res-item"><strong>${u.nombre}</strong> · ${u.correo} · ${u.rol}</div>`);
      html += '</div>';
    }
  }

  div.innerHTML = html || '<p class="empty">No se encontraron resultados para "' + q + '"</p>';
}

/* ── render inicial ── */
DB.init();
renderInicio();
