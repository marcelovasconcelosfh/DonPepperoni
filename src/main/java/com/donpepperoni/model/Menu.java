package com.donpepperoni.model;

import jakarta.persistence.*;

@Entity
@Table(name = "dp_menu")
public class Menu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String chave; // Ex: PDV, PEDIDOS, CATEGORIAS, PRODUTOS, USUARIOS

    @Column(nullable = false, length = 100)
    private String nome; // Ex: Balcão / PDV, Pedidos Realizados

    @Column(length = 20)
    private String icone; // Ex: 🛒, 📋, 📁, 📦, 👥

    @Column(length = 100)
    private String rota; // Ex: pdv, orders, categories, products, users

    @Column(nullable = false)
    private Integer ordem = 0;

    @Column(nullable = false)
    private Boolean ativo = true;

    public Menu() {}

    public Menu(String chave, String nome, String icone, String rota, Integer ordem) {
        this.chave = chave;
        this.nome = nome;
        this.icone = icone;
        this.rota = rota;
        this.ordem = ordem;
        this.ativo = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getChave() { return chave; }
    public void setChave(String chave) { this.chave = chave; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getIcone() { return icone; }
    public void setIcone(String icone) { this.icone = icone; }

    public String getRota() { return rota; }
    public void setRota(String rota) { this.rota = rota; }

    public Integer getOrdem() { return ordem; }
    public void setOrdem(Integer ordem) { this.ordem = ordem; }

    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
}
