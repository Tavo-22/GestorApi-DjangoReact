from rest_framework import serializers
from .models import Usuario, Proyecto, UsuarioProyecto, Categoria, Tarea


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'email', 'activo', 'creado_en']
        # ⚠️ password NO lo incluimos por seguridad


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__'


class UsuarioProyectoSerializer(serializers.ModelSerializer):
    # Esto muestra el nombre del usuario en vez de solo el ID
    usuario_nombre = serializers.CharField(source='usuario.nombre', read_only=True)

    class Meta:
        model = UsuarioProyecto
        fields = ['id', 'usuario', 'usuario_nombre', 'rol', 'fecha_union','activo']


class ProyectoSerializer(serializers.ModelSerializer):
    miembros_detalle = serializers.SerializerMethodField()
    total_tareas = serializers.IntegerField(source='tareas.count', read_only=True)

    def get_miembros_detalle(self, obj):
        if obj.activo:
            # Proyecto activo → solo miembros activos
            miembros = obj.usuarioproyecto_set.filter(activo=True)
        else:
            # Proyecto finalizado → todos (historial completo)
            miembros = obj.usuarioproyecto_set.all()
        return UsuarioProyectoSerializer(miembros, many=True).data

    class Meta:
        model = Proyecto
        fields = ['id', 'nombre', 'descripcion', 'fecha_inicio',
                  'activo', 'creado_en', 'miembros_detalle', 'total_tareas']


class TareaSerializer(serializers.ModelSerializer):
    # Muestra nombres en vez de IDs
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    asignado_nombre = serializers.CharField(source='asignado_a.nombre', read_only=True)

    class Meta:
        model = Tarea
        fields = ['id', 'titulo', 'descripcion', 'estado', 'prioridad',
                  'fecha_limite', 'creada_en', 'actualizada_en',
                  'proyecto', 'proyecto_nombre',
                  'categoria', 'categoria_nombre',
                  'asignado_a', 'asignado_nombre']