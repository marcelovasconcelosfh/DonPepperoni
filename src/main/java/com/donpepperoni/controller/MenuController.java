package com.donpepperoni.controller;

import com.donpepperoni.model.Menu;
import com.donpepperoni.service.MenuService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menus")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<List<Menu>> listarAtivos() {
        return ResponseEntity.ok(menuService.listarAtivos());
    }

    @GetMapping("/todos")
    public ResponseEntity<List<Menu>> listarTodos() {
        return ResponseEntity.ok(menuService.listarTodos());
    }
}
