/* ════════════════════════════════════════
   DATABASE.JS — HuellasFelices
   Motor de datos con localStorage
════════════════════════════════════════ */
const DB = (() => {

  /* ── helpers ── */
  const get = k => JSON.parse(localStorage.getItem(k) || '[]');
  const set = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  const now = () => new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'2-digit',year:'numeric'});

  /* ── init: crea usuario demo si la BD está vacía ── */
  function init() {
    if (!localStorage.getItem('hf_usuarios')) {
      set('hf_usuarios', [{
        id: uid(),
        nombre: 'Administrador',
        rol: 'administrador',
        correo: 'admin@huellas.com',
        password: 'admin123',
        fecha: now()
      }]);
    }
    ['hf_clientes','hf_solicitantes','hf_adopciones'].forEach(k => {
      if (!localStorage.getItem(k)) set(k, []);
    });
  }

  /* ── USUARIOS ── */
  function loginUsuario(correo, password) {
    return get('hf_usuarios').find(u => u.correo === correo && u.password === password) || null;
  }
  function existeCorreo(correo) {
    return get('hf_usuarios').some(u => u.correo === correo);
  }
  function insertarUsuario(data) {
    const users = get('hf_usuarios');
    const u = { id: uid(), fecha: now(), ...data };
    users.push(u);
    set('hf_usuarios', users);
    return u;
  }
  function getUsuarios() { return get('hf_usuarios'); }

  /* ── CLIENTES ── */
  function insertarCliente(data) {
    const list = get('hf_clientes');
    const rec = { id: uid(), fecha: now(), ...data };
    list.push(rec);
    set('hf_clientes', list);
    return rec;
  }
  function getClientes() { return get('hf_clientes'); }
  function eliminarCliente(id) {
    set('hf_clientes', get('hf_clientes').filter(r => r.id !== id));
  }

  /* ── SOLICITANTES ── */
  function insertarSolicitante(data) {
    const list = get('hf_solicitantes');
    const rec = { id: uid(), fecha: now(), estado: 'Pendiente', ...data };
    list.push(rec);
    set('hf_solicitantes', list);
    return rec;
  }
  function getSolicitantes() { return get('hf_solicitantes'); }
  function eliminarSolicitante(id) {
    set('hf_solicitantes', get('hf_solicitantes').filter(r => r.id !== id));
  }
  function actualizarEstadoSol(id, estado) {
    const list = get('hf_solicitantes').map(r => r.id === id ? { ...r, estado } : r);
    set('hf_solicitantes', list);
  }

  /* ── ADOPCIONES ── */
  function insertarAdopcion(data) {
    const list = get('hf_adopciones');
    const rec = { id: uid(), fecha: now(), ...data };
    list.push(rec);
    set('hf_adopciones', list);
    return rec;
  }
  function getAdopciones() { return get('hf_adopciones'); }
  function eliminarAdopcion(id) {
    set('hf_adopciones', get('hf_adopciones').filter(r => r.id !== id));
  }

  return {
    init,
    loginUsuario, existeCorreo, insertarUsuario, getUsuarios,
    insertarCliente, getClientes, eliminarCliente,
    insertarSolicitante, getSolicitantes, eliminarSolicitante, actualizarEstadoSol,
    insertarAdopcion, getAdopciones, eliminarAdopcion
  };
})();
