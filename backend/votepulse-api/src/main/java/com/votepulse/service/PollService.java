package com.votepulse.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.votepulse.model.PollModel;
import com.votepulse.model.CandidateModel;
import com.votepulse.repository.PollRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Base64;
import java.util.Collection;

@Service
public class PollService {
    @Autowired
    private PollRepository pollRepository;

    public PollModel createPoll(String title, String description, String creatorId, String creatorName,
                               boolean isPrivate, String password, List<CandidateModel> candidates,
                               LocalDate startDate, LocalDate endDate) throws IllegalArgumentException {
        if (candidates.size() < 2) {
            throw new IllegalArgumentException("Poll must have at least 2 candidates");
        }

        PollModel poll = new PollModel();
        poll.setTitle(title);
        poll.setDescription(description);
        poll.setCreatorId(creatorId);
        poll.setCreatorName(creatorName);
        poll.setPrivate(isPrivate);

        if (isPrivate && password != null && !password.isEmpty()) {
            String passwordHash = Base64.getEncoder().encodeToString(password.getBytes());
            poll.setPasswordHash(passwordHash);
        }

        poll.setCandidates(new ArrayList<>(candidates));
        poll.setStartDate(startDate);
        poll.setEndDate(endDate);
        poll.setStatus("active");

        return pollRepository.save(poll);
    }

    public Optional<PollModel> getPollById(String id) {
        return pollRepository.findById(id);
    }

    public Collection<PollModel> getAllPublicPolls() {
        return pollRepository.findPublic();
    }

    public Collection<PollModel> getCreatorPolls(String creatorId) {
        return pollRepository.findByCreatorId(creatorId);
    }

    public Collection<PollModel> getAllPolls() {
        return pollRepository.findAll();
    }

    public PollModel updatePollStatus(String pollId, String status) throws IllegalArgumentException {
        Optional<PollModel> poll = pollRepository.findById(pollId);
        if (poll.isEmpty()) {
            throw new IllegalArgumentException("Poll not found");
        }

        PollModel updatedPoll = poll.get();
        updatedPoll.setStatus(status);
        return pollRepository.save(updatedPoll);
    }

    public void deletePoll(String pollId) throws IllegalArgumentException {
        Optional<PollModel> poll = pollRepository.findById(pollId);
        if (poll.isEmpty()) {
            throw new IllegalArgumentException("Poll not found");
        }
        pollRepository.deleteById(pollId);
    }

    public long getTotalPolls() {
        return pollRepository.count();
    }

    public long getActivePolls() {
        return pollRepository.findAll().stream()
            .filter(p -> p.getStatus().equals("active"))
            .count();
    }

    public boolean verifyPollPassword(String pollId, String password) throws IllegalArgumentException {
        Optional<PollModel> poll = pollRepository.findById(pollId);
        if (poll.isEmpty()) {
            throw new IllegalArgumentException("Poll not found");
        }

        if (!poll.get().isPrivate()) {
            return true;
        }

        String passwordHash = Base64.getEncoder().encodeToString(password.getBytes());
        return passwordHash.equals(poll.get().getPasswordHash());
    }
}
