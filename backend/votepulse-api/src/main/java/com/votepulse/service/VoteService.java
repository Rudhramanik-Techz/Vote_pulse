package com.votepulse.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.votepulse.model.VoteModel;
import com.votepulse.repository.VoteRepository;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class VoteService {
    @Autowired
    private VoteRepository voteRepository;

    public VoteModel submitVote(String pollId, String userId, String candidateId) throws IllegalArgumentException {
        // Check if user already voted in this poll
        if (voteRepository.hasVoted(userId, pollId)) {
            throw new IllegalArgumentException("User has already voted in this poll");
        }

        VoteModel vote = new VoteModel();
        vote.setPollId(pollId);
        vote.setUserId(userId);
        vote.setCandidateId(candidateId);

        return voteRepository.save(vote);
    }

    public Optional<VoteModel> getUserVoteInPoll(String pollId, String userId) {
        return voteRepository.findByPollAndUser(pollId, userId);
    }

    public boolean hasUserVoted(String userId, String pollId) {
        return voteRepository.hasVoted(userId, pollId);
    }

    public Collection<VoteModel> getPollVotes(String pollId) {
        return voteRepository.findByPollId(pollId);
    }

    public Collection<VoteModel> getUserVotes(String userId) {
        return voteRepository.findByUserId(userId);
    }

    public long getTotalVotes() {
        return voteRepository.count();
    }

    public Map<String, Long> getVoteCountByCandidate(String pollId) {
        Map<String, Long> voteCount = new HashMap<>();
        Collection<VoteModel> pollVotes = getPollVotes(pollId);

        for (VoteModel vote : pollVotes) {
            voteCount.put(
                vote.getCandidateId(),
                voteCount.getOrDefault(vote.getCandidateId(), 0L) + 1
            );
        }

        return voteCount;
    }

    public long getVotesForCandidate(String pollId, String candidateId) {
        return getPollVotes(pollId).stream()
            .filter(v -> v.getCandidateId().equals(candidateId))
            .count();
    }
}
