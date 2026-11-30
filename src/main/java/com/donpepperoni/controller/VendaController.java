package com.donpepperoni.controller;


import com.donpepperoni.model.StatusVenda;
import com.donpepperoni.model.Venda;
import com.donpepperoni.model.dto.FinalizarVendaDTO;
import com.donpepperoni.service.ImpressaoService;
import com.donpepperoni.service.VendaService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/vendas")
@CrossOrigin(origins = "*")
public class VendaController {

    private final VendaService vendaService;
    private final ImpressaoService impressaoService;

    public VendaController(VendaService vendaService, ImpressaoService impressaoService) {
        this.vendaService = vendaService;
        this.impressaoService = impressaoService;
    }

    @GetMapping
    public List<Venda> listar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) StatusVenda status) {
        return vendaService.listar(dataInicio, dataFim, status);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Venda> buscarPorId(@PathVariable Long id) {
        return vendaService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Venda> efetuarVenda(@RequestBody Venda venda) {
        Venda realizada = vendaService.registrarVenda(venda);
        boolean impresso = false;
        if (realizada.getStatus() == StatusVenda.FINALIZADO) {
            impresso = impressaoService.imprimirCupom(realizada, "kitchen"); // Dispara sempre a via da cozinha ao finalizar venda
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("X-Cupom-Impresso-RAW", String.valueOf(impresso))
                .body(realizada);
    }

    @PutMapping("/{id}/finalizar")
    public ResponseEntity<Venda> finalizarVenda(@PathVariable Long id, @RequestBody FinalizarVendaDTO dto) {
        Venda finalizada = vendaService.finalizarVenda(id, dto);
        boolean impresso = impressaoService.imprimirCupom(finalizada, "kitchen"); // Dispara sempre a via da cozinha ao finalizar no caixa
        return ResponseEntity.ok()
                .header("X-Cupom-Impresso-RAW", String.valueOf(impresso))
                .body(finalizada);
    }

    @PutMapping("/{id}/cancelar")
    public ResponseEntity<Venda> cancelarVenda(@PathVariable Long id, @RequestParam(required = false) String motivo) {
        Venda cancelada = vendaService.cancelarVenda(id, motivo);
        return ResponseEntity.ok(cancelada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Venda> atualizarVenda(@PathVariable Long id, @RequestBody Venda venda) {
        Venda atualizada = vendaService.atualizarVenda(id, venda);
        return ResponseEntity.ok(atualizada);
    }

    @PostMapping("/gerar-dados-teste")
    public ResponseEntity<java.util.Map<String, Object>> gerarDadosTeste() {
        int total = vendaService.gerarVendasHistoricasTeste();
        return ResponseEntity.ok(java.util.Map.of(
                "sucesso", true,
                "mensagem", total + " vendas históricas de teste geradas com sucesso!",
                "total", total
        ));
    }
}

