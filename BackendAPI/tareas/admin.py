from django.contrib import admin
from .models import Usuario, Proyecto, UsuarioProyecto, Categoria, Tarea

@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ['id', 'nombre', 'email', 'activo', 'creado_en']
    search_fields = ['nombre', 'email']

@admin.register(Proyecto)
class ProyectoAdmin(admin.ModelAdmin):
    list_display = ['id', 'nombre', 'fecha_inicio', 'activo']
    search_fields = ['nombre']

@admin.register(UsuarioProyecto)
class UsuarioProyectoAdmin(admin.ModelAdmin):
    list_display = ['usuario', 'proyecto', 'rol', 'fecha_union']

@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ['id', 'nombre', 'color']

@admin.register(Tarea)
class TareaAdmin(admin.ModelAdmin):
    list_display = ['id', 'titulo', 'estado', 'prioridad', 'proyecto', 'asignado_a']
    list_filter = ['estado', 'prioridad']
    search_fields = ['titulo']