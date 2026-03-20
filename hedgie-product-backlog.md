# Proyecto Hedgie - Product Backlog

**MVP con Scrum - Historias de Usuario**

---

## Resumen Ejecutivo

### Concepto

Hedgie es una aplicación fintech que permite a inversionistas retail replicar automáticamente los portafolios de grandes gestores de fondos de cobertura (hedge funds) y políticos estadounidenses.

### ¿Cómo funciona?

- Los gestores con +$100M están obligados por la SEC a publicar trimestralmente sus posiciones (formulario 13F)
- Los políticos deben reportar transacciones +$1,000 bajo el STOCK Act
- La app replica estos portafolios automáticamente y se actualiza con cada cambio reportado

### Objetivo del MVP

Recrear un flujo similar al de Autopilot y conectarse a la API de Alpaca Paper Trading (dinero virtual) para demostrar la viabilidad técnica y validar el concepto con usuarios.

### Stack Técnico Recomendado

- **Frontend:** Next.js + TailwindCSS o React Native + Expo
- **Backend:** Node.js + Express o Next.js API routes
- **Database:** PostgreSQL / Supabase
- **APIs:** Alpaca Paper Trading, scrapers para 13F data (dataroma.com)

---

## ÉPICA 1: Onboarding y Registro

### US-001: Registro de usuario

**Como** visitante nuevo  
**Quiero** registrarme en la aplicación con email y contraseña  
**Para** poder acceder a las funcionalidades de inversión

**Criterios de aceptación:**
- Formulario con email, contraseña y confirmación de contraseña
- Validación de formato de email
- Contraseña mínimo 8 caracteres
- Mensaje de error si el email ya existe
- Email de verificación enviado

**Story Points:** 3  
**Prioridad:** Alta

---

### US-002: Login de usuario

**Como** usuario registrado  
**Quiero** iniciar sesión con mis credenciales  
**Para** acceder a mi cuenta y portafolios

**Criterios de aceptación:**
- Formulario de login con email y contraseña
- Validación de credenciales
- Mensaje de error si credenciales incorrectas
- Opción 'Olvidé mi contraseña'
- Sesión persistente

**Story Points:** 2  
**Prioridad:** Alta

---

### US-003: Tutorial inicial

**Como** usuario nuevo  
**Quiero** ver un tutorial breve al entrar por primera vez  
**Para** entender cómo funciona la replicación de portafolios

**Criterios de aceptación:**
- 3-4 pantallas explicativas con imágenes
- Opción de saltar el tutorial
- Botón 'Comenzar' al final
- No volver a mostrar después de completado

**Story Points:** 3  
**Prioridad:** Media

---

## ÉPICA 2: Exploración de Portafolios

### US-004: Ver lista de portafolios disponibles

**Como** usuario  
**Quiero** ver una lista de todos los portafolios que puedo replicar  
**Para** explorar mis opciones de inversión

**Criterios de aceptación:**
- Lista muestra: nombre, foto, rendimiento reciente
- Badge indicando tipo: 'Hedge Fund' o 'Político'
- Ordenamiento por rendimiento por defecto
- Scroll infinito o paginación
- Mínimo 5 portafolios disponibles

**Story Points:** 5  
**Prioridad:** Alta

---

### US-005: Buscar portafolios

**Como** usuario  
**Quiero** buscar portafolios por nombre del gestor  
**Para** encontrar rápidamente un portafolio específico

**Criterios de aceptación:**
- Barra de búsqueda en la parte superior
- Búsqueda en tiempo real (debounce 300ms)
- Resultados filtrados mientras escribo
- Mensaje 'No se encontraron resultados'

**Story Points:** 2  
**Prioridad:** Baja

---

### US-006: Filtrar portafolios

**Como** usuario  
**Quiero** filtrar portafolios por tipo (Hedge Fund/Político)  
**Para** ver solo los que me interesan

