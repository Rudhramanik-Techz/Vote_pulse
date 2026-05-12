package com.votepulse.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.votepulse.model.PollModel;
import com.votepulse.model.CandidateModel;
import com.votepulse.model.dto.ApiResponse;
import com.votepulse.service.PollService;
import java.time.LocalDate;
import java.util.List;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/polls")
@CrossOrigin(origins = "http://localhost:5173")
public class PollController {
    @Autowired
    private PollService pollService;

    @PostMapping
    public ResponseEntity<ApiResponse<PollModel>> createPoll(@RequestBody Map<String, Object> request) {
        try {
            String title = (String) request.get("title");
            String description = (String) request.get("description");
            String creatorId = (String) request.get("creatorId");
            String creatorName = (String) request.get("creatorName");
            boolean isPrivate = (boolean) request.getOrDefault("isPrivate", false);
            String password = (String) request.get("password");
            
            @SuppressWarnings("unchecked")
            List<Map<String, String>> candidatesData = (List<Map<String, String>>) request.get("candidates");
            List<CandidateModel> candidates = candidatesData.stream()
                .map(c -> {
                    CandidateModel candidate = new CandidateModel();
                    candidate.setName(c.get("name"));
                    candidate.setBio(c.getOrDefault("bio", ""));
                    return candidate;
                })
                .toList();

            LocalDate startDate = LocalDate.parse((String) request.get("startDate"));
            LocalDate endDate = LocalDate.parse((String) request.get("endDate"));

            PollModel poll = pollService.createPoll(title, description, creatorId, creatorName,
                isPrivate, password, candidates, startDate, endDate);

            return ResponseEntity.ok(new ApiResponse<>(true, poll, "Poll created successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error creating poll: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Collection<PollModel>>> getAllPolls() {
        try {
            Collection<PollModel> polls = pollService.getAllPublicPolls();
            return ResponseEntity.ok(new ApiResponse<>(true, polls, "Polls retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving polls"));
        }
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<Collection<PollModel>>> getAllPollsAdmin() {
        try {
            Collection<PollModel> polls = pollService.getAllPolls();
            return ResponseEntity.ok(new ApiResponse<>(true, polls, "All polls retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving polls"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PollModel>> getPoll(@PathVariable String id) {
        try {
            var poll = pollService.getPollById(id);
            if (poll.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(new ApiResponse<>(true, poll.get(), "Poll retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving poll"));
        }
    }

    @GetMapping("/creator/{creatorId}")
    public ResponseEntity<ApiResponse<Collection<PollModel>>> getCreatorPolls(@PathVariable String creatorId) {
        try {
            Collection<PollModel> polls = pollService.getCreatorPolls(creatorId);
            return ResponseEntity.ok(new ApiResponse<>(true, polls, "Creator polls retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving polls"));
        }
    }

    @PostMapping("/{id}/verify-password")
    public ResponseEntity<ApiResponse<Boolean>> verifyPollPassword(
            @PathVariable String id,
            @RequestBody Map<String, String> request) {
        try {
            String password = request.get("password");
            boolean isValid = pollService.verifyPollPassword(id, password);
            return ResponseEntity.ok(new ApiResponse<>(true, isValid, 
                isValid ? "Password verified" : "Invalid password"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, false, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, false, "Error verifying password"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deletePoll(@PathVariable String id) {
        try {
            pollService.deletePoll(id);
            return ResponseEntity.ok(new ApiResponse<>(true, null, "Poll deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error deleting poll"));
        }
    }
}
