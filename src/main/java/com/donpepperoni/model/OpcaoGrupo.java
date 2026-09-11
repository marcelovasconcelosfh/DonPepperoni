package com.donpepperoni.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "opcao_grupo")
public class OpcaoGrupo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(name = "qtd_minima", nullable = false)
    private Integer qtdMinima = 0;

    @Column(name = "qtd_maxima", nullable = false)
    private Integer qtdMaxima;

    @OneToMany(mappedBy = "grupo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<OpcaoItem> itens;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Integer getQtdMinima() { return qtdMinima; }
    public void setQtdMinima(Integer qtdMinima) { this.qtdMinima = qtdMinima; }
    public Integer getQtdMaxima() { return qtdMaxima; }
    public void setQtdMaxima(Integer qtdMaxima) { this.qtdMaxima = qtdMaxima; }
    public List<OpcaoItem> getItens() { return itens; }
    public void setItens(List<OpcaoItem> itens) { this.itens = itens; }
}
