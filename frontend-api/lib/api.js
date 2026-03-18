// URL base del backend Django
const API_URL = 'http://localhost:8000/api'

// Usuarios
export const getUsuarios = async () => {
    const res = await fetch(`${API_URL}/usuarios/`)
    return res.json()
}

export const crearUsuario = async (datos) => {
    const res = await fetch(`${API_URL}/usuarios/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    })
    return res.json()
}

export const eliminarUsuario = async (id) => {
    await fetch(`${API_URL}/usuarios/${id}/`, { method: 'DELETE' })
}

// Proyectos
export const getProyectos = async () => {
    const res = await fetch(`${API_URL}/proyectos/`)
    return res.json()
}

export const crearProyecto = async (datos) => {
    const res = await fetch(`${API_URL}/proyectos/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    })
    return res.json()
}

// Categorias
export const getCategorias = async () => {
    const res = await fetch(`${API_URL}/categorias/`)
    return res.json()
}

export const crearCategoria = async (datos) => {
    const res = await fetch(`${API_URL}/categorias/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    })
    return res.json()
}

// Tareas
export const getTareas = async () => {
    const res = await fetch(`${API_URL}/tareas/`)
    return res.json()
}

export const crearTarea = async (datos) => {
    const res = await fetch(`${API_URL}/tareas/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    })
    return res.json()
}

export const eliminarTarea = async (id) => {
    await fetch(`${API_URL}/tareas/${id}/`, { method: 'DELETE' })
}

export const cambiarEstadoTarea = async (id, estado) => {
    const res = await fetch(`${API_URL}/tareas/${id}/cambiar_estado/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado })
    })
    return res.json()
}

// Agregar miembro a proyecto
export const agregarMiembro = async (proyectoId, usuarioId, rol = 'miembro') => {
    const res = await fetch(`${API_URL}/proyectos/${proyectoId}/agregar_miembro/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario_id: usuarioId, rol })
    })
    return res.json()
}

// Finalizar proyecto — libera a sus miembros
export const finalizarProyecto = async (proyectoId) => {
    const res = await fetch(`${API_URL}/proyectos/${proyectoId}/finalizar/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    })
    return res.json()
}

export const eliminarMiembro = async (proyectoId, usuarioId) => {
    const res = await fetch(`${API_URL}/proyectos/${proyectoId}/eliminar_miembro/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario_id: usuarioId })
    })
    return res.json()
}