**Criterios de aceptación:**
- Chips o tabs para 'Todos', 'Hedge Funds', 'Políticos'
- Lista se actualiza al seleccionar filtro
- Contador de resultados mostrados

**Story Points:** 2  
**Prioridad:** Media

---

### US-007: Ver detalle de portafolio

**Como** usuario  
**Quiero** ver información detallada de un portafolio  
**Para** tomar una decisión informada antes de invertir

**Criterios de aceptación:**
- Foto y nombre del gestor
- Biografía breve (2-3 líneas)
- Rendimiento: 1M, 3M, 6M, 1Y, Total
- Gráfico de rendimiento histórico
- Top 10 posiciones actuales con % de portafolio
- Fecha del último reporte 13F/STOCK Act
- Botón 'Replicar Portafolio'

**Story Points:** 8  
**Prioridad:** Alta

---

### US-008: Ver composición completa del portafolio

**Como** usuario  
**Quiero** ver todas las posiciones del portafolio  
**Para** conocer en detalle en qué estoy invirtiendo

**Criterios de aceptación:**
- Lista completa de holdings ordenada por %
- Cada item muestra: ticker, nombre empresa, % portafolio, valor
- Botón 'Ver más' si hay más de 10 posiciones
- Suma total = 100%

**Story Points:** 3  
**Prioridad:** Media

---

## ÉPICA 3: Replicación de Portafolio

### US-009: Seleccionar monto a invertir

**Como** usuario  
**Quiero** ingresar el monto que deseo invertir  
**Para** replicar el portafolio con mi capital disponible

**Criterios de aceptación:**
- Input numérico para monto en USD
- Monto mínimo: $100
- Validación de monto disponible en cuenta
- Previsualización de comisiones (si aplica)
- Botón 'Continuar' o 'Revisar'

**Story Points:** 3  
**Prioridad:** Alta

---

### US-010: Preview de replicación

**Como** usuario  
**Quiero** ver un resumen de las acciones que se comprarán  
**Para** confirmar que todo está correcto antes de invertir

**Criterios de aceptación:**
- Lista de órdenes: ticker, cantidad de acciones, precio estimado
- Monto total de la inversión
- Advertencia sobre acciones fraccionarias (si aplica)
- Botón 'Confirmar Inversión'
- Botón 'Cancelar'

**Story Points:** 5  
**Prioridad:** Alta

---

### US-011: Confirmar inversión

**Como** usuario  
**Quiero** confirmar mi inversión  
**Para** ejecutar las órdenes de compra y replicar el portafolio

**Criterios de aceptación:**
- Modal de confirmación final
- Ejecutar órdenes a través de Alpaca API
- Loading state mientras se procesan órdenes
- Pantalla de éxito con resumen
- Mensaje de error si alguna orden falla

**Story Points:** 8  
**Prioridad:** Alta

---

### US-012: Excluir posiciones del portafolio

**Como** usuario  
**Quiero** poder excluir ciertas acciones del portafolio a replicar  
**Para** personalizar mi inversión según mis preferencias

**Criterios de aceptación:**
- Checkbox en cada posición del preview
- Al deseleccionar, el % se redistribuye proporcionalmente
- Mensaje explicando la redistribución
- Poder excluir máximo 50% de las posiciones

**Story Points:** 5  
**Prioridad:** Baja

---

## ÉPICA 4: Gestión de Portafolios

### US-013: Ver mis portafolios replicados

**Como** usuario  
**Quiero** ver una lista de todos mis portafolios activos  
**Para** monitorear mis inversiones

**Criterios de aceptación:**
- Card por cada portafolio: nombre, monto invertido, rendimiento
- Color verde/rojo según ganancia/pérdida
- Valor total de todos mis portafolios
- Rendimiento total agregado
- Tap en card para ver detalle

**Story Points:** 5  
**Prioridad:** Alta

---

### US-014: Ver detalle de mi portafolio replicado

