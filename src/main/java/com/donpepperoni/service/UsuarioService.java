package com.donpepperoni.service;

import com.donpepperoni.model.GrupoUsuario;
import com.donpepperoni.model.Usuario;
import com.donpepperoni.model.dto.UsuarioFormDTO;
import com.donpepperoni.repository.GrupoUsuarioRepository;
import com.donpepperoni.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final GrupoUsuarioRepository grupoUsuarioRepository;
    private final PasswordService passwordService;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          GrupoUsuarioRepository grupoUsuarioRepository,
                          PasswordService passwordService) {
        this.usuarioRepository = usuarioRepository;
        this.grupoUsuarioRepository = grupoUsuarioRepository;
        this.passwordService = passwordService;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> buscarPorLogin(String login) {
        return usuarioRepository.findByLoginIgnoreCase(login);
    }

    @Transactional
    public Usuario criar(UsuarioFormDTO form) {
        if (form.getNome() == null || form.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do usuário é obrigatório.");
        }
        if (form.getLogin() == null || form.getLogin().isBlank()) {
            throw new IllegalArgumentException("O login é obrigatório.");
        }
        if (form.getSenha() == null || form.getSenha().isBlank()) {
            throw new IllegalArgumentException("A senha inicial é obrigatória.");
        }
        if (form.getGrupoId() == null) {
            throw new IllegalArgumentException("Selecione um grupo para o usuário.");
        }

        String loginFormatado = form.getLogin().trim().toLowerCase();
        if (usuarioRepository.existsByLoginIgnoreCase(loginFormatado)) {
            throw new IllegalArgumentException("Já existe um usuário com o login informando: " + loginFormatado);
        }

        GrupoUsuario grupo = grupoUsuarioRepository.findById(form.getGrupoId())
                .orElseThrow(() -> new IllegalArgumentException("Grupo de usuário não encontrado."));

        Usuario usuario = new Usuario();
        usuario.setNome(form.getNome().trim());
        usuario.setLogin(loginFormatado);
        usuario.setSenha(passwordService.hashPassword(form.getSenha().trim()));
        usuario.setGrupo(grupo);
        usuario.setAtivo(form.getAtivo() != null ? form.getAtivo() : true);

        return usuarioRepository.save(usuario);
    }

    @Transactional
    public Usuario atualizar(Long id, UsuarioFormDTO form) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        if (form.getNome() == null || form.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do usuário é obrigatório.");
        }
        if (form.getLogin() == null || form.getLogin().isBlank()) {
            throw new IllegalArgumentException("O login é obrigatório.");
        }
        if (form.getGrupoId() == null) {
            throw new IllegalArgumentException("Selecione um grupo para o usuário.");
        }

        String novoLogin = form.getLogin().trim().toLowerCase();
        if (!usuario.getLogin().equalsIgnoreCase(novoLogin) && usuarioRepository.existsByLoginIgnoreCase(novoLogin)) {
            throw new IllegalArgumentException("Já existe outro usuário com o login: " + novoLogin);
        }

        GrupoUsuario grupo = grupoUsuarioRepository.findById(form.getGrupoId())
                .orElseThrow(() -> new IllegalArgumentException("Grupo de usuário não encontrado."));

        usuario.setNome(form.getNome().trim());
        usuario.setLogin(novoLogin);
        usuario.setGrupo(grupo);

        if (form.getAtivo() != null) {
            usuario.setAtivo(form.getAtivo());
        }

        // Se uma nova senha for informada, redefinir com hash
        if (form.getSenha() != null && !form.getSenha().isBlank()) {
            usuario.setSenha(passwordService.hashPassword(form.getSenha().trim()));
        }

        return usuarioRepository.save(usuario);
    }

    @Transactional
    public void excluir(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        long totalAdmins = usuarioRepository.findAll().stream()
                .filter(u -> u.getAtivo() && u.getGrupo() != null && "ADMINISTRADOR".equalsIgnoreCase(u.getGrupo().getNome()))
                .count();

        if (usuario.getGrupo() != null && "ADMINISTRADOR".equalsIgnoreCase(usuario.getGrupo().getNome()) && totalAdmins <= 1) {
            throw new IllegalStateException("Não é permitido excluir o único Administrador ativo do sistema.");
        }

        usuarioRepository.delete(usuario);
    }
}
