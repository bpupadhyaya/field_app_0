FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl tar && rm -rf /var/lib/apt/lists/*

COPY mvnw ./mvnw
COPY .mvn ./.mvn
COPY pom.xml ./
COPY src ./src

RUN chmod +x ./mvnw && ./mvnw -q -DskipTests package

FROM eclipse-temurin:25-jdk
WORKDIR /app
COPY --from=build /app/target/assetapp-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
