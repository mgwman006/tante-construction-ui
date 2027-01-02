# Tante Construction UI

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:4181`.

Set `VITE_USER_MANAGER_APP_URL` to the user manager UI's base URL to enable the
organization creation link. The local value is `http://localhost:4177`.

### Site planning

Open a project site to add tasks and their activities. Both require start and
expected end dates, and activities must stay within their task's expected
timeline. Completing a project, task, or activity records its actual end date
in UTC. Complete all activities before completing their task; completed tasks
cannot accept new activities.

Existing task and activity `end_date` columns are retained as expected end
dates, preserving saved plans. The backend adds nullable `actual_end_date`
columns when schema updates are enabled.

The project manager backend must include the site planning API and the
`site_tasks` and `task_activities` tables. Hibernate creates these tables on
startup when schema updates are enabled.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t tante-construction-ui .

# Run the container
docker run -p 3000:3000 tante-construction-ui
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
