import Link from 'next/link'

export default function Home() {

  const secciones = [
    {
      href:        '/proyectos',
      emoji:       '📁',
      titulo:      'Proyectos',
      descripcion: 'Crea y gestiona proyectos',
      color:       'border-blue-400 hover:bg-blue-50'
    },
    {
      href:        '/tareas',
      emoji:       '✅',
      titulo:      'Tareas',
      descripcion: 'Administra tareas con prioridades y estados',
      color:       'border-green-400 hover:bg-green-50'
    },
    {
      href:        '/usuarios',
      emoji:       '👥',
      titulo:      'Usuarios',
      descripcion: 'Gestiona los miembros del equipo',
      color:       'border-purple-400 hover:bg-purple-50'
    },
    {
      href:        '/categorias',
      emoji:       '🏷️',
      titulo:      'Categorías',
      descripcion: 'Organiza tareas por categorías',
      color:       'border-orange-400 hover:bg-orange-50'
    },
  ]

  return (
    <main className="max-w-4xl mx-auto mt-12 p-6">

      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-blue-700 mb-3">
          🗂️ Sistema de Gestión
        </h1>
        <p className="text-gray-500 text-lg">
          API REST con Django + PostgreSQL consumida desde Next.js
        </p>
        <div className="flex justify-center gap-3 mt-4">
          <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
            ✅ Django REST Framework
          </span>
          <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full">
            ✅ PostgreSQL
          </span>
          <span className="bg-purple-100 text-purple-700 text-xs px-3 py-1 rounded-full">
            ✅ Next.js + React
          </span>
        </div>
      </div>

      {/* Tarjetas de navegación */}
      <div className="grid grid-cols-2 gap-4">
        {secciones.map(sec => (
          <Link key={sec.href} href={sec.href}>
            <div className={`bg-white rounded-xl shadow p-6 border-l-4 
              cursor-pointer transition ${sec.color}`}>
              <div className="text-3xl mb-2">{sec.emoji}</div>
              <h2 className="font-bold text-gray-800 text-lg">{sec.titulo}</h2>
              <p className="text-gray-500 text-sm mt-1">{sec.descripcion}</p>
            </div>
          </Link>
        ))}
      </div>
        {/* Footer */}
        <div className="text-center mt-12 text-gray-400 text-sm">
          Backend corriendo en{' '}
          <a
            href="http://localhost:8000/api/"
            target="_blank"
            className="text-blue-500 hover:underline"
          >
            localhost:8000/api
          </a>
        </div>
      </main>
  )
}