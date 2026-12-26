# Sistema de diseño · Español online para brasileños

**Dirección aprobada:** Human Connection / Editorial Immersive + Soft Bento.  
**Fuente:** `D:\ESP-Landing\Manual_de_marca.pdf`, Identidad V2.0, pp. 1–14.  
**Alcance:** landing, diagnóstico e informe web. «Español online para brasileños» describe el proyecto; el nombre comercial está pendiente.

Consultar este archivo antes de diseñar o revisar una pantalla. El manual rige la identidad y el recorrido. Las recomendaciones de `ui-ux-pro-max` complementan la accesibilidad, interacción y ejecución técnica. Si una sugerencia automática contradice la marca, prevalece el manual. Los nombres de tokens y las pautas técnicas son convenciones del proyecto.

## 1. Audiencia y voz · pp. 3–4

Clases individuales online con un profesor nativo colombiano, metodología personalizada e input comprensible. Público prioritario: brasileños de 20 a 39 años, de ingresos medios, principalmente en Minas Gerais. Mostrar cómo el español permite conversar, viajar y trabajar con autonomía.

- **Esencia:** «Mais que um idioma. Um mundo de conexões.»
- **Interfaz:** portugués brasileño (`pt-BR`), trato de «você», frases breves y beneficios concretos. Evitar jerga, paternalismo y promesas de fluidez.
- **Español:** reservarlo para contenido didáctico y acentos culturales como «El mundo te espera.». Marcar esos fragmentos con `lang="es"`.
- **Evidencia:** publicar solo cifras verificadas y testimonios autorizados. Omitir el bloque si faltan; nunca simular alumnos, valoraciones o avatares.

## 2. Color y contraste · p. 5

Usar tokens por función en los componentes. Los valores hexadecimales se definen una sola vez en el tema.

| Token | Color oficial | Valor | Función |
|---|---|---|---|
| `--color-ink` | Deep Indigo | `#24204F` | Títulos, texto principal y fondos oscuros |
| `--color-action` | Electric Violet | `#6D28D9` | Acción principal, énfasis y foco sobre fondos claros |
| `--color-learning` | Soft Lavender | `#EDE9FE` | Aprendizaje y módulos |
| `--color-progress` | Pastel Mint | `#DDF3E9` | Progreso y oportunidades |
| `--color-culture` | Warm Peach | `#FCE7D8` | Experiencias y cultura |
| `--color-canvas` | Warm Canvas | `#F9F8F5` | Fondo editorial |
| `--color-surface` | Pure White | `#FFFFFF` | Formularios, superficies y texto inverso |
| `--color-muted` | Slate | `#475569` | Texto secundario sobre fondos claros |

Estado adicional del manual: `--color-action-hover: #5B21B6`. Usar los pasteles como superficies, nunca como texto sobre blanco.

| Texto / fondo | Contraste verificado |
|---|---:|
| Blanco / violeta | 7,10:1 |
| Blanco / violeta hover | 8,98:1 |
| Índigo / canvas | 14,18:1 |
| Slate / canvas | 7,14:1 |
| Violeta / lavanda | 5,98:1 |

Exigir 4,5:1 para texto normal y 3:1 para texto grande, indicadores de foco y límites necesarios para reconocer controles. Violeta e índigo solo alcanzan 2,12:1: en secciones índigo usar CTA blanco con texto índigo y foco claro separado del botón. Verificar cada recorte fotográfico con la imagen definitiva.

## 3. Tipografía · p. 6

**Plus Jakarta Sans** (`--font-sans`, respaldo `system-ui, sans-serif`) para toda la interfaz. **Lora Italic 400** (`--font-editorial`, respaldo `Georgia, serif`) solo para citas, cierres y frases culturales. Nunca en navegación, formularios ni preguntas.

| Nivel | Móvil (px) | Escritorio (px) | Peso |
|---|---:|---:|---:|
| H1 | 36–42 | 64–76 | 700–800 |
| H2 | 30–36 | 44–56 | 700–800 |
| H3 | 22–24 | 24–28 | 600–700 |
| Cuerpo | 16–18 | 16–18 | 400 |
| CTA | 16 | 16 | 600 |
| Microcopy | 14 | 14 | 400–500 |

Interlineado: 1,05–1,15 en títulos y 1,5–1,7 en cuerpo. Implementar en `rem` con interpolación fluida entre tamaños. Permitir que el texto crezca y cambie de línea; evitar cortes forzados que rompan el titular en móvil.

## 4. Fotografía y composición · pp. 7–9

