package com.donpepperoni.repository;

import com.donpepperoni.model.StatusVenda;
import com.donpepperoni.model.Venda;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VendaRepository extends JpaRepository<Venda, Long> {

    @Query("SELECT DISTINCT v FROM Venda v LEFT JOIN FETCH v.itens i LEFT JOIN FETCH i.produto ORDER BY v.dataHora DESC")
    List<Venda> findAllWithItensOrderByDataHoraDesc();

    @Query("SELECT DISTINCT v FROM Venda v LEFT JOIN FETCH v.itens i LEFT JOIN FETCH i.produto WHERE v.dataHora BETWEEN :inicio AND :fim ORDER BY v.dataHora DESC")
    List<Venda> findByDataHoraBetweenWithItensOrderByDataHoraDesc(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);

    @Query("SELECT DISTINCT v FROM Venda v LEFT JOIN FETCH v.itens i LEFT JOIN FETCH i.produto WHERE v.status = :status ORDER BY v.dataHora DESC")
    List<Venda> findByStatusWithItensOrderByDataHoraDesc(@Param("status") StatusVenda status);

    @Query("SELECT DISTINCT v FROM Venda v LEFT JOIN FETCH v.itens i LEFT JOIN FETCH i.produto WHERE v.dataHora BETWEEN :inicio AND :fim AND v.status = :status ORDER BY v.dataHora DESC")
    List<Venda> findByDataHoraBetweenAndStatusWithItensOrderByDataHoraDesc(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim, @Param("status") StatusVenda status);

    @Query("SELECT DISTINCT v FROM Venda v LEFT JOIN FETCH v.itens i LEFT JOIN FETCH i.produto WHERE v.id = :id")
    Optional<Venda> findByIdWithItens(@Param("id") Long id);
}

