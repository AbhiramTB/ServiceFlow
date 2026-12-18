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
| infrastructure/models | Define Mongoose schemas for users and service requests. |
| config | Read configuration and connect to MongoDB. |

Employees may read and update only requests assigned to them. List queries, status updates, and dashboard counts must enforce that scope on the server. The backend tests will cover those access rules.
