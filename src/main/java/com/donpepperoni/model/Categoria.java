package com.donpepperoni.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "categoria")
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(name = "ordem")
    private Integer ordem = 0;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "categoria_acompanhamento",
        joinColumns = @JoinColumn(name = "categoria_id"),
        inverseJoinColumns = @JoinColumn(name = "acompanhamento_id")
    )
    @OrderColumn(name = "ordem")
    private List<Acompanhamento> acompanhamentos = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Integer getOrdem() { return ordem != null ? ordem : 0; }
    public void setOrdem(Integer ordem) { this.ordem = ordem != null ? ordem : 0; }
    public List<Acompanhamento> getAcompanhamentos() { return acompanhamentos; }
    public void setAcompanhamentos(List<Acompanhamento> acompanhamentos) { this.acompanhamentos = acompanhamentos; }
}

