# Documentación de Usuario: Adjuntar Recibos a Gastos

## Descripción General

La funcionalidad de adjuntar recibos permite a los usuarios guardar imágenes de comprobantes junto con cada gasto registrado. Los recibos pueden ser agregados mediante:
- Selección de archivo desde el sistema
- Captura directa con la cámara del dispositivo

Esta característica mejora la trazabilidad de los gastos y facilita la gestión de documentación fiscal.

---

## Flujo de Usuario

### 1. Agregar Recibo al Crear un Nuevo Gasto

#### Paso 1: Formulario con Sección de Recibo

Al acceder al formulario de "Añadir Gasto", verás una nueva sección dedicada a adjuntar recibos. Esta sección te ofrece dos opciones: capturar una foto directamente con la cámara o seleccionar un archivo de tu dispositivo.

![Formulario con cargador de recibos](images/receipt-attachment-1-form-with-uploader.png)

**Características visibles:**
- Área de drop zone con iconos visuales
- Botón "Capturar Foto" con icono de cámara
- Botón "Seleccionar Archivo" con icono de carpeta
- Información de formatos aceptados (JPG, JPEG, PNG)
- Límite de tamaño (máximo 5MB)

---

#### Paso 2: Vista Previa del Recibo Adjuntado

Una vez seleccionado o capturado el recibo, el sistema muestra una vista previa con el thumbnail de la imagen, información del archivo y opciones para visualizarlo o eliminarlo.

![Recibo adjuntado con vista previa](images/receipt-attachment-2-file-uploaded.png)

**Características visibles:**
- ✅ Indicador verde de éxito
- Miniatura del recibo cargado
- Nombre del archivo y tamaño
- Fecha y hora de subida
- Botones de acción: "Vista Previa" y "Eliminar"

---

#### Paso 3: Modal de Vista Previa Completa

Al hacer clic en "Vista Previa", se abre un modal que muestra el recibo en tamaño completo con toda la metadata asociada.

![Modal de vista previa del recibo](images/receipt-attachment-3-preview-modal.png)

**Características visibles:**
- Imagen del recibo en alta calidad
- Metadata completa (nombre, tamaño, fecha, tipo MIME)
- Botón "Descargar" para guardar el recibo en el dispositivo
- Botón de cierre (X) en la esquina superior

**Acciones disponibles:**
- **Descargar**: Guarda el recibo en tu dispositivo
- **Cerrar**: Cierra el modal y vuelve al formulario

---

### 2. Visualizar Recibos en la Lista de Gastos

Los gastos que tienen recibos adjuntos se identifican con un icono de clip 📎, permitiendo identificar rápidamente cuáles gastos están documentados.

![Lista de gastos con indicadores de recibo](images/receipt-attachment-4-expense-list.png)

**Características visibles:**
- Icono 📎 junto a gastos con recibo
- Gastos sin icono indican que no tienen recibo
- Categorías identificadas con colores
- Leyenda explicativa al final de la lista

**Beneficios:**
- Identificación visual inmediata de gastos documentados
- Fácil filtrado y búsqueda
- Mejor organización de la información

---

### 3. Ver Detalles del Gasto con Recibo

Al hacer clic en "Ver detalles" de un gasto con recibo, se abre un modal que muestra toda la información del gasto junto con la sección dedicada al recibo adjunto.

![Detalle de gasto con recibo](images/receipt-attachment-5-expense-detail.png)

**Características visibles:**
- Información completa del gasto (fecha, cantidad, categoría, descripción)
- Sección "Recibo Adjunto" claramente identificada
- Thumbnail del recibo con metadata
- Múltiples acciones: Ver completo, Descargar, Compartir

**Acciones disponibles:**
- **Ver**: Abre el modal de vista previa en tamaño completo
- **Descargar**: Descarga el recibo al dispositivo
- **Compartir**: Comparte el recibo vía apps instaladas (móvil)

---

### 4. Dashboard con Estadísticas de Recibos

El Dashboard incluye una nueva tarjeta que muestra las estadísticas de recibos adjuntos, permitiendo conocer el nivel de documentación de tus gastos.

![Dashboard con estadísticas de recibos](images/receipt-attachment-6-dashboard.png)

**Características visibles:**
- Card "Recibos Adjuntos" mostrando el total (32 recibos)
- Porcentaje de gastos documentados (71%)
- Sección "Gastos recientes con recibos"
- Indicador de estado de documentación

