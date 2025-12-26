# Workflow Automator - Backend

The backend service for the Workflow Automator application, built with Node.js, Express, and Prisma.

## 🛠️ Setup & Installation

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Configuration**
    Create a `.env` file in the `backend` directory with the following variables:

    ```env
    PORT=5000
    DATABASE_URL="postgresql://user:password@localhost:5432/workflow_db?schema=public"
    JWT_SECRET="your-super-secret-jwt-key"
    ```

3.  **Database Setup**
    Ensure your PostgreSQL server is running and the database exists. Then run migrations:

    ```bash
    npx prisma migrate dev --name init
    ```

4.  **Run Development Server**
    ```bash
    npm run dev
    ```

## 📚 API Documentation

The API runs on `http://localhost:5000/api`.

### Key Endpoints

-   **Auth**
    -   `POST /kimlik-dogrulama/kayit` - Register new user
    -   `POST /kimlik-dogrulama/giris` - Login
    -   `GET /kimlik-dogrulama/profil` - Get current user profile
    -   `PUT /kimlik-dogrulama/profil` - Update profile

-   **Workflows (İş Akışları)**
    -   `GET /is-akislari` - List all workflows
    -   `POST /is-akislari` - Create new workflow
    -   `GET /is-akislari/:id` - Get workflow details

-   **Dashboard**
    -   `GET /dashboard/stats` - Get user statistics

## 🗄️ Database Schema

The project uses **Prisma** as the ORM. The schema is defined in `prisma/schema.prisma`.

-   `Kullanici`: Users table
-   `IsAkisi`: Workflows table
-   `Durum`: States (Nodes)
-   `Gecis`: Transitions (Edges)
-   `SimulasyonLog`: History of workflow simulations

## 🧪 Testing

Run unit and integration tests:

```bash
npm test
```
