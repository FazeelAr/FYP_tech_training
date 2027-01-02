
# PostgreSQL Basics

## 1. What is PostgreSQL?

PostgreSQL is an open-source relational database management system (RDBMS).

It is used to store, organize, manage, and retrieve application data.

Examples of applications that can use PostgreSQL:

- Student management systems.
- E-commerce websites.
- Hospital management systems.
- Banking applications.

## 2. Important Database Concepts

### Database
A database is an organized collection of data.

### Table
A table stores data in rows and columns.

### Row
A row represents one record in a table.

### Column
A column represents a particular attribute of the data.

### Primary Key
A primary key uniquely identifies each record in a table.

### Foreign Key
A foreign key establishes a relationship between two tables.

### SQL
SQL stands for Structured Query Language. It is used to communicate with relational databases.

## 3. Basic SQL Commands

### Create a Database

```sql
CREATE DATABASE university;
```

### Create a Table

```sql
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE,
    age INTEGER
);
```

### Insert Data

```sql
INSERT INTO students (name, email, age)
VALUES ('Ali', 'ali@example.com', 22);
```

### Retrieve Data

```sql
SELECT * FROM students;
```

Retrieve selected columns:

```sql
SELECT name, email FROM students;
```

### Update Data

```sql
UPDATE students
SET age = 23
WHERE id = 1;
```

### Delete Data

```sql
DELETE FROM students
WHERE id = 1;
```

## 4. Filtering and Sorting

Filter records:

```sql
SELECT * FROM students
WHERE age > 20;
```

Sort records:

```sql
SELECT * FROM students
ORDER BY name ASC;
```

Find records using a pattern:

```sql
SELECT * FROM students
WHERE name LIKE 'A%';
```

## 5. Aggregate Functions

Count records:

```sql
SELECT COUNT(*) FROM students;
```

Find average age:

```sql
SELECT AVG(age) FROM students;
```

Find maximum age:

```sql
SELECT MAX(age) FROM students;
```

Find minimum age:

```sql
SELECT MIN(age) FROM students;
```

## 6. Relationships and Foreign Keys

Example of two related tables:

```sql
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    department_name VARCHAR(100)
);

CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    department_id INTEGER REFERENCES departments(id)
);
```

Here, department_id in employees is a foreign key referencing departments.

## 7. JOIN Operations

JOIN is used to retrieve related data from multiple tables.

Example:

```sql
SELECT employees.name, departments.department_name
FROM employees
JOIN departments
ON employees.department_id = departments.id;
```

## 8. PostgreSQL Command Line (psql)

Connect to PostgreSQL:

```bash
psql -U postgres
```

List databases:

```sql
\l
```

Connect to a database:

```sql
\c university
```

List tables:

```sql
\dt
```

Describe a table:

```sql
\d students
```

Exit PostgreSQL:

```sql
\q
```

## 9. What is pgAdmin?

pgAdmin is a graphical management tool for PostgreSQL.

It allows developers to:

- Create databases.
- Create and modify tables.
- Execute SQL queries.
- View database records.
- Manage database connections.

## 10. Useful Resources

- https://www.postgresql.org/docs/
- https://www.pgadmin.org/docs/
