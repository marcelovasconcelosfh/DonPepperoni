package com.donpepperoni.repository;

import com.donpepperoni.model.GrupoUsuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GrupoUsuarioRepository extends JpaRepository<GrupoUsuario, Long> {
    Optional<GrupoUsuario> findByNomeIgnoreCase(String nome);
    boolean existsByNomeIgnoreCase(String nome);
    List<GrupoUsuario> findByAtivoTrue();
}
