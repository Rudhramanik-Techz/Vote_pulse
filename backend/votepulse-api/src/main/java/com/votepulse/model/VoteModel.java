package com.votepulse.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "votes", uniqueConstraints = {@UniqueConstraint(columnNames = {"poll_id", "user_id"})})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VoteModel {
    @Id
    private String id;
    
    @Column(name = "poll_id", nullable = false)
    private String pollId;
    
    @Column(name = "user_id", nullable = false)
    private String userId;
    
    @Column(nullable = false)
    private String candidateId;
    
    @Column(nullable = false)
    private LocalDateTime timestamp;

    public VoteModel(String pollId, String userId, String candidateId) {
        this.id = UUID.randomUUID().toString();
        this.pollId = pollId;
        this.userId = userId;
        this.candidateId = candidateId;
        this.timestamp = LocalDateTime.now();
    }
}
