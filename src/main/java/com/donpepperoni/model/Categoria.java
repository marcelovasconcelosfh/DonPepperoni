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

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "categoria_acompanhamento",
        joinColumns = @JoinColumn(name = "categoria_id"),
        inverseJoinColumns = @JoinColumn(name = "acompanhamento_id")
    )
    private List<Acompanhamento> acompanhamentos = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public List<Acompanhamento> getAcompanhamentos() { return acompanhamentos; }
    public void setAcompanhamentos(List<Acompanhamento> acompanhamentos) { this.acompanhamentos = acompanhamentos; }
}

