package com.donpepperoni;

import com.donpepperoni.model.Produto;
import com.donpepperoni.model.Venda;
import com.donpepperoni.model.VendaItem;
import com.donpepperoni.service.ImpressaoService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.Charset;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class ImpressaoServiceTest {

    @Test
    public void testTarjaPretaViaCozinha() throws Exception {
        ImpressaoService service = new ImpressaoService();

        Venda venda = new Venda();
        venda.setId(612L);
        venda.setDataHora(LocalDateTime.now());
        venda.setNomeCliente("Carla");
        venda.setValorTotal(new BigDecimal("78.00"));
        venda.setFormaPagamento("PIX");

        List<VendaItem> itens = new ArrayList<>();

        // Item 1 com entrega e acompanhamentos longos (caso da foto)
        VendaItem item1 = new VendaItem();
        Produto p1 = new Produto();
        p1.setNome("Parmegiana de Camarao");
        p1.setPrecoBase(new BigDecimal("32.00"));
        item1.setProduto(p1);
        item1.setQuantidade(1);
        item1.setPrecoUnitario(new BigDecimal("32.00"));
        item1.setObsTexto("Arroz, Batata Frita, Embalar p/ viagem");
        itens.add(item1);

        // Item 2 normal (sem entrega)
        VendaItem item2 = new VendaItem();
        Produto p2 = new Produto();
        p2.setNome("Suco da Fruta (Laranja ou Limao)");
        p2.setPrecoBase(new BigDecimal("8.00"));
        item2.setProduto(p2);
        item2.setQuantidade(1);
        item2.setPrecoUnitario(new BigDecimal("8.00"));
        item2.setObsTexto("Com Gelo, Adocado");
        itens.add(item2);

        venda.setItens(itens);

        Method m = ImpressaoService.class.getDeclaredMethod("gerarViaCozinha", ByteArrayOutputStream.class, Venda.class, String.class);
        m.setAccessible(true);

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        m.invoke(service, baos, venda, "16/set. - 14:21");

        byte[] bytes = baos.toByteArray();
        String cupomTexto = new String(bytes, Charset.forName("CP850"));

        System.out.println("=== CUPOM GERADO (TEXTO) ===");
        System.out.println(cupomTexto);
        System.out.println("============================");

        // Verifica se o comando ESC/POS GS B 1 (0x1D 0x42 0x01) está presente nos bytes
        boolean temReverseOn = false;
        boolean temReverseOff = false;
        for (int i = 0; i < bytes.length - 2; i++) {
            if (bytes[i] == (byte)0x1D && bytes[i + 1] == (byte)0x42 && bytes[i + 2] == (byte)0x01) {
                temReverseOn = true;
            }
            if (bytes[i] == (byte)0x1D && bytes[i + 1] == (byte)0x42 && bytes[i + 2] == (byte)0x00) {
                temReverseOff = true;
            }
        }

        Assertions.assertTrue(temReverseOn, "Deveria conter comando GS B 1 (tarja preta ativa)");
        Assertions.assertTrue(temReverseOff, "Deveria conter comando GS B 0 (tarja preta desativada)");

        // Verifica se palavras não foram cortadas
        Assertions.assertFalse(cupomTexto.contains("E\nmbalar"), "Não deve quebrar 'E / mbalar'");
        Assertions.assertTrue(cupomTexto.contains("Embalar p/ viagem"), "Deve conter 'Embalar p/ viagem' íntegro");
    }
}
