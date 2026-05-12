package com.votepulse.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.votepulse.model.VoteModel;
import com.votepulse.model.dto.VoteRequest;
import com.votepulse.model.dto.ApiResponse;
import com.votepulse.service.VoteService;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/votes")
@CrossOrigin(origins = "http://localhost:5173")
public class VoteController {
    @Autowired
    private VoteService voteService;

    @PostMapping
    public ResponseEntity<ApiResponse<VoteModel>> submitVote(@RequestBody VoteRequest request) {
        try {
            VoteModel vote = voteService.submitVote(request.getPollId(), request.getUserId(), request.getCandidateId());
            return ResponseEntity.ok(new ApiResponse<>(true, vote, "Vote submitted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error submitting vote"));
        }
    }

    @GetMapping("/poll/{pollId}")
    public ResponseEntity<ApiResponse<Collection<VoteModel>>> getPollVotes(@PathVariable String pollId) {
        try {
            Collection<VoteModel> votes = voteService.getPollVotes(pollId);
            return ResponseEntity.ok(new ApiResponse<>(true, votes, "Poll votes retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving votes"));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<Collection<VoteModel>>> getUserVotes(@PathVariable String userId) {
        try {
            Collection<VoteModel> votes = voteService.getUserVotes(userId);
            return ResponseEntity.ok(new ApiResponse<>(true, votes, "User votes retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving votes"));
        }
    }

    @GetMapping("/check/{pollId}/{userId}")
    public ResponseEntity<ApiResponse<Boolean>> hasVoted(@PathVariable String pollId, @PathVariable String userId) {
        try {
            boolean voted = voteService.hasUserVoted(userId, pollId);
            return ResponseEntity.ok(new ApiResponse<>(true, voted, voted ? "User has voted" : "User has not voted"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, false, "Error checking vote status"));
        }
    }

    @GetMapping("/results/{pollId}")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getVoteResults(@PathVariable String pollId) {
        try {
            Map<String, Long> results = voteService.getVoteCountByCandidate(pollId);
            return ResponseEntity.ok(new ApiResponse<>(true, results, "Vote results retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving results"));
        }
    }

    @GetMapping("/count/{pollId}/{candidateId}")
    public ResponseEntity<ApiResponse<Long>> getVoteCount(@PathVariable String pollId, @PathVariable String candidateId) {
        try {
            long count = voteService.getVotesForCandidate(pollId, candidateId);
            return ResponseEntity.ok(new ApiResponse<>(true, count, "Vote count retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, 0L, "Error retrieving vote count"));
        }
    }
}
