import os
import base64
import subprocess

# Caminhos principais
BASE_DIR = "/Users/marcelovasconcelos/Documents/workspace-spring-tools-for-eclipse-4.30.0.RELEASE/DonPepperoni"
LOGO_PATH = os.path.join(BASE_DIR, "src/main/resources/static/images/don-pepperoni-logo.jpg")
HTML_OUTPUT_PATH = os.path.join(BASE_DIR, "scratch/documentacao_don_pepperoni.html")
PDF_OUTPUT_PATH = os.path.join(BASE_DIR, "Documentacao_DonPepperoni.pdf")
STATIC_DOCS_DIR = os.path.join(BASE_DIR, "src/main/resources/static/docs")
TARGET_DOCS_DIR = os.path.join(BASE_DIR, "target/classes/static/docs")

# Codificar imagem do logo em base64 para embutir no HTML
logo_base64 = ""
if os.path.exists(LOGO_PATH):
    with open(LOGO_PATH, "rb") as img_f:
        logo_base64 = "data:image/jpeg;base64," + base64.b64encode(img_f.read()).decode("utf-8")

html_content = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Documentação Completa do Sistema Don Pepperoni</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

    @page {{
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
      @bottom-right {{
        content: counter(page);
      }}
    }}

    * {{
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }}

    body {{
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 10.5pt;
      line-height: 1.55;
      color: #1e293b;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
    }}

    /* QUEBRA DE PÁGINA */
    .page-break {{
      page-break-before: always;
      break-before: page;
    }}

    .no-break {{
      page-break-inside: avoid;
      break-inside: avoid;
    }}

    /* CAPA */
    .cover-page {{
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
      padding: 60px 20px 40px 20px;
      page-break-after: always;
    }}

    .cover-logo {{
      width: 170px;
      height: 170px;
      border-radius: 50%;
      border: 4px solid #c2410c;
      box-shadow: 0 10px 25px rgba(194, 65, 12, 0.25);
      object-fit: cover;
      margin-bottom: 25px;
    }}

    .cover-badge {{
      display: inline-block;
      background: #fef3c7;
      color: #92400e;
      font-size: 10pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      padding: 6px 18px;
      border-radius: 9999px;
      border: 1px solid #fde68a;
      margin-bottom: 15px;
    }}

    .cover-title {{
      font-size: 32pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 10px 0;
      letter-spacing: -0.5px;
      line-height: 1.15;
    }}

    .cover-title span {{
      color: #c2410c;
    }}

    .cover-subtitle {{
      font-size: 15pt;
      color: #64748b;
      margin: 0 0 35px 0;
      max-width: 600px;
      font-weight: 400;
      line-height: 1.4;
    }}

    .cover-highlights {{
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      max-width: 640px;
      margin: 0 auto 30px auto;
      text-align: left;
    }}

    .cover-highlight-card {{
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 14px 18px;
    }}

    .cover-highlight-card strong {{
      display: block;
      color: #0f172a;
      font-size: 11pt;
      margin-bottom: 3px;
    }}

    .cover-highlight-card span {{
      font-size: 9.5pt;
      color: #64748b;
    }}

    .cover-footer {{
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
      width: 100%;
      display: flex;
      justify-content: space-between;
      color: #94a3b8;
      font-size: 9pt;
    }}

    /* SUMÁRIO & CABEÇALHOS */
    .header-tag {{
      display: inline-block;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #c2410c;
      background: #fff7ed;
      padding: 4px 10px;
      border-radius: 6px;
      margin-bottom: 8px;
    }}

    h1 {{
      font-size: 20pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 16px 0;
      padding-bottom: 10px;
      border-bottom: 2px solid #e2e8f0;
      letter-spacing: -0.5px;
    }}

    h2 {{
      font-size: 14pt;
      font-weight: 700;
      color: #1e293b;
      margin: 26px 0 12px 0;
      letter-spacing: -0.3px;
    }}

    h3 {{
      font-size: 11.5pt;
      font-weight: 600;
      color: #334155;
      margin: 18px 0 8px 0;
    }}

    p {{
      margin: 0 0 12px 0;
      text-align: justify;
    }}

    /* LISTAS */
    ul, ol {{
      margin: 0 0 14px 0;
      padding-left: 22px;
    }}

    li {{
      margin-bottom: 6px;
    }}

    /* ALERTAS & CALLOUTS */
    .alert-box {{
      border-radius: 10px;
      padding: 14px 16px;
      margin: 16px 0;
      font-size: 9.5pt;
      line-height: 1.5;
    }}

    .alert-info {{
      background-color: #eff6ff;
      border-left: 4px solid #3b82f6;
      color: #1e40af;
    }}

    .alert-success {{
      background-color: #ecfdf5;
      border-left: 4px solid #10b981;
      color: #065f46;
    }}

    .alert-warning {{
      background-color: #fffbeb;
      border-left: 4px solid #f59e0b;
      color: #92400e;
    }}

    /* TABELAS */
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 9.5pt;
    }}

    th {{
      background: #f8fafc;
      color: #334155;
      font-weight: 700;
      text-align: left;
      padding: 10px 12px;
      border-bottom: 2px solid #cbd5e1;
      border-top: 1px solid #e2e8f0;
    }}

    td {{
      padding: 9px 12px;
      border-bottom: 1px solid #e2e8f0;
      color: #334155;
      vertical-align: top;
    }}

    tr:nth-child(even) td {{
      background-color: #fbfcfe;
    }}

    /* BADGES */
    .badge {{
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }}

    .badge-success {{ background: #dcfce7; color: #166534; }}
    .badge-warning {{ background: #fef3c7; color: #92400e; }}
    .badge-danger {{ background: #fee2e2; color: #991b1b; }}
    .badge-info {{ background: #e0f2fe; color: #075985; }}
    .badge-purple {{ background: #f3e8ff; color: #6b21a8; }}

    /* CARDS & FLUXOS */
    .grid-2 {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin: 14px 0;
    }}

    .grid-3 {{
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
      margin: 14px 0;
    }}

    .card {{
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px;
    }}

    .card-title {{
      font-size: 10.5pt;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }}

    .card-desc {{
      font-size: 9pt;
      color: #64748b;
      margin: 0;
    }}

    /* CUPOM TÉRMICO VISUAL */
    .thermal-receipt {{
      font-family: 'JetBrains Mono', monospace;
      background: #fafaf9;
      border: 1px dashed #a8a29e;
      border-radius: 8px;
      padding: 16px;
      font-size: 8.5pt;
      line-height: 1.4;
      color: #1c1917;
      max-width: 320px;
      margin: 10px auto;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.04);
    }}

    .receipt-header {{
      text-align: center;
      margin-bottom: 8px;
    }}

    .receipt-divider {{
      border-top: 1px dashed #78716c;
      margin: 6px 0;
    }}

    .receipt-line {{
      display: flex;
      justify-content: space-between;
    }}

    /* CÓDIGO E ENDPOINTS */
    code {{
      font-family: 'JetBrains Mono', monospace;
      font-size: 9pt;
      background: #f1f5f9;
      color: #0f172a;
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
    }}

    pre {{
      font-family: 'JetBrains Mono', monospace;
      font-size: 8.5pt;
      background: #0f172a;
      color: #f8fafc;
      padding: 14px;
      border-radius: 8px;
      overflow-x: auto;
      line-height: 1.45;
      margin: 12px 0;
    }}

    .footer-note {{
      font-size: 8.5pt;
      color: #94a3b8;
      text-align: center;
      margin-top: 25px;
    }}
  </style>
</head>
<body>

  <!-- ==================== CAPA ==================== -->
  <div class="cover-page">
    <div>
      <img src="{logo_base64}" class="cover-logo" alt="Logo Don Pepperoni">
      <br>
      <span class="cover-badge">Manual do Sistema • Release 2026</span>
      <h1 class="cover-title">DON <span>PEPPERONI</span></h1>
      <p class="cover-subtitle">Sistema Completo de Gestão Gastronômica, Ponto de Venda Ágil (PDV), Painel KDS de Cozinha e Inteligência de Vendas</p>

      <div class="cover-highlights">
        <div class="cover-highlight-card">
          <strong>⚡ PDV de Alta Performance</strong>
          <span>Venda de balcão imediata com troco automático e comandas de mesa.</span>
        </div>
        <div class="cover-highlight-card">
          <strong>🛡️ Alçadas & Segurança</strong>
          <span>Perfis especializados para Administrador, Caixa, Atendente e Cozinha.</span>
        </div>
        <div class="cover-highlight-card">
          <strong>📊 Painel de Vendas Reativo</strong>
          <span>Métricas em tempo real com filtros por data, status e forma de pagamento.</span>
        </div>
        <div class="cover-highlight-card">
          <strong>🧾 Impressão Térmica Otimizada</strong>
          <span>Comprovante de cliente e ficha de preparo formatadas para 80mm/58mm.</span>
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <span>Don Pepperoni</span>
      <span>Versão 4.6 • Atualizada em 11 de Setembro de 2026</span>
      <span>Documento Oficial</span>
    </div>
  </div>

  <!-- ==================== SUMÁRIO ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Índice Geral</span>
  <h1>Sumário da Documentação</h1>

  <table style="margin-top: 20px;">
    <thead>
      <tr>
        <th style="width: 15%;">Capítulo</th>
        <th style="width: 70%;">Título e Assunto</th>
        <th style="width: 15%; text-align: right;">Página</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Capítulo 1</strong></td>
        <td><strong>Visão Geral e Arquitetura do Sistema</strong><br><small style="color: #64748b;">Objetivos do software, diferenciais de mercado, stack de tecnologia e banco de dados.</small></td>
        <td style="text-align: right;">03</td>
      </tr>
      <tr>
        <td><strong>Capítulo 2</strong></td>
        <td><strong>Perfis de Acesso, Segurança e Alçadas Operacionais</strong><br><small style="color: #64748b;">Matriz de permissões: Administrador, Operador de Caixa, Atendente de Salão e Cozinha.</small></td>
        <td style="text-align: right;">04</td>
      </tr>
      <tr>
        <td><strong>Capítulo 3</strong></td>
        <td><strong>Módulo PDV (Ponto de Venda & Balcão)</strong><br><small style="color: #64748b;">Cardápio categorizado, adicionais de pratos, venda direta e abertura de comandas.</small></td>
        <td style="text-align: right;">05</td>
      </tr>
      <tr>
        <td><strong>Capítulo 4</strong></td>
        <td><strong>Fluxo Operacional em Duas Etapas (Salão ➡️ Caixa)</strong><br><small style="color: #64748b;">Anotação de pedidos nas mesas, envio à produção e recebimento posterior no caixa.</small></td>
        <td style="text-align: right;">06</td>
      </tr>
      <tr>
        <td><strong>Capítulo 5</strong></td>
        <td><strong>Consulta de Pedidos Realizados e Métricas em Tempo Real (KPIs)</strong><br><small style="color: #64748b;">Faturamento Total, Pedidos, Ticket Médio, Mais Utilizado e filtros reativos multicritério.</small></td>
        <td style="text-align: right;">07</td>
      </tr>
      <tr>
        <td><strong>Capítulo 6</strong></td>
        <td><strong>Emissão e Impressão Térmica (Cupons e Fichas de Cozinha)</strong><br><small style="color: #64748b;">Layout de impressão térmica, cabeçalhos fiscais, cálculo de troco e economia de papel.</small></td>
        <td style="text-align: right;">08</td>
      </tr>
      <tr>
        <td><strong>Capítulo 7</strong></td>
        <td><strong>Dicionário de Dados e Catálogo de Endpoints REST</strong><br><small style="color: #64748b;">Tabelas relacionais PostgreSQL e especificação técnica das rotas de API.</small></td>
        <td style="text-align: right;">09</td>
      </tr>
      <tr>
        <td><strong>Capítulo 8</strong></td>
        <td><strong>Manual de Instalação, Deploy e Configuração</strong><br><small style="color: #64748b;">Requisitos do ambiente, execução local/produção e credenciais de acesso padrão.</small></td>
        <td style="text-align: right;">10</td>
      </tr>
    </tbody>
  </table>

  <div class="alert-box alert-info" style="margin-top: 30px;">
    <strong>ℹ️ Sobre este documento:</strong> Este manual destina-se a gerentes, operadores de caixa, desenvolvedores e equipes de suporte. Ele detalha todos os procedimentos operacionais e especificações técnicas implementadas na versão 4.6 do Sistema Don Pepperoni.
  </div>

  <!-- ==================== CAPÍTULO 1 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 1</span>
  <h1>Visão Geral e Arquitetura do Sistema</h1>

  <h2>1.1 Apresentação da Solução</h2>
  <p>
    O <strong>Don Pepperoni</strong> é uma plataforma moderna e integrada projetada especificamente para o segmento de pizzarias e restaurantes ágeis. O sistema resolve os gargalos clássicos do setor de alimentação: lentidão no fechamento do caixa no horário de pico, falhas na comunicação entre salão e cozinha, e falta de visibilidade imediata sobre o faturamento real do dia.
  </p>

  <h2>1.2 Principais Pilares da Plataforma</h2>
  <div class="grid-2">
    <div class="card">
      <div class="card-title">⚡ Agilidade no Atendimento de Balcão</div>
      <p class="card-desc">Operadores de caixa e administradores fecham vendas completas em menos de 5 segundos, com seleção rápida de pagamentos e cálculo automático de troco.</p>
    </div>
    <div class="card">
      <div class="card-title">🛡️ Segregação de Funções por Perfil</div>
      <p class="card-desc">Atendentes tiram pedidos sem acesso a valores confidenciais; a cozinha recebe fichas de preparo sem dados financeiros; o caixa centraliza liquidações.</p>
    </div>
    <div class="card">
      <div class="card-title">📊 Inteligência Reativa em Tempo Real</div>
      <p class="card-desc">Cards analíticos de Faturamento, Pedidos, Ticket Médio e Forma de Pagamento Predominante que respondem instantaneamente a qualquer filtro de busca ou data.</p>
    </div>
    <div class="card">
      <div class="card-title">🧾 Impressão Térmica Otimizada</div>
      <p class="card-desc">Cupom do cliente detalhado com CNPJ, itens e troco; ficha de cozinha em via única, eliminando o desperdício de bobina térmica.</p>
    </div>
  </div>

  <h2>1.3 Arquitetura Tecnológica (Tech Stack)</h2>
  <p>
    A solução adota uma arquitetura robusta, leve e de alta disponibilidade, com separação bem definida entre a camada de regras de negócio (Backend REST) e a camada de interface gráfica (Frontend SPA):
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Camada</th>
        <th style="width: 35%;">Tecnologia Utilizada</th>
        <th style="width: 40%;">Finalidade e Justificativa</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Backend</strong></td>
        <td>Java 17 • Spring Boot 3.x</td>
        <td>Core da aplicação, segurança com Spring Security, validações e alta performance multithread.</td>
      </tr>
      <tr>
        <td><strong>Persistência</strong></td>
        <td>Spring Data JPA • Hibernate</td>
        <td>Mapeamento objeto-relacional com controle transacional e integridade referencial.</td>
      </tr>
      <tr>
        <td><strong>Banco de Dados</strong></td>
        <td>PostgreSQL 14+</td>
        <td>Banco relacional corporativo de alta confiabilidade, transações ACID e suporte a tipos JSON.</td>
      </tr>
      <tr>
        <td><strong>Frontend</strong></td>
        <td>Vanilla JavaScript (ES6+) • CSS3 Moderno</td>
        <td>Single Page Application (SPA) ultrarrápida, sem dependências volumosas, com responsividade total.</td>
      </tr>
      <tr>
        <td><strong>Impressão</strong></td>
        <td>CSS Paged Media • Web Thermal Print</td>
        <td>Comprovantes padronizados para bobinas térmicas de 80mm e 58mm sem necessidade de drivers proprietários.</td>
      </tr>
    </tbody>
  </table>

  <!-- ==================== CAPÍTULO 2 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 2</span>
  <h1>Perfis de Acesso, Segurança e Alçadas</h1>

  <h2>2.1 Matriz de Perfis e Permissões</h2>
  <p>
    Para garantir a segurança financeira do estabelecimento e a velocidade de operação nas diferentes estações de trabalho, o Don Pepperoni divide seus usuários em 4 perfis operacionais:
  </p>

  <table>
    <thead>
      <tr>
        <th>Perfil</th>
        <th>Grupo / Role</th>
        <th>Acesso e Alçadas Operacionais</th>
        <th>Restrições de Segurança</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Administrador</strong></td>
        <td><span class="badge badge-purple">ADMINISTRADOR</span></td>
        <td>Acesso irrestrito: PDV com venda direta, recebimento de comandas, cadastro de produtos, categorias, acompanhamentos, usuários e relatórios financeiros completos.</td>
        <td>Nenhuma restrição.</td>
      </tr>
      <tr>
        <td><strong>Operador de Caixa</strong></td>
        <td><span class="badge badge-success">OPERADOR DE CAIXA</span></td>
        <td>Acesso ao PDV com finalização imediata (<code>⚡ Finalizar Venda</code>), recebimento de pedidos pendentes (<code>💲 Receber</code>), cálculo de troco e consulta de vendas.</td>
        <td>Bloqueado para alteração de cardápio, criação de usuários e grupos de sistema.</td>
      </tr>
      <tr>
        <td><strong>Atendente de Salão</strong></td>
        <td><span class="badge badge-warning">ATENDENTE</span></td>
        <td>Interface de anotação de pedidos de mesa/comanda. Envia pedidos à cozinha com status <code>PENDENTE</code> através do botão exclusivo <code>📝 Enviar Pedido</code>.</td>
        <td><strong>Não visualiza</strong> formas de pagamento, troco, relatórios financeiros ou botão de finalização.</td>
      </tr>
      <tr>
        <td><strong>Cozinha / Produção</strong></td>
        <td><span class="badge badge-info">COZINHA</span></td>
        <td>Visualização de produção (KDS): pratos, bebidas, acompanhamentos e observações de preparo em tempo real.</td>
        <td><strong>Não visualiza</strong> valores monetários, totais, formas de pagamento ou botões de cobrança.</td>
      </tr>
    </tbody>
  </table>

  <h2>2.2 Usuários de Teste Pré-Configurados</h2>
  <p>O ambiente local vem com as seguintes credenciais operacionais para validação imediata:</p>

  <table>
    <thead>
      <tr>
        <th>Usuário (Login)</th>
        <th>Senha Padrão</th>
        <th>Grupo / Perfil</th>
        <th>Cenário Recomendado para Teste</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>admin</code></td>
        <td><code>admin123</code></td>
        <td><span class="badge badge-purple">ADMINISTRADOR</span></td>
        <td>Gestão geral, conferência de relatórios e configurações completas.</td>
      </tr>
      <tr>
        <td><code>caixa</code></td>
        <td><code>caixa123</code></td>
        <td><span class="badge badge-success">OPERADOR DE CAIXA</span></td>
        <td>Venda rápida de balcão com dinheiro/troco e recebimento de mesas.</td>
      </tr>
      <tr>
        <td><code>atendente</code></td>
        <td><code>atendente123</code></td>
        <td><span class="badge badge-warning">ATENDENTE</span></td>
        <td>Simulação de tomada de pedido no salão em smartphone/tablet.</td>
      </tr>
      <tr>
        <td><code>cozinha</code></td>
        <td><code>cozinha123</code></td>
        <td><span class="badge badge-info">COZINHA</span></td>
        <td>Painel de acompanhamento de preparo dos pratos sem ruído financeiro.</td>
      </tr>
    </tbody>
  </table>

  <div class="alert-box alert-warning">
    <strong>⚠️ Recomendação de Segurança:</strong> Em ambientes de produção, as senhas padrão devem ser obrigatoriamente alteradas no primeiro acesso através do módulo de gestão de usuários.
  </div>

  <!-- ==================== CAPÍTULO 3 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 3</span>
  <h1>Módulo PDV (Ponto de Venda & Balcão)</h1>

  <h2>3.1 Navegação no Cardápio e Seleção de Itens</h2>
  <p>
    A interface do PDV foi construída para permitir máxima velocidade com poucos cliques:
  </p>
  <ul>
    <li><strong>Barra de Categorias Dinâmica:</strong> Filtro visual em um clique entre Massas, Pizzas Especiais, Bebidas, Sobremesas e Entradas.</li>
    <li><strong>Modal de Personalização de Pratos:</strong> Ao clicar em pratos que possuem acompanhamentos (ex: Parmegiana, Macarronada), uma janela modal permite selecionar até 2 acompanhamentos inclusos (ex: Batata Frita, Purê de Batata, Arroz, Vinagrete) e adicionar observações personalizadas.</li>
  </ul>

  <h2>3.2 Painel do Carrinho e Identificação do Pedido</h2>
  <div class="grid-2">
    <div class="card">
      <div class="card-title">🪑 Mesa ou Comanda</div>
      <p class="card-desc">Campo dedicado para informar a numeração da mesa no salão ou cartão de comanda avulso (ex: "Mesa 12", "Comanda 45").</p>
    </div>
    <div class="card">
      <div class="card-title">👤 Identificação do Cliente</div>
      <p class="card-desc">Campos opcionais para Nome do Cliente e CPF/CNPJ para inclusão automática no cupom de pagamento.</p>
    </div>
  </div>

  <h2>3.3 Finalização Imediata no Balcão (Caixa e Administrador)</h2>
  <p>
    Para clientes de balcão (takeaway ou entrega rápida), a venda pode ser finalizada e recebida no mesmo instante através do botão de destaque:
  </p>
  <div style="text-align: center; margin: 15px 0;">
    <span style="display: inline-block; background: linear-gradient(135deg, #10b981, #059669); color: #ffffff; padding: 10px 24px; border-radius: 8px; font-weight: 700; font-size: 11pt; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">
      ⚡ Finalizar Venda & Emitir Cupom • R$ XX,XX
    </span>
  </div>

  <h3>Calculadora de Troco Automática para Dinheiro:</h3>
  <p>
    Ao selecionar a forma de pagamento <strong>Dinheiro</strong>, o PDV abre imediatamente a calculadora de troco integrada no próprio carrinho:
  </p>
  <ul>
    <li>O operador digita a quantia entregue pelo cliente (ex: <code>R$ 50,00</code>).</li>
    <li>O sistema calcula e exibe em tempo real o <strong>Troco a Devolver</strong> (ex: <code>R$ 14,00</code>) em destaque verde.</li>
    <li>Se o valor for insuficiente, o sistema exibe alerta informando quanto ainda falta pagar, bloqueando finalização inconsistente.</li>
  </ul>

  <h3>Opção de Salvar Pedido Pendente:</h3>
  <p>
    Caso o cliente vá consumir no salão e pagar depois, o operador (ou atendente) clica no botão secundário:
    <br>
    <code style="background: #f1f5f9; color: #475569; font-weight: 600; padding: 4px 8px;">📝 Salvar Pedido Pendente (Comanda / Mesa)</code>.
    <br>
    O pedido é gravado como <code>PENDENTE</code> e enviado à cozinha, deixando o caixa livre para novos atendimentos.
  </p>

  <!-- ==================== CAPÍTULO 4 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 4</span>
  <h1>Fluxo Operacional em Duas Etapas (Salão ➡️ Caixa)</h1>

  <h2>4.1 Visão Integrada do Fluxo de Salão</h2>
  <p>
    Em estabelecimentos com garçons e atendimento de mesa, o sistema opera de forma orquestrada em 3 etapas sem conflitos de alçada:
  </p>

  <div class="card" style="margin: 18px 0; background: #ffffff; border: 1px solid #cbd5e1;">
    <ol style="margin-bottom: 0;">
      <li style="margin-bottom: 12px;">
        <strong>Etapa 1: Atendente Anota o Pedido (Salão)</strong><br>
        O atendente seleciona a mesa (ex: "Mesa 05"), escolhe os pratos e acompanhamentos desejados pelos clientes e clica em <code>📝 Enviar Pedido (Aguardando Caixa)</code>.
        <br><small style="color: #64748b;">Nenhuma informação financeira é solicitada ao atendente.</small>
      </li>
      <li style="margin-bottom: 12px;">
        <strong>Etapa 2: Cozinha Recebe e Prepara (Produção)</strong><br>
        O pedido surge instantaneamente no painel KDS e imprime a <strong>Ficha de Cozinha</strong> com pratos, acompanhamentos e observações de preparo.
        <br><small style="color: #64748b;">A equipe de cozinha trabalha focada apenas no produto, sem acesso a valores.</small>
      </li>
      <li>
        <strong>Etapa 3: Caixa Recebe e Liquida a Venda (Pagamento)</strong><br>
        Quando o cliente solicita o fechamento da mesa, o operador de caixa acessa a tela de <strong>Pedidos Realizados</strong>, localiza a mesa e clica no botão verde <code>💲 Receber</code>.
        <br><small style="color: #64748b;">O caixa confere os pratos, escolhe a forma de pagamento (PIX, Cartão ou Dinheiro com troco), aplica desconto se houver e conclui a venda emitindo o cupom do cliente.</small>
      </li>
    </ol>
  </div>

  <h2>4.2 Modal de Recebimento no Caixa</h2>
  <p>
    Ao clicar em <code>💲 Receber</code>, abre-se a janela de liquidação que exibe:
  </p>
  <ul>
    <li>Identificação da comanda, data, hora e mesa.</li>
    <li>Lista discriminada de itens e acompanhamentos.</li>
    <li>Seletor da forma de pagamento oficial (Dinheiro, Cartão de Débito, Cartão de Crédito ou PIX).</li>
    <li>Calculadora de troco integrada caso o pagamento seja em espécie.</li>
    <li>Ao clicar em <strong>"Confirmar Recebimento e Emitir Cupom"</strong>, o status do pedido é alterado de <code>PENDENTE</code> para <code>FINALIZADO</code> e o comprovante térmico é impresso.</li>
  </ul>

  <!-- ==================== CAPÍTULO 5 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 5</span>
  <h1>Consulta de Pedidos e Métricas em Tempo Real</h1>

  <h2>5.1 Painéis de Métricas (KPIs Analíticos)</h2>
  <p>
    No topo da tela de Pedidos Realizados, 4 cards oferecem uma visão executiva instantânea sobre o desempenho das vendas. Esses números são <strong>100% reativos</strong> e recalculam em tempo real conforme qualquer filtro aplicado:
  </p>

  <div class="grid-2">
    <div class="card">
      <div class="card-title">💰 Faturamento Total / Valor Total</div>
      <p class="card-desc">Soma o valor monetário de todos os pedidos visíveis na tabela filtrada. No modo geral ("Todos"), inclui finalizados, pendentes e cancelados. Ao filtrar por pendente, exibe o total a receber em aberto.</p>
    </div>
    <div class="card">
      <div class="card-title">🧾 Pedidos Realizados / Filtrados</div>
      <p class="card-desc">Contagem exata de pedidos exibidos na consulta atual. O rótulo muda dinamicamente para "Pedidos Filtrados" quando qualquer critério de busca estiver ativo.</p>
    </div>
    <div class="card">
      <div class="card-title">📊 Ticket Médio</div>
      <p class="card-desc">Calculado pela divisão do Valor Total pela quantidade de pedidos válidos da amostra filtrada (<code>Faturamento ÷ Qtd. Pedidos</code>).</p>
    </div>
    <div class="card">
      <div class="card-title">💳 Mais Utilizado</div>
      <p class="card-desc">Apura a forma de pagamento predominante entre os pedidos com pagamento efetuado (ex: Cartão de Débito, PIX, Dinheiro).</p>
    </div>
  </div>

  <h2>5.2 Filtros Multicritério Disponíveis</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Filtro</th>
        <th style="width: 35%;">Opções Suportadas</th>
        <th style="width: 40%;">Comportamento dos Cards de KPI</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Busca Rápida</strong></td>
        <td>Digitação livre por Nome do Cliente, CPF/CNPJ, Senha, ID do Pedido ou Nome de Prato.</td>
        <td>Recalcula os 4 cards a cada caractere digitado. Se não houver resultado, zera limpo (R$ 0,00 e 0 pedidos).</td>
      </tr>
      <tr>
        <td><strong>Forma de Pagamento</strong></td>
        <td>Todos, Dinheiro, Cartão de Débito, Cartão de Crédito e PIX.</td>
        <td>Filtra a tabela e atualiza o total, ticket médio e contagem específica daquela forma de pagamento.</td>
      </tr>
      <tr>
        <td><strong>Status do Pedido</strong></td>
        <td>Todos, Finalizado (Pago), Aguardando Pagamento (Pendente), Cancelado.</td>
        <td>Ajusta rótulos e valores: ao filtrar Pendentes, o card passa para "Total a Receber (Pendente)".</td>
      </tr>
      <tr>
        <td><strong>Período de Data</strong></td>
        <td>Hoje, Ontem, Últimos 7 dias, Mês Atual, Mês Anterior e Período Customizado (com Data Início e Fim).</td>
        <td>Dispara busca na API e recalcula todas as métricas históricas para o intervalo selecionado.</td>
      </tr>
    </tbody>
  </table>

  <h2>5.3 Ordenação Dinâmica por Coluna</h2>
  <p>
    O usuário pode clicar diretamente nos cabeçalhos da tabela para ordenar os pedidos de forma ascendente ou descendente por:
  </p>
  <ul>
    <li><strong>Data / Hora:</strong> Ordena cronologicamente os pedidos mais recentes ou mais antigos.</li>
    <li><strong>ID / Senha:</strong> Ordena pela numeração sequencial de atendimento.</li>
    <li><strong>Total (R$):</strong> Ordena pelos pedidos de maior ou menor valor financeiro.</li>
  </ul>

  <!-- ==================== CAPÍTULO 6 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 6</span>
  <h1>Emissão e Impressão Térmica</h1>

  <h2>6.1 Especificação do Cupom do Cliente</h2>
  <p>
    O comprovante de venda para o cliente foi diagramado para bobinas padrão de impressoras térmicas (EPSON, Bematech, Elgin, Daruma de 80mm e 58mm). Ele apresenta estrutura clara, legível e econômica:
  </p>

  <div class="thermal-receipt">
    <div class="receipt-header">
      <strong>DON PEPPERONI - POLO</strong><br>
      CNPJ: 32.597.996/0001-50<br>
      Rua das Pizzas, 100 - Polo Gastronômico
    </div>
    <div class="receipt-divider"></div>
    <div class="receipt-line">
      <span><strong>SENHA: 075</strong></span>
      <span>11/09 - 12:15</span>
    </div>
    <div class="receipt-line">
      <span>Pedido ID: #75</span>
      <span>Mesa: 04</span>
    </div>
    <div class="receipt-divider"></div>
    <div style="font-size: 8pt; margin-bottom: 4px;">
      <strong>1x Parmegiana de Frango</strong><span style="float: right;">R$ 40,00</span><br>
      <span style="color: #57534e;">* Acomp: Arroz Branco, Batata Frita</span>
    </div>
    <div class="receipt-divider"></div>
    <div class="receipt-line">
      <span>Subtotal:</span>
      <span>R$ 40,00</span>
    </div>
    <div class="receipt-line">
      <span>Desconto:</span>
      <span>R$ 0,00</span>
    </div>
    <div class="receipt-line" style="font-size: 9.5pt; font-weight: 700; margin-top: 4px;">
      <span>TOTAL A PAGAR:</span>
      <span>R$ 40,00</span>
    </div>
    <div class="receipt-divider"></div>
    <div class="receipt-line">
      <span>Forma Pagamento:</span>
      <span>Cartão de Crédito</span>
    </div>
    <div class="receipt-line">
      <span>Status:</span>
      <span>PAGO / FINALIZADO</span>
    </div>
    <div class="receipt-divider"></div>
    <div style="text-align: center; font-size: 7.5pt; margin-top: 6px;">
      Obrigado pela preferência!<br>Volte Sempre!
    </div>
  </div>

  <h2>6.2 Ficha de Cozinha / Bar (Via Única)</h2>
  <p>
    Anteriormente, o sistema emitia 3 vias redundantes. O motor de impressão foi refinado para emitir estritamente <strong>1 via única</strong>:
  </p>
  <ul>
    <li>Identificação destacada da <strong>Senha</strong> e <strong>Mesa/Comanda</strong>.</li>
    <li>Lista discriminada de pratos e todos os acompanhamentos/ingredientes marcados pelo cliente.</li>
    <li>Remoção total de valores monetários e preços para priorizar o espaço visual da equipe de cozinheiros.</li>
  </ul>

  <!-- ==================== CAPÍTULO 7 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 7</span>
  <h1>Dicionário de Dados e Catálogo de Endpoints REST</h1>

  <h2>7.1 Modelo Entidade-Relacionamento (PostgreSQL)</h2>
  <table>
    <thead>
      <tr>
        <th>Tabela</th>
        <th>Descrição e Finalidade</th>
        <th>Chaves e Relacionamentos</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>dp_venda</code></td>
        <td>Armazena os pedidos realizados, totais, status, cliente, mesa e forma de pagamento.</td>
        <td><code>PK: id</code> • <code>FK: usuario_id</code> • Relacionamento 1:N com <code>dp_item_venda</code>.</td>
      </tr>
      <tr>
        <td><code>dp_item_venda</code></td>
        <td>Itens individuais de cada pedido com quantidade, preço unitário e adicionais.</td>
        <td><code>PK: id</code> • <code>FK: venda_id</code> • <code>FK: produto_id</code>.</td>
      </tr>
      <tr>
        <td><code>dp_produto</code></td>
        <td>Cardápio: nome, descrição, preço base, categoria e status ativo.</td>
        <td><code>PK: id</code> • <code>FK: categoria_id</code>.</td>
      </tr>
      <tr>
        <td><code>dp_categoria</code></td>
        <td>Categorias do cardápio (Massas, Pizzas, Bebidas, etc.).</td>
        <td><code>PK: id</code>.</td>
      </tr>
      <tr>
        <td><code>dp_acompanhamento</code></td>
        <td>Adicionais e acompanhamentos vinculados às categorias.</td>
        <td><code>PK: id</code> • <code>FK: categoria_id</code>.</td>
      </tr>
      <tr>
        <td><code>dp_usuario</code></td>
        <td>Usuários cadastrados no sistema com senha em hash BCrypt.</td>
        <td><code>PK: id</code> • <code>FK: grupo_id</code>.</td>
      </tr>
      <tr>
        <td><code>dp_grupo_usuario</code></td>
        <td>Grupos de acesso que definem as alçadas dos usuários.</td>
        <td><code>PK: id</code>.</td>
      </tr>
    </tbody>
  </table>

  <h2>7.2 Catálogo de Endpoints da API REST</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 15%;">Método</th>
        <th style="width: 35%;">Endpoint</th>
        <th style="width: 50%;">Descrição e Parâmetros</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="badge badge-success">GET</span></td>
        <td><code>/api/vendas</code></td>
        <td>Retorna a lista de vendas. Suporta parâmetros opcionais de data: <code>?dataInicio=YYYY-MM-DD&dataFim=YYYY-MM-DD</code>.</td>
      </tr>
      <tr>
        <td><span class="badge badge-info">POST</span></td>
        <td><code>/api/vendas</code></td>
        <td>Cria um novo pedido com itens e acompanhamentos. Pode receber status <code>FINALIZADO</code> ou <code>PENDENTE</code>.</td>
      </tr>
      <tr>
        <td><span class="badge badge-warning">PUT</span></td>
        <td><code>/api/vendas/{{id}}/finalizar</code></td>
        <td>Liquida um pedido pendente informando forma de pagamento, desconto e troco.</td>
      </tr>
      <tr>
        <td><span class="badge badge-danger">PUT</span></td>
        <td><code>/api/vendas/{{id}}/cancelar</code></td>
        <td>Cancela uma venda/comanda ativa mediante justificativa.</td>
      </tr>
      <tr>
        <td><span class="badge badge-success">GET</span></td>
        <td><code>/api/produtos</code></td>
        <td>Lista todos os produtos ativos do cardápio com preços e categorias.</td>
      </tr>
      <tr>
        <td><span class="badge badge-info">POST</span></td>
        <td><code>/api/auth/login</code></td>
        <td>Autentica credenciais de login e retorna sessão e perfil do operador.</td>
      </tr>
    </tbody>
  </table>

  <!-- ==================== CAPÍTULO 8 ==================== -->
  <div class="page-break"></div>
  <span class="header-tag">Capítulo 8</span>
  <h1>Manual de Instalação, Deploy e Configuração</h1>

  <h2>8.1 Pré-requisitos de Ambiente</h2>
  <ul>
    <li><strong>Java Development Kit (JDK):</strong> Versão 17 ou superior.</li>
    <li><strong>PostgreSQL:</strong> Versão 14 ou superior em execução na porta 5432.</li>
    <li><strong>Maven:</strong> Versão 3.8+ (ou uso do wrapper embutido <code>./mvnw</code>).</li>
    <li><strong>Navegador Web:</strong> Google Chrome, Microsoft Edge, Safari ou Firefox atualizados.</li>
  </ul>

  <h2>8.2 Configuração do Banco de Dados (application.properties)</h2>
  <pre><code>spring.application.name=donpepperoni
server.port=8081

# Conexão PostgreSQL
spring.datasource.url=jdbc:postgresql://localhost:5432/donpepperoni
spring.datasource.username=donpepperoni
spring.datasource.password=DonPepperoni@2026
spring.datasource.driver-class-name=org.postgresql.Driver

# Hibernate & JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect</code></pre>

  <h2>8.3 Procedimento para Execução</h2>
  <ol>
    <li>Certifique-se de que o banco de dados PostgreSQL esteja ativo e com o banco <code>donpepperoni</code> criado.</li>
    <li>Abra o terminal na pasta raiz do projeto e execute:
      <br>
      <code>./mvnw spring-boot:run</code>
    </li>
    <li>Acesse no navegador:
      <br>
      <code>http://localhost:8081/</code>
    </li>
    <li>Faça login com um dos usuários cadastrados (ex: <code>admin</code> / <code>admin123</code>).</li>
  </ol>

  <div class="alert-box alert-success" style="margin-top: 25px;">
    <strong>✅ Documentação Completa e Validada:</strong> O sistema Don Pepperoni encontra-se com todos os módulos operacionais, KPIs sincronizados em tempo real e perfis de segurança devidamente implementados.
  </div>

  <div class="footer-note">
    Don Pepperoni Gestão Gastronômica • Manual Técnico e Operacional • Documento gerado em 11/09/2026
  </div>

</body>
</html>
"""

# Salvar arquivo HTML
with open(HTML_OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML da documentação salvo em: {HTML_OUTPUT_PATH}")

# Executar Chrome headless para gerar PDF
cmd = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "--headless",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={PDF_OUTPUT_PATH}",
    "--virtual-time-budget=5000",
    f"file://{HTML_OUTPUT_PATH}"
]

print("Executando Chrome headless para compilar o PDF...")
result = subprocess.run(cmd, capture_output=True, text=True)

if os.path.exists(PDF_OUTPUT_PATH):
    size_bytes = os.path.getsize(PDF_OUTPUT_PATH)
    print(f"PDF GERADO COM SUCESSO! Tamanho: {size_bytes} bytes ({size_bytes/1024:.1f} KB)")
    print(f"Local do PDF: {PDF_OUTPUT_PATH}")

    # Criar pasta docs em static se não existir e copiar
    os.makedirs(STATIC_DOCS_DIR, exist_ok=True)
    os.makedirs(TARGET_DOCS_DIR, exist_ok=True)
    
    dest_static = os.path.join(STATIC_DOCS_DIR, "Documentacao_DonPepperoni.pdf")
    dest_target = os.path.join(TARGET_DOCS_DIR, "Documentacao_DonPepperoni.pdf")
    
    with open(PDF_OUTPUT_PATH, "rb") as src_f:
        pdf_data = src_f.read()
        with open(dest_static, "wb") as dst_s:
            dst_s.write(pdf_data)
        with open(dest_target, "wb") as dst_t:
            dst_t.write(pdf_data)
            
    print(f"PDF também copiado para:")
    print(f"- {dest_static}")
    print(f"- {dest_target}")
else:
    print("ERRO ao gerar PDF:")
    print(result.stderr)
