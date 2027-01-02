
# Running PostgreSQL Using Docker

## 1. Objective

The objective of this exercise is to run a PostgreSQL database inside a Docker container.

This allows us to use PostgreSQL without installing it directly on our computer.

## 2. Requirements

- Docker Desktop
- Basic Docker commands
- Basic SQL knowledge

## 3. Download PostgreSQL Image

Run:

```bash
docker pull postgres:16
```

This downloads PostgreSQL version 16.

## 4. Create a PostgreSQL Container

Run:

```bash
docker run -d \
  --name my-postgres \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=local_dev_password \
  -e POSTGRES_DB=university \
  -p 5432:5432 \
  -v postgres_data:/var/lib/postgresql/data \
  postgres:16
```

Explanation:

- --name: Assigns a name to the container.
- POSTGRES_USER: Creates the database user.
- POSTGRES_PASSWORD: Sets the local development password.
- POSTGRES_DB: Creates the initial database.
- -p: Maps port 5432.
- -v: Creates persistent database storage.
- postgres:16: Specifies the Docker image.

Note: This password is only an example for local practice. Do not use it for production.

## 5. Check the Container

```bash
docker ps
```

You should see my-postgres running.

## 6. Connect to PostgreSQL

Open the PostgreSQL command-line interface inside the container:

```bash
docker exec -it my-postgres psql -U admin -d university
```

You are now connected to the university database.

## 7. Create a Table

```sql
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(150)
);
```

## 8. Insert Sample Data

```sql
INSERT INTO students (name, email)
VALUES
('Ali', 'ali@example.com'),
('Sara', 'sara@example.com');
```

## 9. Retrieve Data

```sql
SELECT * FROM students;
```

Expected records:

| id | name | email |
|---|---|---|
| 1 | Ali | ali@example.com |
| 2 | Sara | sara@example.com |

## 10. Exit PostgreSQL

```sql
\q
```

## 11. Stop the Container

```bash
docker stop my-postgres
```

## 12. Start the Container Again

```bash
docker start my-postgres
```

Your database data remains available because a Docker volume was used.

## 13. Remove the Container

```bash
docker stop my-postgres
docker rm my-postgres
```

The named volume remains unless you explicitly remove it.

## 14. Conclusion

Docker allows us to run PostgreSQL in an isolated container.

Docker volumes help preserve database data, while port mapping allows applications running on our computer to connect to the database.
