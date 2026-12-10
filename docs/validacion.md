# Validación de PasaPrueba para la presentación

## Requisitos funcionales

| Requisito | Estado en la demo |
|---|---|
| Subir instructivo y borrador o pegar texto | Implementado: PDF con texto, DOCX, TXT y MD. Prueba de texto completada; carga de archivo no comprobada de extremo a extremo. |
| Revisar un informe y ordenar los criterios | Verificado con ejemplos en el navegador y contra la API. El modo básico separa listas y cita coincidencias de texto. No hace OCR ni comprueba el diseño de página. |
| Revisar un repositorio GitHub | Verificado con un repo público. Lee una muestra de archivos y muestra el commit. Consulta controles disponibles del mismo commit sin ejecutar código ni confundir ausencia de resultados con aprobación. |
| Mostrar puntos fuertes, faltantes y cómo corregir | Implementado en ambos modos; el nivel básico no interpreta preguntas libres ni emite veredictos sin evidencia. |
| Asistente generativo | Integrado en el servidor con límites y consentimiento. Activación pendiente: Vercel rechazó la prueba hasta habilitar el crédito. El modo básico se identifica como tal. |
| Autenticación | Inicio y cierre para cuentas ya confirmadas en Supabase. No se verificó una cuenta real en esta sesión. No incluye registro público ni sincronización del historial. |
| Semáforo manual | Verificado: guarda el checklist, notas, requisitos propios y filtros. El resumen se puede copiar. |

## Evaluación heurística inicial

| Principio | Evidencia en la interfaz |
|---|---|
| Visibilidad del estado | Mensajes de extracción, análisis, cancelación, error y resultado. |
| Lenguaje familiar | «Instructivo o rúbrica», «Tu borrador», «Cómo corregirlo». |
| Control y libertad | Cancelar un análisis, editar el extracto, regresar al semáforo. |
| Consistencia | Mismo flujo, controles y estructura de resultados en ambos modos. |
| Prevención de errores | Datos obligatorios, validación de URL, formatos y tamaño, aviso sobre datos sensibles. |
| Reconocimiento | Etiquetas visibles, ejemplos y pasos numerados. |
| Eficiencia | Ejemplo de un clic, texto pegado, navegación de pestañas con flechas. |
| Diseño mínimo | Una decisión inicial y solo los campos necesarios para el modo elegido. |
| Recuperación de errores | Mensajes con una salida: texto alternativo, límite de archivo, reintento o modo básico. |
| Ayuda y documentación | Pistas junto a los campos, explicación de «No verificable», [guía de uso](../README.md). |

Esta revisión aplica principios de [Jakob Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/); no equivale a una auditoría formal ni a certificación de accesibilidad.

## Requisitos no funcionales

- **Rendimiento:** en una prueba de cada ruta pública, el modo básico respondió en aproximadamente 5,7 s (informe) y 3,3 s (GitHub). Son mediciones puntuales, no un promedio ni una garantía. Los lectores se cargan bajo demanda y el cliente permite cancelar la espera.
- **Accesibilidad:** diseño adaptable, etiquetas de campos y estados textuales, foco visible, pestañas con teclado, mensajes de estado anunciables y enlace para saltar al contenido.
- **Privacidad y seguridad:** consentimiento antes del análisis, texto extraído localmente, sin almacenar informes en la base de datos de PasaPrueba, credenciales de servidor fuera del repo y cuota de uso. No envíes información confidencial.
- **Pruebas:** `node --test test/review.test.cjs` ejecutó 5 comprobaciones correctas sobre el endpoint y sus validaciones. No son una certificación del modelo, del registro o de la protección de datos.
