package com.donpepperoni.controller;

import com.donpepperoni.model.Venda;
import com.donpepperoni.service.ImpressaoService;
import com.donpepperoni.service.VendaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/impressao")
public class ImpressaoController {

    private final ImpressaoService impressaoService;
    private final VendaService vendaService;

    public ImpressaoController(ImpressaoService impressaoService, VendaService vendaService) {
        this.impressaoService = impressaoService;
        this.vendaService = vendaService;
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {
        return ResponseEntity.ok(impressaoService.obterStatusImpressora());
    }

    @GetMapping("/impressoras")
    public ResponseEntity<List<String>> listarImpressoras() {
        return ResponseEntity.ok(impressaoService.listarImpressorasDisponiveis());
    }

    @PostMapping("/teste")
    public ResponseEntity<Map<String, Object>> imprimirTeste() {
        boolean sucesso = impressaoService.imprimirTeste();
        Map<String, Object> resp = new HashMap<>();
        resp.put("sucesso", sucesso);
        resp.put("mensagem", sucesso ? "Impressão de teste enviada com sucesso!" : "Falha ao enviar teste para a impressora.");
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/imprimir-venda/{id}")
    public ResponseEntity<Map<String, Object>> imprimirVenda(
            @PathVariable Long id,
            @RequestParam(defaultValue = "both") String via) {
        Optional<Venda> optVenda = vendaService.buscarPorId(id);
        Map<String, Object> resp = new HashMap<>();

        if (optVenda.isEmpty()) {
            resp.put("sucesso", false);
            resp.put("mensagem", "Venda #" + id + " não encontrada.");
            return ResponseEntity.status(404).body(resp);
        }

        Venda venda = optVenda.get();
        boolean sucesso = impressaoService.imprimirCupom(venda, via);
        resp.put("sucesso", sucesso);
        resp.put("mensagem", sucesso ? "Cupom da venda #" + id + " impresso com sucesso!" : "Falha ao enviar cupom para a impressora.");
        resp.put("via", via);
        return ResponseEntity.ok(resp);
    }
}
