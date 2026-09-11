package com.donpepperoni.repository;

import com.donpepperoni.model.VendaItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VendaItemRepository extends JpaRepository<VendaItem, Long> {
    boolean existsByProdutoId(Long produtoId);
}