Usar material propio o autorizado. Las imágenes del PDF son conceptuales y no representan al profesor. Preparar tomas horizontal y vertical, retrato, clase y detalles de trabajo. Buscar luz natural difusa, tonos crema, madera clara, ropa casual-profesional y expresión cercana. Evitar poses de catálogo y banderas decorativas.

| Medida | Regla |
|---|---|
| Contenedor global / editorial | Máximo 1440 / 1240 px, centrados |
| Margen lateral | 16 px móvil; 24–32 px escritorio |
| Separación entre secciones | 48–72 px móvil; 80–128 px escritorio |
| Separación Bento | 16–24 px |
| `--radius-control` / `--radius-card` | 12 / 24 px |
| `--radius-immersive` / `--radius-pill` | 32 / 999 px |

Alternar fotografía, texto y espacio libre. En el Bento, una pieza dominante de **Conexões** sobre lavanda acompaña a dos menores: **Carreira** sobre menta y **Viagens** sobre melocotón. En móvil apilar en ese orden. Evitar cuadrículas de tarjetas idénticas, sombras fuertes y efectos de interacción en bloques estáticos.

### Hero inmersivo

- **Escritorio:** una superficie de radio 32 px, altura orientativa de 580–680 px y columna de texto de 480–540 px. Foto a sangre, sujeto en plano medio a la derecha, mirada hacia el titular y espacio negativo a la izquierda. Añadir una capa de contraste solo si hace falta. Permitir más altura cuando el texto crezca.
- **Móvil:** texto y CTA ancho antes del retrato vertical, dentro de la misma superficie. Preservar el rostro y evitar superponer el texto sobre él.
- **Orden:** prueba social autorizada si existe, H1 único, descripción, CTA y microcopy. Sin testimonios, empezar por el H1.

| Elemento | Texto de referencia |
|---|---|
| H1 | Fale espanhol. Viva o mundo **sem traduções.** |
| Descripción | Aulas individuais e online com um professor nativo colombiano. |
| CTA principal | Descobrir meu nível |
| Microcopy | Teste gratuito · A1 ao B2 |

Destacar «sem traduções.» en violeta cuando el contraste lo permita. Mantener el título como texto HTML.

## 5. Componentes e interacción · p. 10

| Componente | Tratamiento y comportamiento |
|---|---|
| CTA primario | Píldora violeta, texto blanco, hover violeta oscuro. Lleva al diagnóstico. |
| Secundario | Píldora índigo con texto blanco. «Quero este plano» lleva al WhatsApp confirmado. |
| Outline | Fondo transparente, borde y texto índigo sobre claro. «Conhecer as aulas». |
| Inverso | Blanco con texto índigo sobre secciones oscuras. |
| Campo | Superficie blanca, radio 12 px, etiqueta visible «Seu nome». El ejemplo «Como podemos chamar você?» es una ayuda, no la etiqueta. |
| Respuesta | Radio nativo con etiqueta pulsable. Señalar selección con marca y borde, además del color. Agrupar opciones con `fieldset` y `legend`. |
| Acordeón | `details` y `summary` o botón con `aria-expanded` y `aria-controls`. Permitir activación por teclado. |
| Iconos | SVG lineales discretos y coherentes. Ocultar los decorativos a lectores de pantalla y etiquetar controles sin texto. |

Usar enlaces para navegar y botones para ejecutar acciones. Objetivos táctiles de al menos 44 × 44 px, separados al menos 8 px. Mostrar `:focus-visible` sin recortes, estado pulsado y, cuando corresponda, carga y deshabilitado. Evitar envíos duplicados. Vincular errores al campo, explicar cómo corregirlos y conservar los datos válidos.

| Interacción | Duración |
|---|---:|
| CTA o respuesta | 180 ms |
| Superficie interactiva | 220 ms |
| Acordeón | 250 ms |
| Zoom de imagen, máximo `scale(1.025)` | 350 ms |

Limitar el movimiento a lo que comunica un cambio. Con `prefers-reduced-motion: reduce`, eliminar zoom y desplazamientos no esenciales y mostrar el estado final. Ninguna función depende exclusivamente de hover.

## 6. Recorrido de la landing · p. 11

Mantener el orden de lectura y de teclado en todas las pantallas. El diagnóstico es la acción principal; el contacto comercial corresponde a los planes.

