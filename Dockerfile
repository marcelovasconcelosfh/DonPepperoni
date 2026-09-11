# ==============================================================================
# ESTÁGIO 1: Compilação e Empacotamento (Build)
# ==============================================================================
FROM eclipse-temurin:17-jdk-alpine AS builder

WORKDIR /app

# Copia arquivos de configuração de dependências
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw

# Baixa as dependências do Maven em cache para acelerar builds futuros
RUN ./mvnw dependency:go-offline -B || true

# Copia o código-fonte e compila o JAR de produção
COPY src/ ./src/
RUN ./mvnw clean package -DskipTests

# ==============================================================================
# ESTÁGIO 2: Imagem Final de Execução Leve (Runtime JRE 17)
# ==============================================================================
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Configura o fuso horário para o horário oficial do Brasil (São Paulo / Brasília)
ENV TZ=America/Sao_Paulo
RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/$TZ /etc/localtime && \
    echo $TZ > /etc/timezone

# Cria usuário não-root para máxima segurança
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

# Copia o JAR compilado do estágio anterior
COPY --from=builder /app/target/*.jar app.jar

# Porta padrão de atendimento do PDV
EXPOSE 8081

# Inicia a aplicação com configurações de memória otimizadas para servidor local
ENTRYPOINT ["java", "-XX:+UseG1GC", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
