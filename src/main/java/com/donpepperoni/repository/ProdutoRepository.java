package com.donpepperoni.repository;


import com.donpepperoni.model.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    long countByCategoriaId(Long categoriaId);

    @Query("SELECT p FROM Produto p LEFT JOIN p.categoria c ORDER BY COALESCE(c.ordem, 999999) ASC, COALESCE(c.id, 999999) ASC, COALESCE(p.ordem, 0) ASC, p.id ASC")
    List<Produto> findAllOrderByCategoriaAndOrdem();
}
