package com.donpepperoni.service;

import com.donpepperoni.model.Venda;
import com.donpepperoni.model.VendaItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.print.*;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.Charset;
import java.text.Normalizer;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ImpressaoService {

    private static final Logger log = LoggerFactory.getLogger(ImpressaoService.class);
    private static final int COLUNAS = 40;
    private static final Charset CHARSET_CP850 = Charset.forName("CP850");

    @Value("${donpepperoni.impressao.nome-impressora:EPSON - M352A}")
    private String nomeImpressoraConfigurada;

    @Value("${donpepperoni.impressao.habilitada:true}")
    private boolean impressaoHabilitada;

    // --- COMANDOS NATIVOS ESC/POS ---
    private static final byte[] CMD_INIT = new byte[]{0x1B, 0x40}; // ESC @ (Inicializa)
    private static final byte[] CMD_CP850 = new byte[]{0x1B, 0x74, 0x02}; // ESC t 2 (Tabela CP850)
    private static final byte[] CMD_ALIGN_LEFT = new byte[]{0x1B, 0x61, 0x00}; // ESC a 0
    private static final byte[] CMD_ALIGN_CENTER = new byte[]{0x1B, 0x61, 0x01}; // ESC a 1
    private static final byte[] CMD_ALIGN_RIGHT = new byte[]{0x1B, 0x61, 0x02}; // ESC a 2
    private static final byte[] CMD_BOLD_ON = new byte[]{0x1B, 0x45, 0x01}; // ESC E 1
    private static final byte[] CMD_BOLD_OFF = new byte[]{0x1B, 0x45, 0x00}; // ESC E 0
    private static final byte[] CMD_SIZE_DOUBLE = new byte[]{0x1D, 0x21, 0x11}; // GS ! 0x11 (Largura e altura duplas)
    private static final byte[] CMD_SIZE_NORMAL = new byte[]{0x1D, 0x21, 0x00}; // GS ! 0x00 (Fonte normal)
    private static final byte[] CMD_REVERSE_ON = new byte[]{0x1D, 0x42, 0x01}; // GS B 1 (Tarja preta / Letras brancas)
    private static final byte[] CMD_REVERSE_OFF = new byte[]{0x1D, 0x42, 0x00}; // GS B 0 (Modo normal)
    private static final byte[] CMD_FEED_AND_CUT = new byte[]{0x1D, 0x56, 0x42, 0x00}; // GS V B 0 (Avanca e corta na guilhotina)

    /**
     * Lista todas as impressoras detectadas no Sistema Operacional (Windows / Linux / Mac)
     */
    public List<String> listarImpressorasDisponiveis() {
        List<String> lista = new ArrayList<>();
        try {
            PrintService[] services = PrintServiceLookup.lookupPrintServices(null, null);
            for (PrintService ps : services) {
                lista.add(ps.getName());
            }
        } catch (Exception e) {
            log.error("Erro ao listar impressoras do sistema: {}", e.getMessage());
        }
        return lista;
    }

    /**
     * Obtem o servico de impressao correspondente a impressora configurada
     */
    public PrintService obterPrintService() {
        try {
            PrintService[] services = PrintServiceLookup.lookupPrintServices(null, null);
            if (services == null || services.length == 0) {
                log.warn("Nenhuma impressora encontrada no sistema operacional.");
                return null;
            }

            String target = (nomeImpressoraConfigurada != null ? nomeImpressoraConfigurada.trim().toLowerCase() : "");

            // 1. Busca por correspondencia exata ou que contenha o nome configurado (ex: "EPSON - M352A")
            if (!target.isEmpty()) {
                for (PrintService ps : services) {
                    if (ps.getName().toLowerCase().contains(target)) {
                        return ps;
                    }
                }
            }

            // 2. Busca por termos genericos de impressoras termicas Epson
            for (PrintService ps : services) {
                String nome = ps.getName().toLowerCase();
                if (nome.contains("m352a") || nome.contains("tm-t20") || nome.contains("t20x") || nome.contains("epson")) {
                    return ps;
                }
            }

            // 3. Fallback para a impressora padrao do Windows
            PrintService defaultService = PrintServiceLookup.lookupDefaultPrintService();
            if (defaultService != null) {
                return defaultService;
            }

            return services[0];
        } catch (Exception e) {
            log.error("Erro ao buscar PrintService: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Retorna o status de conexao da impressora
     */
    public Map<String, Object> obterStatusImpressora() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("habilitada", impressaoHabilitada);
        status.put("nomeConfigurado", nomeImpressoraConfigurada);

        PrintService ps = obterPrintService();
        if (ps != null) {
            status.put("conectada", true);
            status.put("nomeAtivo", ps.getName());
        } else {
            status.put("conectada", false);
            status.put("nomeAtivo", null);
        }

        status.put("todasImpressoras", listarImpressorasDisponiveis());
        return status;
    }

    /**
     * Imprime cupom de teste em Modo RAW com acionamento de guilhotina
     */
    public boolean imprimirTeste() {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            baos.write(CMD_INIT);
            baos.write(CMD_CP850);

            // Cabecalho de Teste
            baos.write(CMD_ALIGN_CENTER);
            baos.write(CMD_BOLD_ON);
            baos.write(escreverLinha("DON PEPPERONI - TESTE RAW"));
            baos.write(CMD_BOLD_OFF);
            baos.write(escreverLinha(linhaDivisoria()));

            baos.write(CMD_ALIGN_LEFT);
            baos.write(escreverLinha("Status: Comunicacao RAW ESC/POS OK"));
            baos.write(escreverLinha("Data/Hora: " + DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss").format(java.time.LocalDateTime.now())));
            baos.write(escreverLinha("Impressora: " + (nomeImpressoraConfigurada != null ? nomeImpressoraConfigurada : "Padrao")));
            baos.write(escreverLinha(linhaDivisoria()));

            baos.write(CMD_ALIGN_CENTER);
            baos.write(CMD_BOLD_ON);
            baos.write(escreverLinha("GUILHOTINA / AUTO-CUT OK!"));
            baos.write(CMD_BOLD_OFF);
            baos.write(escreverLinha(linhaDivisoria()));

            // Demonstracao de Tarja Preta nativa
            baos.write(CMD_REVERSE_ON);
            baos.write(CMD_BOLD_ON);
            baos.write(escreverLinha(centralizarPreenchido(">>> TARJA PRETA ESC/POS ATIVA <<<", COLUNAS)));
            baos.write(CMD_REVERSE_OFF);
            baos.write(CMD_BOLD_OFF);
            baos.write(escreverLinha(linhaDivisoria()));

            // Avanco e Corte
            baos.write("\n\n\n".getBytes(CHARSET_CP850));
            baos.write(CMD_FEED_AND_CUT);

            return enviarParaSpooler(baos.toByteArray(), "DonPepperoni-Teste");
        } catch (Exception e) {
            log.error("Falha ao emitir teste de impressao RAW: {}", e.getMessage(), e);
            return false;
        }
    }

    /**
     * Imprime o cupom de uma venda completa em Modo RAW ESC/POS
     * @param venda Venda a ser impressa
     * @param targetMode "both" (2 vias), "client" (via cliente) ou "kitchen" (via cozinha)
     */
    public boolean imprimirCupom(Venda venda, String targetMode) {
        if (!impressaoHabilitada) {
            log.info("Impressao RAW desabilitada em configuracao.");
            return false;
        }
        if (venda == null) return false;

        String mode = (targetMode != null ? targetMode.trim().toLowerCase() : "both");

        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            baos.write(CMD_INIT);
            baos.write(CMD_CP850);

            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd/MMM - HH:mm");
            String dataHoraStr = venda.getDataHora() != null ? venda.getDataHora().format(dtf) : "";

            // 1. VIA DO CLIENTE
            if ("both".equals(mode) || "client".equals(mode)) {
                gerarViaCliente(baos, venda, dataHoraStr);
                if ("both".equals(mode)) {
                    // Avanco e corte na guilhotina para a 1a Via (Cliente)
                    baos.write("\n\n\n".getBytes(CHARSET_CP850));
                    baos.write(CMD_FEED_AND_CUT);
                }
            }

            // 2. VIA DA COZINHA
            if ("both".equals(mode) || "kitchen".equals(mode)) {
                gerarViaCozinha(baos, venda, dataHoraStr);
            }

            // Avanco de papel de 3 linhas para passagem limpa da navalha e corte da 2a Via (Cozinha) ou via unica
            baos.write("\n\n\n".getBytes(CHARSET_CP850));
            baos.write(CMD_FEED_AND_CUT);

            return enviarParaSpooler(baos.toByteArray(), "DonPepperoni-Pedido-" + venda.getId());
        } catch (Exception e) {
            log.error("Erro ao gerar/enviar cupom RAW para venda #{}: {}", venda.getId(), e.getMessage(), e);
            return false;
        }
    }

    public boolean imprimirCupom(Venda venda) {
        return imprimirCupom(venda, "both");
    }

    // --- MONTAGEM DA 1a VIA: CLIENTE ---
    private void gerarViaCliente(ByteArrayOutputStream baos, Venda venda, String dataHoraStr) throws IOException {
        baos.write(CMD_ALIGN_CENTER);
        baos.write(CMD_BOLD_ON);
        baos.write(escreverLinha("Don Pepperoni - Polo"));
        baos.write(CMD_BOLD_OFF);
        baos.write(escreverLinha("CNPJ: 32.597.996/0001-50"));
        baos.write(escreverLinha("Avenida Projetada 01 S/N, Km 62, Loja"));
        baos.write(escreverLinha("Caruaru - Nova Caruaru"));
        baos.write(escreverLinha(linhaDivisoria()));

        // Titulo da Via
        baos.write(CMD_ALIGN_LEFT);
        baos.write(escreverLinha(alinharDuo("** 1a VIA - CLIENTE **", dataHoraStr)));
        baos.write(escreverLinha(linhaDivisoria()));

        // Senha em destaque
        baos.write(CMD_ALIGN_CENTER);
        baos.write(escreverLinha("SENHA DE ATENDIMENTO"));
        baos.write(CMD_SIZE_DOUBLE);
        baos.write(CMD_BOLD_ON);
        baos.write(escreverLinha("#" + (venda.getId() != null ? venda.getId() : "0")));
        baos.write(CMD_SIZE_NORMAL);

        if (venda.getNomeCliente() != null && !venda.getNomeCliente().trim().isEmpty()) {
            baos.write(escreverLinha("Chamar: " + venda.getNomeCliente().trim().toUpperCase()));
        }
        baos.write(CMD_BOLD_OFF);
        baos.write(CMD_ALIGN_LEFT);
        baos.write(escreverLinha(linhaDivisoria()));

        // Dados do Cliente
        if (venda.getCpfCnpj() != null && !venda.getCpfCnpj().trim().isEmpty()) {
            baos.write(escreverLinha("CPF/CNPJ: " + venda.getCpfCnpj().trim()));
        }

        // Tabela de Itens (40 colunas: 4 Qt | 28 Descricao | 8 Valor)
        baos.write(escreverLinha(alinharTrio("Qt.", "Descricao", "Valor")));
        baos.write(escreverLinha(linhaDivisoria()));

        int totalQtd = 0;
        BigDecimal subtotalItens = BigDecimal.ZERO;

        if (venda.getItens() != null) {
            for (VendaItem item : venda.getItens()) {
                int qtd = item.getQuantidade() != null ? item.getQuantidade() : 1;
                totalQtd += qtd;
                BigDecimal unit = item.getPrecoUnitario() != null ? item.getPrecoUnitario() : BigDecimal.ZERO;
                BigDecimal itemTotal = unit.multiply(BigDecimal.valueOf(qtd));
                subtotalItens = subtotalItens.add(itemTotal);

                String nomeProd = item.getProduto() != null ? item.getProduto().getNome() : "ITEM";
                String valStr = formatarMoeda(itemTotal);

                baos.write(escreverLinha(alinharTrio(qtd + "", nomeProd, valStr)));

                // Observacoes / Acompanhamentos do Item
                if (item.getObsTexto() != null && !item.getObsTexto().trim().isEmpty()) {
                    List<String> linhasObs = quebrarTextoEmLinhas(item.getObsTexto().trim(), COLUNAS - 4);
                    for (int idx = 0; idx < linhasObs.size(); idx++) {
                        if (idx == 0) {
                            baos.write(escreverLinha("  * " + linhasObs.get(idx)));
                        } else {
                            baos.write(escreverLinha("    " + linhasObs.get(idx)));
                        }
                    }
                }
            }
        }

        baos.write(escreverLinha(linhaDivisoria()));

        // Totais
        baos.write(escreverLinha(alinharDuo("Quantidade de itens:", String.valueOf(totalQtd))));
        baos.write(escreverLinha(alinharDuo("Total itens(=):", "R$ " + formatarMoeda(subtotalItens))));

        BigDecimal desc = venda.getDesconto() != null ? venda.getDesconto() : BigDecimal.ZERO;
        if (desc.compareTo(BigDecimal.ZERO) > 0) {
            baos.write(escreverLinha(alinharDuo("Desconto(-):", "- R$ " + formatarMoeda(desc))));
        }

        baos.write(CMD_BOLD_ON);
        BigDecimal total = venda.getValorTotal() != null ? venda.getValorTotal() : subtotalItens.subtract(desc);
        baos.write(escreverLinha(alinharDuo("TOTAL(=):", "R$ " + formatarMoeda(total))));
        baos.write(CMD_BOLD_OFF);

        String formaPagto = venda.getFormaPagamento() != null ? venda.getFormaPagamento() : "NAO INFORMADO";
        baos.write(escreverLinha(alinharDuo("Forma de pagamento:", formaPagto)));
        baos.write(escreverLinha(linhaDivisoria()));

        // Rodape de Agradecimento
        baos.write(CMD_ALIGN_CENTER);
        baos.write(escreverLinha("Obrigado pela preferencia!"));
        baos.write(escreverLinha("Acompanhe seu pedido pelo painel."));
        baos.write(CMD_ALIGN_LEFT);
    }

    // --- MONTAGEM DA 2a VIA: COZINHA ---
    private void gerarViaCozinha(ByteArrayOutputStream baos, Venda venda, String dataHoraStr) throws IOException {
        baos.write(CMD_ALIGN_LEFT);
        baos.write(CMD_BOLD_ON);
        baos.write(escreverLinha(alinharDuo("** 2a VIA - COZINHA **", dataHoraStr)));
        baos.write(CMD_BOLD_OFF);
        baos.write(escreverLinha(linhaDivisoria()));

        // Senha de Producao em destaque
        baos.write(CMD_ALIGN_CENTER);
        baos.write(escreverLinha("SENHA DE PRODUCAO"));
        baos.write(CMD_SIZE_DOUBLE);
        baos.write(CMD_BOLD_ON);
        baos.write(escreverLinha("#" + (venda.getId() != null ? venda.getId() : "0")));
        baos.write(CMD_SIZE_NORMAL);

        if (venda.getNomeCliente() != null && !venda.getNomeCliente().trim().isEmpty()) {
            baos.write(escreverLinha("Chamar: " + venda.getNomeCliente().trim().toUpperCase()));
        }
        baos.write(CMD_BOLD_OFF);
        baos.write(CMD_ALIGN_LEFT);
        baos.write(escreverLinha(linhaDivisoria()));

        // Alerta se houver item de Entrega / Viagem
        boolean isDelivery = false;
        if (venda.getItens() != null) {
            for (VendaItem vi : venda.getItens()) {
                if (vi.getObsTexto() != null && isDeliveryObs(vi.getObsTexto())) {
                    isDelivery = true;
                    break;
                }
            }
        }
        if (isDelivery || isDeliveryObs(venda.getMesaComanda()) || isDeliveryObs(venda.getNomeCliente())) {
            baos.write(CMD_REVERSE_ON);
            baos.write(CMD_BOLD_ON);
            baos.write(escreverLinha(centralizarPreenchido(">>> EMBALAR P/ ENTREGA / VIAGEM <<<", COLUNAS)));
            baos.write(CMD_REVERSE_OFF);
            baos.write(CMD_BOLD_OFF);
            baos.write(escreverLinha(linhaDivisoria()));
        }

        baos.write(CMD_BOLD_ON);
        baos.write(escreverLinha("Qt. Item / Detalhes de Preparo"));
        baos.write(CMD_BOLD_OFF);
        baos.write(escreverLinha(linhaDivisoria()));

        int totalQtdCozinha = 0;
        if (venda.getItens() != null) {
            for (VendaItem item : venda.getItens()) {
                int qtd = item.getQuantidade() != null ? item.getQuantidade() : 1;
                totalQtdCozinha += qtd;

                String nomeProd = item.getProduto() != null ? item.getProduto().getNome().toUpperCase() : "ITEM";
                boolean itemDeliv = isDeliveryObs(item.getObsTexto());

                baos.write(CMD_BOLD_ON);
                baos.write(escreverLinha(qtd + "x  " + nomeProd + (itemDeliv ? " [ENTREGA]" : "")));
                baos.write(CMD_BOLD_OFF);

                if (Boolean.TRUE.equals(item.getFuncionario())) {
                    baos.write(escreverLinha("    * Desconto Funcionario"));
                }

                if (itemDeliv) {
                    // Tarja preta destacada (fundo preto e letras brancas) para itens e acompanhamentos de entrega
                    baos.write(CMD_REVERSE_ON);
                    baos.write(CMD_BOLD_ON);
                    baos.write(escreverLinha(centralizarPreenchido(">>> EMBALAR P/ ENTREGA <<<", COLUNAS)));

                    if (item.getObsTexto() != null && !item.getObsTexto().trim().isEmpty()) {
                        List<String> linhasAcomp = quebrarTextoEmLinhas(item.getObsTexto().trim(), COLUNAS - 14);
                        for (int idx = 0; idx < linhasAcomp.size(); idx++) {
                            String prefixo = (idx == 0) ? " ACOMP: " : "        ";
                            baos.write(escreverLinha(alinharEsquerdaPreenchido(prefixo + linhasAcomp.get(idx), COLUNAS)));
                        }
                    }

                    baos.write(CMD_REVERSE_OFF);
                    baos.write(CMD_BOLD_OFF);
                } else if (item.getObsTexto() != null && !item.getObsTexto().trim().isEmpty()) {
                    // Observação normal de salão/cozinha (quebra limpa de linhas sem cortar palavras)
                    List<String> linhasObs = quebrarTextoEmLinhas(item.getObsTexto().trim(), COLUNAS - 12);
                    for (int idx = 0; idx < linhasObs.size(); idx++) {
                        if (idx == 0) {
                            baos.write(escreverLinha("    * OBS: " + linhasObs.get(idx)));
                        } else {
                            baos.write(escreverLinha("           " + linhasObs.get(idx)));
                        }
                    }
                }
            }
        }

        baos.write(escreverLinha(linhaDivisoria()));
        baos.write(CMD_BOLD_ON);
        baos.write(escreverLinha(alinharDuo("QTD TOTAL DE ITENS:", String.valueOf(totalQtdCozinha))));
        baos.write(escreverLinha(linhaDivisoria()));

        baos.write(CMD_ALIGN_CENTER);
        baos.write(escreverLinha("*** FIM DO PEDIDO - PRODUCAO ***"));
        baos.write(CMD_ALIGN_LEFT);
    }

    // --- ENVIO DIRETO AO SPOOLER WINDOWS / RAW ---
    private boolean enviarParaSpooler(byte[] dados, String nomeTrabalho) {
        PrintService service = obterPrintService();
        if (service == null) {
            log.warn("Nenhuma impressora ativa para envio de job RAW.");
            return false;
        }

        try {
            log.info("Enviando trabalho de impressao RAW '{}' para: {}", nomeTrabalho, service.getName());
            DocFlavor flavor = DocFlavor.INPUT_STREAM.AUTOSENSE;
            DocPrintJob job = service.createPrintJob();
            Doc doc = new SimpleDoc(new ByteArrayInputStream(dados), flavor, null);
            job.print(doc, null);
            log.info("Trabalho '{}' enviado com sucesso ao spooler RAW!", nomeTrabalho);
            return true;
        } catch (PrintException e) {
            log.error("Erro no spooler ao imprimir '{}': {}", nomeTrabalho, e.getMessage(), e);
            return false;
        }
    }

    // --- FORMATACAO DE TEXTO EM 40 COLUNAS ---
    private byte[] escreverLinha(String texto) {
        String limpo = normalizarTexto(texto) + "\n";
        return limpo.getBytes(CHARSET_CP850);
    }

    private String linhaDivisoria() {
        return "-".repeat(COLUNAS);
    }

    private String alinharDuo(String esq, String dir) {
        String e = normalizarTexto(esq != null ? esq : "");
        String d = normalizarTexto(dir != null ? dir : "");
        int espacos = COLUNAS - e.length() - d.length();
        if (espacos < 1) espacos = 1;
        return e + " ".repeat(espacos) + d;
    }

    private String alinharTrio(String c1, String c2, String c3) {
        String q = normalizarTexto(c1 != null ? c1 : "");
        String v = normalizarTexto(c3 != null ? c3 : "");
        int lenQ = 4;
        int lenV = 8;
        int lenDesc = COLUNAS - lenQ - lenV; // 28 colunas

        String desc = normalizarTexto(c2 != null ? c2 : "");
        if (desc.length() > lenDesc) {
            desc = desc.substring(0, lenDesc - 2) + "..";
        }

        String f1 = String.format("%-" + lenQ + "s", q);
        String f2 = String.format("%-" + lenDesc + "s", desc);
        String f3 = String.format("%" + lenV + "s", v);
        return f1 + f2 + f3;
    }

    private String formatarMoeda(BigDecimal valor) {
        if (valor == null) return "0,00";
        return String.format(Locale.forLanguageTag("pt-BR"), "%.2f", valor);
    }

    private String normalizarTexto(String texto) {
        if (texto == null) return "";
        // Remove acentos complexos mantendo legibilidade perfeita em qualquer impressora termica
        String n = Normalizer.normalize(texto, Normalizer.Form.NFD);
        return n.replaceAll("[\\p{InCombiningDiacriticalMarks}]", "");
    }

    private String centralizarPreenchido(String texto, int largura) {
        String t = normalizarTexto(texto != null ? texto.trim() : "");
        if (t.length() >= largura) {
            return t.substring(0, largura);
        }
        int totalEspacos = largura - t.length();
        int espacosEsq = totalEspacos / 2;
        int espacosDir = totalEspacos - espacosEsq;
        return " ".repeat(espacosEsq) + t + " ".repeat(espacosDir);
    }

    private String alinharEsquerdaPreenchido(String texto, int largura) {
        String t = normalizarTexto(texto != null ? texto : "");
        if (t.length() >= largura) {
            return t.substring(0, largura);
        }
        return t + " ".repeat(largura - t.length());
    }

    private List<String> quebrarTextoEmLinhas(String texto, int larguraMaxima) {
        List<String> linhas = new ArrayList<>();
        if (texto == null || texto.trim().isEmpty()) {
            return linhas;
        }
        String limpo = normalizarTexto(texto).trim();
        String[] palavras = limpo.split("\\s+");
        StringBuilder linhaAtual = new StringBuilder();

        for (String pal : palavras) {
            if (pal.isEmpty()) continue;
            while (pal.length() > larguraMaxima) {
                if (linhaAtual.length() > 0) {
                    linhas.add(linhaAtual.toString());
                    linhaAtual = new StringBuilder();
                }
                linhas.add(pal.substring(0, larguraMaxima));
                pal = pal.substring(larguraMaxima);
            }
            if (linhaAtual.length() == 0) {
                linhaAtual.append(pal);
            } else if (linhaAtual.length() + 1 + pal.length() <= larguraMaxima) {
                linhaAtual.append(" ").append(pal);
            } else {
                linhas.add(linhaAtual.toString());
                linhaAtual = new StringBuilder(pal);
            }
        }
        if (linhaAtual.length() > 0) {
            linhas.add(linhaAtual.toString());
        }
        return linhas;
    }

    private boolean isDeliveryObs(String obs) {
        if (obs == null || obs.trim().isEmpty()) return false;
        String s = normalizarTexto(obs).toLowerCase();
        return s.contains("entrega") || s.contains("viagem") || s.contains("embalar") || s.contains("delivery") || s.contains("levar");
    }
}
