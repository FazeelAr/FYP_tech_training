-- PostgreSQL Tutorial Basics
-- Reference: https://www.postgresql.org/docs/current/tutorial.html
-- Topics: Tables, Queries, and Joins (plus quick INSERT / UPDATE / DELETE notes)


-- ===========================================================================
-- 1. Creating Tables
-- ===========================================================================
-- PostgreSQL supports standard SQL types (varchar, int, real, date) as well
-- as PostgreSQL-specific types such as `point` (geographic/2D coordinates).

CREATE TABLE cities (
    name     varchar(80),
    location point
);

CREATE TABLE weather (
    city     varchar(80),
    temp_lo  int,      -- low temperature
    temp_hi  int,      -- high temperature
    prcp     real,     -- precipitation
    date     date
);


-- ===========================================================================
-- 2. Populating Tables (INSERT)
-- ===========================================================================
-- Insert specifying values in column order
INSERT INTO weather VALUES ('San Francisco', 46, 50, 0.25, '1994-11-27');

-- Insert specifying explicit column names (safer and clearer)
INSERT INTO weather (city, temp_lo, temp_hi, prcp, date)
    VALUES ('San Francisco', 43, 57, 0.0, '1994-11-29');

-- Omitting a column leaves it as NULL (prcp is omitted here)
INSERT INTO weather (date, city, temp_hi, temp_lo)
    VALUES ('1994-11-29', 'Hayward', 54, 37);

-- Insert into cities
INSERT INTO cities VALUES ('San Francisco', '(-194.0, 53.0)');

-- Tip: for bulk loading from a file, PostgreSQL provides the COPY command:
-- COPY weather FROM '/home/user/weather.txt';


-- ===========================================================================
-- 3. Querying Tables (SELECT)
-- ===========================================================================
-- Select all rows and columns
SELECT * FROM weather;

-- Select with a computed expression and column alias (AS)
SELECT city, (temp_hi + temp_lo) / 2 AS temp_avg, date
FROM weather;

-- Filter rows with WHERE and combine conditions with AND / OR
SELECT *
FROM weather
WHERE city = 'San Francisco' AND prcp > 0.0;

-- Sort results with ORDER BY (default is ASC; use DESC for descending)
SELECT *
FROM weather
ORDER BY city ASC, temp_lo DESC;

-- Remove duplicate rows with DISTINCT
SELECT DISTINCT city
FROM weather
ORDER BY city;


-- ===========================================================================
-- 4. Joins Between Tables
-- ===========================================================================
-- Inner join (explicit JOIN ... ON syntax - recommended)
-- Returns only rows where weather.city matches cities.name.
SELECT *
FROM weather
JOIN cities ON weather.city = cities.name;

-- Selecting specific columns from joined tables
SELECT weather.city, weather.temp_lo, weather.temp_hi, weather.prcp, weather.date, cities.location
FROM weather
JOIN cities ON weather.city = cities.name;

-- Equivalent implicit inner join using WHERE
SELECT *
FROM weather, cities
WHERE weather.city = cities.name;

-- Left outer join (LEFT JOIN)
-- Keeps all rows from `weather` (e.g., Hayward), filling NULLs when no city matches.
SELECT *
FROM weather
LEFT OUTER JOIN cities ON weather.city = cities.name;

-- Self-join using table aliases (w1, w2)
-- Compare each weather row against other rows with a higher temperature range.
SELECT w1.city, w1.temp_lo AS low, w1.temp_hi AS high,
       w2.city, w2.temp_lo AS low, w2.temp_hi AS high
FROM weather w1
JOIN weather w2 ON w1.temp_lo < w2.temp_lo AND w1.temp_hi > w2.temp_hi;


-- ===========================================================================
-- 5. Basic Updates, Deletes & Cleanup (commented out so the script is safe)
-- ===========================================================================
-- Update matching rows:
-- UPDATE weather
-- SET temp_hi = temp_hi - 2, temp_lo = temp_lo - 2
-- WHERE date > '1994-11-28';

-- Delete matching rows:
-- DELETE FROM weather WHERE city = 'Hayward';

-- Drop tables when finished:
-- DROP TABLE weather;
-- DROP TABLE cities;
