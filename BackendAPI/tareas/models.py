from django.db import models

class Usuario(models.Model):
    nombre = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    activo = models.BooleanField(default=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nombre

    class Meta:
        db_table = 'usuarios'
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'


class Proyecto(models.Model):
    nombre = models.CharField(max_length=200, unique=True)
    descripcion = models.TextField(blank=True)
    fecha_inicio = models.DateField()
    activo = models.BooleanField(default=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    # ManyToMany con tabla intermedia explícita
    miembros = models.ManyToManyField(
        Usuario,
        through='UsuarioProyecto',
        related_name='proyectos'
    )

    def __str__(self):
        return self.nombre

    class Meta:
        db_table = 'proyectos'
        verbose_name = 'Proyecto'
        verbose_name_plural = 'Proyectos'


class UsuarioProyecto(models.Model):
    ROLES = [
        ('admin', 'Administrador'),
        ('miembro', 'Miembro'),
        ('observador', 'Observador'),
    ]
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE)
    rol = models.CharField(max_length=20, choices=ROLES, default='miembro')
    fecha_union = models.DateTimeField(auto_now_add=True)
    activo = models.BooleanField(default=True)  # ← campo nuevo

    def __str__(self):
        return f'{self.usuario} - {self.proyecto} ({self.rol})'

    class Meta:
        db_table = 'usuarios_proyectos'
        unique_together = ('usuario', 'proyecto')
        verbose_name = 'Miembro del Proyecto'


class Categoria(models.Model):
    nombre = models.CharField(max_length=100)
    color = models.CharField(max_length=7, default='#3498db')  # color hex

    def __str__(self):
        return self.nombre

    class Meta:
        db_table = 'categorias'
        verbose_name = 'Categoría'
        verbose_name_plural = 'Categorías'


class Tarea(models.Model):
    ESTADOS = [
        ('pendiente', 'Pendiente'),
        ('en_progreso', 'En Progreso'),
        ('completada', 'Completada'),
        ('cancelada', 'Cancelada'),
    ]
    PRIORIDADES = [
        ('baja', 'Baja'),
        ('media', 'Media'),
        ('alta', 'Alta'),
        ('urgente', 'Urgente'),
    ]
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True)
    estado = models.CharField(max_length=20, choices=ESTADOS, default='pendiente')
    prioridad = models.CharField(max_length=10, choices=PRIORIDADES, default='media')
    fecha_limite = models.DateField(null=True, blank=True)
    creada_en = models.DateTimeField(auto_now_add=True)
    actualizada_en = models.DateTimeField(auto_now=True)
    # Relaciones FK
    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name='tareas'
    )
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='tareas'
    )
    asignado_a = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='tareas_asignadas'
    )

    def __str__(self):
        return self.titulo

    class Meta:
        db_table = 'tareas'
        verbose_name = 'Tarea'
        verbose_name_plural = 'Tareas'
        ordering = ['-creada_en']  # más recientes primero