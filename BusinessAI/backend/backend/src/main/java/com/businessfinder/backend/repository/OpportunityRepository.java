package com.businessfinder.backend.repository;

import com.businessfinder.backend.entity.Opportunity;
import com.businessfinder.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {

    List<Opportunity> findByUserOrderByCreatedAtDesc(User user);

}