| # | Sección | Decisión de diseño |
|---:|---|---|
| 01 | `MinimalNavbar` | Reservar espacio de marca. «Método», «Sobre mim», «Planos» y «Fazer o teste». Menú móvil con nombre y estado accesibles. |
| 02 | `ImmersiveHero` | Presentar la propuesta y el CTA desde el inicio según §4. |
| 03 | `InlineTrustBar` | Diferenciadores verificables en línea: clases individuales, online y profesor nativo. |
| 04 | `EditorialBento` | Conexiones, carrera y viajes con composición asimétrica. |
| 05 | `DiagnosticShowcase` | Presentar el diagnóstico sobre índigo y repetir el CTA en variante inversa. |
| 06 | `EditorialTeacherProfile` | Retrato autorizado y presentación personal del profesor. |
| 07 | `LearningExperience` | Explicar el método con situaciones reales y énfasis en la personalización. |
| 08 | `TestimonialMosaic` | Mostrar únicamente testimonios autorizados; omitir si faltan. |
| 09 | Planes | Comparar Essencial e Intensivo con condiciones confirmadas y contacto directo. |
| 10 | `MinimalAccordion` | Resolver dudas frecuentes con respuestas verificadas. |
| 11 | `ImmersiveClosingCTA` | Imagen cultural, cierre emocional y última invitación al diagnóstico. |
| 12 | `EditorialFooter` | Fondo índigo, contacto y enlaces legales vigentes. |

## 7. Diagnóstico e informe · p. 12

1. **Orientar.** Hasta cuatro etapas de cinco preguntas. Mostrar etapa y pregunta en texto: «Etapa 2 de até 4» y «Questão 3 de 5». Mantener la experiencia libre de promoción comercial.
2. **Responder.** Permitir «Voltar» y «Continuar», conservar selecciones y trasladar el foco al enunciado al cambiar de pregunta. No indicar aciertos ni errores de conocimiento durante el test.
3. **Progresar.** Avanzar de etapa según la puntuación mínima aprobada. El ejemplo del PDF no es una pregunta real. No deducir umbrales, audios ni cuestionarios.
4. **Entregar valor.** Mostrar gratis el nivel estimado A1, A2, B1 o B2 antes de solicitar datos. Ofrecer un mensaje acogedor para nivel inicial. Aclarar que es orientativo y no certifica el MCER.
5. **Ofrecer el informe ampliado.** Registro voluntario con nombre, WhatsApp, correo y objetivo. Explicar el tratamiento de datos y solicitar el consentimiento correspondiente. El informe se consulta en la web; rechazar el registro conserva el resultado básico.

## 8. Implementación · Astro 7 y Tailwind CSS 4

- Definir los tokens de color, familia y radio en `@theme`. Consumir utilidades semánticas como `bg-canvas`, `text-ink`, `bg-action` y `rounded-immersive`. Centralizar medidas y tiempos reutilizados.
- Renderizar el contenido editorial como HTML semántico en Astro. Reservar JavaScript para interacción real, especialmente el diagnóstico. Usar `lang="pt-BR"`, jerarquía de encabezados y regiones de navegación, contenido y pie.
- Optimizar imágenes locales con `astro:assets`. Usar fuentes adaptadas al encuadre, `srcset` y `sizes`, dimensiones reservadas y formatos modernos. Priorizar la imagen principal visible; diferir las situadas fuera de pantalla.
- Cargar solo pesos y estilos necesarios con soporte de acentos portugueses y españoles. Evitar desplazamientos al cargar fuentes e imágenes; objetivo CLS < 0,1.
- Diseñar desde móvil. Ampliar la retícula cuando el contenido tenga espacio, sin reordenar el DOM ni bloquear el zoom.

## 9. Publicación y control de calidad · pp. 13–14

**Pendientes de aprobación:** nombre y logotipo, fotografías definitivas, testimonios y permisos, precios y moneda BRL, WhatsApp, políticas, privacidad y consentimiento, preguntas, audios y puntuación. Los importes y piezas promocionales de la p. 13 son ilustrativos. No publicarlos como oferta vigente.

Antes de publicar:

- [ ] Revisar a 375, 768, 1024 y 1440 px y con zoom al 200 %: sin desbordamiento horizontal, recortes de texto ni pérdida de controles.
- [ ] Comprobar el encuadre del hero, la legibilidad sobre fotografía y el contraste de todos los estados.
- [ ] Recorrer navegación, CTA, FAQ, test y formulario con teclado. Verificar foco visible, etiquetas, anuncios de estado y movimiento reducido.
- [ ] Revisar textos alternativos según la función de la imagen; usar `alt=""` en imágenes decorativas.
- [ ] Confirmar el acceso al resultado sin registro y la ausencia de indicaciones de acierto durante la prueba.
- [ ] Validar enlaces, permisos, información comercial y textos legales con datos reales.
