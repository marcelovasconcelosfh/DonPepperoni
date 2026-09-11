package com.donpepperoni.service;

import com.donpepperoni.model.OpcaoGrupo;
import com.donpepperoni.repository.OpcaoGrupoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class OpcaoGrupoService {

    private final OpcaoGrupoRepository opcaoGrupoRepository;

    public OpcaoGrupoService(OpcaoGrupoRepository opcaoGrupoRepository) {
        this.opcaoGrupoRepository = opcaoGrupoRepository;
    }

    public List<OpcaoGrupo> listarTodos() { return opcaoGrupoRepository.findAll(); }

    @Transactional
    public OpcaoGrupo salvar(OpcaoGrupo grupo) {
        if (grupo.getNome() == null || grupo.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do grupo é obrigatório.");
        }
        if (grupo.getItens() != null) {
            grupo.getItens().forEach(item -> item.setGrupo(grupo));
        }
        return opcaoGrupoRepository.save(grupo);
    }

    @Transactional
    public void excluir(Long id) { opcaoGrupoRepository.deleteById(id); }
}
