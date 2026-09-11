package com.donpepperoni.repository;


import com.donpepperoni.model.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    long countByCategoriaId(Long categoriaId);
}
