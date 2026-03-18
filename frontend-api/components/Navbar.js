'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {

  // Detecta en qué página estás para resaltar el link activo
  const pathname = usePathname()

  const links = [
    { href: '/',            label: '🏠 Inicio'      },
    { href: '/proyectos',   label: '📁 Proyectos'   },
    { href: '/tareas',      label: '✅ Tareas'       },
    { href: '/usuarios',    label: '👥 Usuarios'     },
    { href: '/categorias',  label: '🏷️ Categorías'  },
  ]

  return (
    <nav className="bg-blue-700 text-white shadow-lg">
      <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-6">

        {/* Logo */}
        <span className="font-bold text-lg mr-4">
          🗂️ GestorAPI
        </span>

        {/* Links */}
        {links.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`text-sm px-3 py-2 rounded transition
              ${pathname === link.href
                ? 'bg-white text-blue-700 font-semibold'
                : 'hover:bg-blue-600'}`}
          >
            {link.label}
          </Link>
        ))}

      </div>
    </nav>
  )
}