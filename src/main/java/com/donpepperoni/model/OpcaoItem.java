package com.donpepperoni.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "opcao_item")
public class OpcaoItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(name = "preco_adicional", nullable = false)
    private BigDecimal precoAdicional = BigDecimal.ZERO;

    @ManyToOne
    @JoinColumn(name = "opcao_grupo_id")
    @JsonIgnore
    private OpcaoGrupo grupo;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public BigDecimal getPrecoAdicional() { return precoAdicional; }
    public void setPrecoAdicional(BigDecimal precoAdicional) { this.precoAdicional = precoAdicional; }
    public OpcaoGrupo getGrupo() { return grupo; }
    public void setGrupo(OpcaoGrupo grupo) { this.grupo = grupo; }
}
