import { Geist } from 'next/font/google'
import './globals.css'
import Navbar from '../components/Navbar'

const geist = Geist({ subsets: ['latin'] })

export const metadata = {
  title: 'GestorAPI',
  description: 'Sistema de Gestión de Proyectos y Tareas',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${geist.className} bg-gray-100 min-h-screen`}>
        <Navbar />
        {children}
      </body>
    </html>
  )
}