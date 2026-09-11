package com.donpepperoni.repository;


import com.donpepperoni.model.OpcaoGrupo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OpcaoGrupoRepository extends JpaRepository<OpcaoGrupo, Long> {
}
