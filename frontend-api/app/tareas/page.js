"use client";
import { useEffect, useState } from "react";
import {
  getTareas,
  crearTarea,
  eliminarTarea,
  cambiarEstadoTarea,
} from "../../lib/api";
import { getProyectos } from "../../lib/api";
import { getCategorias } from "../../lib/api";
import { getUsuarios } from "../../lib/api";

export default function TareasPage() {
  const [tareas, setTareas] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [busqueda, setBusqueda] = useState('')

  // Campos del formulario
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [estado, setEstado] = useState("pendiente");
  const [prioridad, setPrioridad] = useState("media");
  const [fechaLimite, setFechaLimite] = useState("");
  const [proyectoId, setProyectoId] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [asignadoA, setAsignadoA] = useState("");

  // Carga inicial — trae todos los datos necesarios
  useEffect(() => {
    cargarTodo();
  }, []);

  const cargarTodo = async () => {
    try {
      setCargando(true);
      // Carga en paralelo — más rápido que hacerlo uno por uno
      const [t, p, c, u] = await Promise.all([
        getTareas(),
        getProyectos(),
        getCategorias(),
        getUsuarios(),
      ]);
      setTareas(t);
      setProyectos(p);
      setCategorias(c);
      setUsuarios(u);
    } catch (err) {
      setError("Error conectando con el servidor");
    } finally {
      setCargando(false);
    }
  };

  const handleCrear = async () => {
    if (!titulo.trim() || !proyectoId) {
      setError("Título y proyecto son obligatorios");
      return;
    }
    try {
      setError(null);
      await crearTarea({
        titulo,
        descripcion,
        estado,
        prioridad,
        fecha_limite: fechaLimite || null,
        proyecto: proyectoId,
        categoria: categoriaId || null,
        asignado_a: asignadoA || null,
      });
      // Limpiar formulario
      setTitulo("");
      setDescripcion("");
      setEstado("pendiente");
      setPrioridad("media");
      setFechaLimite("");
      setProyectoId("");
      setCategoriaId("");
      setAsignadoA("");
      setMostrarForm(false);
      cargarTodo();
    } catch (err) {
      setError("Error al crear la tarea");
    }
  };

  // Eliminar tarea de forma fisicia
  /*const handleEliminar = async (id, titulo) => {
    if (!confirm(`¿Eliminar la tarea "${titulo}"?`)) return;
    try {
      await eliminarTarea(id);
      cargarTodo();
    } catch (err) {
      setError("Error al eliminar");
    }
  };*/

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      await cambiarEstadoTarea(id, nuevoEstado);
      cargarTodo();
    } catch (err) {
      setError("Error al cambiar estado");
    }
  };

  // Solo muestra miembros del proyecto seleccionado
  const usuariosDelProyecto = proyectoId
    ? (() => {
      const proyecto = proyectos.find((p) => p.id === parseInt(proyectoId));
      if (!proyecto || !proyecto.miembros_detalle) return [];
      return proyecto.miembros_detalle.map((m) => ({
        id: m.usuario,
        nombre: m.usuario_nombre,
      }));
    })()
    : [];

  // Filtrar tareas por estado en el frontend
  const tareasFiltradas = tareas
    .filter(t => filtroEstado ? t.estado === filtroEstado : true)
    .filter(t => busqueda.trim()
      ? t.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      t.descripcion?.toLowerCase().includes(busqueda.toLowerCase()) ||
      t.proyecto_nombre?.toLowerCase().includes(busqueda.toLowerCase())
      : true
    )

  // Colores según prioridad
  const colorPrioridad = {
    baja: "bg-gray-100 text-gray-600",
    media: "bg-blue-100 text-blue-600",
    alta: "bg-orange-100 text-orange-600",
    urgente: "bg-red-100 text-red-600",
  };

  // Colores según estado
  const colorEstado = {
    pendiente: "bg-yellow-100 text-yellow-700",
    en_progreso: "bg-blue-100 text-blue-700",
    completada: "bg-green-100 text-green-700",
    cancelada: "bg-gray-100 text-gray-500",
  };

  return (
    <main className="max-w-4xl mx-auto mt-10 p-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">✅ Tareas</h1>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {mostrarForm ? "Cancelar" : "+ Nueva Tarea"}
        </button>
      </div>

      {/* Formulario */}
      {mostrarForm && (
        <div className="bg-white rounded-lg shadow p-5 mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">Nueva Tarea</h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Título de la tarea"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800"
            />

            <textarea
              placeholder="Descripción (opcional)"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800 h-20 resize-none"
            />

            {/* Fila de selects */}
            <div className="grid grid-cols-2 gap-3">
              {/* Proyecto — obligatorio */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Proyecto *
                </label>
                <select
                  onChange={e => {
                    setProyectoId(e.target.value)
                    setAsignadoA('') // limpia el asignado al cambiar proyecto
                  }}
                  className="border rounded px-3 py-2 w-full text-gray-800"
                >
                  <option value="">Selecciona proyecto</option>
                  {proyectos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Categoría — opcional */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Categoría
                </label>
                <select
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value)}
                  className="border rounded px-3 py-2 w-full text-gray-800"
                >
                  <option value="">Sin categoría</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Estado */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Estado
                </label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  className="border rounded px-3 py-2 w-full text-gray-800"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_progreso">En Progreso</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>

              {/* Prioridad */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Prioridad
                </label>
                <select
                  value={prioridad}
                  onChange={(e) => setPrioridad(e.target.value)}
                  className="border rounded px-3 py-2 w-full text-gray-800"
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>

              {/* Asignado a — solo miembros del proyecto */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Asignar a
                </label>
                <select
                  value={asignadoA}
                  onChange={e => setAsignadoA(e.target.value)}
                  className="border rounded px-3 py-2 w-full text-gray-800"
                  disabled={!proyectoId}
                >
                  <option value="">
                    {proyectoId ? 'Sin asignar' : 'Primero selecciona un proyecto'}
                  </option>
                  {usuariosDelProyecto.map(u => (
                    <option key={u.id} value={u.id}>{u.nombre}</option>
                  ))}
                </select>
                {/* Aviso si el proyecto no tiene miembros */}
                {proyectoId && usuariosDelProyecto.length === 0 && (
                  <p className="text-yellow-600 text-xs mt-1">
                    ⚠️ Este proyecto no tiene miembros. Agrégalos primero en Proyectos.
                  </p>
                )}
              </div>

              {/* Fecha límite */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Fecha límite
                </label>
                <input
                  type="date"
                  value={fechaLimite}
                  onChange={(e) => setFechaLimite(e.target.value)}
                  className="border rounded px-3 py-2 w-full text-gray-800"
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              onClick={handleCrear}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
            >
              Crear Tarea
            </button>
          </div>
        </div>
      )}

      {/* Barra de búsqueda */}
      {!mostrarForm && (
        <div className="relative mb-3">
          <input
            type="text"
            placeholder="🔍 Buscar por título, descripción o proyecto..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="border rounded-lg px-4 py-2 w-full text-gray-800
        focus:outline-none focus:border-blue-400"
          />
          {busqueda && (
            <button
              onClick={() => setBusqueda('')}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Filtros */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <span className="text-sm text-gray-500 self-center">Filtrar:</span>
        {["", "pendiente", "en_progreso", "completada", "cancelada"].map(
          (e) => (
            <button
              key={e}
              onClick={() => setFiltroEstado(e)}
              className={`text-sm px-3 py-1 rounded-full border transition
              ${filtroEstado === e
                  ? "bg-blue-600 text-white border-blue-600"
                  : "text-gray-600 border-gray-300 hover:border-blue-400"
                }`}
            >
              {e === "" ? "Todas" : e.replace("_", " ")}
            </button>
          ),
        )}
      </div>

      {/* Estados */}
      {cargando && <p className="text-gray-500 text-center">Cargando...</p>}
      {!mostrarForm && error && (
        <p className="text-red-500 text-center">{error}</p>
      )}

      {/* Lista de tareas */}
      <div className="space-y-3">
        {tareasFiltradas.map((tarea) => (
          <div key={tarea.id} className="bg-white rounded-lg shadow p-4">
            {/* Fila superior */}
            <div className="flex justify-between items-start mb-2">
              <h2 className="font-semibold text-gray-800">{tarea.titulo}</h2>
              <div className="flex gap-2">
                {/* Badge prioridad */}
                <span
                  className={`text-xs px-2 py-1 rounded-full ${colorPrioridad[tarea.prioridad]}`}
                >
                  {tarea.prioridad}
                </span>
                {/* Badge estado */}
                <span
                  className={`text-xs px-2 py-1 rounded-full ${colorEstado[tarea.estado]}`}
                >
                  {tarea.estado.replace("_", " ")}
                </span>
              </div>
            </div>

            {/* Descripción */}
            {tarea.descripcion && (
              <p className="text-sm text-gray-500 mb-2">{tarea.descripcion}</p>
            )}

            {/* Info */}
            <div className="flex gap-3 text-xs text-gray-400 mb-3 flex-wrap">
              <span>📁 {tarea.proyecto_nombre}</span>
              {tarea.categoria_nombre && (
                <span>🏷️ {tarea.categoria_nombre}</span>
              )}
              {tarea.asignado_nombre && <span>👤 {tarea.asignado_nombre}</span>}
              {tarea.fecha_limite && <span>📅 {tarea.fecha_limite}</span>}
            </div>

            {/* Acciones */}
            <div className="flex gap-2 flex-wrap">
              {/* Iniciar */}
              {tarea.estado === 'pendiente' && (
                <button
                  onClick={() => handleCambiarEstado(tarea.id, 'en_progreso')}
                  className="text-xs bg-blue-50 text-blue-600 border border-blue-300
        px-3 py-1 rounded hover:bg-blue-100"
                >
                  ▶ Iniciar
                </button>
              )}

              {/* Completar */}
              {(tarea.estado === 'pendiente' || tarea.estado === 'en_progreso') && (
                <button
                  onClick={() => handleCambiarEstado(tarea.id, 'completada')}
                  className="text-xs bg-green-50 text-green-600 border border-green-300
        px-3 py-1 rounded hover:bg-green-100"
                >
                  ✅ Completar
                </button>
              )}

              {/* Cancelar — en vez de eliminar */}
              {tarea.estado !== 'cancelada' && tarea.estado !== 'completada' && (
                <button
                  onClick={() => {
                    if (confirm(`¿Cancelar la tarea "${tarea.titulo}"?`))
                      handleCambiarEstado(tarea.id, 'cancelada')
                  }}
                  className="text-xs bg-red-50 text-red-500 border border-red-300
        px-3 py-1 rounded hover:bg-red-100 ml-auto"
                >
                  🚫 Cancelar
                </button>
              )}

              {/* Mensaje si ya está completada o cancelada */}
              {(tarea.estado === 'completada' || tarea.estado === 'cancelada') && (
                <span className="text-xs text-gray-400 ml-auto italic">
                  {tarea.estado === 'completada' ? '✅ Tarea finalizada' : '🚫 Tarea cancelada'}
                </span>
              )}
            </div>
          </div>
        ))}

        {!cargando && tareasFiltradas.length === 0 && (
          <p className="text-center text-gray-400 mt-4">
            {busqueda
              ? `No se encontraron tareas con "${busqueda}"`
              : `No hay tareas ${filtroEstado
                ? `con estado "${filtroEstado}"`
                : 'aún'}.`
            }
          </p>
        )}
      </div>
    </main>
  );
}