**Métricas mostradas:**
- **Total de recibos**: Número total de gastos con recibo adjunto
- **Porcentaje documentado**: % de gastos que tienen recibo
- **Estado**: Desglose visual del nivel de documentación

**Beneficios:**
- Visión rápida del nivel de documentación
- Motivación para documentar más gastos
- Identificación de patrones

---

### 5. Exportar Datos con Recibos

Al exportar tus datos, tienes la opción de incluir los recibos adjuntos. El sistema generará un archivo ZIP que contiene el CSV de gastos y una carpeta con todos los recibos.

![Modal de exportación con opción de recibos](images/receipt-attachment-7-export-modal.png)

**Características visibles:**
- Checkbox "Incluir recibos adjuntos"
- Vista previa de la estructura del ZIP
- Estimación del tamaño total del archivo
- Resumen de archivos a exportar

**Estructura del ZIP exportado:**
```
export_22-10-2025.zip
├── expenses.csv (lista de gastos)
└── receipts/
    ├── receipt_[expense-id-1].jpg
    ├── receipt_[expense-id-2].jpg
    └── ...
```

**Información mostrada:**
- Número total de recibos a incluir (32)
- Tamaño estimado del archivo (125.8 MB)
- Estructura de carpetas del ZIP
- Advertencia sobre el tiempo de generación si hay muchos archivos

---

### 6. Captura con Cámara (Dispositivos Móviles)

En dispositivos móviles, al seleccionar "Capturar Foto", se activa la cámara con una interfaz optimizada para capturar recibos.

![Interfaz de captura con cámara móvil](images/receipt-attachment-8-mobile-camera.png)

**Características visibles:**
- Vista previa de la cámara en tiempo real
- Guías de esquina para alinear el recibo
- Rejilla de alineación para mejor encuadre
- Indicador "Recibo detectado" (verde)
- Modo indicado en la parte superior: "Modo Recibo"
- Botón de captura circular en la parte inferior

**Funcionalidades especiales:**
- **Auto-detección**: El sistema intenta detectar los bordes del recibo
- **Guías visuales**: Ayudan a centrar y alinear el documento
- **Indicador de estado**: Confirma cuando el recibo está bien posicionado

**Proceso de captura:**
1. Abre el formulario de nuevo gasto en tu móvil
2. Pulsa "Capturar Foto"
3. La cámara se activa con las guías
4. Alinea el recibo con las guías de esquina
5. Espera la confirmación "Recibo detectado"
6. Pulsa el botón circular para capturar
7. El recibo se procesa y adjunta automáticamente

---

## Casos de Uso

### Caso 1: Usuario Móvil en el Punto de Venta
**Escenario**: Usuario hace una compra y quiere registrar el gasto inmediatamente.

**Flujo**:
1. Abre la app en el móvil
2. Navega a "Añadir Gasto"
3. Completa los datos básicos (fecha, cantidad, categoría, descripción)
4. Pulsa "Capturar Foto"
5. Alinea el recibo con las guías de la cámara
6. Toma la foto cuando aparece "Recibo detectado"
7. Confirma y guarda el gasto

**Tiempo estimado**: 30-45 segundos

**Resultado**: Gasto registrado con recibo adjunto, listo para consultas futuras.

---

### Caso 2: Usuario Desktop con Recibos Escaneados
**Escenario**: Usuario tiene recibos escaneados en su ordenador.

**Flujo**:
1. Accede a la aplicación web desde el navegador
2. Navega a "Añadir Gasto"
3. Completa los datos del gasto
4. Pulsa "Seleccionar Archivo"
5. Busca y selecciona el archivo JPG del recibo escaneado
6. Ve la vista previa del recibo adjuntado
7. Guarda el gasto

**Tiempo estimado**: 1 minuto

**Resultado**: Gasto con recibo escaneado perfectamente organizado.

---

### Caso 3: Agregar Recibo a Gasto Existente
**Escenario**: Usuario registró un gasto sin recibo y luego lo encuentra.

**Flujo**:
1. Busca el gasto en "Todos los Gastos"
2. Pulsa "Ver detalles"
3. Pulsa "Editar"
4. En la sección de recibo pulsa "Seleccionar Archivo" o "Capturar Foto"
5. Adjunta el recibo encontrado
6. Guarda los cambios

**Tiempo estimado**: 45 segundos

**Resultado**: Gasto actualizado con su recibo correspondiente.

---

### Caso 4: Revisar Gastos Documentados
**Escenario**: Usuario quiere revisar qué gastos tienen recibo.

