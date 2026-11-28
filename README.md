# ICEOUT Rewards

Sistema web de fidelizacion para ICEOUT.

## Funcionalidades

- Registro de clientes mediante QR.
- Panel administrativo.
- Roles admin y staff.
- Gestion de clientes y tarjetas.
- Administracion de sellos.
- Historial de movimientos.
- Redencion de recompensas.

## Regla de fidelizacion

Por cada 8 sellos acumulados, el cliente puede redimir un granizado gratuito de 9 oz.

## Tecnologias

- Backend: Python, FastAPI y SQLAlchemy.
- Frontend: React y Vite.
- Base de datos: Neon PostgreSQL.
- Autenticacion: JWT.
- Proteccion de contrasenas: Argon2.

## Ejecucion local

Backend:
Desde la carpeta backend, ejecuta:

python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

Frontend:
Desde la carpeta frontend, ejecuta:

npm install
npm run dev

API: http://localhost:8000/docs

Frontend: http://localhost:5173

## Variables de entorno

Backend: DATABASE_URL, JWT_SECRET, JWT_ALGORITHM, ACCESS_TOKEN_MINUTES y STAMPS_REQUIRED.

Frontend: VITE_API_URL.

Nunca publiques archivos .env reales, contrasenas, tokens ni credenciales.

## Despliegue previsto

- Base de datos: Neon PostgreSQL.
- Backend: Render.
- Frontend: Vercel.
- Dominio propio y HTTPS: pendiente.

## Proximas fases

- Integracion oficial con Apple Wallet y Google Wallet.
- Proteccion del registro publico.
- Politica de privacidad y consentimiento.
- Migraciones con Alembic.
- Pruebas automatizadas.
- Controles antifraude.

## Estado

MVP funcional en preparacion para despliegue. Apple Wallet y Google Wallet aun no estan integrados.
