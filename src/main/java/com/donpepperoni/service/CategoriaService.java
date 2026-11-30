package com.donpepperoni.service;

import com.donpepperoni.model.Acompanhamento;
import com.donpepperoni.model.Categoria;
import com.donpepperoni.repository.AcompanhamentoRepository;
import com.donpepperoni.repository.CategoriaRepository;
import com.donpepperoni.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProdutoRepository produtoRepository;
    private final AcompanhamentoRepository acompanhamentoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProdutoRepository produtoRepository, AcompanhamentoRepository acompanhamentoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.produtoRepository = produtoRepository;
        this.acompanhamentoRepository = acompanhamentoRepository;
    }

    public List<Categoria> listarTodas() { 
        return categoriaRepository.findAllByOrderByOrdemAscIdAsc(); 
    }

    public Categoria buscarPorId(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Categoria não encontrada com o ID: " + id));
    }

    @Transactional
    public Categoria salvar(Categoria categoria) {
        if (categoria.getNome() == null || categoria.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da categoria é obrigatório.");
        }
        categoria.setNome(categoria.getNome().trim());
        if (categoria.getOrdem() == null) {
            categoria.setOrdem(0);
        }
        if (categoria.getAcompanhamentos() != null) {
            categoria.setAcompanhamentos(resolverAcompanhamentos(categoria.getAcompanhamentos()));
        }
        return categoriaRepository.save(categoria);
    }

    @Transactional
    public Categoria atualizar(Long id, Categoria dadosNovos) {
        if (dadosNovos.getNome() == null || dadosNovos.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da categoria é obrigatório.");
        }
        Categoria categoriaExistente = buscarPorId(id);
        categoriaExistente.setNome(dadosNovos.getNome().trim());
        categoriaExistente.setOrdem(dadosNovos.getOrdem() != null ? dadosNovos.getOrdem() : 0);
        if (dadosNovos.getAcompanhamentos() != null) {
            categoriaExistente.setAcompanhamentos(resolverAcompanhamentos(dadosNovos.getAcompanhamentos()));
        }
        return categoriaRepository.save(categoriaExistente);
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
        Categoria categoria = buscarPorId(id);
        long qtdProdutos = produtoRepository.countByCategoriaId(id);
        if (qtdProdutos > 0) {
            throw new IllegalStateException("Não é possível excluir a categoria '" + categoria.getNome() + "' pois existem " + qtdProdutos + " produto(s) vinculado(s) a ela.");
        }
        categoriaRepository.delete(categoria);
    }
}

