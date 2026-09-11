package com.donpepperoni.service;

import com.donpepperoni.model.Acompanhamento;
import com.donpepperoni.model.Categoria;
import com.donpepperoni.repository.AcompanhamentoRepository;
import com.donpepperoni.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class AcompanhamentoService {

    private final AcompanhamentoRepository acompanhamentoRepository;
    private final CategoriaRepository categoriaRepository;

    public AcompanhamentoService(AcompanhamentoRepository acompanhamentoRepository, CategoriaRepository categoriaRepository) {
        this.acompanhamentoRepository = acompanhamentoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public List<Acompanhamento> listarTodos() {
        return acompanhamentoRepository.findByAtivoTrueOrderByNomeAsc();
    }

    public Acompanhamento buscarPorId(Long id) {
        return acompanhamentoRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Acompanhamento não encontrado com o ID: " + id));
    }

    @Transactional
    public Acompanhamento salvar(Acompanhamento acompanhamento) {
        if (acompanhamento.getNome() == null || acompanhamento.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do acompanhamento é obrigatório.");
        }
        String nomeLimpo = acompanhamento.getNome().trim();
        Optional<Acompanhamento> existente = acompanhamentoRepository.findByNomeIgnoreCase(nomeLimpo);
        if (existente.isPresent()) {
            Acompanhamento a = existente.get();
            if (!Boolean.TRUE.equals(a.getAtivo())) {
                a.setAtivo(true);
                return acompanhamentoRepository.save(a);
            }
            return a;
        }

        acompanhamento.setNome(nomeLimpo);
        acompanhamento.setAtivo(true);
        return acompanhamentoRepository.save(acompanhamento);
    }

    @Transactional
    public Acompanhamento atualizar(Long id, Acompanhamento dadosNovos) {
        if (dadosNovos.getNome() == null || dadosNovos.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do acompanhamento é obrigatório.");
        }
        Acompanhamento a = buscarPorId(id);
        a.setNome(dadosNovos.getNome().trim());
        if (dadosNovos.getAtivo() != null) {
            a.setAtivo(dadosNovos.getAtivo());
        }
        return acompanhamentoRepository.save(a);
    }

    @Transactional
    public void excluir(Long id) {
        Acompanhamento a = buscarPorId(id);
        // Desassocia de qualquer categoria antes de excluir
        if (a.getCategorias() != null && !a.getCategorias().isEmpty()) {
            for (Categoria cat : a.getCategorias()) {
                cat.getAcompanhamentos().remove(a);
                categoriaRepository.save(cat);
            }
            a.getCategorias().clear();
        }
        acompanhamentoRepository.delete(a);
    }
}
