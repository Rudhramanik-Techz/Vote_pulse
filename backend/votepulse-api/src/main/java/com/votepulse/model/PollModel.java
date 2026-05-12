package com.votepulse.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "polls")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PollModel {
    @Id
    private String id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(length = 2000)
    private String description;
    
    @Column(nullable = false)
    private String creatorId;
    
    @Column(nullable = false)
    private String creatorName;
    
    @Column(nullable = false)
    private boolean isPrivate;
    
    @Column(length = 500)
    private String passwordHash;
    
    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "poll_id")
    private List<CandidateModel> candidates;
    
    @Column
    private LocalDate startDate;
    
    @Column
    private LocalDate endDate;
    
    @Column(nullable = false)
    private LocalDateTime createdAt;
    
    @Column
    private String status;

    public PollModel(String title, String description, String creatorId, String creatorName, 
                    boolean isPrivate, String passwordHash, List<CandidateModel> candidates) {
        this.id = UUID.randomUUID().toString();
        this.title = title;
        this.description = description;
        this.creatorId = creatorId;
        this.creatorName = creatorName;
        this.isPrivate = isPrivate;
        this.passwordHash = passwordHash;
        this.candidates = candidates;
        this.startDate = null;
        this.endDate = null;
        this.createdAt = LocalDateTime.now();
        this.status = "active";
    }
}
