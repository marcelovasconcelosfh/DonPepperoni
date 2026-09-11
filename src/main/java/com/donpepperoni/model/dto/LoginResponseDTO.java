package com.donpepperoni.model.dto;

import com.donpepperoni.model.Menu;
import java.util.ArrayList;
import java.util.List;

public class LoginResponseDTO {
    private Long id;
    private String nome;
    private String login;
    private Long grupoId;
    private String grupoNome;
    private List<String> permissoes = new ArrayList<>();
    private List<Menu> menus = new ArrayList<>();

    public LoginResponseDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getLogin() { return login; }
    public void setLogin(String login) { this.login = login; }

    public Long getGrupoId() { return grupoId; }
    public void setGrupoId(Long grupoId) { this.grupoId = grupoId; }

    public String getGrupoNome() { return grupoNome; }
    public void setGrupoNome(String grupoNome) { this.grupoNome = grupoNome; }

    public List<String> getPermissoes() { return permissoes; }
    public void setPermissoes(List<String> permissoes) { this.permissoes = permissoes; }

    public List<Menu> getMenus() { return menus; }
    public void setMenus(List<Menu> menus) { this.menus = menus; }
}
