# Builds the website and the API into one app that runs on any Docker host.
FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS api
WORKDIR /api
COPY backend/pom.xml ./
RUN mvn -q dependency:go-offline
COPY backend/src ./src
COPY --from=web /web/dist ./src/main/resources/static
# Unknown addresses show the website's own "page does not exist" screen.
RUN mkdir -p src/main/resources/static/error \
 && cp src/main/resources/static/index.html src/main/resources/static/error/404.html \
 && mvn -q package

FROM eclipse-temurin:21-jre
RUN useradd --system app
USER app
COPY --from=api /api/target/haatway-api.jar /app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app.jar"]
