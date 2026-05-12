package com.votepulse.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.votepulse.model.VoteModel;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoteRepository extends JpaRepository<VoteModel, String> {
    @Query("SELECT v FROM VoteModel v WHERE v.pollId = :pollId")
    List<VoteModel> findByPollId(@Param("pollId") String pollId);
    
    @Query("SELECT v FROM VoteModel v WHERE v.userId = :userId")
    List<VoteModel> findByUserId(@Param("userId") String userId);
    
    @Query("SELECT COUNT(v) > 0 FROM VoteModel v WHERE v.userId = :userId AND v.pollId = :pollId")
    boolean hasVoted(@Param("userId") String userId, @Param("pollId") String pollId);
    
    @Query("SELECT v FROM VoteModel v WHERE v.pollId = :pollId AND v.userId = :userId")
    Optional<VoteModel> findByPollAndUser(@Param("pollId") String pollId, @Param("userId") String userId);
}
