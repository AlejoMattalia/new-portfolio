# Portfolio de Alejo Mattalia

React, TypeScript y Vite. Despliegue en Vercel.

## Desarrollo

```sh
npm install
cp .env.example .env # Solo si todavía no existe .env
npm run dev
```

El servidor de Vite también atiende `/api/contact` en desarrollo. `npm run preview` sirve únicamente el frontend compilado; para probar el formulario usá `npm run dev` o Vercel.

## Formulario con Resend

El formulario envía a `/api/contact`. La función de servidor valida los campos y llama a [Resend](https://resend.com/docs/api-reference/emails/send-email). La clave nunca se envía al navegador. El destinatario se configura en el servidor y `reply_to` permite responder directamente al visitante.

Configurá estas variables en `.env` para desarrollo y en **Vercel → Project → Settings → Environment Variables** para producción:

| Variable | Valor |
| --- | --- |
| `RESEND_API_KEY` | Clave de envío creada en https://resend.com/api-keys |
| `RESEND_FROM_EMAIL` | Remitente autorizado en Resend, por ejemplo `Portfolio <contacto@tu-dominio-verificado.com>` |
| `CONTACT_TO_EMAIL` | `alejoomattalia@gmail.com` |

No uses el prefijo `VITE_` para estas variables. Las antiguas variables `VITE_EMAILJS_*` ya no se utilizan.

El ejemplo usa `Portfolio <onboarding@resend.dev>` para pruebas: Resend permite enviar desde ese remitente solamente al correo de tu propia cuenta de Resend. Para producción, verificá tu dominio en https://resend.com/domains y usá un remitente de ese dominio. Luego volvé a desplegar en Vercel para aplicar las variables.

El endpoint incluye límites de tamaño, validación, control de origen y un campo oculto contra bots. El campo oculto no reemplaza un límite de solicitudes; si recibís abuso, configurá rate limiting en el firewall de Vercel.

## Verificación

```sh
npm run build
npm run lint
npm run test:contact
```

Las pruebas del endpoint requieren Node.js 22.6 o superior y simulan Resend, sin enviar correos reales. Para verificar la entrega, configurá las credenciales, enviá un mensaje desde el formulario y revisá tu bandeja y los registros de Resend.
