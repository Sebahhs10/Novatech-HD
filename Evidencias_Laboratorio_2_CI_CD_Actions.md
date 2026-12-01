# EVIDENCIAS - LABORATORIO 2: CI/CD Actions

**Curso:** Herramientas de Desarrollo Profesional - TIC  
**Sección:** 31597 - Semana 18  
**Proyecto:** NovaTech HD  
**Equipo:** Sebastián Bustamante Chávez, Viviana Huarhua Paredes, Daniel Gabriel Canchanya, Jovani  
**Fecha:** Noviembre 2026

---

## 1. Objetivo del Laboratorio

Configurar un pipeline de Integración Continua (CI) y Entrega Continua (CD) automatizado mediante GitHub Actions, que valide la calidad del código mediante pruebas unitarias y empaquete la aplicación en contenedores Docker para despliegue.

---

## 2. Pipeline CI/CD Configurado

### Archivo: `.github/workflows/ci.yml`

El pipeline se activa automáticamente en cada `push` o `pull_request` a las ramas `main` y `develop`.

### Etapas del Pipeline

#### Etapa 1: CI - Pruebas Unitarias (Node.js)

| Paso | Descripción |
|------|-------------|
| Checkout | Clonar código del repositorio |
| Setup Node.js | Configurar entorno Node.js 18 |
| Ejecutar pruebas | Ejecutar `node tests/test.js` |

**Resultado:** 7 suites, 40 aserciones, 100% de éxito (40/40)

#### Etapa 2: CD - Construcción y Despliegue Docker

| Paso | Descripción |
|------|-------------|
| Construir imagen | `docker build -t novatech-app:latest .` |
| Desplegar contenedor | `docker run -d -p 8080:80 --name novatech-container novatech-app:latest` |
| Healthcheck | Validar respuesta HTTP 200 en `http://localhost:8080` |
| Limpiar recursos | Detener y eliminar contenedor de prueba |

---

## 3. Métricas del Pipeline

| Métrica | Valor |
|---------|-------|
| Total de ejecuciones | 20 runs |
| Estado de todas las ejecuciones | Success (✅) |
| Tiempo promedio de ejecución | ~33 segundos |
| Pruebas aprobadas | 40/40 |
| Código de retorno | 0 (sin errores) |
| Ramas cubiertas | `main`, `develop` |

---

## 4. Ejecuciones del Pipeline (Run #1 al #20)

>[IMAGEN: Historial de ejecuciones de GitHub Actions mostrando 20 runs con estado Success]

Cada ejecución verifica:
- ✅ Sintaxis estricta con `node --check`
- ✅ Restricciones financieras de pedidos e inventario
- ✅ Integridad de datos (códigos, estados, precios)
- ✅ Construcción exitosa de contenedor Docker
- ✅ Healthcheck HTTP 200

---

## 5. Detalle del Run #20

>[IMAGEN: Captura de pantalla del detalle del Run #20 con fases y tiempos de ejecución]

| Fase | Tiempo | Estado |
|------|--------|--------|
| CI - Pruebas Unitarias | ~15 segundos | ✅ Éxito |
| CD - Construcción Docker | ~10 segundos | ✅ Éxito |
| CD - Despliegue y Healthcheck | ~8 segundos | ✅ Éxito |
| **Total** | **~33 segundos** | ✅ Éxito |

---

## 6. Archivo Dockerfile

```dockerfile
FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY ./*.html ./
COPY style.css ./style.css
COPY script.js ./script.js
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Características:**
- Imagen base optimizada: `nginx:alpine` (ligera y segura)
- Copia de todos los activos estáticos y recursos del frontend
- Exposición del puerto estándar 80 para producción
- Aislamiento de dependencias y entorno de ejecución

---

## 7. Suite de Pruebas Unitarias

**Archivo:** `tests/test.js`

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

**Salida esperada:**
```
🧪 EJECUTANDO SUITE COMPLETA DE PRUEBAS UNITARIAS
================================================
📋 SUITE 1: Pedidos - Integridad
   ✅ Suite 1 completada (7 aserciones)
📦 SUITE 2: Inventario - Productos
   ✅ Suite 2 completada (7 aserciones)
🔐 SUITE 3: Autenticación
   ✅ Suite 3 completada (6 aserciones)
🎫 SUITE 4: Tickets / Incidencias
   ✅ Suite 4 completada (8 aserciones)
💼 SUITE 5: Reglas de Negocio
   ✅ Suite 5 completada (6 aserciones)
🔄 SUITE 6: Estados y Flujo
   ✅ Suite 6 completada (6 aserciones)
================================================
📊 RESUMEN: 6 suites, 40 aserciones
✅ TODAS LAS PRUEBAS PASARON (40/40)
================================================
```

---

## 8. Beneficios del Pipeline CI/CD

| Beneficio | Descripción |
|-----------|-------------|
| Prevención de regresiones | Cada integración se valida automáticamente |
| Detección temprana | Errores se identifican antes del despliegue |
| Calidad elevada | Estándar de 40/40 aserciones en cada release |
| Despliegue automatizado | Sin intervención manual en el pipeline |
| Retroalimentación rápida | 33 segundos promedio por ejecución |

---

## 9. Evidencias Visuales

>[IMAGEN: Captura de pantalla del archivo .github/workflows/ci.yml]

>[IMAGEN: Captura de pantalla del historial de ejecuciones en GitHub Actions]

>[IMAGEN: Captura de pantalla del detalle del Run #20]

>[IMAGEN: Captura de pantalla de la salida de terminal con las 40 pruebas en verde]

>[IMAGEN: Captura de pantalla del badge del pipeline en el README]

---

## 10. Conclusiones del Laboratorio 2

- Se configuró con éxito un pipeline CI/CD automatizado en GitHub Actions
- El pipeline ejecuta 7 suites y 40 aserciones con 100% de éxito
- Se implementó entrega continua con Docker y healthcheck HTTP
- El pipeline se ejecuta en 33 segundos promedio por run
- Todas las 20 ejecuciones del pipeline tienen estado Success
- La aplicación está lista para despliegue automatizado en producción

---

**Evidencia elaborada por:** Equipo NovaTech HD  
**Curso:** Herramientas de Desarrollo Profesional - TIC - Sección 31597
