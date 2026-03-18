'use client'
import { useEffect, useState } from 'react'
import { getCategorias, crearCategoria } from '../../lib/api'

export default function CategoriasPage() {

  // 📌 useState — memoria del componente
  const [categorias, setCategorias]   = useState([])   // lista de categorias
  const [nombre, setNombre]           = useState('')    // campo del formulario
  const [color, setColor]             = useState('#3498db') // color por defecto
  const [cargando, setCargando]       = useState(true)  // indicador de carga
  const [error, setError]             = useState(null)  // mensaje de error

  // 📌 useEffect — se ejecuta al cargar la página
  useEffect(() => {
    cargarCategorias()
  }, [])

  // 📌 Función para traer categorias del API Django
  const cargarCategorias = async () => {
    try {
      setCargando(true)
      const data = await getCategorias()
      setCategorias(data)
    } catch (err) {
      setError('Error conectando con el servidor')
    } finally {
      setCargando(false)
    }
  }

  // 📌 Función para crear una categoria nueva
  const handleCrear = async () => {
    if (!nombre.trim()) return  // no envía si está vacío
    try {
      await crearCategoria({ nombre, color })
      setNombre('')              // limpia el campo
      setColor('#3498db')        // resetea el color
      cargarCategorias()         // recarga la lista
    } catch (err) {
      setError('Error al crear la categoría')
    }
  }

  // 📌 Lo que se muestra en pantalla
  return (
    <main className="max-w-2xl mx-auto mt-10 p-6">

      <h1 className="text-2xl font-bold text-blue-600 mb-6">
        🏷️ Categorías
      </h1>

      {/* Formulario para crear */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">Nueva Categoría</h2>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Nombre de la categoría"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            className="border rounded px-3 py-2 flex-1 text-gray-800"
          />
          <input
            type="color"
            value={color}
            onChange={e => setColor(e.target.value)}
            className="border rounded px-2 py-1 w-16 cursor-pointer"
          />
          <button
            onClick={handleCrear}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Agregar
          </button>
        </div>
      </div>

      {/* Mensajes de estado */}
      {cargando && <p className="text-gray-500 text-center">Cargando...</p>}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {/* Lista de categorias */}
      <div className="space-y-2">
        {categorias.map(cat => (
          <div
            key={cat.id}
            className="bg-white rounded-lg shadow p-4 flex items-center gap-3"
          >
            {/* Bolita de color */}
            <div
              className="w-5 h-5 rounded-full"
              style={{ backgroundColor: cat.color }}
            />
            <span className="font-medium text-gray-800">{cat.nombre}</span>
          </div>
        ))}

        {/* Si no hay categorias */}
        {!cargando && categorias.length === 0 && (
          <p className="text-center text-gray-400 mt-4">
            No hay categorías aún. ¡Crea la primera!
          </p>
        )}
      </div>

    </main>
  )
}