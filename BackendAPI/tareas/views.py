from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Usuario, Proyecto, UsuarioProyecto, Categoria, Tarea
from .serializers import (
    UsuarioSerializer, ProyectoSerializer,
    UsuarioProyectoSerializer, CategoriaSerializer, TareaSerializer
)


class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.all()
    serializer_class = UsuarioSerializer

    # Endpoint extra: tareas asignadas a un usuario
    # GET /api/usuarios/1/mis_tareas/
    @action(detail=True, methods=['get'])
    def mis_tareas(self, request, pk=None):
        usuario = self.get_object()
        tareas = Tarea.objects.filter(asignado_a=usuario)
        serializer = TareaSerializer(tareas, many=True)
        return Response(serializer.data)


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer


class ProyectoViewSet(viewsets.ModelViewSet):
    queryset = Proyecto.objects.all()
    serializer_class = ProyectoSerializer

    # Endpoint extra: tareas de un proyecto
    # GET /api/proyectos/1/tareas/
    @action(detail=True, methods=['get'])
    def tareas(self, request, pk=None):
        proyecto = self.get_object()
        tareas = Tarea.objects.filter(proyecto=proyecto)
        serializer = TareaSerializer(tareas, many=True)
        return Response(serializer.data)

    # Endpoint extra: agregar miembro a proyecto
    # POST /api/proyectos/1/agregar_miembro/
    @action(detail=True, methods=['post'])
    def agregar_miembro(self, request, pk=None):
        proyecto = self.get_object()
        usuario_id = request.data.get('usuario_id')
        rol = request.data.get('rol', 'miembro')

        if not usuario_id:
            return Response(
                {'error': 'usuario_id es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            usuario = Usuario.objects.get(id=usuario_id)
            miembro, creado = UsuarioProyecto.objects.get_or_create(
                usuario=usuario,
                proyecto=proyecto,
                defaults={'rol': rol}
            )
            if not creado:
                return Response(
                    {'error': 'El usuario ya es miembro de este proyecto'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            return Response(
                {'mensaje': f'{usuario.nombre} agregado como {rol}'},
                status=status.HTTP_201_CREATED
            )
        except Usuario.DoesNotExist:
            return Response(
                {'error': 'Usuario no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Finalizar proyecto — desactiva y libera miembros
    # POST /api/proyectos/1/finalizar/
    @action(detail=True, methods=['post'])
    def finalizar(self, request, pk=None):
        proyecto = self.get_object()

        if not proyecto.activo:
            return Response(
                {'error': 'El proyecto ya está finalizado'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verificar tareas pendientes
        tareas_pendientes = proyecto.tareas.filter(
            estado__in=['pendiente', 'en_progreso']
        ).count()

        if tareas_pendientes > 0:
            return Response(
                {'error': f'El proyecto tiene {tareas_pendientes} tarea(s) sin completar'},
                status=status.HTTP_400_BAD_REQUEST
            )

            # Desactivar proyecto
        proyecto.activo = False
        proyecto.save()

        # Marcar miembros como inactivos — NO se borran
        # El historial queda intacto
        UsuarioProyecto.objects.filter(
            proyecto=proyecto
        ).update(activo=False)  # ← update en vez de delete

        return Response(
            {'mensaje': f'Proyecto "{proyecto.nombre}" finalizado. Miembros liberados.'},
            status=status.HTTP_200_OK
        )

class TareaViewSet(viewsets.ModelViewSet):
    queryset = Tarea.objects.all()
    serializer_class = TareaSerializer

    # Filtrar tareas por estado: GET /api/tareas/?estado=pendiente
    def get_queryset(self):
        queryset = Tarea.objects.all()
        estado = self.request.query_params.get('estado')
        prioridad = self.request.query_params.get('prioridad')
        proyecto_id = self.request.query_params.get('proyecto')

        if estado:
            queryset = queryset.filter(estado=estado)
        if prioridad:
            queryset = queryset.filter(prioridad=prioridad)
        if proyecto_id:
            queryset = queryset.filter(proyecto_id=proyecto_id)

        return queryset

    # Endpoint extra: cambiar solo el estado
    # PATCH /api/tareas/1/cambiar_estado/
    @action(detail=True, methods=['patch'])
    def cambiar_estado(self, request, pk=None):
        tarea = self.get_object()
        nuevo_estado = request.data.get('estado')
        estados_validos = ['pendiente', 'en_progreso', 'completada', 'cancelada']

        if nuevo_estado not in estados_validos:
            return Response(
                {'error': f'Estado inválido. Opciones: {estados_validos}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        tarea.estado = nuevo_estado
        tarea.save()
        return Response({'mensaje': f'Estado actualizado a: {nuevo_estado}'})

    # Eliminar miembro de proyecto

    # POST /api/proyectos/1/eliminar_miembro/
    @action(detail=True, methods=['post'])
    def eliminar_miembro(self, request, pk=None):
        proyecto = self.get_object()
        usuario_id = request.data.get('usuario_id')

        if not usuario_id:
            return Response(
                {'error': 'usuario_id es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            miembro = UsuarioProyecto.objects.get(
                usuario_id=usuario_id,
                proyecto=proyecto
            )
            miembro.delete()
            return Response(
                {'mensaje': 'Miembro eliminado del proyecto'},
                status=status.HTTP_200_OK
            )
        except UsuarioProyecto.DoesNotExist:
            return Response(
                {'error': 'El usuario no es miembro de este proyecto'},
                status=status.HTTP_404_NOT_FOUND
            )