package com.donpepperoni.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "produto")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(name = "preco_base", nullable = false)
    private BigDecimal precoBase;

    @ManyToOne
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @Column(name = "ordem")
    private Integer ordem = 0;

    @ManyToMany
    @JoinTable(
        name = "produto_opcao_grupo",
        joinColumns = @JoinColumn(name = "produto_id"),
        inverseJoinColumns = @JoinColumn(name = "opcao_grupo_id")
    )
    private List<OpcaoGrupo> gruposOpcionais;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "produto_acompanhamento",
        joinColumns = @JoinColumn(name = "produto_id"),
        inverseJoinColumns = @JoinColumn(name = "acompanhamento_id")
    )
    @OrderColumn(name = "ordem")
    private List<Acompanhamento> acompanhamentos = new java.util.ArrayList<>();

    @Column(name = "funcionario")
    private Boolean funcionario = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public BigDecimal getPrecoBase() { return precoBase; }
    public void setPrecoBase(BigDecimal precoBase) { this.precoBase = precoBase; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public Integer getOrdem() { return ordem != null ? ordem : 0; }
    public void setOrdem(Integer ordem) { this.ordem = ordem != null ? ordem : 0; }
    public List<OpcaoGrupo> getGruposOpcionais() { return gruposOpcionais; }
    public void setGruposOpcionais(List<OpcaoGrupo> gruposOpcionais) { this.gruposOpcionais = gruposOpcionais; }
    public List<Acompanhamento> getAcompanhamentos() { return acompanhamentos; }
    public void setAcompanhamentos(List<Acompanhamento> acompanhamentos) { this.acompanhamentos = acompanhamentos; }
    public Boolean getFuncionario() { return funcionario != null ? funcionario : false; }
    public void setFuncionario(Boolean funcionario) { this.funcionario = funcionario; }
}
