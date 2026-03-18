"use client";
import { useEffect, useState } from "react";
import {
  getProyectos,
  crearProyecto,
  agregarMiembro,
  finalizarProyecto,
} from "../../lib/api";
import { getUsuarios } from "../../lib/api";

export default function ProyectosPage() {
  const [proyectos, setProyectos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);

  // Campos formulario nuevo proyecto
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [miembroInicial, setMiembroInicial] = useState("");
  const [rolInicial, setRolInicial] = useState("admin");

  // Control modal agregar miembro
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState(null);
  const [nuevoMiembro, setNuevoMiembro] = useState("");
  const [nuevoRol, setNuevoRol] = useState("miembro");
  const [mensajeExito, setMensajeExito] = useState("");

  //busqueda
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    cargarTodo();
  }, []);

  const cargarTodo = async () => {
    try {
      setCargando(true);
      const [p, u] = await Promise.all([getProyectos(), getUsuarios()]);
      setProyectos(p);
      setUsuarios(u);
    } catch (err) {
      setError("Error conectando con el servidor");
    } finally {
      setCargando(false);
    }
  };

  const handleCrear = async () => {
    if (!nombre.trim() || !fechaInicio) {
      setError('Nombre y fecha de inicio son obligatorios')
      return
    }
    if (!miembroInicial) {
      setError('Debes asignar al menos un miembro al proyecto')
      return
    }
    try {
      setError(null)
      const proyecto = await crearProyecto({
        nombre, descripcion, fecha_inicio: fechaInicio
      })
      // ⚠️ Django devuelve error si el nombre ya existe
      if (proyecto.nombre && proyecto.nombre[0].includes('already exists')) {
        setError('Ya existe un proyecto con ese nombre')
        return
      }
      await agregarMiembro(proyecto.id, miembroInicial, rolInicial)
      setNombre('')
      setDescripcion('')
      setFechaInicio('')
      setMiembroInicial('')
      setRolInicial('admin')
      setMostrarForm(false)
      cargarTodo()
    } catch (err) {
      setError('Error al crear el proyecto')
    }
  }

  const handleAgregarMiembro = async () => {
    if (!nuevoMiembro) {
      setError("Selecciona un usuario");
      return;
    }
    try {
      setError(null);
      const res = await agregarMiembro(
        proyectoSeleccionado.id,
        nuevoMiembro,
        nuevoRol,
      );
      // Si Django devuelve error (usuario ya existe)
      if (res.error) {
        setError(res.error);
        return;
      }
      setMensajeExito(res.mensaje);
      setNuevoMiembro("");
      setNuevoRol("miembro");
      setTimeout(() => {
        setMensajeExito("");
        setProyectoSeleccionado(null);
        cargarTodo();
      }, 1500);
    } catch (err) {
      setError("Error al agregar miembro");
    }
  };

  const handleFinalizar = async (proyecto) => {
    if (
      !confirm(
        `¿Finalizar "${proyecto.nombre}"?\n\nEsto liberará a todos sus miembros.`,
      )
    )
      return;
    try {
      setError(null);
      const res = await finalizarProyecto(proyecto.id);
      if (res.error) {
        setError(res.error);
        return;
      }
      setMensajeExito(res.mensaje);
      setTimeout(() => {
        setMensajeExito("");
        cargarTodo();
      }, 2000);
    } catch (err) {
      setError("Error al finalizar el proyecto");
    }
  };

  // Filtra proyectos según búsqueda
  const proyectosFiltrados = busqueda.trim()
    ? proyectos.filter(p =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
    )
    : proyectos

  // Filtra usuarios que YA son miembros del proyecto seleccionado
  const usuariosDisponibles = proyectoSeleccionado
    ? usuarios.filter(u =>
      !proyectoSeleccionado.miembros_detalle?.some(m => m.usuario === u.id)
    )
    : usuarios

  return (
    <main className="max-w-3xl mx-auto mt-10 p-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">📁 Proyectos</h1>
        <button
          onClick={() => {
            setMostrarForm(!mostrarForm);
            setError(null);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {mostrarForm ? "Cancelar" : "+ Nuevo Proyecto"}
        </button>
      </div>

      {/* Barra de búsqueda */}
      {!mostrarForm && (
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="🔍 Buscar proyecto por nombre o descripción..."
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

      {/* Formulario nuevo proyecto */}
      {mostrarForm && (
        <div className="bg-white rounded-lg shadow p-5 mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">Nuevo Proyecto</h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Nombre del proyecto"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800"
            />
            <textarea
              placeholder="Descripción (opcional)"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800 h-20 resize-none"
            />
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Fecha de inicio *
              </label>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="border rounded px-3 py-2 w-full text-gray-800"
              />
            </div>

            {/* Miembro inicial — obligatorio */}
            <div className="border-t pt-3 mt-3">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                👤 Miembro inicial <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={miembroInicial}
                  onChange={(e) => setMiembroInicial(e.target.value)}
                  className="border rounded px-3 py-2 text-gray-800"
                >
                  <option value="">Selecciona usuario</option>
                  {usuarios.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nombre}
                    </option>
                  ))}
                </select>
                <select
                  value={rolInicial}
                  onChange={(e) => setRolInicial(e.target.value)}
                  className="border rounded px-3 py-2 text-gray-800"
                >
                  <option value="admin">Administrador</option>
                  <option value="miembro">Miembro</option>
                  <option value="observador">Observador</option>
                </select>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              onClick={handleCrear}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
            >
              Crear Proyecto
            </button>
          </div>
        </div>
      )}

      {mensajeExito && !proyectoSeleccionado && (
        <div
          className="bg-green-50 border border-green-300 text-green-700
          rounded px-4 py-3 mb-4 text-center"
        >
          ✅ {mensajeExito}
        </div>
      )}
      {cargando && <p className="text-gray-500 text-center">Cargando...</p>}
      {!mostrarForm && error && !proyectoSeleccionado && (
        <p className="text-red-500 text-center">{error}</p>
      )}

      {/* Lista de proyectos */}
      <div className="space-y-4">
        {proyectosFiltrados.map((proyecto) => (
          <div key={proyecto.id} className="bg-white rounded-lg shadow p-5">
            {/* Encabezado tarjeta */}
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-lg font-semibold text-gray-800">
                {proyecto.nombre}
              </h2>
              <span
                className={`text-xs px-2 py-1 rounded-full
                ${proyecto.activo ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}
              >
                {proyecto.activo ? "✅ Activo" : "🏁 Finalizado"}
              </span>
            </div>

            {proyecto.descripcion && (
              <p className="text-gray-500 text-sm mb-3">
                {proyecto.descripcion}
              </p>
            )}

            {/* Info */}
            <div className="flex gap-4 text-sm text-gray-500 mb-3 flex-wrap">
              <span>📅 Inicio: {proyecto.fecha_inicio}</span>
              <span>📋 Tareas: {proyecto.total_tareas}</span>
              <span>👥 Miembros: {proyecto.miembros_detalle?.length || 0}</span>
            </div>

            {/* ⚠️ Advertencia si no tiene miembros */}
            {proyecto.miembros_detalle?.length === 0 && (
              <div
                className="bg-yellow-50 border border-yellow-300 text-yellow-700
                text-sm rounded px-3 py-2 mb-3"
              >
                ⚠️ Este proyecto no tiene miembros asignados
              </div>
            )}

            {/* Miembros — activos o históricos */}
            {proyecto.miembros_detalle?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-gray-400 mb-1">
                  {proyecto.activo
                    ? "👥 Miembros activos:"
                    : "📋 Miembros que participaron:"}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {proyecto.miembros_detalle.map((m) => (
                    <span
                      key={m.id}
                      className={`text-xs px-2 py-1 rounded-full border
            ${proyecto.activo
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-gray-50 text-gray-500 border-gray-200"
                        }`}
                    >
                      👤 {m.usuario_nombre} — {m.rol}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Botón agregar miembro */}
            <div className="flex gap-2">
              {proyecto.activo && (
                <button
                  onClick={() => {
                    setProyectoSeleccionado(proyecto);
                    setError(null);
                  }}
                  className="text-sm bg-blue-50 text-blue-600 border border-blue-300
        px-3 py-1 rounded hover:bg-blue-100"
                >
                  + Agregar Miembro
                </button>
              )}

              {proyecto.activo && (
                <button
                  onClick={() => handleFinalizar(proyecto)}
                  className="text-sm bg-red-50 text-red-600 border border-red-300
        px-3 py-1 rounded hover:bg-red-100"
                >
                  🏁 Finalizar Proyecto
                </button>
              )}
            </div>
          </div>
        ))}

        {!cargando && proyectosFiltrados.length === 0 && (
          <p className="text-center text-gray-400 mt-4">
            {busqueda
              ? `No se encontraron proyectos con "${busqueda}"`
              : 'No hay proyectos aún.'
            }
          </p>
        )}
      </div>

      {/* Modal agregar miembro */}
      {proyectoSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="font-bold text-gray-800 text-lg mb-1">
              Agregar Miembro
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Proyecto: <strong>{proyectoSeleccionado.nombre}</strong>
            </p>

            <div className="space-y-3">
              <select
                value={nuevoMiembro}
                onChange={(e) => setNuevoMiembro(e.target.value)}
                className="border rounded px-3 py-2 w-full text-gray-800"
              >
                <option value="">Selecciona usuario</option>
                {usuariosDisponibles.length === 0
                  ? <option disabled>Todos los usuarios ya son miembros</option>
                  : usuariosDisponibles.map(u => (
                    <option key={u.id} value={u.id}>{u.nombre}</option>
                  ))
                }
              </select>

              <select
                value={nuevoRol}
                onChange={(e) => setNuevoRol(e.target.value)}
                className="border rounded px-3 py-2 w-full text-gray-800"
              >
                <option value="admin">Administrador</option>
                <option value="miembro">Miembro</option>
                <option value="observador">Observador</option>
              </select>

              {/* Mensaje de éxito */}
              {mensajeExito && (
                <p className="text-green-600 text-sm text-center font-medium">
                  ✅ {mensajeExito}
                </p>
              )}
              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setProyectoSeleccionado(null);
                    setError(null);
                  }}
                  className="flex-1 border border-gray-300 text-gray-600
                    px-4 py-2 rounded hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAgregarMiembro}
                  className="flex-1 bg-blue-600 text-white px-4 py-2
                    rounded hover:bg-blue-700"
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
