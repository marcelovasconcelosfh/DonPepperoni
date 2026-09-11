package com.donpepperoni.service;

import com.donpepperoni.model.Venda;
import com.donpepperoni.model.VendaItem;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Service
public class ImpressaoService {

    private static final int COLUNAS = 48;

    public void imprimirCupom(Venda venda) {
        StringBuilder sb = new StringBuilder();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd/MMM - HH:mm");

        sb.append(centralizar("Don Peperoni - Polo")).append("\n");
        sb.append(centralizar("CNPJ: 32.597.996/0001-50")).append("\n");
        sb.append(linha()).append("\n");
        sb.append(centralizar("** FICHA **")).append("\n");
        sb.append(alinharDuo("", venda.getDataHora().format(dtf))).append("\n\n");
        sb.append("Senha: ").append(venda.getId() % 1000).append("\n");
        sb.append("ID do Pedido: ").append(venda.getId()).append("\n");
        sb.append(linha()).append("\n");

        if (venda.getCpfCnpj() != null && !venda.getCpfCnpj().isEmpty()) {
            sb.append("CPF/CNPJ Cliente: ").append(venda.getCpfCnpj()).append("\n");
            sb.append(linha()).append("\n");
        }

        sb.append(alinharTrio("Qt.", "Descrição", "Valor")).append("\n");
        sb.append(linha()).append("\n");

        for (VendaItem item : venda.getItens()) {
            String valorStr = String.format("%.2f", item.getPrecoUnitario().multiply(BigDecimal.valueOf(item.getQuantidade())));
            sb.append(alinharTrio(String.valueOf(item.getQuantidade()), item.getProduto().getNome(), valorStr)).append("\n");
            if (item.getObsTexto() != null && !item.getObsTexto().isEmpty()) {
                sb.append("   * ").append(item.getObsTexto()).append("\n");
            }
        }

        sb.append(linha()).append("\n");
        sb.append(alinharDuo("TOTAL(=)", String.format("%.2f", venda.getValorTotal()))).append("\n");
        sb.append(alinharDuo("Forma Pagto:", venda.getFormaPagamento())).append("\n");
        sb.append(linha()).append("\n\n\n\n");

        System.out.print(sb.toString()); // Visualização no terminal de desenvolvimento
    }

    private String linha() { return "-".repeat(COLUNAS); }
    
    private String centralizar(String txt) {
        if (txt.length() >= COLUNAS) return txt.substring(0, COLUNAS);
        return " ".repeat((COLUNAS - txt.length()) / 2) + txt;
    }

    private String alinharDuo(String esq, String dir) {
        return esq + " ".repeat(Math.max(1, COLUNAS - esq.length() - dir.length())) + dir;
    }

    private String alinharTrio(String c1, String c2, String c3) {
        int t1 = 4, t3 = 10, t2 = COLUNAS - t1 - t3;
        String f1 = String.format("%-" + t1 + "s", c1);
        String f3 = String.format("%" + t3 + "s", c3);
        String f2 = String.format("%-" + t2 + "s", c2.length() > t2 ? c2.substring(0, t2 - 3) + "..." : c2);
        return f1 + f2 + f3;
    }
}
