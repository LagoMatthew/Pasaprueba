# PasaPrueba · Demo de Builder Day

PasaPrueba contrasta una entrega con lo que pidió el profesor y distingue evidencia encontrada de un criterio no verificable.

- [Semáforo público](https://pasaprueba.vercel.app/): checklist manual guardado en Supabase.
- [Revisión guiada](https://pasaprueba.vercel.app/review.html): informe/tarea o repositorio público.
- Para probar sin archivo, pulsa **Cargar ejemplo**, confirma el consentimiento y pulsa **Analizar entrega**.

## Qué incluye

- Cargar un instructivo y un borrador PDF con texto, DOCX, TXT o MD (hasta 5 MB) o pegar el contenido. El lector extrae texto localmente; no hace OCR ni verifica el aspecto visual original.
- Revisar el último commit de la rama predeterminada de un repositorio público de GitHub. Lee una muestra de archivos y resultados disponibles de comprobaciones del mismo commit. No ejecuta código externo, no escribe en GitHub ni afirma que todos los tests pasaron cuando no hay evidencia.
- Informe con puntos fuertes, criterios, evidencia y acciones concretas. La pregunta opcional orienta el asesoramiento del modelo. El modo básico es determinístico y está rotulado como tal.
- Inicio de sesión para cuentas ya confirmadas con Supabase. No hay registro público ni historial de análisis en esta demo; los análisis no requieren cuenta.

## Diseño y calidad

- **Usabilidad:** instrucciones en español, controles identificables, vistas por tipo de entrega, estados visibles de carga y error, cancelación y ejemplos de un clic. Etiquetas de estado con texto, foco de teclado visible y diseño adaptable. No es una auditoría completa de accesibilidad.
- **Rendimiento:** los lectores PDF/DOCX cargan bajo demanda; el servidor recorta entradas y limita las lecturas de GitHub. Objetivo para una revisión típica: menos de 20 segundos; el cliente cancela la espera a los 30 segundos. La disponibilidad y latencia del proveedor no tienen garantía en esta demo.
- **Privacidad:** el servidor no guarda archivos ni el texto de informes en la base de datos. Una revisión con IA envía los extractos consentidos al proveedor; no ingresar datos personales ni secretos. No hay claves de servidor en GitHub. El checklist manual es una función separada con guardado por navegador.
- **Límites:** 5 solicitudes diarias de IA por identificador de conexión y 60 para la demo. Un identificador derivado de la conexión limita el abuso; no se guarda la IP en la tabla de cuota.

## Desarrollo

Vercel sirve la interfaz estática y ejecuta `api/review.js`. Para que el modo generativo funcione, el equipo debe habilitar Vercel AI Gateway. El servidor intenta usar la identidad de Vercel y vuelve al modo básico si el proveedor no responde. La cuota requiere `PASAPRUEBA_QUOTA_SECRET` configurado en Vercel con el valor privado generado por su migración. No copies ese valor a GitHub ni al navegador. Para ejecutar las pruebas sin servicios externos: `node --test test/review.test.cjs`.

Alcance: la revisión orienta; no certifica que un proyecto esté listo ni sustituye la evaluación del docente.
