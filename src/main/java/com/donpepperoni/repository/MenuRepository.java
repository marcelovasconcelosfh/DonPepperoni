package com.donpepperoni.repository;

import com.donpepperoni.model.Menu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MenuRepository extends JpaRepository<Menu, Long> {
    List<Menu> findByAtivoTrueOrderByOrdemAsc();
    Optional<Menu> findByChave(String chave);
    boolean existsByChave(String chave);
}
