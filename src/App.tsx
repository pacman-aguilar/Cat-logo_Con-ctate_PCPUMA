import React, { useState, useEffect } from 'react';
import { obtenerDatosPuma, guardarEventoPuma } from './api';

function App() {
  const [vistaActual, setVistaActual] = useState('publica'); 
  const [seccionAdmin, setSeccionAdmin] = useState('eventos'); 
  const [subVistaAdmin, setSubVistaAdmin] = useState('lista'); 

  const [eventos, setEventos] = useState([]);
  const [usuariosAdmin, setUsuariosAdmin] = useState([]);
  const [catalogos, setCatalogos] = useState({});
  const [cargando, setCargando] = useState(true);
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  
  // FILTROS
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipos, setFiltroTipos] = useState([]);
  const [filtroModalidades, setFiltroModalidades] = useState([]);
  const [filtroSegmentos, setFiltroSegmentos] = useState([]);
  const [filtroHabilidad, setFiltroHabilidad] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('');

  // AUTENTICACIÓN
  const [credenciales, setCredenciales] = useState({ Usuario: '', Contrasena: '' });
  const [adminAutenticado, setAdminAutenticado] = useState('');
  const [autenticando, setAutenticando] = useState(false);

  // FORMULARIO CURSOS
  const estadoInicialFormulario = {
    ID_Evento: '', Proveedor_ID: '', Titulo_Evento: '', Segmento_ID: '', Descripcion: '',
    Tipo_Evento_ID: '', Numero_Sesiones: '', Duracion_Sesion: '', Duracion_Minutos: '',
    Duracion_Horas: '', Modalidad_ID: '', Gestion: '', Competencia_ID: '',
    Habilidad_ID: '', Nivel_Taxonomico_ID: '', Objetivos: '', URL_Imagen: ''
  };
  const [formulario, setFormulario] = useState(estadoInicialFormulario);

  // FORMULARIO USUARIOS
  const estadoInicialUsuario = { ID: '', Nombre: '', Apellidos: '', Correo: '', Usuario: '', Contrasena: '' };
  const [formularioUsuario, setFormularioUsuario] = useState(estadoInicialUsuario);

  const manejarCambioFormulario = (e) => {
    const { name, value } = e.target;
    setFormulario(prev => ({ ...prev, [name]: value }));
  };

  const manejarCambioUsuario = (e) => {
    const { name, value } = e.target;
    setFormularioUsuario(prev => ({ ...prev, [name]: value }));
  };

  const manejarCambioCredenciales = (e) => {
    const { name, value } = e.target;
    setCredenciales(prev => ({ ...prev, [name]: value }));
  };

  // ==========================================
  // LÓGICA DE LOGIN
  // ==========================================
  const ejecutarLogin = async (e) => {
    e.preventDefault();
    if (!credenciales.Usuario.trim() || !credenciales.Contrasena.trim()) return alert("⚠️ Ingrese usuario y contraseña.");
    setAutenticando(true);
    try {
      const respuesta = await guardarEventoPuma({ accion: 'login', Usuario: credenciales.Usuario, Contrasena: credenciales.Contrasena });
      if (respuesta && respuesta.estatus === "exito") {
        setAdminAutenticado(respuesta.nombre);
        setCredenciales({ Usuario: '', Contrasena: '' });
        setVistaActual('admin');
        setSeccionAdmin('eventos');
        setSubVistaAdmin('lista');
      } else {
        alert(`❌ ${respuesta?.mensaje || "Error de credenciales."}`);
      }
    } catch (error) {
      alert("Hubo un problema al conectar con el servidor.");
    } finally {
      setAutenticando(false);
    }
  };

  const cerrarSesion = () => {
    setAdminAutenticado('');
    setVistaActual('publica');
  };

  // ==========================================
  // LÓGICA CRUD USUARIOS
  // ==========================================
  const cargarListaUsuarios = async () => {
    setCargando(true);
    try {
      const respuesta = await guardarEventoPuma({ accion: 'login', Usuario: '', Contrasena: '', accion: 'listar_usuarios' });
      if (respuesta && respuesta.estatus === "exito") setUsuariosAdmin(respuesta.usuarios || []);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const cambiarSeccionAdmin = (seccion) => {
    setSeccionAdmin(seccion);
    setSubVistaAdmin('lista');
    if (seccion === 'usuarios') cargarListaUsuarios();
  };

  const abrirFormNuevoUsuario = () => {
    setFormularioUsuario(estadoInicialUsuario);
    setSubVistaAdmin('formulario');
  };

  const abrirFormEdicionUsuario = (usr) => {
    setFormularioUsuario(usr);
    setSubVistaAdmin('formulario');
  };

  const ejecutarGuardadoUsuario = async () => {
    if (!formularioUsuario.Nombre.trim() || !formularioUsuario.Usuario.trim() || !formularioUsuario.Contrasena.trim()) {
      return alert("⚠️ Nombre, Usuario y Contraseña son obligatorios.");
    }
    const esEdicion = formularioUsuario.ID !== '';
    const payload = { ...formularioUsuario, accion: esEdicion ? 'editar_usuario' : 'agregar_usuario' };

    alert(`Procesando en Google Sheets... ⏳`);
    const resultado = await guardarEventoPuma(payload);
    
    if (resultado && resultado.estatus === "exito") {
      alert(`¡Éxito! Usuario ${esEdicion ? 'actualizado' : 'creado'}. 🎉`);
      setSubVistaAdmin('lista');
      cargarListaUsuarios(); 
    } else {
      alert("Error al guardar el usuario.");
    }
  };

  // ==========================================
  // LÓGICA CRUD EVENTOS FORMATIVOS
  // ==========================================
  const abrirFormularioNuevo = () => {
    setFormulario(estadoInicialFormulario);
    setSubVistaAdmin('formulario');
  };

  const abrirFormularioEdicion = (eventoData) => {
    const sanitizado = {};
    Object.keys(eventoData).forEach(k => {
      sanitizado[k] = String(eventoData[k]).toLowerCase() === "nan" ? "" : eventoData[k];
    });
    setFormulario(sanitizado);
    setSubVistaAdmin('formulario');
  };

  const ejecutarGuardado = async () => {
    if (!formulario.Titulo_Evento.trim()) return alert("⚠️ El Título del Evento es obligatorio.");
    if (!formulario.Tipo_Evento_ID) return alert("⚠️ Seleccione un Tipo de Evento.");
    if (!formulario.Modalidad_ID) return alert("⚠️ Seleccione una Modalidad.");

    const esEdicion = formulario.ID_Evento !== '';
    const payload = { ...formulario, accion: esEdicion ? 'editar' : 'agregar' };

    alert(`Guardando cambios en Google Sheets... ⏳`);
    const resultado = await guardarEventoPuma(payload);
    
    if (resultado && resultado.estatus === "exito") {
      alert(`¡Éxito total! El evento se ha registrado perfectamente en tu Excel. 🎉`);
      setSubVistaAdmin('lista');
      iniciarCarga(); 
    } else {
      alert("Hubo un error al guardar. Revisa la consola.");
    }
  };

  const confirmarEliminacion = async (evento) => {
    const confirmacion = window.confirm(`¿Seguro que deseas eliminar permanentemente: "${evento.Titulo_Evento}"?`);
    if (confirmacion) {
      alert("Eliminando... ⏳");
      const resultado = await guardarEventoPuma({ ID_Evento: evento.ID_Evento, accion: 'eliminar' });
      if (resultado && resultado.estatus === "exito") {
        alert("Evento eliminado de la base de datos. 🗑️");
        iniciarCarga();
      }
    }
  };

  // ==========================================
  // CARGA DE DATOS Y FILTROS
  // ==========================================
  const generarPDF = () => window.print();

  const iniciarCarga = async () => {
    if (vistaActual === 'admin' && seccionAdmin === 'usuarios') return; 
    setCargando(true);
    try {
      const datos = await obtenerDatosPuma();
      if (datos) {
        setEventos(datos.eventos || []);
        setCatalogos(datos.catalogos || {});
      }
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    iniciarCarga();
  }, [vistaActual]);

  const obtenerNombre = (nombreCatalogo, valor) => {
    if (!valor || String(valor).trim() === "" || String(valor).toLowerCase() === "nan") return "N/A";
    if (!catalogos[nombreCatalogo]) return valor;
    let item = catalogos[nombreCatalogo].find(elemento => String(elemento.ID) === String(valor));
    if (!item) item = catalogos[nombreCatalogo].find(elemento => String(elemento.Nombre).toLowerCase() === String(valor).toLowerCase().trim());
    return item ? item.Nombre : valor;
  };

  const manejarFiltroArreglo = (setFiltroEstado, nombreString) => {
    setFiltroEstado(prev => prev.includes(nombreString) ? prev.filter(item => item !== nombreString) : [...prev, nombreString]);
  };

  const limpiarFiltros = () => { 
    setBusqueda(''); setFiltroTipos([]); setFiltroModalidades([]); setFiltroSegmentos([]); setFiltroHabilidad(''); setFiltroNivel(''); 
  };

  const eventosFiltrados = eventos.filter(evento => {
    const textoBusqueda = busqueda.toLowerCase();
    const titulo = evento.Titulo_Evento ? String(evento.Titulo_Evento).toLowerCase() : '';
    const descripcion = evento.Descripcion ? String(evento.Descripcion).toLowerCase() : '';
    const pasaBusqueda = titulo.includes(textoBusqueda) || descripcion.includes(textoBusqueda);
    const nombreTipo = String(obtenerNombre('catalogo_tipo_evento', evento.Tipo_Evento_ID)).trim();
    const pasaTipo = filtroTipos.length === 0 || filtroTipos.includes(nombreTipo);
    const nombreModalidad = String(obtenerNombre('catalogo_modalidad', evento.Modalidad_ID)).trim();
    const pasaModalidad = filtroModalidades.length === 0 || filtroModalidades.includes(nombreModalidad);
    const nombreSegmento = String(obtenerNombre('catalogo_segmento', evento.Segmento_ID)).trim();
    const pasaSegmento = filtroSegmentos.length === 0 || filtroSegmentos.includes(nombreSegmento);
    const nombreHabilidad = String(obtenerNombre('catalogo_habilidades_digitales', evento.Habilidad_ID)).trim();
    const pasaHabilidad = filtroHabilidad === '' || nombreHabilidad === filtroHabilidad;
    const nombreNivel = String(obtenerNombre('catalogo_nivel_taxonomico', evento.Nivel_Taxonomico_ID)).trim();
    const pasaNivel = filtroNivel === '' || nombreNivel === filtroNivel;
    return pasaBusqueda && pasaTipo && pasaModalidad && pasaSegmento && pasaHabilidad && pasaNivel;
  });

  // ==========================================
  // VISTA: ACCESO LOGIN
  // ==========================================
  if (vistaActual === 'login') {
    return (
      <div className="min-h-screen bg-pumaBackground font-body flex flex-col justify-center items-center px-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-pumaPrimary p-6 text-center text-white border-b-4 border-pumaSecondary">
            <h2 className="text-xl font-bold font-heading uppercase tracking-wide">Acceso Privado</h2>
            <p className="text-xs text-blue-200 mt-1">Portal de Administración PC PUMA</p>
          </div>
          <form onSubmit={ejecutarLogin} className="p-8 space-y-5">
            <div>
              <label className="block text-xs font-bold text-pumaPrimary uppercase mb-2">Usuario Institucional</label>
              <input type="text" name="Usuario" value={credenciales.Usuario} onChange={manejarCambioCredenciales} placeholder="Ej. faguilar@unam.mx" className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
            </div>
            <div>
              <label className="block text-xs font-bold text-pumaPrimary uppercase mb-2">Contraseña</label>
              <input type="password" name="Contrasena" value={credenciales.Contrasena} onChange={manejarCambioCredenciales} placeholder="••••••••" className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
            </div>
            <button type="submit" disabled={autenticando} className="w-full bg-pumaPrimary text-white font-bold py-3 rounded-lg hover:bg-blue-900 transition shadow-md flex justify-center items-center">
              {autenticando ? "Validando..." : "Iniciar Sesión"}
            </button>
            <button type="button" onClick={() => setVistaActual('publica')} className="w-full text-center text-xs font-semibold text-pumaNeutral hover:text-pumaPrimary transition mt-2">
              ← Volver al Catálogo Público
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // VISTA: PANEL DE ADMINISTRACIÓN PRINCIPAL
  // ==========================================
  if (vistaActual === 'admin') {
    return (
      <div className="flex h-screen bg-pumaBackground font-body overflow-hidden">
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between shadow-sm z-10">
          <div>
            <div className="p-6 border-b border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 text-pumaPrimary rounded-full flex items-center justify-center font-bold text-xl">
                {adminAutenticado.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <h2 className="font-bold text-pumaPrimary leading-tight truncate" title={adminAutenticado}>{adminAutenticado}</h2>
                <p className="text-xs text-pumaSecondary font-bold">Administrador</p>
              </div>
            </div>
            <nav className="p-4 space-y-2 text-sm font-semibold text-pumaNeutral">
              <button onClick={() => cambiarSeccionAdmin('eventos')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${seccionAdmin === 'eventos' ? 'bg-pumaPrimary text-white shadow-md' : 'hover:bg-gray-100'}`}>
                <span>📅</span> Gestión de Eventos
              </button>
              <button onClick={() => cambiarSeccionAdmin('usuarios')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${seccionAdmin === 'usuarios' ? 'bg-pumaPrimary text-white shadow-md' : 'hover:bg-gray-100'}`}>
                <span>👥</span> Gestión de Usuarios
              </button>
            </nav>
          </div>
          <div className="p-4 border-t border-gray-100 text-sm font-semibold">
            <button onClick={cerrarSesion} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition">
              <span>🚪</span> Cerrar Sesión
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-10 relative">
           <div className="max-w-6xl mx-auto">
             {/* CRUD EVENTOS */}
             {seccionAdmin === 'eventos' && subVistaAdmin === 'lista' && (
               <div>
                 <div className="flex justify-between items-center mb-8">
                   <div>
                     <h1 className="text-3xl font-bold font-heading text-pumaPrimary">Gestión de Eventos</h1>
                     <p className="text-pumaNeutral mt-2">Administra, edita o elimina los eventos formativos activos en Google Sheets.</p>
                   </div>
                   <button onClick={abrirFormularioNuevo} className="px-6 py-3 bg-pumaSecondary text-pumaPrimary font-bold rounded-lg shadow-md hover:bg-yellow-500 transition flex gap-2 items-center">
                     <span>➕</span> Nuevo Evento
                   </button>
                 </div>
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                   {cargando ? (
                     <p className="p-10 text-center text-pumaPrimary font-semibold animate-pulse">Sincronizando tabla...</p>
                   ) : (
                     <table className="w-full text-left text-sm">
                       <thead className="bg-gray-50 border-b border-gray-200 text-pumaPrimary">
                         <tr>
                           <th className="p-4 font-bold">ID</th><th className="p-4 font-bold">Título</th><th className="p-4 font-bold">Tipo</th><th className="p-4 font-bold">Modalidad</th><th className="p-4 font-bold text-center">Acciones</th>
                         </tr>
                       </thead>
                       <tbody>
                         {eventos.map((evt, idx) => (
                           <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50">
                             <td className="p-4 text-gray-500">#{evt.ID_Evento}</td>
                             <td className="p-4 font-semibold text-pumaPrimary">{evt.Titulo_Evento}</td>
                             <td className="p-4 text-pumaNeutral">{obtenerNombre('catalogo_tipo_evento', evt.Tipo_Evento_ID)}</td>
                             <td className="p-4 text-pumaNeutral">{obtenerNombre('catalogo_modalidad', evt.Modalidad_ID)}</td>
                             <td className="p-4 flex justify-center gap-2">
                               <button onClick={() => abrirFormularioEdicion(evt)} className="px-3 py-1.5 bg-blue-50 text-pumaPrimary text-xs font-bold rounded border border-blue-100 hover:bg-blue-100 transition">✏️ Editar</button>
                               <button onClick={() => confirmarEliminacion(evt)} className="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-bold rounded border border-red-100 hover:bg-red-100 transition">🗑️ Eliminar</button>
                             </td>
                           </tr>
                         ))}
                       </tbody>
                     </table>
                   )}
                 </div>
               </div>
             )}

             {seccionAdmin === 'eventos' && subVistaAdmin === 'formulario' && (
               <div>
                 <div className="flex items-center gap-4 mb-8">
                   <button onClick={() => setSubVistaAdmin('lista')} className="text-pumaNeutral hover:text-pumaPrimary font-bold text-xl">←</button>
                   <div>
                     <h1 className="text-3xl font-bold font-heading text-pumaPrimary">{formulario.ID_Evento ? `Editar Evento #${formulario.ID_Evento}` : 'Registrar Nuevo Evento'}</h1>
                     <p className="text-pumaNeutral mt-1">Sincronización total con las columnas de Google Sheets.</p>
                   </div>
                 </div>

                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Título del Evento <span className="text-red-500">*</span></label>
                       <input type="text" name="Titulo_Evento" value={formulario.Titulo_Evento} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Área de Gestión</label>
                       <input type="text" name="Gestion" value={formulario.Gestion} onChange={manejarCambioFormulario} placeholder="Ej. Autogestivo / Guiado" className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Descripción <span className="text-red-500">*</span></label>
                       <textarea name="Descripcion" value={formulario.Descripcion} onChange={manejarCambioFormulario} rows="4" className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary"></textarea>
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Objetivos</label>
                       <textarea name="Objetivos" value={formulario.Objetivos} onChange={manejarCambioFormulario} rows="4" className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary"></textarea>
                     </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Nº Sesiones</label>
                       <input type="number" name="Numero_Sesiones" value={formulario.Numero_Sesiones} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Duración Sesión (Hrs)</label>
                       <input type="number" name="Duracion_Sesion" value={formulario.Duracion_Sesion} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Total Minutos</label>
                       <input type="number" name="Duracion_Minutos" value={formulario.Duracion_Minutos} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Total Horas <span className="text-red-500">*</span></label>
                       <input type="number" name="Duracion_Horas" value={formulario.Duracion_Horas} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                   </div>

                   <div className="pt-6 border-t border-gray-100">
                     <h3 className="font-bold text-pumaPrimary mb-6 text-lg">Catálogos y Clasificación</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       <div>
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Proveedor / Institución</label>
                         <select name="Proveedor_ID" value={formulario.Proveedor_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_proveedores?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Tipo de Evento <span className="text-red-500">*</span></label>
                         <select name="Tipo_Evento_ID" value={formulario.Tipo_Evento_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_tipo_evento?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Modalidad <span className="text-red-500">*</span></label>
                         <select name="Modalidad_ID" value={formulario.Modalidad_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_modalidad?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Segmento Dirigido</label>
                         <select name="Segmento_ID" value={formulario.Segmento_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_segmento?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Habilidad Digital</label>
                         <select name="Habilidad_ID" value={formulario.Habilidad_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_habilidades_digitales?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Nivel Taxonómico</label>
                         <select name="Nivel_Taxonomico_ID" value={formulario.Nivel_Taxonomico_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_nivel_taxonomico?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div className="md:col-span-3">
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">Competencia Marco</label>
                         <select name="Competencia_ID" value={formulario.Competencia_ID} onChange={manejarCambioFormulario} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-pumaPrimary">
                           <option value="">Seleccione...</option>
                           {catalogos.catalogo_competencias?.map(item => <option key={item.ID} value={item.Nombre}>{item.Nombre}</option>)}
                         </select>
                       </div>
                       <div className="md:col-span-3">
                         <label className="block text-sm font-bold text-pumaPrimary mb-2">URL de la Imagen Promocional (Google Drive / Enlace Directo)</label>
                         <input type="url" name="URL_Imagen" value={formulario.URL_Imagen} onChange={manejarCambioFormulario} placeholder="https://drive.google.com/..." className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                       </div>
                     </div>
                   </div>
                 </div>
                 <div className="mt-10 flex justify-end gap-4">
                    <button onClick={() => setSubVistaAdmin('lista')} className="px-6 py-3 border border-gray-300 text-pumaNeutral font-bold rounded-lg hover:bg-gray-50 transition">Cancelar</button>
                    <button onClick={ejecutarGuardado} className="px-6 py-3 bg-pumaPrimary text-white font-bold rounded-lg hover:bg-blue-900 shadow-md transition">
                      {formulario.ID_Evento ? 'Actualizar Evento' : 'Guardar Evento'}
                    </button>
                 </div>
               </div>
             )}

             {/* CRUD USUARIOS */}
             {seccionAdmin === 'usuarios' && subVistaAdmin === 'lista' && (
               <div>
                 <div className="flex justify-between items-center mb-8">
                   <div>
                     <h1 className="text-3xl font-bold font-heading text-pumaPrimary">Gestión de Usuarios</h1>
                     <p className="text-pumaNeutral mt-2">Administra los accesos al panel corporativo de la UNAM.</p>
                   </div>
                   <button onClick={abrirFormNuevoUsuario} className="px-6 py-3 bg-pumaSecondary text-pumaPrimary font-bold rounded-lg shadow-md hover:bg-yellow-500 transition flex gap-2 items-center">
                     <span>➕</span> Nuevo Usuario
                   </button>
                 </div>
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                   {cargando ? (
                     <p className="p-10 text-center text-pumaPrimary font-semibold animate-pulse">Sincronizando tabla de usuarios...</p>
                   ) : (
                     <table className="w-full text-left text-sm">
                       <thead className="bg-gray-50 border-b border-gray-200 text-pumaPrimary">
                         <tr>
                           <th className="p-4 font-bold">ID</th><th className="p-4 font-bold">Nombre Completo</th><th className="p-4 font-bold">Usuario</th><th className="p-4 font-bold">Correo</th><th className="p-4 font-bold text-center">Acción</th>
                         </tr>
                       </thead>
                       <tbody>
                         {usuariosAdmin.map((usr, idx) => (
                           <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50 transition">
                             <td className="p-4 text-gray-500">#{usr.ID}</td>
                             <td className="p-4 font-semibold text-pumaPrimary">{usr.Nombre} {usr.Apellidos}</td>
                             <td className="p-4 text-pumaNeutral font-mono bg-gray-50 rounded px-2">{usr.Usuario}</td>
                             <td className="p-4 text-pumaNeutral">{usr.Correo}</td>
                             <td className="p-4 flex justify-center">
                               <button onClick={() => abrirFormEdicionUsuario(usr)} className="px-3 py-1.5 bg-blue-50 text-pumaPrimary text-xs font-bold rounded border border-blue-100 hover:bg-blue-100 transition">✏️ Editar</button>
                             </td>
                           </tr>
                         ))}
                       </tbody>
                     </table>
                   )}
                 </div>
               </div>
             )}

             {seccionAdmin === 'usuarios' && subVistaAdmin === 'formulario' && (
               <div>
                 <div className="flex items-center gap-4 mb-8">
                   <button onClick={() => setSubVistaAdmin('lista')} className="text-pumaNeutral hover:text-pumaPrimary font-bold text-xl">←</button>
                   <div>
                     <h1 className="text-3xl font-bold font-heading text-pumaPrimary">{formularioUsuario.ID ? `Editar Usuario #${formularioUsuario.ID}` : 'Registrar Administrador'}</h1>
                   </div>
                 </div>
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Nombre(s) <span className="text-red-500">*</span></label>
                       <input type="text" name="Nombre" value={formularioUsuario.Nombre} onChange={manejarCambioUsuario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Apellidos</label>
                       <input type="text" name="Apellidos" value={formularioUsuario.Apellidos} onChange={manejarCambioUsuario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Correo Electrónico</label>
                       <input type="email" name="Correo" value={formularioUsuario.Correo} onChange={manejarCambioUsuario} placeholder="ejemplo@unam.mx" className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Usuario de Acceso <span className="text-red-500">*</span></label>
                       <input type="text" name="Usuario" value={formularioUsuario.Usuario} onChange={manejarCambioUsuario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary font-mono" />
                     </div>
                     <div className="md:col-span-2">
                       <label className="block text-sm font-bold text-pumaPrimary mb-2">Contraseña <span className="text-red-500">*</span></label>
                       <input type="text" name="Contrasena" value={formularioUsuario.Contrasena} onChange={manejarCambioUsuario} className="w-full border border-gray-300 rounded-lg p-3 text-sm outline-none focus:border-pumaPrimary" />
                     </div>
                   </div>
                 </div>
                 <div className="mt-10 flex justify-end gap-4">
                    <button onClick={() => setSubVistaAdmin('lista')} className="px-6 py-3 border border-gray-300 text-pumaNeutral font-bold rounded-lg hover:bg-gray-50 transition">Cancelar</button>
                    <button onClick={ejecutarGuardadoUsuario} className="px-6 py-3 bg-pumaPrimary text-white font-bold rounded-lg hover:bg-blue-900 shadow-md transition">Guardar Usuario</button>
                 </div>
               </div>
             )}

           </div>
        </main>
      </div>
    );
  }

  // ==========================================
  // VISTA: EL CATÁLOGO PÚBLICO
  // ==========================================
  return (
    <div className="min-h-screen bg-pumaBackground font-body flex flex-col justify-between relative">
      <div>
        <header className="bg-white shadow-sm py-4 px-8 flex items-center justify-between sticky top-0 z-40 print:hidden">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold font-heading text-pumaPrimary tracking-tight">PC PUMA</h1>
            <nav className="hidden md:flex gap-6 font-semibold text-sm">
              <button className="border-b-2 border-pumaPrimary text-pumaPrimary pb-1">Catálogo de Cursos</button>
              <button onClick={() => setVistaActual('login')} className="text-gray-500 hover:text-pumaPrimary transition">Acceso Administrador</button>
            </nav>
          </div>
        </header>

        {/* HERO BANNER CON LOGO INSTITUCIONAL MAXIMIZADO */}
        <section className="bg-pumaPrimary text-white py-16 px-8 mx-4 my-6 rounded-3xl flex flex-col md:flex-row items-center justify-between shadow-lg print:hidden relative overflow-hidden">
          <div className="md:w-1/2 relative z-10">
            <span className="bg-pumaSecondary text-pumaPrimary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">Formación Continua</span>
            <h2 className="text-4xl md:text-5xl font-bold font-heading mt-6 leading-tight">Encuentra tu próximo <br/> evento formativo</h2>
          </div>
          <div className="hidden md:flex md:w-1/2 justify-end relative z-10">
            <img src="/logo-pcpuma.png" alt="Conéctate con PC PUMA" className="w-80 md:w-96 lg:w-[32rem] object-contain drop-shadow-lg opacity-90 hover:opacity-100 transition-opacity" />
          </div>
        </section>

        <main className="px-8 mx-4 my-8 flex flex-col md:flex-row gap-8 print:hidden">
          {/* BARRA LATERAL FILTROS */}
          <aside className="w-full md:w-1/4 h-max">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-pumaPrimary font-heading">Filtros</h3>
                {(filtroTipos.length > 0 || filtroModalidades.length > 0 || filtroSegmentos.length > 0 || filtroHabilidad !== '' || filtroNivel !== '' || busqueda !== '') && 
                  <button onClick={limpiarFiltros} className="text-sm text-pumaTertiary hover:underline font-semibold">Limpiar todo</button>}
              </div>
              
              <input type="text" placeholder="Buscar por palabra clave..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="w-full bg-gray-100 rounded-lg py-2 px-4 text-sm mb-6 outline-none focus:ring-2 focus:ring-pumaPrimary transition-all" />
              
              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">Tipo de evento</h4>
                <div className="space-y-2 text-sm text-pumaNeutral max-h-48 overflow-y-auto">
                  {catalogos.catalogo_tipo_evento?.map(tipo => (
                    <label key={tipo.ID} className="flex items-center gap-2 cursor-pointer hover:text-pumaPrimary">
                      <input type="checkbox" className="accent-pumaPrimary w-4 h-4 cursor-pointer" checked={filtroTipos.includes(tipo.Nombre)} onChange={() => manejarFiltroArreglo(setFiltroTipos, tipo.Nombre)} /> {tipo.Nombre}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">Modalidad</h4>
                <div className="space-y-2 text-sm text-pumaNeutral max-h-48 overflow-y-auto">
                  {catalogos.catalogo_modalidad?.map(mod => (
                    <label key={mod.ID} className="flex items-center gap-2 cursor-pointer hover:text-pumaPrimary">
                      <input type="checkbox" className="accent-pumaPrimary w-4 h-4 cursor-pointer" checked={filtroModalidades.includes(mod.Nombre)} onChange={() => manejarFiltroArreglo(setFiltroModalidades, mod.Nombre)} /> {mod.Nombre}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">Segmento Dirigido</h4>
                <div className="space-y-2 text-sm text-pumaNeutral max-h-48 overflow-y-auto">
                  {catalogos.catalogo_segmento?.map(seg => (
                    <label key={seg.ID} className="flex items-center gap-2 cursor-pointer hover:text-pumaPrimary">
                      <input type="checkbox" className="accent-pumaPrimary w-4 h-4 cursor-pointer" checked={filtroSegmentos.includes(seg.Nombre)} onChange={() => manejarFiltroArreglo(setFiltroSegmentos, seg.Nombre)} /> {seg.Nombre}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">Habilidad Digital</h4>
                <select value={filtroHabilidad} onChange={(e) => setFiltroHabilidad(e.target.value)} className="w-full bg-gray-50 border border-gray-200 text-pumaNeutral text-sm rounded-lg focus:ring-pumaPrimary focus:border-pumaPrimary block p-2.5 outline-none cursor-pointer">
                  <option value="">Todas las habilidades</option>
                  {catalogos.catalogo_habilidades_digitales?.map(hab => <option key={hab.ID} value={hab.Nombre}>{hab.Nombre}</option>)}
                </select>
              </div>

              <div className="mb-2">
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">Nivel Taxonómico</h4>
                <select value={filtroNivel} onChange={(e) => setFiltroNivel(e.target.value)} className="w-full bg-gray-50 border border-gray-200 text-pumaNeutral text-sm rounded-lg focus:ring-pumaPrimary focus:border-pumaPrimary block p-2.5 outline-none cursor-pointer">
                  <option value="">Todos los niveles</option>
                  {catalogos.catalogo_nivel_taxonomico?.map(niv => <option key={niv.ID} value={niv.Nombre}>{niv.Nombre}</option>)}
                </select>
              </div>
            </div>
          </aside>

          {/* CUADRÍCULA DE TARJETAS FLUIDA */}
          <section className="w-full md:w-3/4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cargando ? (
                <div className="col-span-2 text-center py-12"><p className="text-pumaPrimary font-semibold text-lg animate-pulse">Sincronizando con Google Sheets... ⏳</p></div>
              ) : eventosFiltrados.length === 0 ? (
                <div className="col-span-2 text-center py-12 text-gray-500 bg-white rounded-2xl border border-dashed border-gray-300"><p className="text-lg">No se encontraron eventos formativos.</p></div>
              ) : (
                eventosFiltrados.map((evento, index) => (
                  <div key={index} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition flex flex-col justify-between group">
                    {evento.URL_Imagen && String(evento.URL_Imagen).toLowerCase() !== "nan" ? (
                      <img src={evento.URL_Imagen} alt={evento.Titulo_Evento} className="w-full h-40 object-cover border-b border-gray-100" />
                    ) : (
                      <div className="w-full h-12 bg-pumaPrimary/5 border-b border-gray-100"></div>
                    )}
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="bg-pumaPrimary text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">{obtenerNombre('catalogo_tipo_evento', evento.Tipo_Evento_ID)}</span>
                        <span className="bg-blue-50 text-pumaTertiary text-[10px] font-bold px-2 py-1 rounded border border-blue-100">{obtenerNombre('catalogo_modalidad', evento.Modalidad_ID)}</span>
                        <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-1 rounded border border-gray-200">{obtenerNombre('catalogo_segmento', evento.Segmento_ID)}</span>
                      </div>
                      <h3 className="text-lg font-bold text-pumaPrimary font-heading mb-2 leading-tight group-hover:text-pumaTertiary transition-colors">{evento.Titulo_Evento}</h3>
                      <p className="text-sm text-pumaNeutral mb-4 line-clamp-3">{evento.Descripcion}</p>
                      
                      <div className="mt-auto flex justify-between items-center text-xs text-gray-500 pt-4 border-t border-gray-50">
                         <span className="flex items-center gap-1">⏱ {evento.Duracion_Horas && String(evento.Duracion_Horas).toLowerCase() !== "nan" ? `${evento.Duracion_Horas} hrs` : 'N/A'}</span>
                         <span className="flex items-center gap-1">🎯 {obtenerNombre('catalogo_nivel_taxonomico', evento.Nivel_Taxonomico_ID)}</span>
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-0">
                      <button onClick={() => setEventoSeleccionado(evento)} className="w-full bg-gray-50 text-pumaPrimary font-bold py-2.5 rounded-lg hover:bg-pumaPrimary hover:text-white border border-gray-200 transition">Ver Ficha Completa</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      </div>

      {/* FOOTER CORPORATIVO */}
      <footer className="bg-pumaPrimary text-white py-10 mt-12 border-t-4 border-pumaSecondary text-center print:hidden">
        <div className="max-w-6xl mx-auto px-4 space-y-2">
          <p className="font-heading font-bold text-lg tracking-wide text-white uppercase">Coordinación de Proyectos Tecnológicos y de Innovación</p>
          <p className="font-body text-blue-200 text-sm font-semibold">Departamento de Transformación Digital</p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <span className="bg-pumaSecondary text-pumaPrimary text-xs font-bold px-4 py-1.5 rounded-full shadow-sm">Conéctate con PC PUMA</span>
            <span className="text-xs text-blue-300">© {new Date().getFullYear()} Universidad Nacional Autónoma de México</span>
          </div>
        </div>
      </footer>

      {/* ========================================== */}
      {/* POP-UP CON SCROLL REPARADO PARA LECTURA LARGAS */}
      {/* ========================================== */}
      {eventoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pumaPrimary/60 backdrop-blur-sm p-4 print:absolute print:inset-0 print:bg-white print:p-0 print:block">
          
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col relative print:shadow-none print:max-h-none print:h-auto print:block">
            
            <button onClick={() => setEventoSeleccionado(null)} className="absolute top-4 right-4 bg-black/20 text-white hover:bg-black/40 rounded-full w-8 h-8 flex items-center justify-center font-bold z-10 print:hidden transition">✕</button>

            {/* ENCABEZADO FIJO (No hace scroll) */}
            <div className="bg-pumaPrimary text-white p-8 relative border-b-4 border-pumaSecondary flex-shrink-0 print:bg-pumaPrimary print:text-white">
              <div className="flex gap-2 mb-4 print:hidden">
                <span className="bg-pumaSecondary text-pumaPrimary text-xs font-bold px-3 py-1 rounded shadow-sm">{obtenerNombre('catalogo_tipo_evento', eventoSeleccionado.Tipo_Evento_ID)}</span>
                <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded backdrop-blur-md">{obtenerNombre('catalogo_modalidad', eventoSeleccionado.Modalidad_ID)}</span>
              </div>
              <h2 className="text-3xl font-bold font-heading mb-2">{eventoSeleccionado.Titulo_Evento}</h2>
              <p className="text-blue-200 text-sm font-medium">Dirigido a: <span className="text-white bg-white/10 px-2 py-0.5 rounded">{obtenerNombre('catalogo_segmento', eventoSeleccionado.Segmento_ID)}</span></p>
            </div>

            {/* CUERPO DEL POP-UP (Activador del Scrollbar) */}
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col md:flex-row w-full print:overflow-visible print:flex-row">
              
              <div className="p-8 md:w-2/3 border-b md:border-b-0 md:border-r border-gray-100 print:w-2/3 print:border-r">
                <h3 className="text-md font-bold text-pumaPrimary font-heading mb-3 border-b pb-1 uppercase">Descripción del Evento</h3>
                <p className="text-pumaNeutral leading-relaxed mb-6 text-sm text-justify">{eventoSeleccionado.Descripcion}</p>
                
                {eventoSeleccionado.Objetivos && String(eventoSeleccionado.Objetivos).toLowerCase() !== "nan" && String(eventoSeleccionado.Objetivos).trim() !== "" && (
                  <>
                    <h3 className="text-md font-bold text-pumaPrimary font-heading mb-3 border-b pb-1 uppercase">Objetivos de Aprendizaje</h3>
                    <p className="text-pumaNeutral leading-relaxed text-sm whitespace-pre-line text-justify">{eventoSeleccionado.Objetivos}</p>
                  </>
                )}
              </div>

              <div className="p-8 md:w-1/3 bg-gray-50 flex flex-col justify-between print:w-1/3 print:bg-white h-max md:min-h-full">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Ficha Técnica</h4>
                  <div className="grid grid-cols-1 gap-3 text-xs">
                    <div><p className="text-gray-400 font-medium">Sede / Proveedor</p><p className="text-pumaPrimary font-bold">{obtenerNombre('catalogo_proveedores', eventoSeleccionado.Proveedor_ID)}</p></div>
                    <div><p className="text-gray-400 font-medium">Esquema de Gestión</p><p className="text-pumaPrimary font-bold">{eventoSeleccionado.Gestion && String(eventoSeleccionado.Gestion).toLowerCase() !== "nan" ? eventoSeleccionado.Gestion : 'N/A'}</p></div>
                    <div><p className="text-gray-400 font-medium">Duración Total</p><p className="text-pumaPrimary font-bold">{eventoSeleccionado.Duracion_Horas && String(eventoSeleccionado.Duracion_Horas).toLowerCase() !== "nan" ? `${eventoSeleccionado.Duracion_Horas} Horas` : 'N/A'}</p></div>
                    <div><p className="text-gray-400 font-medium">Estructura</p><p className="text-pumaPrimary font-bold">{eventoSeleccionado.Numero_Sesiones && String(eventoSeleccionado.Numero_Sesiones).toLowerCase() !== "nan" ? `${eventoSeleccionado.Numero_Sesiones} Sesiones` : 'N/A'}</p></div>
                    <div><p className="text-gray-400 font-medium">Competencia Digital</p><p className="text-pumaPrimary font-bold">{obtenerNombre('catalogo_competencias', eventoSeleccionado.Competencia_ID)}</p></div>
                    <div><p className="text-gray-400 font-medium">Habilidad Principal</p><p className="text-pumaPrimary font-bold">{obtenerNombre('catalogo_habilidades_digitales', eventoSeleccionado.Habilidad_ID)}</p></div>
                    <div><p className="text-gray-400 font-medium">Nivel Taxonómico</p><p className="text-pumaPrimary font-bold">{obtenerNombre('catalogo_nivel_taxonomico', eventoSeleccionado.Nivel_Taxonomico_ID)}</p></div>
                  </div>
                </div>

                <div className="mt-8 space-y-2 print:hidden">
                  <a href={`mailto:faguilar@unam.mx?subject=Consulta sobre el evento: ${eventoSeleccionado.Titulo_Evento}&body=Hola, me interesa consultar más información sobre el evento formativo: ${eventoSeleccionado.Titulo_Evento}.`} className="w-full bg-pumaTertiary text-white font-bold py-3 rounded-lg hover:bg-blue-600 transition shadow-md text-center block text-sm">✉️ Inscribirse / Consultar</a>
                  <button onClick={generarPDF} className="w-full border border-pumaPrimary text-pumaPrimary font-semibold py-2.5 rounded-lg hover:bg-blue-50 transition text-sm">🖨️ Descargar Ficha Técnica</button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;