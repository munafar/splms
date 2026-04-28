# SPLMS App

Modern e-commerce platforms offer self-service locker systems that allow delivery agents to drop off packages for customers to collect later. Instead of bringing parcels directly to homes, deliveries can be sent to secure locker stations placed in convenient public locations like malls, office buildings, or residential complexes.

This project is a backend application for a self-service parcel locker platform, built with Node.js, TypeScript, Prisma ORM, PostgreSQL, and Docker Compose.

## Stack

- Node.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Docker / Docker Compose

## Versions Used

Tested with:

- Node.js: v24.14.x
- npm: 11.11.x
- Prisma: 7.x
- PostgreSQL: 18.3
- Docker Desktop: 4.68.0
- Docker Engine: 29.3.1

## What’s Integrated

This project already includes:

- Dockerized application container
- PostgreSQL database container
- Prisma ORM integration
- Prisma migration workflow
- Docker Compose orchestration
- Environment-based configuration through `.env`
- Production-style startup flow for running database migrations before starting the app

## Prerequisites

Make sure you have installed:

- Docker Desktop
- Docker Compose

## Environment Variables

Create a `.env` file in the project root.

Example:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=splms_db
POSTGRES_PORT=5432
```

The application container builds its database connection using these values.

## Docker Services

This project uses two services:

- `postgres` — PostgreSQL database
- `app` — application service

Inside Docker Compose, the application connects to the database using the hostname `postgres`, not `localhost`.

## How to Run

Build and start all services:

```bash
docker compose up --build
```

Run in detached mode:

```bash
docker compose up --build -d
```

Stop the services:

```bash
docker compose down
```

Stop and remove volumes:

```bash
docker compose down -v
```

## Ports

Application:

```text
http://localhost:5000
```

Database:

```text
localhost:5432
```

The application container maps port `3000` to port `5000` on the host machine.

## Prisma Migration Behavior

If the `app` service uses a startup command such as:

```yaml
command: >
    sh -c "npx prisma migrate deploy --schema=./src/infrastructure/db/prisma/schema.prisma && node dist/server.js"
```

then every time the application container starts, it will:

1. Run `prisma migrate deploy`
2. Apply any pending migrations
3. Start the compiled application

If no migrations are pending, the app continues to start normally. Prisma documents `migrate deploy` as the production command for applying existing migration files. [web:457][web:464]

## Seeding

Database seeding does not run automatically with `prisma migrate deploy`.

If needed, run seed explicitly:

```bash
npx prisma db seed
```

## First-Time Startup Flow

On first startup:

1. PostgreSQL container starts
2. Docker waits for the database healthcheck to pass
3. Application container starts
4. Prisma migrations run if included in the startup command
5. Application server starts

## Useful Commands

Start everything:

```bash
docker compose up --build
```

Rebuild only the app:

```bash
docker compose up --build app
```

Rebuild app without cache:

```bash
docker compose build --no-cache app
docker compose up app
```

Stop all services:

```bash
docker compose down
```

Remove services and database volume:

```bash
docker compose down -v
```

## Approach

I focused on building a working backend setup that is easy to run locally and reproducible across environments. I used Docker Compose to coordinate the application and PostgreSQL database, and Prisma ORM to manage database access and migrations. This approach keeps the project setup simple and reduces manual environment configuration for reviewers. [web:602][web:620]

## Assumptions

- The project is evaluated primarily as a backend service.
- PostgreSQL is the main relational database used by the application.
- Docker Compose is the intended local execution workflow.
- Migrations should be runnable as part of container startup in a production-style environment.
- Seeding is optional and should be triggered explicitly when needed. [web:605][web:618]

## Trade-offs

- I prioritized a stable Dockerized setup and reliable database startup flow over adding more non-essential features.
- I used Docker Compose because it is straightforward and practical for local orchestration, even though more advanced deployment platforms could be used in a larger production environment.
- I kept the README focused on setup, execution, and key decisions so that another developer or reviewer can run the project quickly without extra context. [web:602][web:614]

## Notes

- Use `postgres` as the database host inside Docker
- Use `localhost` only from your own machine
- Do not commit `.env` to source control
- Commit Docker, Prisma schema, and migration files to source control

## Troubleshooting

### App cannot connect to database

Check that:

- the `postgres` service is healthy
- the `.env` values are correct
- the application is using `postgres` as the database host inside Docker
- `DATABASE_URL` is built correctly

### Prisma migration fails on startup

Check that:

- the schema path exists inside the container
- migration files are copied into the image
- database credentials are correct

### Port already in use

If port `5432` or `5000` is already in use on your machine, update the host-side port mapping in `docker-compose.yml`.

## License

Add your project license here.
