# EVIDENCIAS - LABORATORIO 1: Git Flow e Issues

**Curso:** Herramientas de Desarrollo Profesional - TIC  
**Sección:** 31597 - Semana 18  
**Proyecto:** NovaTech HD  
**Equipo:** Sebastián Bustamante Chávez, Viviana Huarhua Paredes, Daniel Gabriel Canchanya, Jovani  
**Fecha:** Noviembre 2026

---

## 1. Objetivo del Laboratorio

Configurar el control de versiones distribuido bajo el modelo Git Flow y establecer la gestión de incidencias mediante GitHub Issues con trazabilidad completa desde el planteamiento del error hasta su resolución en código.

---

## 2. Configuración de Git Flow

### Ramas principales protegidas

| Rama | Propósito | Protección |
|------|-----------|------------|
| `main` | Rama de producción, código estable | Sí - requiere PR y revisión |
| `develop` | Rama de integración, código en desarrollo | Sí - requiere PR |

### Ramas de desarrollo

| Tipo de Rama | Patrón | Propósito |
|--------------|--------|-----------|
| Feature | `feature/*` | Nuevas funcionalidades (módulos, correcciones) |
| Release | `release/*` | Preparación de versiones para producción |
| Hotfix | `hotfix/*` | Correcciones urgentes en producción |

### Flujo de trabajo implementado

1. Crear rama `feature/*` desde `develop`
2. Desarrollar la funcionalidad
3. Abrir Pull Request hacia `develop`
4. Revisar y aprobar el PR
5. Fusionar PR y eliminar rama `feature/*`
6. Cuando hay suficientes features, crear `release/*` desde `develop`
7. Probar y ajustar en `release/*`
8. Fusionar `release/*` en `main` y `develop`, crear tag de versión
9. Eliminar rama `release/*`

---

## 3. Configuración de GitHub Issues

### Etiquetas (Labels) configuradas: 21

Las etiquetas están organizadas jerárquicamente por naturaleza, criticidad y ámbito arquitectónico:

#### Por Naturaleza (6)
- `bug` - Error o fallo en el sistema
- `mejora` - Solicitud de mejora o optimización
- `documentacion` - Tareas de documentación
- `infraestructura` - Configuración de servidores, Docker, Terraform
- `frontend` - Desarrollo de interfaz de usuario
- `backend` - Desarrollo de API y lógica de servidor

#### Por Criticidad (4)
- `critico` - Bloquea el funcionamiento del sistema
- `alto` - Impacta funcionalidad principal
- `medio` - Impacta funcionalidad secundaria
- `bajo` - Mejora menor o ajuste cosmético

#### Por Ámbito Arquitectónico (4)
- `ui-ux` - Interfaz y experiencia de usuario
- `api` - Endpoints y servicios REST
- `bd` - Base de datos y persistencia
- `devops` - CI/CD, contenedores, infraestructura

#### Por Estado/Flujo (3)
- `to-do` - Pendiente de iniciar
- `in-progress` - En desarrollo
- `done` - Completado

#### Otros (4)
- `prioridad-alta` - Atención inmediata
- `prioridad-media` - Atención programada
- `prioridad-baja` - Atención diferida
- `duplicate` - Duplicado de otro issue

### Plantillas de Issue

**Plantilla 1: Incidencia (`incidencia.md`)**
- Campos: Título, Descripción, Pasos de reproducción, Resultado esperado, Resultado actual, Prioridad, Módulo afectado, Asignado a

**Plantilla 2: Solicitud (`solicitud.md`)**
- Campos: Título, Descripción, Beneficio esperado, Tipo de acceso requerido, Justificación, Prioridad, Asignado a

---

## 4. Milestone: Avance de Proyecto 3

| Campo | Valor |
|-------|-------|
| Nombre | Avance de Proyecto 3 |
| Descripción | Centralización de incidencias registradas (#8 a #13) |
| Fecha de entrega | 19 de noviembre de 2026 |
| Estado | Completado |

### Issues asignados al milestone (#8 a #13)

| Issue | Título | Tipo | Prioridad | Asignado a | Estado |
|-------|--------|------|-----------|------------|--------|
| #8 | Implementar módulo de autenticación | INC | Alta | Sebastián B. | Cerrado |
| #9 | Configurar pipeline CI/CD inicial | devops | Alta | Daniel G. | Cerrado |
| #10 | Crear Dockerfile para producción | devops | Media | Viviana H. | Cerrado |
| #11 | Diseñar terraform.tf para AWS EC2 | infraestructura | Alta | Jovani | Cerrado |
| #12 | Implementar módulo de inventario | frontend | Alta | Sebastián B. | Cerrado |
| #13 | Implementar módulo de pedidos | frontend | Alta | Viviana H. | Cerrado |

---

## 5. Trazabilidad

Cada issue sigue el flujo:
```
Issue creado → Etiquetas aplicadas → Asignado a miembro → Rama feature/* creada → Desarrollo → PR → Revisión → Merge → Issue cerrado
```

Esto permite rastrear desde el planteamiento del error hasta su resolución en código, garantizando transparencia y colaboración estructurada entre los integrantes del equipo.

---

## 6. Evidencias Visuales

>[IMAGEN: Captura de pantalla de GitHub Issues mostrando los 6 issues del milestone Avance 3]

>[IMAGEN: Captura de pantalla de GitHub Labels mostrando las 21 etiquetas configuradas]

>[IMAGEN: Captura de pantalla de GitHub Milestone mostrando el progreso del Avance de Proyecto 3]

>[IMAGEN: Captura de pantalla de Pull Request mostrando la integración de una rama feature/*]

---

## 7. Conclusiones del Laboratorio 1

- Se implementó con éxito Git Flow con ramas protegidas
- Se configuraron 21 etiquetas organizadas jerárquicamente
- Se crearon 6 issues (#8 a #13) con asignación expresa al equipo
- Se estableció trazabilidad completa entre issues y código
- Se utilizaron plantillas estandarizadas para reportes de incidencias y solicitudes

---

**Evidencia elaborada por:** Equipo NovaTech HD  
**Curso:** Herramientas de Desarrollo Profesional - TIC - Sección 31597
