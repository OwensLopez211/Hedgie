# Plan de Desarrollo - Hedgie

## Estado Actual del MVP

### Implementado y Funcional
| Feature | Estado | Notas |
|---------|--------|-------|
| Autenticación | ✓ | Login/signup/sesión funcionando |
| Lista de Portfolios | ✓ | Lista básica sin búsqueda/filtros |
| Detalle de Portfolio | ✓ | Muestra holdings y stats |
| Copiar Portfolio | ✓ | Preview de trades y ejecución funciona |
| API Endpoints | ✓ | Todas las rutas implementadas |
| Scraper 13F | ✓ | 5 managers configurados |
| Base de datos | ✓ | Supabase integrado |

### Parcialmente Implementado
| Feature | Estado | Problema |
|---------|--------|----------|
| Pantalla Trading | ⚠ | Sin refresh en tiempo real |
| Pantalla Perfil | ⚠ | Solo UI, menú no funcional |
| Manejo de errores | ⚠ | Inconsistente entre pantallas |

### No Implementado
- Búsqueda de portfolios
- Filtros (Hedge Funds/Políticos)
- Tutorial onboarding
- Edición de perfil
- Historial de transacciones
- Gráficos de rendimiento
- Notificaciones push
- Auto-rebalanceo
- Liquidar portfolio
- Datos de políticos (STOCK Act)

---

## Plan de Desarrollo Recomendado

### Fase 1: Pulir el Core (1-2 semanas)

**Objetivo:** Hacer que las funcionalidades existentes estén completas y pulidas.

#### 1.1 Pantalla de Trading - Mejoras Críticas
- [ ] Agregar pull-to-refresh para actualizar posiciones
- [ ] Mostrar indicador de estado del mercado (abierto/cerrado)
- [ ] Agregar botón de refresh manual
- [ ] Mostrar errores al usuario (no solo console.log)

#### 1.2 Pantalla de Perfil - Conectar Funcionalidades
- [ ] Mostrar balance real de Alpaca (no hardcodeado)
- [ ] Implementar pantalla "Mis Portfolios Replicados"
- [ ] Implementar pantalla "Historial de Trades"
- [ ] Agregar edición de nombre de perfil

#### 1.3 Manejo de Errores Consistente
- [ ] Crear componente Toast/Alert reutilizable
- [ ] Mostrar errores de red al usuario
- [ ] Agregar estados de "sin conexión"

#### 1.4 UX Improvements
- [ ] Agregar skeleton loaders en lugar de spinners
- [ ] Mejorar feedback visual al ejecutar trades

---

### Fase 2: Exploración Mejorada (1 semana)

**Objetivo:** Hacer más fácil encontrar y comparar portfolios.

#### 2.1 Búsqueda de Portfolios
- [ ] Agregar barra de búsqueda en lista de portfolios
- [ ] Búsqueda en tiempo real con debounce (300ms)
- [ ] Estado "no encontrado"

#### 2.2 Filtros por Tipo
- [ ] Agregar chips/tabs: "Todos", "Hedge Funds", "Políticos"
- [ ] Contador de resultados por filtro

#### 2.3 Ordenamiento
- [ ] Ordenar por nombre (A-Z)
- [ ] Ordenar por valor total del portfolio
- [ ] Ordenar por número de holdings

---

### Fase 3: Gestión de Inversiones (2 semanas)

**Objetivo:** Permitir gestionar portfolios replicados de forma completa.

#### 3.1 Ver Mis Portfolios Replicados
- [ ] Crear tabla `user_portfolios` tracking
- [ ] Pantalla con lista de portfolios copiados
- [ ] Mostrar: monto invertido, valor actual, P&L

#### 3.2 Liquidar Portfolio
- [ ] Botón "Vender Todo" en portfolio replicado
- [ ] Confirmación con cálculo de ganancia/pérdida
- [ ] Ejecutar órdenes de venta

#### 3.3 Agregar Más Capital
- [ ] Opción de invertir más en portfolio existente
- [ ] Calcular órdenes proporcionales adicionales

---

### Fase 4: Datos y Análisis (2 semanas)

**Objetivo:** Agregar valor con datos históricos y análisis.

#### 4.1 Rendimiento Histórico
- [ ] Endpoint para calcular rendimiento 1M, 3M, 6M, 1Y
- [ ] Guardar snapshots mensuales de portfolios
- [ ] Mostrar gráfico de rendimiento en detalle

#### 4.2 Datos de Políticos (STOCK Act)
- [ ] Investigar API de capitoltrades.com
- [ ] Crear scraper para transacciones de políticos
- [ ] Agregar mínimo 3 políticos al catálogo

#### 4.3 Actualización Automática de Datos
- [ ] Cron job diario para scraping de 13F
- [ ] Detectar cambios en portfolios
- [ ] Logging de actualizaciones

---

### Fase 5: Engagement y Retención (1-2 semanas)

**Objetivo:** Mantener usuarios activos e informados.

#### 5.1 Notificaciones Push
- [ ] Setup de Expo Notifications
- [ ] Notificar cuando un manager actualiza su portfolio
- [ ] Configuración de preferencias de notificaciones

#### 5.2 Auto-Rebalanceo
- [ ] Toggle en configuración de portfolio replicado
- [ ] Ejecutar rebalanceo automático cuando hay cambios
- [ ] Notificar al usuario del rebalanceo

#### 5.3 Tutorial Onboarding
- [ ] 3-4 pantallas explicativas para nuevos usuarios
- [ ] Opción de saltar
- [ ] No mostrar después de completado

---

### Fase 6: Preparación para Producción (2 semanas)

**Objetivo:** Preparar la app para usuarios reales.

#### 6.1 Testing
- [ ] Tests unitarios para servicios críticos
- [ ] Tests de integración para flujos principales
- [ ] Testing manual de edge cases

#### 6.2 Seguridad
- [ ] Auditar manejo de API keys
- [ ] Validar inputs en backend
- [ ] Rate limiting en endpoints

#### 6.3 Performance
- [ ] Implementar caché de precios (Redis/memoria)
- [ ] Optimizar queries de base de datos
- [ ] Lazy loading de imágenes

#### 6.4 Deployment
- [ ] Setup de CI/CD
- [ ] Configurar ambiente de staging
- [ ] Preparar build de producción (iOS/Android)

---

## Recomendación de Prioridad

### Quick Wins Inmediatos (Esta semana)
1. **Balance dinámico en perfil** - 30 min
2. **Pull-to-refresh en trading** - 1 hora
3. **Indicador de mercado abierto/cerrado** - 1 hora
4. **Búsqueda básica de portfolios** - 2 horas

### Siguiente Sprint (2 semanas)
1. Completar Fase 1 completa
2. Implementar búsqueda y filtros (Fase 2)
3. Comenzar tracking de portfolios replicados

### Decisiones Pendientes

1. **¿Priorizar datos de políticos o rendimiento histórico?**
   - Políticos: Diferenciador de mercado, más atractivo
   - Rendimiento: Más útil para decisiones de inversión

2. **¿Implementar notificaciones antes de auto-rebalanceo?**
   - Las notificaciones son prerequisito para buen UX de rebalanceo

3. **¿Cuándo pasar de paper trading a dinero real?**
   - Requiere compliance, KYC, y partnership con broker

---

## Métricas de Éxito

- **Usuarios registrados** que completan al menos 1 copia de portfolio
- **Retención D7**: usuarios que vuelven después de 7 días
- **Portfolios copiados** por usuario activo
- **Valor total** en paper trading (indicador de engagement)

---

*Plan generado: Febrero 2026*
*Próxima revisión: Al completar Fase 1*
