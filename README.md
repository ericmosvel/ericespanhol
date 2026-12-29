# Espanhol — publication

Set `SITE_URL` to the final HTTPS origin (no path) in the build environment or
`.env.production`, then run `npm run build`. This generates canonical links,
absolute social image URLs and `/sitemap.xml` advertised by `/robots.txt`.
Without a configured origin, static preview builds omit these domain-dependent
signals. Local development uses the dev server origin for preview.

The sitemap includes the homepage, `/explore/` and published MDX articles.
The diagnostic preview and 404 are excluded. Serve `dist/404.html` with HTTP
status 404 for missing URLs. Submit the deployed sitemap in Google Search Console.

### Site settings

Copy `.env.example` to `.env.production` and fill in the confirmed public values.
Restart the dev server after editing `.env`; rebuild for deployment. Defaults and
validation live in `src/config/site.ts`. Never store secrets in `PUBLIC_` settings.

- `PUBLIC_BRAND_NAME` sets the site name in SEO metadata. The visible logo and
  its accessible labels use `eric.esp`.
- `PUBLIC_WHATSAPP` takes 8–15 digits including the country code, without `+`
  or spaces. It enables both plan links and adds the WhatsApp footer link.
- `PUBLIC_CONTACT_EMAIL` and `PUBLIC_INSTAGRAM_URL` add optional footer links.
- `PUBLIC_PRIVACY_URL` and `PUBLIC_TERMS_URL` accept HTTPS URLs or paths starting
  with `/`. Unconfigured links are omitted.
- All diagnostic links use `/teste/`. `/teste-de-espanhol/` redirects there.
  Set `PUBLIC_SUPABASE_URL` to the project HTTPS URL to enable the live test.

## Diagnóstico v2

Astro genera una página estática. La Edge Function `assessment` toma las
decisiones y persiste las sesiones; la landing no necesita un adaptador SSR.
`src/components/assessment` contiene los formularios y el resultado,
`src/lib/assessment` controla la navegación y el audio. El banco, las claves,
las rúbricas y los mensajes viven en `supabase/functions/_shared`.

### Probar sin credenciales

Usa Node 24 (o la versión mínima de `package.json`) y `npm ci`.
Sin `PUBLIC_SUPABASE_URL`, `npm run dev -- --background` y `npm run preview:assessment`
ofrecen en localhost o 127.0.0.1 una API de prueba en memoria con el mismo
motor. Abre `/teste/`. El servidor local no envía correo ni guarda datos en
disco. En otros dominios, si falta la variable, se indica que no está disponible.
Usa `npm run dev -- stop` para detener el servidor de desarrollo.

```sh
npx playwright install chromium --only-shell
npm run test:all
```

Consulta [la guía de pruebas](tests/README.md) para ejecutar cada suite y leer
los informes. Playwright genera su propia compilación en `.test-dist/` con
datos de prueba y sin conexión a Supabase. Para `preview:assessment` ejecuta
primero `npm run build`.
Comprobación de la función con Deno:
`deno check --config supabase/functions/assessment/deno.json supabase/functions/assessment/index.ts`.

### Publicar

1. Con Supabase CLI autenticada, desde la raíz del repositorio:

   ```sh
   supabase link --project-ref <referencia>
   supabase db push
   supabase secrets set ASSESSMENT_ORIGIN=https://tu-dominio.example
   supabase functions deploy assessment
   ```

2. `ASSESSMENT_ORIGIN` debe coincidir exactamente con el origen de la landing
   (sin barra final). La función usa `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`
   del entorno de Supabase. El gateway permite participantes sin cuenta;
   la función comprueba origen, tamaño, límite por IP, sesión, revisión y secuencia.
   El navegador mantiene el secreto aleatorio solo en memoria. La BD guarda su
   hash y permite los RPC únicamente al rol de servicio. No publiques secretos
   en `.env.production` ni en `PUBLIC_*`.
3. Configura `PUBLIC_SUPABASE_URL`, `SITE_URL`, `PUBLIC_WHATSAPP` y
   `PUBLIC_PRIVACY_URL`, ejecuta `npm run build` y publica `dist/`.
   El CTA usa WhatsApp o, si falta, los planes de la landing.
4. El correo requiere consentimiento. Las solicitudes se registran una sola vez
   en `assessment.mail_queue`. El operador puede leer `state->>'email'` y
   `state->'report'->'result'` en `assessment.sessions` por `session_id = id`
   y marcar `sent_at` tras la entrega. No se incluye un proveedor SMTP.

### Piloto

Las vistas privadas `assessment.item_review`, `assessment.screen_review` y
`assessment.duration_review` aplican R7. La correlación requiere variación en
los datos. Los abandonos usan `pagehide` y pueden faltar si se corta la red.
Los eventos de cada sesión están en `state.events`; `state.report` contiene
las medias sin redondear, los mensajes mostrados y el resultado. En el
recorrido corto se aplica R6 incluso con A1 (T-10), pero la pantalla abreviada
solo presenta los apartados 1, 5, 6 y 7, según §8.

Audio: cada ítem AUD usa `public/audios/<nivel>/audio_<nivel>-5.mp3`.
El diálogo B1 completo está en `public/audios/B1/audio_B1-5.mp3`.
Los archivos se cargan al pulsar «Ouvir áudio», con dos reproducciones por
ítem. Al migrar desde los audios fragmentados, publica juntos la nueva
compilación de `dist/` y la función `assessment`: `question.audio` ahora
contiene una sola ruta.

## Mantenimiento

Ejecuta los comandos desde la raíz, sin compilaciones ni pruebas en curso.
Guarda los informes que quieras conservar antes de limpiar.

| Comando | Archivos generados que elimina |
| --- | --- |
| `npm run clean:build` | `dist/` |
| `npm run clean:tests` | `.test-dist/`, `coverage/`, `playwright-report/`, `test-results/` |
| `npm run clean:cache` | `.astro/.prerender/` y `node_modules/.astro/assets/` |
| `npm run clean` | Los tres grupos anteriores |

`npm run build` regenera el sitio publicable. `npm run test:all` ejecuta las
comprobaciones de TypeScript, incluidas variables y parámetros sin uso, y
regenera los informes y la compilación aislada de pruebas. `npm run check`
también ejecuta `npm run check:unused` en local y en CI. Knip busca archivos,
exportaciones y tipos sin uso. Las funciones desplegadas por separado se
declaran como puntos de entrada en `knip.json`.