**Como** usuario  
**Quiero** ver el detalle de un portafolio que ya repliqué  
**Para** ver mi rendimiento y posiciones actuales

**Criterios de aceptación:**
- Gráfico de rendimiento desde fecha de inversión
- Monto invertido vs valor actual
- % de ganancia/pérdida
- Lista de posiciones actuales con valores actualizados
- Fecha de última actualización del portafolio origen

**Story Points:** 8  
**Prioridad:** Alta

---

### US-015: Recibir notificación de actualización de portafolio

**Como** usuario  
**Quiero** recibir una notificación cuando el gestor actualice su portafolio  
**Para** decidir si quiero rebalancear mi inversión

**Criterios de aceptación:**
- Push notification cuando hay nuevo 13F filing
- Detalle de los cambios: compras, ventas, ajustes
- Opción 'Rebalancear ahora' o 'Ver cambios'
- Configuración para activar/desactivar notificaciones

**Story Points:** 5  
**Prioridad:** Media

---

### US-016: Rebalancear portafolio automáticamente

**Como** usuario  
**Quiero** que mi portafolio se rebalancee automáticamente  
**Para** mantenerlo sincronizado con el portafolio del gestor

**Criterios de aceptación:**
- Toggle 'Auto-rebalanceo' en configuración del portafolio
- Ejecutar órdenes automáticamente cuando hay cambios
- Notificación de rebalanceo ejecutado
- Log de todos los rebalanceos históricos

**Story Points:** 8  
**Prioridad:** Media

---

### US-017: Aportar más capital a portafolio existente

**Como** usuario  
**Quiero** agregar más dinero a un portafolio que ya repliqué  
**Para** aumentar mi inversión

**Criterios de aceptación:**
- Botón 'Agregar fondos' en detalle de portafolio
- Input de monto adicional
- Preview de nuevas compras
- Ejecución de órdenes proporcionales

**Story Points:** 5  
**Prioridad:** Baja

---

### US-018: Liquidar portafolio

**Como** usuario  
**Quiero** vender todas mis posiciones de un portafolio  
**Para** retirar mi inversión

**Criterios de aceptación:**
- Botón 'Liquidar portafolio' en configuración
- Modal de confirmación con advertencias
- Cálculo de ganancia/pérdida final
- Ejecución de órdenes de venta
- Fondos disponibles en cuenta

**Story Points:** 5  
**Prioridad:** Media

---

## ÉPICA 5: Cuenta y Configuración

### US-019: Ver saldo disponible

**Como** usuario  
**Quiero** ver mi saldo disponible en la cuenta  
**Para** saber cuánto puedo invertir

**Criterios de aceptación:**
- Saldo mostrado en home y antes de invertir
- Actualización en tiempo real después de operaciones
- Diferenciación entre 'invertido' y 'disponible'

**Story Points:** 2  
**Prioridad:** Alta

---

### US-020: Depositar fondos (Paper Trading)

**Como** usuario del MVP  
**Quiero** simular un depósito de fondos  
**Para** tener capital virtual para invertir

**Criterios de aceptación:**
- Botón 'Agregar fondos virtuales'
- Opciones: $1,000 / $5,000 / $10,000
- Actualización inmediata del saldo
- Mensaje aclarando que es dinero virtual

**Story Points:** 2  
**Prioridad:** Alta

---

### US-021: Ver perfil de usuario

**Como** usuario  
**Quiero** ver y editar mi información personal  
**Para** mantener mis datos actualizados

**Criterios de aceptación:**
- Foto de perfil, nombre, email
- Opción de editar nombre y foto
- Cambiar contraseña
- Cerrar sesión

**Story Points:** 3  
**Prioridad:** Media

---

### US-022: Ver historial de transacciones

**Como** usuario  
**Quiero** ver todas mis transacciones históricas  
**Para** llevar un registro de mi actividad

**Criterios de aceptación:**
- Lista cronológica: compras, ventas, depósitos
- Filtros por tipo de transacción y fecha
- Detalle al hacer tap: fecha, ticker, cantidad, precio