**Flujo**:
1. Navega a "Todos los Gastos"
2. Observa los iconos 📎 que indican recibos adjuntos
3. Puede filtrar por "Con recibo" (próxima funcionalidad)
4. Abre detalles de cualquier gasto para ver su recibo

**Tiempo estimado**: 2-3 minutos (revisión)

**Resultado**: Visión clara de la documentación de gastos.

---

### Caso 5: Exportar para Contabilidad
**Escenario**: Usuario necesita enviar gastos con recibos a su contador.

**Flujo**:
1. Navega a la sección de exportación
2. Selecciona formato CSV
3. Marca checkbox "Incluir recibos adjuntos"
4. Pulsa "Exportar"
5. Espera a que se genere el ZIP
6. Descarga el archivo
7. Envía el ZIP al contador vía email

**Tiempo estimado**: 2-3 minutos (dependiendo del número de recibos)

**Resultado**: Archivo ZIP con CSV y carpeta de recibos listos para auditoría.

---

## Especificaciones Técnicas de la Imagen

### Formatos Aceptados
- **JPG / JPEG**: Principal formato recomendado (mejor compresión)
- **PNG**: Alternativa para mejor calidad (archivos más grandes)

### Limitaciones
- **Tamaño máximo**: 5 MB por imagen
- **Resolución recomendada**: 1920x1080 píxels o menor
- **Compresión automática**: Si la imagen supera 2 MB, se comprime automáticamente al 85% de calidad

### Validaciones
- ✅ Formato de archivo válido (JPG, JPEG, PNG)
- ✅ Tamaño dentro del límite (< 5 MB)
- ✅ Imagen no corrupta
- ❌ Archivos de video no permitidos
- ❌ Archivos PDF no soportados (futura funcionalidad)
- ❌ Formatos SVG, GIF, WEBP no soportados

---

## Ventajas para el Usuario

### 🎯 Trazabilidad Completa
- Todos los gastos respaldados con comprobantes visuales
- Facilita auditorías y revisiones fiscales
- Cumplimiento de requisitos contables

### 📊 Mejor Organización
- Centraliza gastos y documentación en un solo lugar
- Reduce pérdida de recibos físicos
- Búsqueda rápida de comprobantes

### 💼 Utilidad Fiscal
- Documentación lista para declaraciones de impuestos
- Exportación fácil para contadores y asesores
- Respaldo digital permanente

### 🚀 Experiencia Fluida
- Captura instantánea desde móvil en punto de venta
- Integración natural en el flujo de registro de gastos
- Sin necesidad de apps adicionales

### 🌐 Multiplataforma
- Funciona en móvil, tablet y desktop
- Sincronización automática mediante localStorage
- Acceso offline completo

### 🔒 Seguridad y Privacidad
- Datos almacenados localmente en tu dispositivo
- No se envían recibos a servidores externos
- Control total sobre tus documentos

---

## Preguntas Frecuentes (FAQ)

### ¿Es obligatorio adjuntar un recibo?
No, el recibo es completamente opcional. Puedes crear gastos sin recibo sin ningún problema.

### ¿Puedo agregar un recibo después de crear el gasto?
Sí, puedes editar cualquier gasto existente y agregar, cambiar o eliminar el recibo en cualquier momento.

### ¿Qué pasa si mi recibo es mayor a 5MB?
La aplicación te mostrará un error y te pedirá que comprimas la imagen antes de subirla. Puedes usar herramientas online gratuitas o ajustar la calidad de la foto en tu móvil.

### ¿Los recibos se guardan en mi dispositivo?
Sí, los recibos se almacenan en el navegador mediante IndexedDB, junto con la base de datos SQLite de la aplicación. Todo es local y offline.

### ¿Puedo descargar mis recibos?
Sí, desde el detalle de cada gasto hay un botón "Descargar" para guardar el recibo en tu dispositivo como archivo JPG/PNG.

### ¿Funciona sin conexión a internet?
Sí, la aplicación funciona completamente offline una vez cargada. Puedes capturar, adjuntar y visualizar recibos sin conexión.

### ¿Puedo ver el recibo en pantalla completa?
Sí, hay un botón de "Vista Previa" que abre el recibo en un modal ampliado con zoom.

### ¿Qué pasa si borro el navegador?
Si borras los datos del navegador (caché, localStorage, IndexedDB), perderás todos los gastos y recibos. Te recomendamos exportar tus datos periódicamente.

### ¿Puedo tener varios recibos por gasto?
En la versión actual, cada gasto puede tener solo un recibo. En futuras versiones se permitirán múltiples recibos por gasto.

