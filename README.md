# OMS Backend

Employee Management System (OMS) Backend API built with Node.js, Express, Sequelize, and PostgreSQL.

## Prerequisites

Before you begin, ensure you have the following installed on your machine:

- **Node.js** (v14 or higher)
- **npm** (v6 or higher) or **yarn**
- **PostgreSQL** (v12 or higher)
- **AWS Account** (for S3 file storage)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd OMS-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DB_USERNAME=postgres
DB_PASSWORD=admin
DB_NAME=oms
DB_HOST=127.0.0.1
DB_PORT=5432

# JWT Secret (use a strong random string in production)
JWT_SECRET=your-super-secret-jwt-key

# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY=your-aws-access-key-id
AWS_SECRET_KEY=your-aws-secret-access-key
AWS_BUCKET_NAME=your-s3-bucket-name


### Environment Variables Explanation

- **Database Variables**: Used by Sequelize to connect to PostgreSQL
  - `DB_USERNAME`: PostgreSQL username (default: `postgres`)
  - `DB_PASSWORD`: PostgreSQL password
  - `DB_NAME`: Database name (default: `oms`)
  - `DB_HOST`: Database host (default: `127.0.0.1`)
  - `DB_PORT`: Database port (default: `5432`)


## Database Setup

1. **Create PostgreSQL database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres

   # Create database
   CREATE DATABASE oms;

   # Exit PostgreSQL
   \q
   ```

2. **Update database configuration** (if needed)
   
   Edit `config/config.json` to match your PostgreSQL credentials:
   ```json
   {
     "development": {
       "username": "postgres",
       "password": "admin",
       "database": "oms",
       "host": "127.0.0.1",
       "dialect": "postgres"
     }
   }
   ```

## Running Migrations

Run database migrations to create the necessary tables:

```bash
npx sequelize-cli db:migrate
```

This will create the `Employees` table with all required columns and constraints.

### Rollback Migrations (if needed)

To undo the last migration:
```bash
npx sequelize-cli db:migrate:undo
```

To undo all migrations:
```bash
npx sequelize-cli db:migrate:undo:all
```

## Running Seeders

Seed the database with initial data (admin user and sample employees):

```bash
npx sequelize-cli db:seed:all
```

This will create:
- 1 Admin user (email: `admin@test.com`, password: `password123`)
- 20 Sample employees (email: `employee1@test.com` to `employee20@test.com`, password: `password123`)

### Undo Seeders (if needed)

To undo all seeders:
```bash
npx sequelize-cli db:seed:undo:all
```

To undo a specific seeder:
```bash
npx sequelize-cli db:seed:undo --name 20260107113901-seed-employees.js
```

## Starting the Server

Start the development server:

```bash
node server.js
or 
npm start
```

The server will start on **port 3000**. You should see:
```
Server is running on port 3000
```

 

