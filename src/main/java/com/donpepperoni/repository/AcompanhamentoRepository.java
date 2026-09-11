package com.donpepperoni.repository;

import com.donpepperoni.model.Acompanhamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AcompanhamentoRepository extends JpaRepository<Acompanhamento, Long> {

    List<Acompanhamento> findByAtivoTrueOrderByNomeAsc();

    Optional<Acompanhamento> findByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCase(String nome);
}
