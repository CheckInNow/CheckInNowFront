# CheckInNow Frontend

Frontend for a conference platform. It provides the CheckInNow web application and communicates with the CheckInNow API.

## What it does

- **Routing:** home page and routes for login, registration and email confirmation.
- **API client:** reusable HTTP client configured through `VITE_API_BASE_URL`.
- **Authentication:** login, registration, email confirmation and Google login screens are planned for upcoming tasks.

## Tech Stack

* **Framework:** React 19.3.1
* **Language:** TypeScript 6.0.3
* **Build Tool:** Vite 8.3.6
* **Styling:** Tailwind CSS 3.4.19 + PostCSS 8.5.32 + Autoprefixer 10.6.2
* **UI Components:** shadcn 4.23.0 + @base-ui/react 1.9.0
* **Icons & Fonts:** lucide-react 1.70.0 + Geist 5.3.0
* **Linting:** ESLint 10.14.0 + typescript-eslint 8.72.1

## Getting started

You need Node.js and npm. The backend is optional when running the frontend UI, but is required for API requests.

### Run with Vite

```bash
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, create the local environment file with:

```powershell
Copy-Item .env.example .env.local
```

Set the API base URL in `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Vite prints the frontend URL in the console. It is usually `http://localhost:5173`.

Do not commit `.env.local`. Frontend variables prefixed with `VITE_` are available in the browser and must not contain secrets.

### Run with the API

Run the backend separately by following the instructions in the CheckInNow API repository.

With Docker Compose, the API is available at `http://localhost:8080`. Scalar API documentation is available at:

```text
http://localhost:8080/scalar/v1
```

The API's `Cors__Origin` setting must match the frontend URL printed by Vite. The default local origin is `http://localhost:5173`.

A public endpoint for testing the API connection is:

```text
GET /api/conferences/?page=1&pageSize=10
```

## Routes

- `/` — home page
- `/login` — login placeholder
- `/register` — registration placeholder
- `/confirm-email` — email confirmation placeholder

## Scripts

```bash
npm run dev
```

Starts the development server.

```bash
npm run lint
```

Runs ESLint.

```bash
npm run build
```

Runs the TypeScript checks and creates a production build.