
# Docker Basics

## 1. What is Docker?

Docker is a platform used to develop, package, and run applications inside containers.

A container contains everything an application needs to run, such as its dependencies, libraries, and configuration.

Docker helps developers run applications consistently across different environments.

## 2. Why do we use Docker?

- Avoid environment compatibility issues.
- Run applications in isolated environments.
- Make application deployment easier.
- Share the same development environment with teammates.
- Run databases and other services without manually installing them.

## 3. Important Docker Concepts

### Image
An image is a template used to create a container.

Example: A PostgreSQL Docker image.

### Container
A container is a running instance of an image.

### Dockerfile
A Dockerfile contains instructions for building a Docker image.

### Docker Compose
Docker Compose is used to define and run multiple containers using a YAML configuration file.

### Docker Hub
Docker Hub is an online repository where Docker images are stored and shared.

## 4. Basic Docker Commands

Check Docker version:

```bash
docker --version
```

Check whether Docker is running:

```bash
docker info
```

Download an image:

```bash
docker pull nginx
```

List downloaded images:

```bash
docker images
```

Run a container:

```bash
docker run -d -p 8080:80 --name my-nginx nginx
```

List running containers:

```bash
docker ps
```

List all containers:

```bash
docker ps -a
```

Stop a container:

```bash
docker stop my-nginx
```

Start a stopped container:

```bash
docker start my-nginx
```

Remove a container:

```bash
docker rm my-nginx
```

Remove an image:

```bash
docker rmi nginx
```

View container logs:

```bash
docker logs my-nginx
```

Access a running container:

```bash
docker exec -it my-nginx sh
```

## 5. What is Port Mapping?

Port mapping connects a port on your computer to a port inside a container.

Example:

```bash
docker run -d -p 8080:80 nginx
```

Here:

- 8080 is the host machine port.
- 80 is the container port.

You can access the application at:

http://localhost:8080

## 6. What is Docker Compose?

Docker Compose allows us to define multiple services in a single YAML file.

For example, an application may need:

- A backend application.
- A PostgreSQL database.

Instead of running each container separately, we can configure both in a docker-compose.yml file.

Start services:

```bash
docker compose up -d
```

Stop services:

```bash
docker compose down
```

View running services:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs
```

## 7. Docker Volumes

Volumes are used to persist data outside a container's temporary writable storage.

If a database container is removed, its data can remain available in a named volume.

List volumes:

```bash
docker volume ls
```

Remove a volume:

```bash
docker volume rm volume_name
```

## 8. Important Terms to Remember

| Term | Meaning |
|---|---|
| Image | Template used to create containers |
| Container | Running instance of an image |
| Dockerfile | Instructions for building an image |
| Compose | Tool for managing multiple containers |
| Volume | Persistent storage for container data |
| Port mapping | Connects host and container ports |
| Docker Hub | Repository for Docker images |

## 9. Useful Resources

- https://docs.docker.com/get-started/
- https://docs.docker.com/reference/cli/docker/
