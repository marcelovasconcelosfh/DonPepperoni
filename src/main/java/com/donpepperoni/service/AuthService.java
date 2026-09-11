package com.donpepperoni.service;

import com.donpepperoni.model.GrupoUsuario;
import com.donpepperoni.model.Menu;
import com.donpepperoni.model.Usuario;
import com.donpepperoni.model.dto.LoginRequestDTO;
import com.donpepperoni.model.dto.LoginResponseDTO;
import com.donpepperoni.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordService passwordService;

    public AuthService(UsuarioRepository usuarioRepository, PasswordService passwordService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordService = passwordService;
    }

    public LoginResponseDTO autenticar(LoginRequestDTO req) {
        if (req.getLogin() == null || req.getLogin().isBlank()) {
            throw new IllegalArgumentException("Informe o usuário ou login.");
        }
        if (req.getSenha() == null || req.getSenha().isBlank()) {
            throw new IllegalArgumentException("Informe a senha.");
        }

        Usuario usuario = usuarioRepository.findByLoginIgnoreCase(req.getLogin().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Usuário ou senha inválidos."));

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new IllegalStateException("Usuário inativo. Contate o administrador do sistema.");
        }

        if (usuario.getGrupo() != null && !Boolean.TRUE.equals(usuario.getGrupo().getAtivo())) {
            throw new IllegalStateException("O perfil de acesso deste usuário está inativo.");
        }

        boolean senhaCorreta = passwordService.matches(req.getSenha().trim(), usuario.getSenha());
        if (!senhaCorreta) {
            throw new IllegalArgumentException("Usuário ou senha inválidos.");
        }

        LoginResponseDTO response = new LoginResponseDTO();
        response.setId(usuario.getId());
        response.setNome(usuario.getNome());
        response.setLogin(usuario.getLogin());

        GrupoUsuario grupo = usuario.getGrupo();
        if (grupo != null) {
            response.setGrupoId(grupo.getId());
            response.setGrupoNome(grupo.getNome());

            List<Menu> menusPermitidos = grupo.getMenus().stream()
                    .filter(m -> Boolean.TRUE.equals(m.getAtivo()))
                    .sorted(Comparator.comparing(Menu::getOrdem))
                    .collect(Collectors.toList());

            response.setMenus(menusPermitidos);
            response.setPermissoes(menusPermitidos.stream().map(Menu::getChave).collect(Collectors.toList()));
        }

        return response;
    }
}
