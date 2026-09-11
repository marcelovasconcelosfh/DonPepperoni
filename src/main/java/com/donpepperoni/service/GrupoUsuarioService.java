package com.donpepperoni.service;

import com.donpepperoni.model.GrupoUsuario;
import com.donpepperoni.model.Menu;
import com.donpepperoni.model.dto.GrupoUsuarioFormDTO;
import com.donpepperoni.repository.GrupoUsuarioRepository;
import com.donpepperoni.repository.MenuRepository;
import com.donpepperoni.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class GrupoUsuarioService {

    private final GrupoUsuarioRepository grupoUsuarioRepository;
    private final MenuRepository menuRepository;
    private final UsuarioRepository usuarioRepository;

    public GrupoUsuarioService(GrupoUsuarioRepository grupoUsuarioRepository,
                               MenuRepository menuRepository,
                               UsuarioRepository usuarioRepository) {
        this.grupoUsuarioRepository = grupoUsuarioRepository;
        this.menuRepository = menuRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<GrupoUsuario> listarTodos() {
        return grupoUsuarioRepository.findAll();
    }

    public List<GrupoUsuario> listarAtivos() {
        return grupoUsuarioRepository.findByAtivoTrue();
    }

    public Optional<GrupoUsuario> buscarPorId(Long id) {
        return grupoUsuarioRepository.findById(id);
    }

    @Transactional
    public GrupoUsuario criar(GrupoUsuarioFormDTO form) {
        if (form.getNome() == null || form.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do grupo é obrigatório.");
        }
        if (grupoUsuarioRepository.existsByNomeIgnoreCase(form.getNome().trim())) {
            throw new IllegalArgumentException("Já existe um grupo de usuário com este nome.");
        }

        GrupoUsuario grupo = new GrupoUsuario();
        grupo.setNome(form.getNome().trim().toUpperCase());
        grupo.setDescricao(form.getDescricao() != null ? form.getDescricao().trim() : null);
        grupo.setAtivo(form.getAtivo() != null ? form.getAtivo() : true);

        if (form.getMenuIds() != null && !form.getMenuIds().isEmpty()) {
            List<Menu> menus = menuRepository.findAllById(form.getMenuIds());
            grupo.setMenus(menus);
        }

        return grupoUsuarioRepository.save(grupo);
    }

    @Transactional
    public GrupoUsuario atualizar(Long id, GrupoUsuarioFormDTO form) {
        GrupoUsuario grupo = grupoUsuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Grupo de usuário não encontrado."));

        if (form.getNome() == null || form.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do grupo é obrigatório.");
        }

        String novoNome = form.getNome().trim().toUpperCase();
        if (!grupo.getNome().equalsIgnoreCase(novoNome) && grupoUsuarioRepository.existsByNomeIgnoreCase(novoNome)) {
            throw new IllegalArgumentException("Já existe um outro grupo com este nome.");
        }

        grupo.setNome(novoNome);
        grupo.setDescricao(form.getDescricao() != null ? form.getDescricao().trim() : null);
        if (form.getAtivo() != null) {
            grupo.setAtivo(form.getAtivo());
        }

        if (form.getMenuIds() != null) {
            List<Menu> menus = menuRepository.findAllById(form.getMenuIds());
            grupo.setMenus(menus);
        }

        return grupoUsuarioRepository.save(grupo);
    }

    @Transactional
    public void excluir(Long id) {
        GrupoUsuario grupo = grupoUsuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Grupo de usuário não encontrado."));

        boolean possuiUsuarios = usuarioRepository.findAll().stream()
                .anyMatch(u -> u.getGrupo() != null && u.getGrupo().getId().equals(id));

        if (possuiUsuarios) {
            throw new IllegalStateException("Não é possível excluir este grupo pois existem usuários vinculados a ele. Altere o grupo dos usuários antes.");
        }

        grupoUsuarioRepository.delete(grupo);
    }
}