**Story Points:** 5  
**Prioridad:** Baja

---

## ÉPICA 6: Integración y Backend

### US-023: Integración con Alpaca Paper Trading API

**Como** developer  
**Necesito** conectar con Alpaca Paper Trading API  
**Para** ejecutar órdenes de compra/venta simuladas

**Criterios de aceptación:**
- Configuración de API keys en .env
- Endpoint para crear cuenta de paper trading
- Endpoint para ejecutar órdenes
- Endpoint para consultar posiciones
- Manejo de errores de API

**Story Points:** 8  
**Prioridad:** Alta

---

### US-024: Scraping de datos 13F (inicial)

**Como** developer  
**Necesito** obtener datos de 13F filings  
**Para** mostrar portafolios de hedge funds

**Criterios de aceptación:**
- Script para obtener datos de dataroma.com
- Parsear holdings y porcentajes
- Guardar en base de datos
- Actualización diaria automática
- Mínimo 5 gestores incluidos

**Story Points:** 13  
**Prioridad:** Alta

---

### US-025: API de datos de STOCK Act

**Como** developer  
**Necesito** obtener datos de transacciones de políticos  
**Para** ofrecer portafolios de políticos

**Criterios de aceptación:**
- Identificar fuente de datos (ej: capitoltrades.com API)
- Script para obtener transacciones
- Cálculo de portafolio estimado por político
- Actualización semanal
- Mínimo 3 políticos incluidos

**Story Points:** 13  
**Prioridad:** Media

---

### US-026: Sistema de caché de precios

**Como** developer  
**Necesito** cachear precios de acciones  
**Para** reducir llamadas a APIs y mejorar performance

**Criterios de aceptación:**
- Redis o sistema de caché en memoria
- Actualización de precios cada 15 minutos en horario de mercado
- Fallback a API si no hay caché
- TTL configurables

**Story Points:** 5  
**Prioridad:** Media

---

### US-027: Webhook de actualización de portafolios

**Como** developer  
**Necesito** un sistema que detecte nuevos 13F filings  
**Para** notificar a usuarios automáticamente

**Criterios de aceptación:**
- Cron job diario buscando nuevos filings
- Comparación con versión anterior del portafolio
- Trigger de notificaciones push si hay cambios >5%
- Log de todas las actualizaciones detectadas

**Story Points:** 8  
**Prioridad:** Baja

---

### US-028: Cálculo de rendimiento histórico

**Como** developer  
**Necesito** calcular el rendimiento histórico de cada portafolio  
**Para** mostrarlo en la interfaz

**Criterios de aceptación:**
- Obtener precios históricos de holdings
- Calcular rendimiento ponderado por %
- Guardar snapshots mensuales
- API endpoint que retorne rendimientos 1M, 3M, 6M, 1Y

**Story Points:** 13  
**Prioridad:** Alta

---

## Planificación de Sprints

### Sprint 1 - MVP Crítico (2 semanas)

**Objetivo:** Crear el flujo básico de exploración y replicación de portafolios con Alpaca Paper Trading

**Historias incluidas:**
- US-001: Registro de usuario
- US-002: Login de usuario
- US-004: Ver lista de portafolios disponibles
- US-007: Ver detalle de portafolio
- US-009: Seleccionar monto a invertir
- US-010: Preview de replicación
- US-011: Confirmar inversión
- US-013: Ver mis portafolios replicados
- US-014: Ver detalle de mi portafolio replicado
- US-019: Ver saldo disponible
- US-020: Depositar fondos (Paper Trading)
- US-023: Integración con Alpaca Paper Trading API
- US-024: Scraping de datos 13F (inicial)
- US-028: Cálculo de rendimiento histórico

**Total Story Points:** ~70 puntos

---

### Sprint 2 - Funcionalidades Core (2 semanas)

