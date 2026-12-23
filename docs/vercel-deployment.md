# Deploy on Vercel

This project uses Vercel's beta Container Runtime to run Spring Boot and serve the Angular build from the same domain.

## Dashboard

1. Push the project to a Git repository and import it at https://vercel.com/new.
2. Select the repository root and the Container framework preset. The root `vercel.json` and `Dockerfile.vercel` provide the build settings.
3. Create or connect a hosted PostgreSQL database using the provider's dashboard or Vercel Marketplace.
4. In the Vercel project's Environment Variables, set the following values from that database provider for the desired environment.

   - `SPRING_DATASOURCE_URL` using the JDBC format `jdbc:postgresql://HOST:5432/DATABASE?sslmode=require`
   - `SPRING_DATASOURCE_USERNAME`
   - `SPRING_DATASOURCE_PASSWORD`

   Replace the example host and database with your provider's values. A PostgreSQL URI beginning with `postgres://` is not a JDBC URL. Enter the username and password directly in Vercel.
5. Deploy. Open the deployment URL and visit `/dashboard` and `/api/menu-categories`.

The hosted database starts empty. The application creates missing tables on startup. Local MySQL data is not copied.

## CLI

From the project root run `npx vercel login`, then `npx vercel` to link the project. Set the database variables in the dashboard and run `npx vercel --prod` for production.

The application requires no separate API key. Vercel login authorizes CLI deployments. Database credentials come from the database provider and belong in the Vercel environment settings.

The Container Runtime is in beta and uses Vercel Function limits and pricing. See https://vercel.com/docs/functions/runtimes/container.
