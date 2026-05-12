package com.votepulse.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "candidates")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CandidateModel {
    @Id
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(length = 1000)
    private String bio;

    public CandidateModel(String name, String bio) {
        this.id = UUID.randomUUID().toString();
        this.name = name;
        this.bio = bio;
    }
}