**Objetivo:** Agregar filtros, notificaciones, rebalanceo y portafolios de políticos

**Historias incluidas:**
- US-003: Tutorial inicial
- US-006: Filtrar portafolios
- US-008: Ver composición completa del portafolio
- US-015: Recibir notificación de actualización
- US-016: Rebalancear portafolio automáticamente
- US-018: Liquidar portafolio
- US-021: Ver perfil de usuario
- US-025: API de datos de STOCK Act
- US-026: Sistema de caché de precios

**Total Story Points:** ~45 puntos

---

### Backlog Futuro - Mejoras

**Historias para iteraciones posteriores:**
- US-005: Buscar portafolios
- US-012: Excluir posiciones del portafolio
- US-017: Aportar más capital a portafolio existente
- US-022: Ver historial de transacciones
- US-027: Webhook de actualización de portafolios

**Total Story Points:** ~20 puntos

---

## Ceremonias Scrum

### Daily Standup (15 minutos diarios)

Cada miembro del equipo responde tres preguntas:

1. ¿Qué hice ayer?
2. ¿Qué haré hoy?
3. ¿Tengo algún bloqueador?

---

### Sprint Planning (2-4 horas cada 2 semanas)

1. Revisar objetivos del sprint
2. Seleccionar historias del backlog
3. Estimar story points (planning poker)
4. Comprometerse con el sprint goal

---

### Sprint Review (1-2 horas al final del sprint)

- Demo de funcionalidades terminadas
- Feedback del Product Owner y stakeholders

---

### Sprint Retrospective (1 hora)

- ¿Qué salió bien?
- ¿Qué mejorar?
- Acciones concretas para el siguiente sprint

---

## Definition of Done (DoD)

Una historia está completada cuando cumple con todos estos criterios:

- Código committed y reviewed (pull request aprobado)
- Tests unitarios implementados y pasando
- Funcionalidad probada en ambiente de desarrollo
- Documentación técnica básica creada
- Aprobada por el Product Owner

---

## Métricas Clave

- **Velocity:** Story points completados por sprint
- **Burndown Chart:** Progreso del sprint día a día
- **Cycle Time:** Tiempo desde que una historia entra en desarrollo hasta que está 'done'
- **Sprint Goal Achievement:** Porcentaje de historias completadas del sprint

---

## Recursos y Referencias

### APIs y Servicios

- **Alpaca Paper Trading:** https://docs.alpaca.markets/docs/paper-trading
- **Dataroma (13F data):** https://www.dataroma.com/m/home.php
- **Capitol Trades (STOCK Act data):** https://www.capitoltrades.com

### Ejemplos de Hedge Funds

- Scion Asset Management – Michael Burry
- Pershing Square Capital Management – Bill Ackman
- Himalaya Capital Management – Li Lu
- Hancock Classic Value – Richard Pzena
- Appaloosa Management – David Tepper
- Renaissance Technologies – Jim Simons

### Brokers Potenciales

- Alpaca Markets: https://alpaca.markets/broker (usado por Fintual)
- Vector Capital: https://vectorcapital.cl/ecosistema-fintech/ (usado por Racional)

---

## Próximos Pasos Inmediatos

### Semana 1

**Día 1:**
- Reunión de kickoff (2h): presentar el proyecto, definir roles
- Crear repo en GitHub
- Setup herramientas (Jira/Trello, Slack)

**Día 2-3:**
- Product Owner crea el backlog inicial (10-15 user stories)
- Equipo técnico investiga APIs (Alpaca, fuentes de 13F)
- Diseñador hace wireframes de las 3 pantallas clave

**Día 4:**
- Sprint Planning: seleccionar historias para Sprint 1
- Estimar story points
- Comenzar desarrollo

**Día 5:**
- Primer Daily Standup
- Trabajo en las historias del sprint

---

**Documento creado:** Febrero 2025  
**Proyecto:** Hedgie MVP  
**Metodología:** Scrum
