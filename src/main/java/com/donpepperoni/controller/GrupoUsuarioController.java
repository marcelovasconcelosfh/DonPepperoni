package com.donpepperoni.controller;

import com.donpepperoni.model.GrupoUsuario;
import com.donpepperoni.model.dto.GrupoUsuarioFormDTO;
import com.donpepperoni.service.GrupoUsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/grupos-usuarios")
public class GrupoUsuarioController {

    private final GrupoUsuarioService grupoUsuarioService;

    public GrupoUsuarioController(GrupoUsuarioService grupoUsuarioService) {
        this.grupoUsuarioService = grupoUsuarioService;
    }

    @GetMapping
    public ResponseEntity<List<GrupoUsuario>> listarTodos() {
        return ResponseEntity.ok(grupoUsuarioService.listarTodos());
    }

    @GetMapping("/ativos")
    public ResponseEntity<List<GrupoUsuario>> listarAtivos() {
        return ResponseEntity.ok(grupoUsuarioService.listarAtivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        return grupoUsuarioService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody GrupoUsuarioFormDTO form) {
        try {
            GrupoUsuario criado = grupoUsuarioService.criar(form);
            return ResponseEntity.ok(criado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Erro ao criar grupo: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody GrupoUsuarioFormDTO form) {
        try {
            GrupoUsuario atualizado = grupoUsuarioService.atualizar(id, form);
            return ResponseEntity.ok(atualizado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Erro ao atualizar grupo: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(@PathVariable Long id) {
        try {
            grupoUsuarioService.excluir(id);
            return ResponseEntity.ok(Map.of("message", "Grupo de usuário excluído com sucesso."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Erro ao excluir grupo: " + e.getMessage()));
        }
    }
}
