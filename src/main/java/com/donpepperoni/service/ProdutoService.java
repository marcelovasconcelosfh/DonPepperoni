package com.donpepperoni.service;

import com.donpepperoni.model.Categoria;
import com.donpepperoni.model.Produto;
import com.donpepperoni.repository.CategoriaRepository;
import com.donpepperoni.repository.ProdutoRepository;
import com.donpepperoni.repository.VendaItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;
    private final VendaItemRepository vendaItemRepository;

    public ProdutoService(ProdutoRepository produtoRepository,
                          CategoriaRepository categoriaRepository,
                          VendaItemRepository vendaItemRepository) {
        this.produtoRepository = produtoRepository;
        this.categoriaRepository = categoriaRepository;
        this.vendaItemRepository = vendaItemRepository;
    }

    public List<Produto> listarTodos() {
        return produtoRepository.findAll();
    }

    public Produto buscarPorId(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com id: " + id));
    }

    @Transactional
    public Produto salvar(Produto produto) {
        validarProduto(produto);
        if (produto.getCategoria() != null && produto.getCategoria().getId() != null) {
            Categoria cat = categoriaRepository.findById(produto.getCategoria().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada com id: " + produto.getCategoria().getId()));
            produto.setCategoria(cat);
        }
        return produtoRepository.save(produto);
    }

    @Transactional
    public Produto atualizar(Long id, Produto dadosAtualizados) {
        Produto produtoExistente = buscarPorId(id);
        validarProduto(dadosAtualizados);

        produtoExistente.setNome(dadosAtualizados.getNome().trim());
        produtoExistente.setPrecoBase(dadosAtualizados.getPrecoBase());

        if (dadosAtualizados.getCategoria() != null && dadosAtualizados.getCategoria().getId() != null) {
            Categoria cat = categoriaRepository.findById(dadosAtualizados.getCategoria().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada com id: " + dadosAtualizados.getCategoria().getId()));
            produtoExistente.setCategoria(cat);
        } else {
            produtoExistente.setCategoria(null);
        }

        return produtoRepository.save(produtoExistente);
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
