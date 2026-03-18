# 🗂️ GestorApi DjangoReact

API REST completa construida con Django REST Framework y PostgreSQL, 
consumida desde un frontend Next.js + React.

## 🛠️ Tecnologías

- **Backend:** Python, Django, Django REST Framework, PostgreSQL
- **Frontend:** Next.js, React, Tailwind CSS

## 📁 Estructura
```
GestorApi_DjangoReact/
├── BackendAPI/      → Django REST API
└── frontend-api/   → Next.js + React
```

## 🚀 Cómo ejecutar

### Backend
```bash
cd BackendAPI
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
API disponible en: http://localhost:8000/api/

### Frontend
```bash
cd frontend-api
npm install
npm run dev
```
App disponible en: http://localhost:3000

## 🌐 Endpoints principales

| Método | URL | Descripción |
|--------|-----|-------------|
| GET | /api/usuarios/ | Lista usuarios |
| GET | /api/proyectos/ | Lista proyectos |
| GET | /api/tareas/ | Lista tareas |
| GET | /api/categorias/ | Lista categorías |
| POST | /api/proyectos/{id}/agregar_miembro/ | Agrega miembro |
| POST | /api/proyectos/{id}/finalizar/ | Finaliza proyecto |
| PATCH | /api/tareas/{id}/cambiar_estado/ | Cambia estado tarea |