package com.donpepperoni.service;

import com.donpepperoni.model.Menu;
import com.donpepperoni.repository.MenuRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class MenuService {

    private final MenuRepository menuRepository;

    public MenuService(MenuRepository menuRepository) {
        this.menuRepository = menuRepository;
    }

    public List<Menu> listarAtivos() {
        return menuRepository.findByAtivoTrueOrderByOrdemAsc();
    }

    public List<Menu> listarTodos() {
        return menuRepository.findAll();
    }

    public Optional<Menu> buscarPorId(Long id) {
        return menuRepository.findById(id);
    }

    public Optional<Menu> buscarPorChave(String chave) {
        return menuRepository.findByChave(chave);
    }

    @Transactional
    public Menu salvar(Menu menu) {
        return menuRepository.save(menu);
    }
}