### ¿La compresión automática afecta la calidad?
La compresión mantiene el 85% de calidad, lo cual es suficiente para leer todos los detalles del recibo. En la mayoría de casos, la diferencia es imperceptible.

### ¿Funciona la cámara en todos los navegadores?
La captura con cámara funciona en navegadores modernos (Chrome, Firefox, Safari, Edge) que soporten la API `getUserMedia`. En navegadores antiguos, solo estará disponible la opción de seleccionar archivo.

### ¿Puedo compartir un recibo?
Sí, en la vista de detalles del gasto hay un botón "Compartir" que permite compartir el recibo vía apps instaladas (móvil) o descargarlo para enviarlo manualmente (desktop).

---

## Compatibilidad

### Navegadores Soportados
- ✅ **Chrome 90+** (Desktop y Mobile)
- ✅ **Firefox 88+** (Desktop y Mobile)
- ✅ **Safari 14+** (Desktop y Mobile iOS)
- ✅ **Edge 90+**
- ⚠️ **Internet Explorer**: No soportado

### Dispositivos
- ✅ **Smartphones** (Android/iOS)
- ✅ **Tablets** (Android/iOS)
- ✅ **Ordenadores** (Windows/Mac/Linux)

### Funcionalidades por Dispositivo

| Funcionalidad | Móvil | Tablet | Desktop |
|--------------|-------|--------|---------|
| Capturar foto con cámara | ✅ | ✅ | ⚠️* |
| Seleccionar archivo | ✅ | ✅ | ✅ |
| Vista previa | ✅ | ✅ | ✅ |
| Descargar recibo | ✅ | ✅ | ✅ |
| Compartir recibo | ✅ | ✅ | ⚠️** |
| Compresión automática | ✅ | ✅ | ✅ |
| Exportación con ZIP | ✅ | ✅ | ✅ |

*Requiere webcam conectada
**Solo descarga, compartir nativo no disponible en desktop

---

## Próximas Mejoras

### Versión 2.0 (Planificada)
- 📄 **Soporte para archivos PDF**: Permitir adjuntar recibos en formato PDF
- 🔍 **OCR (Reconocimiento de texto)**: Extraer datos del recibo automáticamente (cantidad, fecha, comercio)
- ☁️ **Sincronización en la nube**: Backup automático de recibos
- 📱 **App nativa para iOS/Android**: Experiencia optimizada para móviles
- 🗜️ **Compresión inteligente**: Algoritmos mejorados para reducir tamaño sin perder calidad
- 🎨 **Edición básica de imágenes**: Recortar, rotar, ajustar brillo/contraste
- 📎 **Múltiples recibos por gasto**: Adjuntar varios comprobantes a un mismo gasto
- 🏷️ **Etiquetado automático**: Detectar categoría del gasto desde el recibo

### Versión 3.0 (Exploración)
- 🤖 **IA para clasificación**: Clasificar automáticamente gastos basándose en el contenido del recibo
- 📊 **Análisis de recibos**: Estadísticas sobre comercios más frecuentes, patrones de compra
- 🔗 **Integración con contabilidad**: Exportar directamente a software contable (QuickBooks, Xero)
- 🌍 **Multi-moneda**: Detectar moneda en recibos extranjeros
- 📧 **Import vía email**: Reenviar recibos por correo para importarlos automáticamente

---

## Glosario

- **Recibo/Comprobante**: Documento que acredita una transacción económica
- **IndexedDB**: Base de datos del navegador para almacenar archivos grandes
- **Blob**: Objeto binario que representa un archivo en memoria
- **Thumbnail**: Miniatura o versión reducida de una imagen
- **MIME Type**: Tipo de archivo (image/jpeg, image/png)
- **Compresión**: Reducción del tamaño de archivo manteniendo calidad aceptable
- **OCR**: Reconocimiento Óptico de Caracteres (extraer texto de imágenes)
- **ZIP**: Formato de archivo comprimido que contiene múltiples archivos

---

## Soporte y Contacto

Si tienes dudas o problemas con la funcionalidad de adjuntar recibos:

1. **Consulta este manual**: La mayoría de preguntas están respondidas en las secciones anteriores
2. **Revisa el FAQ**: Soluciones a problemas comunes
3. **Contacta al equipo de desarrollo**: [Crear issue en GitHub](https://github.com/cristoj/expense-tracker-ia/issues)

---

**Fecha de última actualización**: 22 de octubre de 2025
**Versión del documento**: 2.0
**Autor**: Equipo Expense Tracker AI
