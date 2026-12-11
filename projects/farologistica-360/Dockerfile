FROM eclipse-temurin:25-jdk AS build

WORKDIR /workspace
ARG MODULE
COPY . .
RUN chmod +x ./gradlew && ./gradlew ":${MODULE}:bootJar" --no-daemon

FROM eclipse-temurin:25-jre

WORKDIR /app
ARG MODULE
COPY --from=build "/workspace/${MODULE}/build/libs/${MODULE}-0.0.1-SNAPSHOT.jar" /app/app.jar
EXPOSE 8081 8082
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
