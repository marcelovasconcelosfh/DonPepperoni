package com.donpepperoni.model.dto;

import java.math.BigDecimal;

public class FinalizarVendaDTO {

    private String formaPagamento;
    private BigDecimal desconto;
    private String cpfCnpj;
    private String nomeCliente;
    private String mesaComanda;

    public FinalizarVendaDTO() {}

    public FinalizarVendaDTO(String formaPagamento, BigDecimal desconto) {
        this.formaPagamento = formaPagamento;
        this.desconto = desconto;
    }

    public String getFormaPagamento() {
        return formaPagamento;
    }

    public void setFormaPagamento(String formaPagamento) {
        this.formaPagamento = formaPagamento;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public void setDesconto(BigDecimal desconto) {
        this.desconto = desconto;
    }

    public String getCpfCnpj() {
        return cpfCnpj;
    }

    public void setCpfCnpj(String cpfCnpj) {
        this.cpfCnpj = cpfCnpj;
    }

    public String getNomeCliente() {
        return nomeCliente;
    }

    public void setNomeCliente(String nomeCliente) {
        this.nomeCliente = nomeCliente;
    }

    public String getMesaComanda() {
        return mesaComanda;
    }

    public void setMesaComanda(String mesaComanda) {
        this.mesaComanda = mesaComanda;
    }
}
