package com.donpepperoni.model.dto;

import java.util.ArrayList;
import java.util.List;

public class GrupoUsuarioFormDTO {
    private String nome;
    private String descricao;
    private Boolean ativo = true;
    private List<Long> menuIds = new ArrayList<>();

    public GrupoUsuarioFormDTO() {}

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }

    public List<Long> getMenuIds() { return menuIds; }
    public void setMenuIds(List<Long> menuIds) { this.menuIds = menuIds; }
}
