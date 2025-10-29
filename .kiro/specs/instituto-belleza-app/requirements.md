# Documento de Requerimientos - Sistema de Gestión de Exámenes MODERNA DALLAS

## Introducción

El Sistema de Gestión de Exámenes para MODERNA DALLAS es una aplicación web que permite a profesores y directores registrar, evaluar y gestionar exámenes de estudiantes en ocho áreas especializadas de belleza. El sistema implementa un control de acceso basado en tres niveles de usuario y utiliza autenticación con Google para garantizar la seguridad.

## Glosario

- **Sistema**: Sistema de Gestión de Exámenes para MODERNA DALLAS
- **Usuario Nivel 1**: Profesor evaluador que registra puntuaciones de exámenes
- **Usuario Nivel 2**: Supervisor de área con acceso a evaluaciones de áreas específicas
- **Usuario Nivel 3**: Director con acceso completo al sistema
- **Examen**: Evaluación que incluye preguntas teóricas y prácticas de un área específica
- **Área**: Una de las ocho especialidades: Tratamientos Capilares, Maquillaje, Peinados, Manicura, Barbería, Corte Dama, Permanentes, Colorimetría
- **Registro de Examen**: Instancia específica de un examen para un estudiante particular
- **Puntuación**: Calificación numérica asignada a cada pregunta del examen
- **Autenticación Google**: Proceso de inicio de sesión utilizando credenciales de Google

## Requerimientos

### Requerimiento 1

**Historia de Usuario:** Como director del instituto (Usuario Nivel 3), quiero tener control completo sobre el sistema, para poder gestionar usuarios y supervisar todas las evaluaciones.

#### Criterios de Aceptación

1. WHEN un Usuario Nivel 3 accede al sistema, THE Sistema SHALL mostrar todas las funciones administrativas disponibles
2. THE Sistema SHALL permitir al Usuario Nivel 3 ver y editar los resultados de todos los exámenes
3. THE Sistema SHALL permitir al Usuario Nivel 3 modificar los niveles de acceso de otros usuarios
4. THE Sistema SHALL permitir al Usuario Nivel 3 añadir nuevos usuarios al sistema
5. THE Sistema SHALL permitir al Usuario Nivel 3 eliminar usuarios existentes del sistema

### Requerimiento 2

**Historia de Usuario:** Como supervisor de área (Usuario Nivel 2), quiero acceder a las evaluaciones de mis áreas asignadas, para poder monitorear el progreso y resultados de los estudiantes.

#### Criterios de Aceptación

1. WHEN un Usuario Nivel 2 inicia sesión, THE Sistema SHALL mostrar únicamente las áreas de belleza asignadas a ese usuario
2. THE Sistema SHALL permitir al Usuario Nivel 2 acceder a todas las evaluaciones de sus áreas asignadas en cualquier momento
3. THE Sistema SHALL restringir el acceso del Usuario Nivel 2 a áreas no asignadas
4. THE Sistema SHALL mostrar al Usuario Nivel 2 estadísticas y reportes de sus áreas asignadas

### Requerimiento 3

**Historia de Usuario:** Como profesor evaluador (Usuario Nivel 1), quiero registrar las puntuaciones de los exámenes de mis estudiantes, para documentar su desempeño académico.

#### Criterios de Aceptación

1. THE Sistema SHALL permitir al Usuario Nivel 1 crear nuevos registros de examen para estudiantes
2. WHEN un Usuario Nivel 1 crea un registro de examen, THE Sistema SHALL asignar la propiedad de ese registro únicamente a ese usuario
3. THE Sistema SHALL permitir al Usuario Nivel 1 ver únicamente los registros de examen que él creó
4. WHEN un Usuario Nivel 1 completa y finaliza un examen, THE Sistema SHALL eliminar el acceso de edición para ese usuario
5. THE Sistema SHALL restringir el acceso del Usuario Nivel 1 a registros de examen creados por otros usuarios

### Requerimiento 4

**Historia de Usuario:** Como cualquier usuario del sistema, quiero autenticarme de forma segura con mi cuenta de Google, para acceder al sistema de manera confiable.

#### Criterios de Aceptación

1. THE Sistema SHALL requerir autenticación con Google para todos los usuarios
2. WHEN un usuario intenta acceder sin autenticación, THE Sistema SHALL redirigir al proceso de autenticación de Google
3. WHEN la autenticación es exitosa, THE Sistema SHALL crear o actualizar el perfil del usuario en la base de datos
4. THE Sistema SHALL asignar el nivel de acceso apropiado basado en la configuración del usuario
5. THE Sistema SHALL mantener la sesión del usuario durante el tiempo de uso activo

### Requerimiento 5

**Historia de Usuario:** Como usuario del sistema, quiero que los exámenes se presenten como formularios intuitivos, para facilitar el proceso de evaluación.

#### Criterios de Aceptación

1. THE Sistema SHALL mostrar cada examen como un formulario con preguntas claramente identificadas
2. THE Sistema SHALL proporcionar un campo de entrada de puntuación debajo de cada pregunta
3. THE Sistema SHALL calcular y mostrar la nota total del estudiante en tiempo real mediante una barra de progreso
4. THE Sistema SHALL incluir un campo de observaciones al final de cada formulario de examen
5. THE Sistema SHALL proporcionar un botón de finalización que complete el proceso de evaluación

### Requerimiento 6

**Historia de Usuario:** Como administrador del sistema, quiero gestionar las áreas de belleza de forma flexible, para poder adaptar el sistema a cambios futuros en el currículo del instituto.

#### Criterios de Aceptación

1. THE Sistema SHALL inicializar con ocho áreas de belleza predefinidas: Tratamientos Capilares, Maquillaje, Peinados, Manicura, Barbería, Corte Dama, Permanentes, y Colorimetría
2. THE Sistema SHALL permitir al Usuario Nivel 3 añadir nuevas áreas de belleza al sistema
3. THE Sistema SHALL permitir al Usuario Nivel 3 eliminar áreas de belleza existentes del sistema
4. THE Sistema SHALL permitir que cada área tenga exámenes con preguntas y prácticas diferentes
5. THE Sistema SHALL asociar cada examen con una única área de belleza
6. THE Sistema SHALL permitir la configuración independiente de preguntas para cada área
7. THE Sistema SHALL mantener separados los resultados y estadísticas por área

### Requerimiento 7

**Historia de Usuario:** Como usuario del sistema, quiero que se almacenen de forma segura todos los datos de usuarios y exámenes, para garantizar la integridad y disponibilidad de la información.

#### Criterios de Aceptación

1. THE Sistema SHALL mantener una base de datos segura para almacenar información de usuarios
2. THE Sistema SHALL almacenar los niveles de acceso (1, 2, 3) para cada usuario
3. THE Sistema SHALL registrar todas las puntuaciones de preguntas teóricas y prácticas
4. THE Sistema SHALL mantener un historial completo de todos los exámenes realizados
5. THE Sistema SHALL garantizar la integridad referencial entre usuarios, exámenes y puntuaciones