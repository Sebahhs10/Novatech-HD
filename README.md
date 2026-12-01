# 🛒 NovaTech - Portal de Pedidos e Inventario

[![CI/CD Pipeline](https://github.com/Sebahhs10/Novatech-HD/actions/workflows/ci.yml/badge.svg)](https://github.com/Sebahhs10/Novatech-HD/actions/workflows/ci.yml)

Solución DevOps para **Comercial NovaTech S.A.C.** — Aplicación web full-stack de portal de pedidos e inventario con flujo GitFlow, gestión ágil en GitHub Issues, pipeline CI/CD automatizado en GitHub Actions, contenerización con Docker e Infraestructura como Código con Terraform en AWS.

---

## 📋 Descripción del Proyecto

Este proyecto fue desarrollado como parte del **Proyecto Final** del curso **Herramientas de Desarrollo Profesional - TIC** (Semana 18, Sección 31597) de la Universidad Tecnológica del Perú (UTP). El objetivo es implementar una solución DevOps integral que automatice la validación, empaquetado y entrega de software en un contexto empresarial real.

**Versión Actual:** `v2.1.0`

**NovaTech S.A.C.** es una empresa peruana dedicada a la comercialización de equipos tecnológicos, que enfrentaba procesos manuales propensos a errores y retrasos.

### Problemas identificados
- ⏱️ Despliegues manuales que toman hasta **90 minutos**
- ❌ **20%** de incidentes después de cada despliegue
- 🔧 **45 horas/mes** en tareas repetitivas
- 🌐 Entornos inconsistentes ("en mi máquina funciona")
- 📊 **8-12 errores/mes** de inventario publicados

---

## 👥 Integrantes del Equipo

- Sebastián Bustamante Chávez
- Viviana Huarhua Paredes
- Daniel Gabriel Canchanya
- Jovani

---

## 📦 Módulos Funcionales

| Módulo | Descripción |
|--------|-------------|
| **Autenticación (Login)** | Control de acceso con credenciales administrativas (demo: admin / 12345), validación de formulario, protección de rutas y visibilidad dinámica de contraseñas. |
| **Inventario de Productos** | Mantenimiento y catálogo de artículos, control estricto de existencias, cálculo de alertas visuales ante quiebres de stock y exportación tabular en formato CSV. |
| **Gestión de Pedidos** | Recepción y seguimiento de órdenes comerciales según su estado (Pendiente, En Proceso, Completado, Cancelado), con cálculo reactivo de KPIs. |
| **Mesa de Incidencias** | Recepción y clasificación estandarizada de requerimientos bajo las tipologías INC- (incidencias de error) y SOL- (solicitudes de mejora o accesos). |

---

## 🚀 Inicio Rápido (Despliegue Local)

### Prerrequisitos
- Node.js 18 o superior
- Navegador web moderno
- Git (opcional, para control de versiones)

### Pasos

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/Sebahhs10/Novatech-HD.git
   cd Novatech-HD
   ```

2. **Abrir la aplicación**
   Simplemente abra `index.html` en su navegador web preferido. No se requiere instalación de dependencias para el frontend.

3. **Credenciales de acceso**
   - Usuario: `admin`
   - Contraseña: `12345`

4. **Navegación por módulos**
   - **Dashboard:** Resumen general con estadísticas de pedidos e inventario
   - **Inventario:** Gestión de productos, stock, alertas y movimientos
   - **Pedidos:** Lista y seguimiento de órdenes comerciales
   - **Mesa de Incidencias:** Registro de incidencias (INC-) y solicitudes (SOL-)

---

## 🐳 Despliegue con Docker

### Construir la imagen
```bash
docker build -t novatech-app:latest .
```

### Ejecutar el contenedor
```bash
docker run -d -p 80:80 --name novatech-web novatech-app:latest
```

### Verificar el despliegue
```bash
curl -I http://localhost:80
# Debe retornar HTTP/1.1 200 OK
```

### Detener y eliminar el contenedor
```bash
docker stop novatech-web
docker rm novatech-web
```

---

## ☁️ Despliegue en AWS con Terraform (Infraestructura como Código)

### Prerrequisitos
- Cuenta de AWS activa
- Terraform instalado (v1.0 o superior)
- CLI de AWS configurado (`aws configure`)

### Pasos

1. **Inicializar Terraform**
   ```bash
   terraform init
   ```

2. **Revisar el plan de ejecución**
   ```bash
   terraform plan
   ```

3. **Aplicar la infraestructura**
   ```bash
   terraform apply
   ```
   Escriba `yes` cuando se le solicite confirmación.

4. **Obtener la URL de la aplicación**
   Después del despliegue exitoso, Terraform mostrará las salidas:
   - `instance_public_ip`: IP pública de la instancia EC2
   - `application_url`: URL completa para acceder a NovaTech
   - `instance_id`: ID de la instancia EC2

5. **Acceder a la aplicación**
   Abra en su navegador: `http://<IP_PUBLICA>`

### Recursos creados por Terraform
- Instancia EC2 t2.micro (Amazon Linux 2)
- Grupo de seguridad con puertos 22 (SSH), 80 (HTTP) y 443 (HTTPS)
- User data que instala Docker, clona el repositorio y despliega el contenedor

---

## 🔄 Pipeline CI/CD (GitHub Actions)

El pipeline está definido en `.github/workflows/ci.yml` y se ejecuta automáticamente en cada `push` o `pull_request` a las ramas `main` y `develop`.

### Etapas del pipeline

1. **CI - Pruebas Unitarias**
   - Configura entorno Node.js 18
   - Ejecuta `node tests/test.js`
   - Valida 7 suites y 40 aserciones independientes
   - Requiere 100% de éxito (40/40)

2. **CD - Construcción y Despliegue Docker**
   - Construye imagen Docker `novatech-app:latest`
   - Despliega contenedor de prueba en puerto 8080
   - Ejecuta healthcheck HTTP (validación de respuesta 200)
   - Limpia recursos automáticamente

### Ver el pipeline
[GitHub Actions - Novatech-HD](https://github.com/Sebahhs10/Novatech-HD/actions)

---

## 🧪 Pruebas Unitarias

La suite de pruebas se encuentra en `tests/test.js` y cubre:

| Suite | Descripción | Aserciones |
|-------|-------------|------------|
| 1 | Pedidos - Integridad | 7 |
| 2 | Inventario - Productos | 7 |
| 3 | Autenticación - Usuarios | 6 |
| 4 | Tickets / Incidencias | 8 |
| 5 | Reglas de Negocio | 6 |
| 6 | Estados y Flujo | 6 |
| **Total** | **6 suites** | **40** |

### Ejecutar pruebas localmente
```bash
node tests/test.js
```

Resultado esperado: `40/40 aserciones aprobadas (100% de éxito)`

---

## 📊 Gestión de Incidentes (GitHub Issues)

- **Repositorio:** https://github.com/Sebahhs10/Novatech-HD
- **Etiquetas (Labels):** 21 etiquetas organizadas por naturaleza, criticidad y ámbito arquitectónico
- **Milestone:** "Avance de Proyecto 3" con issues #8 a #13
- **Tipologías:** INC- (incidencias de error) y SOL- (solicitudes de mejora o accesos)
- **Plantillas:** `.github/ISSUE_TEMPLATE/incidencia.md` y `.github/ISSUE_TEMPLATE/solicitud.md`

---

## 📁 Estructura del Repositorio

```
Novatech-HD/
├── .github/
│   ├── workflows/
│   │   └── ci.yml              # Pipeline CI/CD
│   ├── ISSUE_TEMPLATE/
│   │   ├── incidencia.md       # Plantilla de incidencia
│   │   └── solicitud.md        # Plantilla de solicitud
│   └── pull_request_template.md
├── .env.example                # Variables de entorno
├── Dockerfile                  # Contenedor nginx:alpine
├── terraform.tf                # Infraestructura como Código (AWS)
├── index.html                  # Dashboard principal
├── Login.html                  # Autenticación
├── inventario.html             # Gestión de inventario
├── pedidos.html                # Gestión de pedidos
├── incidencias.html            # Mesa de incidencias
├── script.js                   # Lógica JavaScript
├── style.css                   # Estilos CSS
├── backend/
│   ├── server.js               # Servidor Node.js + MySQL
│   ├── package.json
│   └── package-lock.json
├── scripts/
│   └── deploy.ps1              # Script de despliegue PowerShell
└── tests/
    └── test.js                 # Suite de pruebas unitarias
```

---

## 📚 Evidencias de Laboratorios

### Laboratorio 1: Git Flow e Issues
- Configuración de ramas `main` y `develop` protegidas
- Desarrollo en ramas `feature/*`
- 21 etiquetas temáticas creadas en GitHub
- Issues #8 a #13 asignados al milestone "Avance de Proyecto 3"
- Plantillas de issue estandarizadas

### Laboratorio 2: CI/CD Actions
- Pipeline `.github/workflows/ci.yml` configurado
- 20 ejecuciones exitosas del pipeline
- 40/40 pruebas unitarias aprobadas
- Construcción y despliegue de contenedor Docker

---

## 📄 Documentación del Proyecto

- **Informe completo:** `NovaTech_Informe_Proyecto_Final.docx`
- **Presentación ejecutiva:** `NovaTech_Presentacion_Proyecto_Final.pptx`
- **Análisis de cumplimiento:** `Analisis_Cumplimiento_Rubrica.docx`

---

## 📞 Contacto

**Docente del Curso:** Herramientas de Desarrollo - TIC  
**Institución:** Universidad Tecnológica del Perú (UTP)  
**Sección:** 31597  
**Empresa:** Comercial NovaTech S.A.C.

© 2026 NovaTech S.A.C. · Desplegado con Docker + GitHub Actions + Terraform
