# 🍕 Don Pepperoni — Sistema de Gestão & PDV para Pizzaria e Restaurante

<p align="center">
  <img src="src/main/resources/static/images/don-pepperoni-logo.jpg" alt="Don Pepperoni Logo" width="160" style="border-radius: 50%; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
</p>

<p align="center">
  <strong>Solução completa de Ponto de Venda (PDV), Atendimento de Salão (Mesas/Comandas), Gestão de Pedidos e Cozinha.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-17-orange.svg" alt="Java 17">
  <img src="https://img.shields.io/badge/Spring_Boot-3.3.1-brightgreen.svg" alt="Spring Boot 3.3.1">
  <img src="https://img.shields.io/badge/Frontend-HTML5_%26_CSS3_%26_JS_Vanilla-blue.svg" alt="Frontend">
  <img src="https://img.shields.io/badge/Database-H2_%2F_PostgreSQL-informational.svg" alt="Database">
  <img src="https://img.shields.io/badge/Mobile-100%25_Responsivo-success.svg" alt="Mobile Ready">
</p>

---

## 📋 Sumário
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Perfis de Acesso](#-perfis-de-acesso)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Como Executar](#-como-executar)
- [Documentação e Manuais](#-documentação-e-manuais)

---

## 🍕 Sobre o Projeto

O **Don Pepperoni** é um sistema fullstack de gestão comercial e operação de PDV desenvolvido para pizzarias, lanchonetes e restaurantes. Com interface moderna em tema escuro, foco em velocidade operacional e experiência totalmente adaptada para computadores, tablets e smartphones.

---

## ✨ Funcionalidades Principais

### 1. 🛒 PDV & Balcão Ágil
- Catálogo de produtos organizado por categorias (Pizzas, Pratos, Bebidas, Sobremesas, etc.).
- Busca instantânea por nome ou categoria.
- Seleção de múltiplos sabores para pizzas (meio a meio, três sabores, quatro sabores).
- Customização de acompanhamentos com controle de limites mínimos e máximos.
- Campo de observações por item (ex: *"Sem cebola"*, *"Gelo e limão"*).

### 2. ⚡ Finalização Imediata & Recebimento no Caixa
- Opção expressa de **Finalizar Venda & Emitir Cupom** no momento do pedido para usuários **Caixa** e **Administrador**.
- Suporte a múltiplas formas de pagamento: **PIX**, **Cartão de Crédito**, **Cartão de Débito** e **Dinheiro**.
- **Calculadora de Troco Automática** no carrinho e no modal de recebimento.
- Aplicação de descontos em valor (R$) com recálculo em tempo real.

### 3. 🪑 Atendimento de Salão (Mesas & Comandas)
- Atendentes registram pedidos com identificação de mesa ou comanda.
- O pedido é salvo como **Pendente** (`Aguardando Caixa`) e entra automaticamente para a cozinha.
- O Caixa recebe o pedido na consulta de pedidos quando o cliente decide fechar a conta.

### 4. 📱 Consulta de Pedidos 100% Responsiva (Mobile Cards)
- Formato adaptativo: tabela detalhada no desktop e **Cards fluidos verticais no celular**.
- Botão **`💲 Receber`** em largura total (48px) no celular para toque ágil com o polegar.
- Filtros rápidos por período (Hoje, Ontem, Últimos 7 dias, Mês Atual, Intervalo Personalizado), Status e Forma de Pagamento.
- Painel de métricas operacionais em tempo real: **Faturamento Total**, **Pedidos Realizados**, **Ticket Médio** e **Forma Mais Utilizada**.

### 5. 🖨️ Cupom Térmico
- Emissão e reimpressão de comprovante não-fiscal padronizado para impressoras térmicas (58mm / 80mm).

---

## 👥 Perfis de Acesso

| Perfil | Acessos e Permissões |
|---|---|
| **Administrador (`ADMIN`)** | Acesso completo a todas as funções, relatórios, gestão de produtos, usuários e configurações. |
| **Caixa (`CAIXA`)** | Operação do PDV, finalização imediata, recebimento de comandas pendentes e emissão de cupons. |
| **Atendente (`ATENDENTE`)** | Registro de pedidos de salão vinculados a mesas/comandas (sem acesso ao caixa ou troco). |
| **Cozinha (`COZINHA`)** | Visualização simplificada da fila de pedidos e preparo. |

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Java 17**
- **Spring Boot 3.3.1**
- **Spring Data JPA & Hibernate**
- **H2 Database** (em memória / arquivo para desenvolvimento) com suporte a **PostgreSQL**
- **Maven**

### Frontend
- **HTML5 Semântico**
- **CSS3 Vanilla** moderno com design system proprietário, tema escuro e responsividade completa (`@media`)
- **JavaScript Vanilla (ES6+)** sem frameworks pesados para performance máxima
- Tipografia: *Outfit* e *JetBrains Mono* (Google Fonts)

### DevOps & Deploy
- **Docker & Docker Compose**
- **Maven Wrapper (`./mvnw`)**

---

## 🚀 Como Executar

### Pré-requisitos
- **Java 17** instalado (JDK 17)
- Git

### 1. Clonar o Repositório
```bash
git clone https://github.com/marcelovasconcelosfh/DonPepperoni.git
cd DonPepperoni
```

### 2. Executar com Maven Wrapper
```bash
# No macOS ou Linux:
./mvnw spring-boot:run

# No Windows:
mvnw.cmd spring-boot:run
```

### 3. Acessar o Sistema
Abra o navegador e acesse:
```
http://localhost:8081/
```

### 4. Executar via Docker Compose (Opcional)
```bash
docker compose up -d
```

---

## 📚 Documentação e Manuais

O repositório inclui manuais completos prontos para uso:
- 📄 **`Documentacao_DonPepperoni.pdf`**: Documentação oficial do projeto.
- 📖 **`Manual_do_Usuario_DonPepperoni.pdf`**: Manual prático para treinamento da equipe do restaurante.

---

<p align="center">
  Desenvolvido com dedicação para a <strong>Don Pepperoni</strong> 🍕
</p>
