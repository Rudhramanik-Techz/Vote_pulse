package com.votepulse.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.votepulse.model.PollModel;
import java.util.Collection;
import java.util.List;

@Repository
public interface PollRepository extends JpaRepository<PollModel, String> {
    @Query("SELECT p FROM PollModel p WHERE p.isPrivate = false")
    List<PollModel> findPublic();
    
    @Query("SELECT p FROM PollModel p WHERE p.creatorId = :creatorId")
    List<PollModel> findByCreatorId(@Param("creatorId") String creatorId);
    
    @Query("SELECT p FROM PollModel p WHERE p.status = 'active'")
    List<PollModel> findActivePolls();
}
