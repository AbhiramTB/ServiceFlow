# Mini Service Request Management System backend

## Architecture

The Express API will use the following structure.

| Directory under src | Responsibility |
| --- | --- |
| presentation/routes | Map HTTP methods and paths to handlers. |
| presentation/middlewares | Verify JWTs, check roles, validate input, and handle errors. |
| presentation/controllers | Read validated input and return HTTP responses. |
| application/use-cases/auth | Authenticate admins and employees. |
| application/use-cases/service-requests | Create, assign, filter, and update requests and calculate dashboard counts. |
| application/repositories | Define repository contracts required by application use cases. |
| infrastructure/models | Define Mongoose schemas for users and service requests. |
| infrastructure/repositories | Implement application repository contracts using Mongoose. |
| services | Implement password hashing and JWT token services behind interfaces. |
| container | Register and resolve dependencies using Tsyringe. |
| config | Read configuration and connect to MongoDB. |

Employees may read and update only requests assigned to them. List queries, status updates, and dashboard counts must enforce that scope on the server. The backend tests will cover those access rules.

The application uses constructor injection. Controllers depend on use-case interfaces,
and use cases depend on repository and service interfaces. The DI container selects the
Mongoose, bcrypt, and JWT implementations at the composition root.

## Run locally

Use Node.js 24 or later. From the backend directory run:

```sh
npm ci
cp .env.example .env
npm run dev
```

Open http://localhost:4000/api/health to check the HTTP server. The endpoint returns
`{"status":"ok"}`. To run the compiled server, use `npm run build` followed by
`npm start`. This initial endpoint runs independently of MongoDB.
