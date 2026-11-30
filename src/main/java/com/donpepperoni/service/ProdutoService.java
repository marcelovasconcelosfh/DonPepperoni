package com.donpepperoni.service;

import com.donpepperoni.model.Acompanhamento;
import com.donpepperoni.model.Categoria;
import com.donpepperoni.model.Produto;
import com.donpepperoni.repository.AcompanhamentoRepository;
import com.donpepperoni.repository.CategoriaRepository;
import com.donpepperoni.repository.ProdutoRepository;
import com.donpepperoni.repository.VendaItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;
    private final VendaItemRepository vendaItemRepository;
    private final AcompanhamentoRepository acompanhamentoRepository;

    public ProdutoService(ProdutoRepository produtoRepository,
                          CategoriaRepository categoriaRepository,
                          VendaItemRepository vendaItemRepository,
                          AcompanhamentoRepository acompanhamentoRepository) {
        this.produtoRepository = produtoRepository;
        this.categoriaRepository = categoriaRepository;
        this.vendaItemRepository = vendaItemRepository;
        this.acompanhamentoRepository = acompanhamentoRepository;
    }

    public List<Produto> listarTodos() {
        return produtoRepository.findAllOrderByCategoriaAndOrdem();
    }

    public Produto buscarPorId(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com id: " + id));
    }

    /**
     * Regra de Negócio: Se o produto possuir acompanhamentos associados, retorna-os.
     * Caso não possua, herda os acompanhamentos de sua categoria.
     */
    public List<Acompanhamento> obterAcompanhamentosEfetivos(Long produtoId) {
        Produto produto = buscarPorId(produtoId);
        if (produto.getAcompanhamentos() != null && !produto.getAcompanhamentos().isEmpty()) {
            return produto.getAcompanhamentos();
        }
        if (produto.getCategoria() != null && produto.getCategoria().getAcompanhamentos() != null) {
            return produto.getCategoria().getAcompanhamentos();
        }
        return Collections.emptyList();
    }

    @Transactional
    public Produto salvar(Produto produto) {
        validarProduto(produto);
        if (produto.getCategoria() != null && produto.getCategoria().getId() != null) {
            Categoria cat = categoriaRepository.findById(produto.getCategoria().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada com id: " + produto.getCategoria().getId()));
            produto.setCategoria(cat);
        }
        if (produto.getAcompanhamentos() != null) {
            produto.setAcompanhamentos(resolverAcompanhamentos(produto.getAcompanhamentos()));
        }
        produto.setFuncionario(produto.getFuncionario() != null ? produto.getFuncionario() : false);
        produto.setOrdem(produto.getOrdem() != null ? produto.getOrdem() : 0);
        return produtoRepository.save(produto);
    }

    @Transactional
    public Produto atualizar(Long id, Produto dadosAtualizados) {
        Produto produtoExistente = buscarPorId(id);
        validarProduto(dadosAtualizados);

        produtoExistente.setNome(dadosAtualizados.getNome().trim());
        produtoExistente.setPrecoBase(dadosAtualizados.getPrecoBase());
        produtoExistente.setFuncionario(dadosAtualizados.getFuncionario() != null ? dadosAtualizados.getFuncionario() : false);
        produtoExistente.setOrdem(dadosAtualizados.getOrdem() != null ? dadosAtualizados.getOrdem() : 0);

        if (dadosAtualizados.getCategoria() != null && dadosAtualizados.getCategoria().getId() != null) {
            Categoria cat = categoriaRepository.findById(dadosAtualizados.getCategoria().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada com id: " + dadosAtualizados.getCategoria().getId()));
            produtoExistente.setCategoria(cat);
        } else {
            produtoExistente.setCategoria(null);
        }

        if (dadosAtualizados.getAcompanhamentos() != null) {
            produtoExistente.setAcompanhamentos(resolverAcompanhamentos(dadosAtualizados.getAcompanhamentos()));
        }

        return produtoRepository.save(produtoExistente);
    }

    private List<Acompanhamento> resolverAcompanhamentos(List<Acompanhamento> acompanhamentos) {
        if (acompanhamentos == null) return new ArrayList<>();
        List<Acompanhamento> resolvidos = new ArrayList<>();
        for (Acompanhamento a : acompanhamentos) {
            if (a != null && a.getId() != null) {
                acompanhamentoRepository.findById(a.getId()).ifPresent(resolvidos::add);
            }
        }
        return resolvidos;
    }

    @Transactional
    public void excluir(Long id) {
        Produto produto = buscarPorId(id);
        if (vendaItemRepository.existsByProdutoId(id)) {
            throw new IllegalStateException("Não é possível excluir o produto \"" + produto.getNome() + "\" pois ele já possui histórico de pedidos registrados.");
        }
        produtoRepository.delete(produto);
    }

    private void validarProduto(Produto produto) {
        if (produto.getNome() == null || produto.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do produto é obrigatório.");
        }
        if (produto.getPrecoBase() == null || produto.getPrecoBase().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("O preço base do produto é obrigatório e deve ser maior ou igual a zero.");
        }
    }
}
