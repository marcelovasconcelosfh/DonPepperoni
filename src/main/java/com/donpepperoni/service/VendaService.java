package com.donpepperoni.service;

import com.donpepperoni.model.Produto;
import com.donpepperoni.model.StatusVenda;
import com.donpepperoni.model.Venda;
import com.donpepperoni.model.VendaItem;
import com.donpepperoni.model.dto.FinalizarVendaDTO;
import com.donpepperoni.repository.ProdutoRepository;
import com.donpepperoni.repository.VendaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class VendaService {

    private final VendaRepository vendaRepository;
    private final ProdutoRepository produtoRepository;

    public VendaService(VendaRepository vendaRepository, ProdutoRepository produtoRepository) {
        this.vendaRepository = vendaRepository;
        this.produtoRepository = produtoRepository;
    }

    public List<Venda> listarTodas() {
        return vendaRepository.findAllWithItensOrderByDataHoraDesc();
    }

    public List<Venda> listar(LocalDate dataInicio, LocalDate dataFim, StatusVenda status) {
        if (dataInicio == null && dataFim == null) {
            if (status == null) {
                return listarTodas();
            } else {
                return vendaRepository.findByStatusWithItensOrderByDataHoraDesc(status);
            }
        }
        LocalDate inicio = dataInicio != null ? dataInicio : LocalDate.of(2000, 1, 1);
        LocalDate fim = dataFim != null ? dataFim : LocalDate.now().plusYears(10);
        LocalDateTime inicioHora = inicio.atStartOfDay();
        LocalDateTime fimHora = fim.atTime(23, 59, 59, 999999999);
        if (status == null) {
            return vendaRepository.findByDataHoraBetweenWithItensOrderByDataHoraDesc(inicioHora, fimHora);
        } else {
            return vendaRepository.findByDataHoraBetweenAndStatusWithItensOrderByDataHoraDesc(inicioHora, fimHora, status);
        }
    }

    public List<Venda> listar(LocalDate dataInicio, LocalDate dataFim) {
        return listar(dataInicio, dataFim, null);
    }

    public Optional<Venda> buscarPorId(Long id) {
        return vendaRepository.findByIdWithItens(id);
    }

    @Transactional
    public Venda registrarVenda(Venda vendaDTO) {
        if (vendaDTO.getItens() == null || vendaDTO.getItens().isEmpty()) {
            throw new IllegalArgumentException("A venda precisa de pelo menos um item.");
        }

        Venda novaVenda = new Venda();
        novaVenda.setDataHora(LocalDateTime.now());

        // Se foi explicitamente marcado como PENDENTE ou se não há forma de pagamento informada
        boolean isPendente = vendaDTO.getStatus() == StatusVenda.PENDENTE 
                || vendaDTO.getFormaPagamento() == null 
                || vendaDTO.getFormaPagamento().trim().isEmpty()
                || "PENDENTE".equalsIgnoreCase(vendaDTO.getFormaPagamento())
                || "Aguardando Pagamento".equalsIgnoreCase(vendaDTO.getFormaPagamento());

        if (isPendente) {
            novaVenda.setStatus(StatusVenda.PENDENTE);
            novaVenda.setFormaPagamento(null);
        } else {
            novaVenda.setStatus(vendaDTO.getStatus() != null ? vendaDTO.getStatus() : StatusVenda.FINALIZADO);
            novaVenda.setFormaPagamento(vendaDTO.getFormaPagamento());
        }

        novaVenda.setMesaComanda(vendaDTO.getMesaComanda() != null && !vendaDTO.getMesaComanda().trim().isEmpty() ? vendaDTO.getMesaComanda().trim() : null);
        novaVenda.setCpfCnpj(vendaDTO.getCpfCnpj() != null ? vendaDTO.getCpfCnpj().trim() : null);
        novaVenda.setNomeCliente(vendaDTO.getNomeCliente() != null && !vendaDTO.getNomeCliente().trim().isEmpty() ? vendaDTO.getNomeCliente().trim() : null);
        novaVenda.setItens(new ArrayList<>());

        BigDecimal total = BigDecimal.ZERO;

        for (VendaItem itemDTO : vendaDTO.getItens()) {
            Produto produto = produtoRepository.findById(itemDTO.getProduto().getId())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado"));

            VendaItem item = new VendaItem();
            item.setVenda(novaVenda);
            item.setProduto(produto);
            item.setQuantidade(itemDTO.getQuantidade() != null && itemDTO.getQuantidade() > 0 ? itemDTO.getQuantidade() : 1);
            
            BigDecimal preco = itemDTO.getPrecoUnitario() != null ? itemDTO.getPrecoUnitario() : produto.getPrecoBase();
            item.setPrecoUnitario(preco);
            item.setObsTexto(itemDTO.getObsTexto());
            item.setFuncionario(itemDTO.getFuncionario() != null ? itemDTO.getFuncionario() : false);

            total = total.add(preco.multiply(BigDecimal.valueOf(item.getQuantidade())));
            novaVenda.getItens().add(item);
        }

        BigDecimal desconto = vendaDTO.getDesconto() != null ? vendaDTO.getDesconto() : BigDecimal.ZERO;
        if (desconto.compareTo(BigDecimal.ZERO) < 0) {
            desconto = BigDecimal.ZERO;
        }
        if (desconto.compareTo(total) > 0) {
            desconto = total;
        }

        novaVenda.setDesconto(desconto);
        novaVenda.setValorTotal(total.subtract(desconto));
        return vendaRepository.save(novaVenda);
    }

    @Transactional
    public Venda finalizarVenda(Long id, FinalizarVendaDTO dto) {
        Venda venda = vendaRepository.findByIdWithItens(id)
                .orElseThrow(() -> new RuntimeException("Venda não encontrada com id: " + id));

        if (venda.getStatus() == StatusVenda.CANCELADO) {
            throw new IllegalStateException("Esta venda foi cancelada e não pode ser finalizada.");
        }

        if (dto.getFormaPagamento() == null || dto.getFormaPagamento().trim().isEmpty()) {
            throw new IllegalArgumentException("A forma de pagamento é obrigatória para finalizar a venda.");
        }

        venda.setFormaPagamento(dto.getFormaPagamento().trim());
        venda.setStatus(StatusVenda.FINALIZADO);

        if (dto.getCpfCnpj() != null) {
            venda.setCpfCnpj(dto.getCpfCnpj().trim().isEmpty() ? null : dto.getCpfCnpj().trim());
        }
        if (dto.getNomeCliente() != null) {
            venda.setNomeCliente(dto.getNomeCliente().trim().isEmpty() ? null : dto.getNomeCliente().trim());
        }
        if (dto.getMesaComanda() != null) {
            venda.setMesaComanda(dto.getMesaComanda().trim().isEmpty() ? null : dto.getMesaComanda().trim());
        }

        // Se o caixa aplicou novo desconto no momento de receber
        if (dto.getDesconto() != null) {
            BigDecimal subtotal = BigDecimal.ZERO;
            if (venda.getItens() != null) {
                for (VendaItem it : venda.getItens()) {
                    subtotal = subtotal.add(it.getPrecoUnitario().multiply(BigDecimal.valueOf(it.getQuantidade())));
                }
            }
            BigDecimal desc = dto.getDesconto();
            if (desc.compareTo(BigDecimal.ZERO) < 0) desc = BigDecimal.ZERO;
            if (desc.compareTo(subtotal) > 0) desc = subtotal;

            venda.setDesconto(desc);
            venda.setValorTotal(subtotal.subtract(desc));
        }

        return vendaRepository.save(venda);
    }

    @Transactional
    public Venda cancelarVenda(Long id, String motivo) {
        Venda venda = vendaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venda não encontrada com id: " + id));

        venda.setStatus(StatusVenda.CANCELADO);
        return vendaRepository.save(venda);
    }

    @Transactional
    public Venda atualizarVenda(Long id, Venda vendaDTO) {
        Venda vendaExistente = vendaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venda não encontrada com id: " + id));

        if (vendaDTO.getItens() == null || vendaDTO.getItens().isEmpty()) {
            throw new IllegalArgumentException("A venda precisa de pelo menos um item.");
        }

        vendaExistente.setFormaPagamento(vendaDTO.getFormaPagamento());
        if (vendaDTO.getStatus() != null) {
            vendaExistente.setStatus(vendaDTO.getStatus());
        }
        if (vendaDTO.getMesaComanda() != null) {
            vendaExistente.setMesaComanda(vendaDTO.getMesaComanda().trim().isEmpty() ? null : vendaDTO.getMesaComanda().trim());
        }
        vendaExistente.setCpfCnpj(vendaDTO.getCpfCnpj() != null && !vendaDTO.getCpfCnpj().trim().isEmpty() ? vendaDTO.getCpfCnpj().trim() : null);
        vendaExistente.setNomeCliente(vendaDTO.getNomeCliente() != null && !vendaDTO.getNomeCliente().trim().isEmpty() ? vendaDTO.getNomeCliente().trim() : null);

        // Limpa itens antigos e reconstrói a lista
        vendaExistente.getItens().clear();

        BigDecimal total = BigDecimal.ZERO;

        for (VendaItem itemDTO : vendaDTO.getItens()) {
            Produto produto = produtoRepository.findById(itemDTO.getProduto().getId())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado"));

            VendaItem item = new VendaItem();
            item.setVenda(vendaExistente);
            item.setProduto(produto);
            item.setQuantidade(itemDTO.getQuantidade() != null && itemDTO.getQuantidade() > 0 ? itemDTO.getQuantidade() : 1);

            BigDecimal preco = itemDTO.getPrecoUnitario() != null ? itemDTO.getPrecoUnitario() : produto.getPrecoBase();
            item.setPrecoUnitario(preco);
            item.setObsTexto(itemDTO.getObsTexto() != null && !itemDTO.getObsTexto().trim().isEmpty() ? itemDTO.getObsTexto().trim() : null);
            item.setFuncionario(itemDTO.getFuncionario() != null ? itemDTO.getFuncionario() : false);

            total = total.add(preco.multiply(BigDecimal.valueOf(item.getQuantidade())));
            vendaExistente.getItens().add(item);
        }

        BigDecimal desconto = vendaDTO.getDesconto() != null ? vendaDTO.getDesconto() : BigDecimal.ZERO;
        if (desconto.compareTo(BigDecimal.ZERO) < 0) {
            desconto = BigDecimal.ZERO;
        }
        if (desconto.compareTo(total) > 0) {
            desconto = total;
        }

        vendaExistente.setDesconto(desconto);
        vendaExistente.setValorTotal(total.subtract(desconto));

        return vendaRepository.save(vendaExistente);
    }

    @Transactional
    public int gerarVendasHistoricasTeste() {
        List<Produto> produtos = produtoRepository.findAll();
        if (produtos.isEmpty()) {
            throw new IllegalStateException("Não há produtos cadastrados para gerar vendas históricas.");
        }

        Produto prodPadrao = produtos.get(0);
        java.util.Map<String, Produto> mapaProdutos = produtos.stream()
                .collect(java.util.stream.Collectors.toMap(
                        p -> p.getNome().toLowerCase().trim(),
                        p -> p,
                        (existente, substituto) -> existente
                ));

        java.util.function.Function<String, Produto> buscarProduto = nome -> {
            String termo = nome.toLowerCase().trim();
            if (mapaProdutos.containsKey(termo)) {
                return mapaProdutos.get(termo);
            }
            for (java.util.Map.Entry<String, Produto> entry : mapaProdutos.entrySet()) {
                if (entry.getKey().contains(termo) || termo.contains(entry.getKey())) {
                    return entry.getValue();
                }
            }
            return prodPadrao;
        };

        LocalDate hoje = LocalDate.now();
        List<Venda> vendasParaSalvar = new ArrayList<>();

        // Helper para criar venda
        java.util.function.BiConsumer<Venda, List<ItemTeste>> montarItens = (venda, itensTeste) -> {
            BigDecimal total = BigDecimal.ZERO;
            List<VendaItem> itens = new ArrayList<>();
            for (ItemTeste it : itensTeste) {
                Produto p = buscarProduto.apply(it.nome);
                VendaItem item = new VendaItem();
                item.setVenda(venda);
                item.setProduto(p);
                item.setQuantidade(it.quantidade);
                item.setPrecoUnitario(p.getPrecoBase());
                item.setObsTexto(it.obs);
                total = total.add(p.getPrecoBase().multiply(BigDecimal.valueOf(it.quantidade)));
                itens.add(item);
            }
            venda.setItens(itens);
            BigDecimal desc = venda.getDesconto() != null ? venda.getDesconto() : BigDecimal.ZERO;
            venda.setValorTotal(total.subtract(desc).max(BigDecimal.ZERO));
            if (venda.getStatus() == null) {
                venda.setStatus(StatusVenda.FINALIZADO);
            }
        };

        // ==========================================
        // 1. HOJE (5 vendas)
        // ==========================================
        Venda vHoje1 = new Venda();
        vHoje1.setDataHora(hoje.atTime(11, 35));
        vHoje1.setNomeCliente("Carlos Eduardo");
        vHoje1.setMesaComanda("Mesa 02");
        vHoje1.setCpfCnpj("123.456.789-00");
        vHoje1.setFormaPagamento("PIX");
        vHoje1.setStatus(StatusVenda.FINALIZADO);
        montarItens.accept(vHoje1, List.of(
                new ItemTeste("Parmegiana de Camarão", 1, "Acomp: Arroz Branco, Batata Frita, Purê de Batata"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Laranja com gelo, sem açúcar")
        ));
        vendasParaSalvar.add(vHoje1);

        Venda vHoje2 = new Venda();
        vHoje2.setDataHora(hoje.atTime(12, 15));
        vHoje2.setNomeCliente("Juliana Rocha");
        vHoje2.setMesaComanda("Balcão 01");
        vHoje2.setFormaPagamento("Cartão de Crédito");
        vHoje2.setStatus(StatusVenda.FINALIZADO);
        montarItens.accept(vHoje2, List.of(
                new ItemTeste("Monte sua Massa - Com Camarão", 1, "Penne, Molho Branco, Queijo Parmesão, Alho Dourado"),
                new ItemTeste("Porção de Batata Frita", 1, "Crocante")
        ));
        vendasParaSalvar.add(vHoje2);

        Venda vHoje3 = new Venda();
        vHoje3.setDataHora(hoje.atTime(12, 45));
        vHoje3.setNomeCliente("Lucas Ferreira");
        vHoje3.setMesaComanda("Mesa 05");
        vHoje3.setCpfCnpj("234.567.890-11");
        vHoje3.setFormaPagamento("Cartão de Débito");
        vHoje3.setStatus(StatusVenda.FINALIZADO);
        montarItens.accept(vHoje3, List.of(
                new ItemTeste("Bife Acebolado", 1, "Acomp: Arroz Branco, Feijão Mulato, Farofa da Casa"),
                new ItemTeste("Suco da Polpa (Água)", 1, "Acerola, adoçado")
        ));
        vendasParaSalvar.add(vHoje3);

        Venda vHoje4 = new Venda();
        vHoje4.setDataHora(hoje.atTime(13, 20));
        vHoje4.setNomeCliente("Fernanda Albuquerque");
        vHoje4.setMesaComanda("Mesa 08");
        vHoje4.setFormaPagamento(null);
        vHoje4.setStatus(StatusVenda.PENDENTE); // Aguardando pagamento no Caixa!
        montarItens.accept(vHoje4, List.of(
                new ItemTeste("Strogonoff de Carne", 1, "Acomp: Arroz Branco, Batata Frita, Purê de Batata")
        ));
        vendasParaSalvar.add(vHoje4);

        Venda vHoje5 = new Venda();
        vHoje5.setDataHora(hoje.atTime(14, 10));
        vHoje5.setNomeCliente("Marcelo Vasconcelos");
        vHoje5.setMesaComanda("Comanda 14");
        vHoje5.setFormaPagamento(null);
        vHoje5.setStatus(StatusVenda.PENDENTE); // Aguardando pagamento no Caixa!
        montarItens.accept(vHoje5, List.of(
                new ItemTeste("Parmegiana de Carne", 1, "Acomp: Arroz Branco, Batata Frita, Vinagrete"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Limão com gelo")
        ));
        vendasParaSalvar.add(vHoje5);

        // ==========================================
        // 2. ONTEM (5 vendas)
        // ==========================================
        LocalDate ontem = hoje.minusDays(1);

        Venda vOntem1 = new Venda();
        vOntem1.setDataHora(ontem.atTime(12, 5));
        vOntem1.setNomeCliente("Roberto Mendes");
        vOntem1.setCpfCnpj("456.789.012-33");
        vOntem1.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vOntem1, List.of(
                new ItemTeste("Camarão ao Alho e Óleo", 1, "Acomp: Arroz Refogado, Purê de Batata, Vinagrete"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Laranja natural")
        ));
        vendasParaSalvar.add(vOntem1);

        Venda vOntem2 = new Venda();
        vOntem2.setDataHora(ontem.atTime(12, 40));
        vOntem2.setNomeCliente("Mariana Duarte");
        vOntem2.setFormaPagamento("PIX");
        montarItens.accept(vOntem2, List.of(
                new ItemTeste("Lasanha da Casa", 1, "Bem aquecida, queijo tostado"),
                new ItemTeste("Suco da Polpa com Leite", 1, "Maracujá com leite")
        ));
        vendasParaSalvar.add(vOntem2);

        Venda vOntem3 = new Venda();
        vOntem3.setDataHora(ontem.atTime(13, 15));
        vOntem3.setNomeCliente("Gabriel Torres");
        vOntem3.setCpfCnpj("567.890.123-44");
        vOntem3.setFormaPagamento("Dinheiro");
        montarItens.accept(vOntem3, List.of(
                new ItemTeste("Frango à Milanesa", 1, "Acomp: Arroz Branco, Purê de Jerimum, Salada"),
                new ItemTeste("Porção de Batata Frita", 1, "Embalar p/ viagem")
        ));
        vendasParaSalvar.add(vOntem3);

        Venda vOntem4 = new Venda();
        vOntem4.setDataHora(ontem.atTime(19, 30));
        vOntem4.setNomeCliente("Camila Martins");
        vOntem4.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vOntem4, List.of(
                new ItemTeste("Monte sua Massa - Tradicional", 2, "Espaguete ao Sugo com Bacon e Calabresa"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 2, "2 Sucos de Laranja")
        ));
        vendasParaSalvar.add(vOntem4);

        Venda vOntem5 = new Venda();
        vOntem5.setDataHora(ontem.atTime(20, 15));
        vOntem5.setNomeCliente("Bruno Castilho");
        vOntem5.setFormaPagamento("PIX");
        montarItens.accept(vOntem5, List.of(
                new ItemTeste("Salada com Camarão à Milanesa", 1, "Molho à parte")
        ));
        vendasParaSalvar.add(vOntem5);

        // ==========================================
        // 3. ÚLTIMOS 7 DIAS (dias 2 a 6 atrás - 10 vendas)
        // ==========================================
        // D-2
        Venda vD2_1 = new Venda();
        vD2_1.setDataHora(hoje.minusDays(2).atTime(12, 20));
        vD2_1.setNomeCliente("Patricia Gomes");
        vD2_1.setFormaPagamento("Cartão de Débito");
        montarItens.accept(vD2_1, List.of(
                new ItemTeste("Carne à Milanesa", 1, "Acomp: Arroz Branco, Feijão Mulato, Farofa da Casa")
        ));
        vendasParaSalvar.add(vD2_1);

        Venda vD2_2 = new Venda();
        vD2_2.setDataHora(hoje.minusDays(2).atTime(13, 10));
        vD2_2.setNomeCliente("Rodrigo Neves");
        vD2_2.setFormaPagamento("PIX");
        montarItens.accept(vD2_2, List.of(
                new ItemTeste("Strogonoff de Frango", 1, "Acomp: Arroz Branco, Batata Frita"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Limonada Suíça")
        ));
        vendasParaSalvar.add(vD2_2);

        // D-3 (Feriado ou dia especial - Combo família)
        Venda vD3_1 = new Venda();
        vD3_1.setDataHora(hoje.minusDays(3).atTime(12, 30));
        vD3_1.setNomeCliente("Família Silveira");
        vD3_1.setCpfCnpj("678.901.234-55");
        vD3_1.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vD3_1, List.of(
                new ItemTeste("Parmegiana de Camarão", 2, "1 Arroz + Batata / 1 Arroz + Purê"),
                new ItemTeste("Parmegiana de Carne", 1, "Ao ponto"),
                new ItemTeste("Porção de Batata Frita", 2, "Porção extra crocante"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 3, "Jarra de Laranja com gelo")
        ));
        vendasParaSalvar.add(vD3_1);

        Venda vD3_2 = new Venda();
        vD3_2.setDataHora(hoje.minusDays(3).atTime(13, 45));
        vD3_2.setNomeCliente("Thiago Barros");
        vD3_2.setFormaPagamento("PIX");
        montarItens.accept(vD3_2, List.of(
                new ItemTeste("Arrumadinho de Charque", 1, "Farofa caprichada, vinagrete fresco"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Laranja")
        ));
        vendasParaSalvar.add(vD3_2);

        Venda vD3_3 = new Venda();
        vD3_3.setDataHora(hoje.minusDays(3).atTime(19, 50));
        vD3_3.setNomeCliente("Aline Barbosa");
        vD3_3.setFormaPagamento("Dinheiro");
        montarItens.accept(vD3_3, List.of(
                new ItemTeste("Lasanha da Casa", 1, "Embalagem reforçada p/ viagem")
        ));
        vendasParaSalvar.add(vD3_3);

        // D-4 (Domingo / Fim de semana)
        Venda vD4_1 = new Venda();
        vD4_1.setDataHora(hoje.minusDays(4).atTime(12, 40));
        vD4_1.setNomeCliente("Marcos Vinicius");
        vD4_1.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vD4_1, List.of(
                new ItemTeste("Peixe à Milanesa", 1, "Acomp: Arroz Branco, Salada, Farofa da Casa"),
                new ItemTeste("Suco da Polpa (Água)", 1, "Caju, sem açúcar")
        ));
        vendasParaSalvar.add(vD4_1);

        Venda vD4_2 = new Venda();
        vD4_2.setDataHora(hoje.minusDays(4).atTime(13, 30));
        vD4_2.setNomeCliente("Vanessa Ribeiro");
        vD4_2.setFormaPagamento("PIX");
        montarItens.accept(vD4_2, List.of(
                new ItemTeste("Salada com Frango Grelhado", 1, "Sem cebola"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Laranja com adoçante")
        ));
        vendasParaSalvar.add(vD4_2);

        // D-5 (Sábado)
        Venda vD5_1 = new Venda();
        vD5_1.setDataHora(hoje.minusDays(5).atTime(12, 15));
        vD5_1.setNomeCliente("Diego Siqueira");
        vD5_1.setFormaPagamento("Dinheiro");
        montarItens.accept(vD5_1, List.of(
                new ItemTeste("Macarronada Bolonhesa", 1, "Parmesão ralado"),
                new ItemTeste("Porção de Batata Frita", 1, "Batata frita")
        ));
        vendasParaSalvar.add(vD5_1);

        Venda vD5_2 = new Venda();
        vD5_2.setDataHora(hoje.minusDays(5).atTime(19, 20));
        vD5_2.setNomeCliente("Letícia Carvalho");
        vD5_2.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vD5_2, List.of(
                new ItemTeste("Monte sua Massa - Com Camarão", 2, "Fettuccine Molho Branco")
        ));
        vendasParaSalvar.add(vD5_2);

        // D-6 (Sexta-feira)
        Venda vD6_1 = new Venda();
        vD6_1.setDataHora(hoje.minusDays(6).atTime(12, 50));
        vD6_1.setNomeCliente("André Valente");
        vD6_1.setFormaPagamento("PIX");
        montarItens.accept(vD6_1, List.of(
                new ItemTeste("Frango Grelhado", 1, "Acomp: Arroz Branco, Feijão Preto, Vinagrete"),
                new ItemTeste("Suco da Polpa com Leite", 1, "Goiaba com leite")
        ));
        vendasParaSalvar.add(vD6_1);

        // ==========================================
        // 4. MÊS ATUAL (Início do mês - 5 vendas)
        // ==========================================
        LocalDate inicioMes = hoje.withDayOfMonth(1);
        Venda vMes1 = new Venda();
        vMes1.setDataHora(inicioMes.atTime(12, 0));
        vMes1.setNomeCliente("Almoço Corporativo Inovação");
        vMes1.setCpfCnpj("01.234.567/0001-89");
        vMes1.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vMes1, List.of(
                new ItemTeste("Parmegiana de Carne", 3, "Ao ponto, arroz e fritas"),
                new ItemTeste("Strogonoff de Frango", 2, "Com batata frita"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 5, "Sucos de laranja natural")
        ));
        vendasParaSalvar.add(vMes1);

        Venda vMes2 = new Venda();
        vMes2.setDataHora(inicioMes.atTime(13, 15));
        vMes2.setNomeCliente("Felipe Monteiro");
        vMes2.setFormaPagamento("Dinheiro");
        montarItens.accept(vMes2, List.of(
                new ItemTeste("Bife Acebolado", 1, "Acomp: Arroz Refogado, Feijão Mulato, Farofa")
        ));
        vendasParaSalvar.add(vMes2);

        Venda vMes3 = new Venda();
        vMes3.setDataHora(hoje.withDayOfMonth(Math.min(2, hoje.lengthOfMonth())).atTime(12, 10));
        vMes3.setNomeCliente("Pedro Henrique");
        vMes3.setFormaPagamento("PIX");
        montarItens.accept(vMes3, List.of(
                new ItemTeste("Pirão (Chambaril ou Costela)", 1, "Costela bem cozida, arroz branco e vinagrete")
        ));
        vendasParaSalvar.add(vMes3);

        Venda vMes4 = new Venda();
        vMes4.setDataHora(hoje.withDayOfMonth(Math.min(2, hoje.lengthOfMonth())).atTime(13, 0));
        vMes4.setNomeCliente("Claudia Tavares");
        vMes4.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vMes4, List.of(
                new ItemTeste("Salada com Peixe à Milanesa", 1, "Salada verde com molho especial"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Limonada")
        ));
        vendasParaSalvar.add(vMes4);

        Venda vMes5 = new Venda();
        vMes5.setDataHora(hoje.withDayOfMonth(Math.min(3, hoje.lengthOfMonth())).atTime(12, 35));
        vMes5.setNomeCliente("Renata Peixoto");
        vMes5.setFormaPagamento("Cartão de Débito");
        montarItens.accept(vMes5, List.of(
                new ItemTeste("Guisado Tradicional", 1, "Acomp: Arroz Branco, Feijão Mulato, Farofa"),
                new ItemTeste("Suco da Polpa (Água)", 1, "Graviola")
        ));
        vendasParaSalvar.add(vMes5);

        // ==========================================
        // 5. MÊS ANTERIOR (5 vendas)
        // ==========================================
        LocalDate mesPassado = hoje.minusMonths(1);
        int maxDiaMesPassado = mesPassado.lengthOfMonth();

        Venda vAnt1 = new Venda();
        vAnt1.setDataHora(mesPassado.withDayOfMonth(Math.min(31, maxDiaMesPassado)).atTime(12, 30));
        vAnt1.setNomeCliente("Luciana Campos");
        vAnt1.setFormaPagamento("PIX");
        montarItens.accept(vAnt1, List.of(
                new ItemTeste("Parmegiana de Frango", 1, "Arroz branco, purê de batata"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Laranja")
        ));
        vendasParaSalvar.add(vAnt1);

        Venda vAnt2 = new Venda();
        vAnt2.setDataHora(mesPassado.withDayOfMonth(Math.min(28, maxDiaMesPassado)).atTime(19, 45));
        vAnt2.setNomeCliente("Sergio Ramos");
        vAnt2.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vAnt2, List.of(
                new ItemTeste("Monte sua Massa - Com Camarão", 1, "Fusilli ao Molho Branco com Queijo"),
                new ItemTeste("Porção de Batata Frita", 1, "Batata frita sequinha")
        ));
        vendasParaSalvar.add(vAnt2);

        Venda vAnt3 = new Venda();
        vAnt3.setDataHora(mesPassado.withDayOfMonth(Math.min(25, maxDiaMesPassado)).atTime(12, 15));
        vAnt3.setNomeCliente("Daniela Fontes");
        vAnt3.setFormaPagamento("Cartão de Débito");
        montarItens.accept(vAnt3, List.of(
                new ItemTeste("Carne de Sol Acebolada", 1, "Acomp: Arroz Refogado, Feijão Mulato, Purê de Jerimum"),
                new ItemTeste("Suco da Polpa (Água)", 1, "Manga")
        ));
        vendasParaSalvar.add(vAnt3);

        Venda vAnt4 = new Venda();
        vAnt4.setDataHora(mesPassado.withDayOfMonth(Math.min(20, maxDiaMesPassado)).atTime(13, 0));
        vAnt4.setNomeCliente("Gustavo Nogueira");
        vAnt4.setFormaPagamento("PIX");
        montarItens.accept(vAnt4, List.of(
                new ItemTeste("Arrumadinho Carne de Sol", 1, "Farofa da casa e vinagrete"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 1, "Limão com gelo")
        ));
        vendasParaSalvar.add(vAnt4);

        Venda vAnt5 = new Venda();
        vAnt5.setDataHora(mesPassado.withDayOfMonth(Math.min(15, maxDiaMesPassado)).atTime(12, 20));
        vAnt5.setNomeCliente("Evento Almoço Equipe Don Pepperoni");
        vAnt5.setCpfCnpj("12.345.678/0001-90");
        vAnt5.setFormaPagamento("Cartão de Crédito");
        montarItens.accept(vAnt5, List.of(
                new ItemTeste("Parmegiana de Camarão", 4, "2 com Batata Frita / 2 com Purê de Jerimum"),
                new ItemTeste("Porção de Batata Frita", 3, "Porções extras"),
                new ItemTeste("Suco da Fruta (Laranja ou Limão)", 4, "Jarras de Suco de Laranja")
        ));
        vendasParaSalvar.add(vAnt5);

        // Salva todas as vendas
        vendaRepository.saveAll(vendasParaSalvar);
        return vendasParaSalvar.size();
    }

    private static class ItemTeste {
        final String nome;
        final int quantidade;
        final String obs;

        ItemTeste(String nome, int quantidade, String obs) {
            this.nome = nome;
            this.quantidade = quantidade;
            this.obs = obs;
        }
    }
}
