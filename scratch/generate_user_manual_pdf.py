import os
import base64
import subprocess

BASE_DIR = "/Users/marcelovasconcelos/Documents/workspace-spring-tools-for-eclipse-4.30.0.RELEASE/DonPepperoni"
LOGO_PATH = os.path.join(BASE_DIR, "src/main/resources/static/images/don-pepperoni-logo.jpg")
HTML_OUTPUT_PATH = os.path.join(BASE_DIR, "scratch/manual_usuario_don_pepperoni.html")

# Destinos do PDF
PDF_PRINCIPAL = os.path.join(BASE_DIR, "Documentacao_DonPepperoni.pdf")
PDF_MANUAL = os.path.join(BASE_DIR, "Manual_do_Usuario_DonPepperoni.pdf")
STATIC_DOCS_DIR = os.path.join(BASE_DIR, "src/main/resources/static/docs")
TARGET_DOCS_DIR = os.path.join(BASE_DIR, "target/classes/static/docs")

# Codificar imagem do logo original em base64
logo_base64 = ""
if os.path.exists(LOGO_PATH):
    with open(LOGO_PATH, "rb") as img_f:
        logo_base64 = "data:image/jpeg;base64," + base64.b64encode(img_f.read()).decode("utf-8")

html_content = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Manual do Usuário — Don Pepperoni</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

    @page {{
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
      @bottom-right {{
        content: "Página " counter(page);
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 8.5pt;
        color: #94a3b8;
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
      line-height: 1.6;
      color: #1e293b;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
    }}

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
      height: 98vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
      padding: 40px 20px 20px 20px;
      page-break-after: always;
    }}

    .cover-logo {{
      width: 160px;
      height: 160px;
      border-radius: 50%;
      border: 4px solid #c2410c;
      box-shadow: 0 10px 25px rgba(194, 65, 12, 0.2);
      object-fit: cover;
      margin-bottom: 20px;
    }}

    .cover-badge {{
      display: inline-block;
      background: #fff7ed;
      color: #c2410c;
      font-size: 10pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      padding: 6px 20px;
      border-radius: 9999px;
      border: 1px solid #ffedd5;
      margin-bottom: 12px;
    }}

    .cover-title {{
      font-size: 32pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 8px 0;
      letter-spacing: -0.5px;
      line-height: 1.15;
    }}

    .cover-title span {{
      color: #c2410c;
    }}

    .cover-subtitle {{
      font-size: 16pt;
      font-weight: 600;
      color: #475569;
      margin: 0 0 15px 0;
    }}

    .cover-desc {{
      font-size: 11pt;
      color: #64748b;
      margin: 0 auto 30px auto;
      max-width: 580px;
      line-height: 1.5;
    }}

    .cover-modules-grid {{
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
      max-width: 620px;
      margin: 0 auto 25px auto;
      text-align: left;
    }}

    .cover-module-item {{
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 16px;
    }}

    .cover-module-item strong {{
      display: block;
      color: #0f172a;
      font-size: 10.5pt;
      margin-bottom: 2px;
    }}

    .cover-module-item span {{
      font-size: 9pt;
      color: #64748b;
    }}

    .cover-footer {{
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
      width: 100%;
      display: flex;
      justify-content: space-between;
      color: #94a3b8;
      font-size: 9pt;
    }}

    /* SEÇÕES E TÍTULOS */
    .section-tag {{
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
      font-size: 19pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 14px 0;
      padding-bottom: 8px;
      border-bottom: 2px solid #f1f5f9;
      letter-spacing: -0.5px;
    }}

    h2 {{
      font-size: 13.5pt;
      font-weight: 700;
      color: #1e293b;
      margin: 22px 0 10px 0;
      letter-spacing: -0.3px;
    }}

    h3 {{
      font-size: 11pt;
      font-weight: 600;
      color: #334155;
      margin: 16px 0 6px 0;
    }}

    p {{
      margin: 0 0 12px 0;
      text-align: justify;
    }}

    ul, ol {{
      margin: 0 0 14px 0;
      padding-left: 22px;
    }}

    li {{
      margin-bottom: 6px;
    }}

    /* ALERTAS E DICAS */
    .tip-box {{
      border-radius: 8px;
      padding: 12px 16px;
      margin: 14px 0;
      font-size: 9.5pt;
      line-height: 1.5;
    }}

    .tip-info {{
      background-color: #eff6ff;
      border-left: 4px solid #3b82f6;
      color: #1e40af;
    }}

    .tip-success {{
      background-color: #ecfdf5;
      border-left: 4px solid #10b981;
      color: #065f46;
    }}

    .tip-warning {{
      background-color: #fffbeb;
      border-left: 4px solid #f59e0b;
      color: #92400e;
    }}

    /* CARDS */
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

    /* PASSOS NUMERADOS */
    .step-list {{
      list-style: none;
      padding-left: 0;
      margin: 16px 0;
    }}

    .step-item {{
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 14px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 14px;
    }}

    .step-number {{
      background: #c2410c;
      color: #ffffff;
      font-weight: 800;
      font-size: 10pt;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }}

    .step-content strong {{
      display: block;
      color: #0f172a;
      font-size: 10.5pt;
      margin-bottom: 3px;
    }}

    .step-content p {{
      margin: 0;
      font-size: 9.5pt;
      color: #475569;
    }}

    /* BOTÕES VISUAIS */
    .btn-mock {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 6px;
      font-size: 9pt;
      font-weight: 700;
      border: none;
      vertical-align: middle;
    }}

    .btn-mock-green {{
      background: linear-gradient(135deg, #10b981, #059669);
      color: #ffffff;
    }}

    .btn-mock-orange {{
      background: #c2410c;
      color: #ffffff;
    }}

    .btn-mock-gray {{
      background: #e2e8f0;
      color: #334155;
    }}

    /* TABELAS */
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0;
      font-size: 9.5pt;
    }}

    th {{
      background: #f8fafc;
      color: #334155;
      font-weight: 700;
      text-align: left;
      padding: 9px 12px;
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

    .badge {{
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
    }}

    .badge-admin {{ background: #f3e8ff; color: #6b21a8; }}
    .badge-caixa {{ background: #dcfce7; color: #166534; }}
    .badge-atendente {{ background: #fef3c7; color: #92400e; }}
    .badge-cozinha {{ background: #e0f2fe; color: #075985; }}

    /* CUPOM TÉRMICO VISUAL */
    .receipt-box {{
      font-family: 'JetBrains Mono', monospace;
      background: #fafaf9;
      border: 1px dashed #a8a29e;
      border-radius: 8px;
      padding: 14px;
      font-size: 8pt;
      line-height: 1.4;
      color: #1c1917;
      max-width: 300px;
      margin: 10px auto;
    }}

    .receipt-header {{
      text-align: center;
      margin-bottom: 6px;
    }}

    .receipt-divider {{
      border-top: 1px dashed #78716c;
      margin: 6px 0;
    }}

    .receipt-line {{
      display: flex;
      justify-content: space-between;
    }}
  </style>
</head>
<body>

  <!-- ==================== CAPA DO MANUAL ==================== -->
  <div class="cover-page">
    <div>
      <img src="{logo_base64}" class="cover-logo" alt="Logo Don Pepperoni">
      <br>
      <span class="cover-badge">Guia Oficial de Operação</span>
      <h1 class="cover-title">MANUAL DO <span>USUÁRIO</span></h1>
      <div class="cover-subtitle">Sistema de Gestão &amp; Ponto de Venda Don Pepperoni</div>
      <p class="cover-desc">
        Guia prático e ilustrado com todas as funcionalidades do sistema para garçons, atendentes, operadores de caixa, cozinheiros e gerentes.
      </p>

      <div class="cover-modules-grid">
        <div class="cover-module-item">
          <strong>🛒 1. Ponto de Venda (PDV)</strong>
          <span>Como tirar pedidos, personalizar pratos e fechar vendas no balcão.</span>
        </div>
        <div class="cover-module-item">
          <strong>🪑 2. Atendimento de Salão</strong>
          <span>Anotação de comandas nas mesas e envio direto para a cozinha.</span>
        </div>
        <div class="cover-module-item">
          <strong>💵 3. Caixa &amp; Recebimento</strong>
          <span>Calculadora de troco, recebimento de mesas e formas de pagamento.</span>
        </div>
        <div class="cover-module-item">
          <strong>📊 4. Consulta &amp; Vendas</strong>
          <span>Métricas de faturamento em tempo real, busca rápida e relatórios.</span>
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <span>Don Pepperoni</span>
      <span>Versão 4.6 • Uso Operacional</span>
      <span>Material de Treinamento</span>
    </div>
  </div>

  <!-- ==================== SUMÁRIO ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Navegação</span>
  <h1>Sumário do Manual</h1>

  <table style="margin-top: 15px;">
    <thead>
      <tr>
        <th style="width: 12%;">Item</th>
        <th style="width: 73%;">Conteúdo e Funcionalidades</th>
        <th style="width: 15%; text-align: right;">Página</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01</strong></td>
        <td><strong>Perfis de Acesso e Quem Faz o Quê</strong><br><small style="color: #64748b;">Diferença entre Administrador, Caixa, Atendente de Salão e Cozinha.</small></td>
        <td style="text-align: right;">03</td>
      </tr>
      <tr>
        <td><strong>02</strong></td>
        <td><strong>Operação do Ponto de Venda (PDV de Balcão)</strong><br><small style="color: #64748b;">Navegar no cardápio, personalizar pratos com adicionais e gerenciar o carrinho.</small></td>
        <td style="text-align: right;">04</td>
      </tr>
      <tr>
        <td><strong>03</strong></td>
        <td><strong>Finalização Rápida no Balcão com Troco Automático</strong><br><small style="color: #64748b;">Como fechar a venda na hora com Dinheiro, Cartão ou PIX.</small></td>
        <td style="text-align: right;">05</td>
      </tr>
      <tr>
        <td><strong>04</strong></td>
        <td><strong>Atendimento de Mesas e Comandas no Salão</strong><br><small style="color: #64748b;">Como o atendente anota a mesa e envia o pedido para a cozinha.</small></td>
        <td style="text-align: right;">06</td>
      </tr>
      <tr>
        <td><strong>05</strong></td>
        <td><strong>Recebimento de Contas no Caixa</strong><br><small style="color: #64748b;">Como o operador de caixa liquida comandas pendentes e emite o cupom.</small></td>
        <td style="text-align: right;">07</td>
      </tr>
      <tr>
        <td><strong>06</strong></td>
        <td><strong>Painel de Produção da Cozinha (KDS)</strong><br><small style="color: #64748b;">Visualização dos pedidos em preparo, itens e observações dos pratos.</small></td>
        <td style="text-align: right;">08</td>
      </tr>
      <tr>
        <td><strong>07</strong></td>
        <td><strong>Consulta de Pedidos Realizados e Métricas (KPIs)</strong><br><small style="color: #64748b;">Acompanhamento de faturamento, filtros de busca, pagamento, status e datas.</small></td>
        <td style="text-align: right;">09</td>
      </tr>
      <tr>
        <td><strong>08</strong></td>
        <td><strong>Cupons Térmicos e Boas Práticas no Atendimento</strong><br><small style="color: #64748b;">Modelo do comprovante do cliente, ficha da cozinha e dicas operacionais.</small></td>
        <td style="text-align: right;">10</td>
      </tr>
    </tbody>
  </table>

  <div class="tip-box tip-info" style="margin-top: 25px;">
    <strong>💡 Dica:</strong> Cada operador do restaurante tem acesso apenas às telas e botões necessários para o seu trabalho. Isso evita cliques acidentais e torna o atendimento muito mais rápido.
  </div>

  <!-- ==================== SEÇÃO 1 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 01</span>
  <h1>Perfis de Acesso e Quem Faz o Quê</h1>

  <p>
    Para garantir a agilidade do atendimento e a segurança das operações do restaurante, o sistema Don Pepperoni ajusta automaticamente as telas e botões de acordo com o perfil do operador logado:
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Perfil</th>
        <th style="width: 35%;">O que faz no sistema?</th>
        <th style="width: 40%;">Telas e Botões Visíveis</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Administrador</strong><br><span class="badge badge-admin">Gerência</span></td>
        <td>Possui acesso irrestrito a todos os recursos. Pode tirar pedidos, receber contas, cadastrar produtos, gerenciar usuários e visualizar todos os relatórios financeiros.</td>
        <td>PDV completo, Pedidos Realizados com todos os valores, Cadastros de Cardápio e Usuários.</td>
      </tr>
      <tr>
        <td><strong>Operador de Caixa</strong><br><span class="badge badge-caixa">Caixa / Balcão</span></td>
        <td>Responsável pelo recebimento financeiro. Pode finalizar vendas na hora no balcão com cálculo de troco, receber comandas de mesas e consultar vendas do dia.</td>
        <td>PDV com botão <span class="btn-mock btn-mock-green">⚡ Finalizar Venda</span>, calculadora de troco, tela de recebimento e consulta de pedidos.</td>
      </tr>
      <tr>
        <td><strong>Atendente de Salão</strong><br><span class="badge badge-atendente">Garçom / Atendente</span></td>
        <td>Focado em atender os clientes nas mesas. Anota os pedidos com rapidez e envia direto para a cozinha sem se preocupar com pagamentos.</td>
        <td>PDV simplificado com botão único <span class="btn-mock btn-mock-orange">📝 Enviar Pedido</span>. <em>Não visualiza formas de pagamento nem valores de fechamento.</em></td>
      </tr>
      <tr>
        <td><strong>Cozinha / Bar</strong><br><span class="badge badge-cozinha">Produção</span></td>
        <td>Equipe de preparo dos pratos e pizzas. Visualiza as comandas que chegam em tempo real, organizadas por mesa e com as observações do cliente.</td>
        <td>Painel KDS de produção. <em>Não visualiza preços nem formas de pagamento.</em></td>
      </tr>
    </tbody>
  </table>

  <h2>Como Entrar e Sair do Sistema</h2>
  <div class="grid-2">
    <div class="card">
      <div class="card-title">🔑 Acesso Inicial (Login)</div>
      <p class="card-desc">Digite seu nome de usuário e senha fornecidos pela gerência e clique em <strong>"Entrar no Sistema"</strong>. A tela correspondente ao seu perfil abrirá automaticamente.</p>
    </div>
    <div class="card">
      <div class="card-title">🚪 Troca de Turno (Logout)</div>
      <p class="card-desc">Ao terminar seu turno ou trocar de operador, clique no botão <strong>"Sair"</strong> localizado no canto superior direito. Uma confirmação padronizada será solicitada.</p>
    </div>
  </div>

  <!-- ==================== SEÇÃO 2 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 02</span>
  <h1>Operação do Ponto de Venda (PDV de Balcão)</h1>

  <p>
    A tela principal do PDV foi projetada para permitir a montagem rápida de qualquer pedido com poucos toques:
  </p>

  <h2>2.1 Navegação no Cardápio</h2>
  <ul>
    <li><strong>Barra de Categorias:</strong> No topo da tela, clique sobre a categoria desejada (ex: <em>Pizzas Especiais</em>, <em>Massas Artesanais</em>, <em>Bebidas</em>, <em>Sobremesas</em>). Os itens correspondentes surgem instantaneamente.</li>
    <li><strong>Busca Rápida de Produtos:</strong> Se preferir, digite o nome do prato no campo de pesquisa para localizá-lo de imediato.</li>
  </ul>

  <h2>2.2 Personalização de Pratos e Adicionais</h2>
  <p>
    Ao clicar em um prato que possui acompanhamentos (como Parmegianas ou Carnes), abre-se a janela de personalização:
  </p>
  <div class="card" style="border-left: 4px solid #c2410c;">
    <strong>Montagem do Prato com Acompanhamentos:</strong>
    <ol style="margin: 8px 0 0 0; padding-left: 18px;">
      <li>Marque até <strong>2 opções inclusas</strong> (ex: <em>Batata Frita</em>, <em>Arroz Branco</em>, <em>Purê</em>, <em>Farofa da Casa</em>).</li>
      <li>Se o cliente desejar algo específico (ex: <em>"molho à parte"</em>, <em>"sem cebola"</em>), escreva no campo <strong>Observações</strong>.</li>
      <li>Clique em <strong>"Confirmar e Adicionar ao Pedido"</strong>.</li>
    </ol>
  </div>

  <h2>2.3 Gerenciando o Carrinho de Compras</h2>
  <p>Na lateral direita da tela, você acompanha em tempo real todos os itens adicionados:</p>
  <ul>
    <li><strong>Alterar Quantidade:</strong> Use os botões <code>+</code> e <code>-</code> ao lado do item.</li>
    <li><strong>Excluir Item:</strong> Clique no ícone de lixeira para remover um prato adicionado por engano.</li>
    <li><strong>Identificação do Cliente:</strong> Preencha o nome do cliente e, caso ele solicite CPF na nota, informe o número no campo próprio.</li>
    <li><strong>Mesa ou Comanda:</strong> Digite o número da mesa ou comanda (ex: <em>Mesa 08</em> ou <em>Balcão</em>).</li>
  </ul>

  <!-- ==================== SEÇÃO 3 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 03</span>
  <h1>Finalização Rápida no Balcão com Troco Automático</h1>

  <p>
    Quando o cliente faz o pedido no balcão e já vai pagar imediatamente, o <strong>Operador de Caixa</strong> ou <strong>Administrador</strong> realiza a cobrança em poucos segundos no próprio carrinho:
  </p>

  <ul class="step-list">
    <li class="step-item">
      <div class="step-number">1</div>
      <div class="step-content">
        <strong>Selecione a Forma de Pagamento</strong>
        <p>No final do carrinho, clique na opção escolhida pelo cliente: <strong>PIX</strong>, <strong>Cartão de Débito</strong>, <strong>Cartão de Crédito</strong> ou <strong>Dinheiro</strong>.</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">2</div>
      <div class="step-content">
        <strong>Cálculo Automático de Troco (Pagamentos em Dinheiro)</strong>
        <p>Se a forma escolhida for Dinheiro, abrirá o campo <strong>"💵 Dinheiro Recebido"</strong>. Digite o valor que o cliente entregou (ex: se o pedido deu R$ 36,00 e ele deu R$ 50,00, digite 50). O sistema calcula e exibe em verde o <strong>Troco a Devolver: R$ 14,00</strong>.</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">3</div>
      <div class="step-content">
        <strong>Clique no Botão Principal de Finalização</strong>
        <p>Clique no botão verde de destaque no topo das ações:</p>
        <div style="margin-top: 6px;">
          <span class="btn-mock btn-mock-green">⚡ Finalizar e Receber • R$ XX,XX</span>
        </div>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">4</div>
      <div class="step-content">
        <strong>Entrega do Cupom ao Cliente</strong>
        <p>A venda é gravada imediatamente como <code>FINALIZADA</code>, o cupom térmico abre para impressão na bobina e a comanda do cliente é entregue junto com o troco exato.</p>
      </div>
    </li>
  </ul>

  <div class="tip-box tip-success">
    <strong>✅ Prevenção de Erros de Caixa:</strong> Se o valor digitado no campo de dinheiro for menor que o total da conta, o sistema avisa na hora quanto dinheiro ainda falta e não deixa fechar com valor faltante.
  </div>

  <!-- ==================== SEÇÃO 4 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 04</span>
  <h1>Atendimento de Mesas e Comandas no Salão</h1>

  <p>
    Para os clientes que vão se sentar às mesas do salão e pagar apenas no final da refeição, o sistema utiliza o fluxo de <strong>Comanda Pendente</strong>:
  </p>

  <h2>4.1 Como o Atendente de Salão Tira o Pedido</h2>
  <ul class="step-list">
    <li class="step-item">
      <div class="step-number">1</div>
      <div class="step-content">
        <strong>Identifique a Mesa</strong>
        <p>No carrinho, informe o número da mesa atendida no campo <strong>"🪑 Mesa / Comanda"</strong> (ex: <em>Mesa 14</em>).</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">2</div>
      <div class="step-content">
        <strong>Adicione os Pratos e Bebidas</strong>
        <p>Escolha os itens solicitados pelo cliente com os acompanhamentos e observações.</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">3</div>
      <div class="step-content">
        <strong>Envie o Pedido para a Cozinha</strong>
        <p>Clique no botão de envio:</p>
        <div style="margin-top: 6px;">
          <span class="btn-mock btn-mock-orange">📝 Enviar Pedido (Aguardando Caixa)</span>
        </div>
      </div>
    </li>
  </ul>

  <h2>4.2 O que Acontece Após o Envio?</h2>
  <ul>
    <li>O pedido recebe o status <strong>`Aguardando Pagamento (Pendente)`</strong>.</li>
    <li>A <strong>Ficha da Cozinha</strong> é impressa ou surge na tela da cozinha para início imediato do preparo.</li>
    <li>A tela do atendente é limpa na hora, pronta para atender a próxima mesa.</li>
    <li>A conta fica guardada no sistema aguardando o momento em que a mesa pedir a conta para pagar no Caixa.</li>
  </ul>

  <div class="tip-box tip-info">
    <strong>💡 Se o Caixa estiver atendendo a mesa:</strong> O operador de caixa também pode deixar a conta aberta clicando no botão secundário <code>📝 Salvar como Pendente (Pagar Depois)</code>.
  </div>

  <!-- ==================== SEÇÃO 5 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 05</span>
  <h1>Recebimento de Contas no Caixa</h1>

  <p>
    Quando o cliente da mesa solicita o fechamento da conta, todo o procedimento de conferência e recebimento é realizado na tela de <strong>Pedidos Realizados</strong>:
  </p>

  <ul class="step-list">
    <li class="step-item">
      <div class="step-number">1</div>
      <div class="step-content">
        <strong>Localize a Comanda da Mesa</strong>
        <p>Acesse a aba <strong>"Pedidos Realizados"</strong> no menu superior. Para facilitar, filtre pelo status <strong>"Aguardando Pagamento"</strong> ou digite o número da mesa no campo de busca.</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">2</div>
      <div class="step-content">
        <strong>Clique no Botão "💲 Receber"</strong>
        <p>Ao lado da comanda da mesa, clique no botão verde <span class="btn-mock btn-mock-green">💲 Receber</span>. Uma janela de fechamento abrirá na tela com a lista de pratos consumidos.</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">3</div>
      <div class="step-content">
        <strong>Confira os Valores e Escolha o Pagamento</strong>
        <p>Confira os itens com o cliente e selecione se ele vai pagar em <strong>PIX</strong>, <strong>Cartão de Débito</strong>, <strong>Cartão de Crédito</strong> ou <strong>Dinheiro</strong> (com cálculo automático de troco).</p>
      </div>
    </li>
    <li class="step-item">
      <div class="step-number">4</div>
      <div class="step-content">
        <strong>Conclua a Venda</strong>
        <p>Clique em <strong>"Confirmar Recebimento e Emitir Cupom"</strong>. A comanda passa para o status <code>FINALIZADO</code> e o cupom fiscal/térmico é impresso para entrega ao cliente.</p>
      </div>
    </li>
  </ul>

  <!-- ==================== SEÇÃO 6 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 06</span>
  <h1>Painel de Produção da Cozinha (KDS)</h1>

  <p>
    O módulo de cozinha foi planejado para manter a equipe focada no preparo sem distrações financeiras:
  </p>

  <div class="grid-2">
    <div class="card">
      <div class="card-title">🍳 Foco nos Pratos &amp; Ingredientes</div>
      <p class="card-desc">Cada comanda que chega exibe o número da <strong>Senha</strong>, a <strong>Mesa</strong> e a lista discriminada de pratos com seus respectivos acompanhamentos escolhidos.</p>
    </div>
    <div class="card">
      <div class="card-title">📝 Observações Especiais em Destaque</div>
      <p class="card-desc">Observações importantes (ex: <em>"sem cebola"</em>, <em>"molho separado"</em>, <em>"bem passado"</em>) são destacadas para que o cozinheiro não cometa erros de montagem.</p>
    </div>
  </div>

  <h2>Organização dos Pedidos na Cozinha</h2>
  <ul>
    <li>Os pedidos entram em ordem cronológica de chegada (o mais antigo fica no topo).</li>
    <li>A tela da cozinha atualiza automaticamente quando uma nova comanda é lançada no salão ou no balcão.</li>
    <li>Não há exibição de preços, totais ou formas de pagamento, deixando a tela mais limpa e legível mesmo à distância.</li>
  </ul>

  <!-- ==================== SEÇÃO 7 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 07</span>
  <h1>Consulta de Pedidos Realizados e Métricas</h1>

  <p>
    A tela de <strong>Pedidos Realizados</strong> é o painel de controle das vendas do restaurante. Ela possui 4 cards de métricas no topo que recalculam instantaneamente com qualquer filtro aplicado:
  </p>

  <div class="grid-2">
    <div class="card">
      <div class="card-title">💰 Faturamento Total / Valor Total</div>
      <p class="card-desc">Mostra a soma em reais de todos os pedidos exibidos na tabela. No modo geral, inclui todos os pedidos realizados (finalizados, pendentes e cancelados). Ao filtrar por Pendentes, mostra o total a receber.</p>
    </div>
    <div class="card">
      <div class="card-title">🧾 Pedidos Realizados / Filtrados</div>
      <p class="card-desc">Contagem exata de comandas exibidas na tela. O título muda automaticamente para "Pedidos Filtrados" quando você pesquisa ou aplica um filtro.</p>
    </div>
    <div class="card">
      <div class="card-title">📊 Ticket Médio</div>
      <p class="card-desc">Valor médio gasto por comanda (calculado dividindo o Valor Total pela quantidade de pedidos do filtro).</p>
    </div>
    <div class="card">
      <div class="card-title">💳 Mais Utilizado</div>
      <p class="card-desc">Mostra qual foi a forma de pagamento mais usada pelos clientes na seleção atual (ex: Cartão de Débito, PIX, Dinheiro).</p>
    </div>
  </div>

  <h2>Filtros Interativos para Localizar Qualquer Pedido</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Filtro</th>
        <th style="width: 40%;">Como Utilizar?</th>
        <th style="width: 35%;">Efeito Prático</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Campo de Busca</strong></td>
        <td>Digite qualquer parte do Nome do Cliente, CPF, Número da Senha, ID do Pedido ou Nome do Prato.</td>
        <td>Filtra a tabela letra por letra e recalcula os 4 painéis de métricas na hora.</td>
      </tr>
      <tr>
        <td><strong>Forma de Pagamento</strong></td>
        <td>Selecione: <em>Todos</em>, <em>Dinheiro</em>, <em>Cartão de Débito</em>, <em>Cartão de Crédito</em> ou <em>PIX</em>.</td>
        <td>Permite saber exatamente quanto entrou por cada meio de pagamento.</td>
      </tr>
      <tr>
        <td><strong>Status da Venda</strong></td>
        <td>Selecione: <em>Todos</em>, <em>Finalizado (Pago)</em>, <em>Aguardando Pagamento</em> ou <em>Cancelado</em>.</td>
        <td>Ideal para listar apenas as mesas que ainda estão consumindo no salão.</td>
      </tr>
      <tr>
        <td><strong>Filtro de Data</strong></td>
        <td>Escolha: <em>Hoje</em>, <em>Ontem</em>, <em>Últimos 7 dias</em>, <em>Mês Atual</em> ou <em>Período Personalizado</em>.</td>
        <td>Gera o relatório do período desejado com data inicial e final.</td>
      </tr>
    </tbody>
  </table>

  <h2>Ordenação Rápida por Coluna</h2>
  <p>
    Basta clicar no cabeçalho das colunas para mudar a ordem da lista:
  </p>
  <ul>
    <li>Clique em <strong>Data • Hora</strong>: alterna entre os pedidos mais recentes ou mais antigos.</li>
    <li>Clique em <strong>Senha / ID</strong>: organiza por numeração crescente ou decrescente de senha.</li>
    <li>Clique em <strong>Total (R$)</strong>: exibe os pedidos de maior valor no topo para conferência rápida.</li>
  </ul>

  <!-- ==================== SEÇÃO 8 ==================== -->
  <div class="page-break"></div>
  <span class="section-tag">Módulo 08</span>
  <h1>Cupons Térmicos e Boas Práticas Operacionais</h1>

  <h2>8.1 Cupom de Venda do Cliente</h2>
  <p>
    O cupom do cliente foi diagramado para impressoras térmicas padrão de 80mm ou 58mm. Ele contém todas as informações necessárias para a conferência do cliente:
  </p>

  <div class="receipt-box">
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
      <span>Pedido: #75</span>
      <span>Mesa: 04</span>
    </div>
    <div class="receipt-divider"></div>
    <div style="margin-bottom: 4px;">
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
    <div class="receipt-line" style="font-weight: 700; font-size: 8.5pt;">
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
    <div style="text-align: center; font-size: 7.5pt; margin-top: 4px;">
      Obrigado pela preferência! Volte Sempre!
    </div>
  </div>

  <h2>8.2 Ficha de Cozinha (Via Única)</h2>
  <p>
    Para evitar o desperdício de bobina térmica, a cozinha recebe estritamente <strong>1 via de preparo</strong> com a numeração da senha, mesa e observações de prato bem legíveis.
  </p>

  <h2>8.3 Dicas Práticas para o Horário de Pico</h2>
  <ol>
    <li><strong>No Balcão:</strong> Para agilizar filas, sempre pergunte a forma de pagamento logo após escolher os pratos e utilize o botão verde <code>⚡ Finalizar e Receber</code>.</li>
    <li><strong>No Salão:</strong> Sempre digite o número correto da mesa no campo <code>Mesa / Comanda</code> antes de clicar em <code>📝 Enviar Pedido</code> para que o Caixa localize a conta sem confusão.</li>
    <li><strong>No Fechamento do Turno:</strong> Vá em <em>Pedidos Realizados</em>, selecione o período <em>Hoje</em> e filtre por <em>Dinheiro</em>, <em>PIX</em> e <em>Cartão</em> para bater o caixa com os comprovantes da maquininha.</li>
  </ol>

  <div class="tip-box tip-success" style="margin-top: 25px;">
    <strong>🎉 Pronto para Atender com Excelência!</strong> Com esses procedimentos simples, a equipe do Don Pepperoni garante atendimento rápido, clientes satisfeitos e controle financeiro 100% organizado.
  </div>

</body>
</html>
"""

# Salvar arquivo HTML do manual do usuário
with open(HTML_OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML do Manual do Usuário salvo em: {HTML_OUTPUT_PATH}")

# Executar Chrome headless para gerar PDF
cmd = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "--headless",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={PDF_PRINCIPAL}",
    "--virtual-time-budget=5000",
    f"file://{HTML_OUTPUT_PATH}"
]

print("Compilando PDF do Manual do Usuário via Chrome headless...")
result = subprocess.run(cmd, capture_output=True, text=True)

if os.path.exists(PDF_PRINCIPAL):
    size_bytes = os.path.getsize(PDF_PRINCIPAL)
    print(f"PDF GERADO COM SUCESSO! Tamanho: {size_bytes} bytes ({size_bytes/1024:.1f} KB)")
    print(f"Salvo em: {PDF_PRINCIPAL}")

    # Também salvar uma cópia com nome Manual_do_Usuario_DonPepperoni.pdf
    os.makedirs(STATIC_DOCS_DIR, exist_ok=True)
    os.makedirs(TARGET_DOCS_DIR, exist_ok=True)
    
    with open(PDF_PRINCIPAL, "rb") as src_f:
        pdf_data = src_f.read()
        
        # Na raiz
        with open(PDF_MANUAL, "wb") as dst_m:
            dst_m.write(pdf_data)
            
        # Em static docs
        with open(os.path.join(STATIC_DOCS_DIR, "Documentacao_DonPepperoni.pdf"), "wb") as dst_s1:
            dst_s1.write(pdf_data)
        with open(os.path.join(STATIC_DOCS_DIR, "Manual_do_Usuario_DonPepperoni.pdf"), "wb") as dst_s2:
            dst_s2.write(pdf_data)
            
        # Em target classes docs
        with open(os.path.join(TARGET_DOCS_DIR, "Documentacao_DonPepperoni.pdf"), "wb") as dst_t1:
            dst_t1.write(pdf_data)
        with open(os.path.join(TARGET_DOCS_DIR, "Manual_do_Usuario_DonPepperoni.pdf"), "wb") as dst_t2:
            dst_t2.write(pdf_data)

    print("PDFs sincronizados com sucesso em todas as pastas!")
else:
    print("ERRO ao gerar PDF:")
    print(result.stderr)
