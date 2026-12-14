# CineWave
Needs Java 17, Maven, Node 20, Docker.

## Run everything with Docker
    docker compose up --build      # http://localhost:3000

## Run for development (MySQL)
    docker compose up -d mysql
    cd backend && mvn spring-boot:run
    cd frontend && npm install && npm run dev     # http://localhost:5173

## PostgreSQL instead
    docker compose up -d postgres
    DB_URL=jdbc:postgresql://localhost:5432/cinebook DB_USER=postgres DB_PASSWORD=root mvn spring-boot:run

## Pages (URLs)
    /movies                 movie listing (/ redirects here)
    /movies/:id             movie detail, showtimes and reviews
    /shows/:id/seats        seat picker (login required)
    /shows/:id/pay          booking summary and payment (login required)
    /tickets                my tickets (login required)
    /login  (or /signin)    sign in
    /signup (or /register)  create account
    /admin/:tab             admin console, e.g. /admin/movies

## API documentation (Swagger)
    http://localhost:8080/swagger-ui.html    backend directly
    http://localhost:5173/swagger-ui.html    through the Vite dev proxy
    http://localhost:3000/swagger-ui.html    through nginx in Docker
    http://localhost:8080/v3/api-docs        raw OpenAPI JSON

Admin: admin@cinebook.local / admin123 (set ADMIN_PASSWORD before first run).
Admin flow: Movie, then Theater, Screen, Show. Coupon: FIRST50.

Payment is simulated: no money moves. Add gateway verification before real use.
