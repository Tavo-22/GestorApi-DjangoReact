'use client'
import { useEffect, useState } from 'react'
import { getUsuarios, crearUsuario, eliminarUsuario } from '../../lib/api'

export default function UsuariosPage() {

  const [usuarios, setUsuarios]   = useState([])
  const [cargando, setCargando]   = useState(true)
  const [error, setError]         = useState(null)
  const [mostrarForm, setMostrarForm] = useState(false)

  // Campos del formulario
  const [nombre, setNombre]       = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const cargarUsuarios = async () => {
    try {
      setCargando(true)
      const data = await getUsuarios()
      setUsuarios(data)
    } catch (err) {
      setError('Error conectando con el servidor')
    } finally {
      setCargando(false)
    }
  }

  const handleCrear = async () => {
    if (!nombre.trim() || !email.trim() || !password.trim()) {
      setError('Todos los campos son obligatorios')
      return
    }
    try {
      setError(null)
      await crearUsuario({ nombre, email, password })
      // Limpiar formulario
      setNombre('')
      setEmail('')
      setPassword('')
      setMostrarForm(false)
      cargarUsuarios()
    } catch (err) {
      setError('Error al crear el usuario')
    }
  }

  const handleEliminar = async (id, nombre) => {
    // Confirmación antes de eliminar
    if (!confirm(`¿Seguro que deseas eliminar a ${nombre}?`)) return
    try {
      await eliminarUsuario(id)
      cargarUsuarios()
    } catch (err) {
      setError('Error al eliminar el usuario')
    }
  }

  return (
    <main className="max-w-2xl mx-auto mt-10 p-6">

      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">👥 Usuarios</h1>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {mostrarForm ? 'Cancelar' : '+ Nuevo Usuario'}
        </button>
      </div>

      {/* Formulario — solo visible si mostrarForm es true */}
      {mostrarForm && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h2 className="font-semibold text-gray-700 mb-3">Nuevo Usuario</h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Nombre completo"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800"
            />
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800"
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="border rounded px-3 py-2 w-full text-gray-800"
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              onClick={handleCrear}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
            >
              Crear Usuario
            </button>
          </div>
        </div>
      )}

      {/* Estados de carga y error */}
      {cargando && <p className="text-gray-500 text-center">Cargando...</p>}
      {!mostrarForm && error && (
        <p className="text-red-500 text-center">{error}</p>
      )}

      {/* Lista de usuarios */}
      <div className="space-y-3">
        {usuarios.map(usuario => (
          <div
            key={usuario.id}
            className="bg-white rounded-lg shadow p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-semibold text-gray-800">{usuario.nombre}</p>
              <p className="text-sm text-gray-500">{usuario.email}</p>
              {/* Badge de estado activo/inactivo */}
              <span className={`text-xs px-2 py-1 rounded-full mt-1 inline-block
                ${usuario.activo
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'}`}
              >
                {usuario.activo ? 'Activo' : 'Inactivo'}
              </span>
            </div>
            <button
              onClick={() => handleEliminar(usuario.id, usuario.nombre)}
              className="text-red-500 hover:text-red-700 text-sm border border-red-300 px-3 py-1 rounded hover:bg-red-50"
            >
              Eliminar
            </button>
          </div>
        ))}

        {!cargando && usuarios.length === 0 && (
          <p className="text-center text-gray-400 mt-4">
            No hay usuarios aún. ¡Crea el primero!
          </p>
        )}
      </div>

    </main>
  )
}