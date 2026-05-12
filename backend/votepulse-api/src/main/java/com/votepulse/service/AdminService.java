package com.votepulse.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.votepulse.model.Role;
import com.votepulse.repository.UserRepository;
import com.votepulse.repository.PollRepository;
import com.votepulse.repository.VoteRepository;
import java.util.HashMap;
import java.util.Map;

@Service
public class AdminService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PollRepository pollRepository;

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private PollService pollService;

    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();

        // User statistics
        long totalUsers = userRepository.count();
        long totalVoters = userRepository.findAll().stream()
            .filter(u -> u.getRole() == Role.VOTER)
            .count();
        long totalCreators = userRepository.findAll().stream()
            .filter(u -> u.getRole() == Role.CREATOR)
            .count();

        stats.put("totalUsers", totalUsers);
        stats.put("totalVoters", totalVoters);
        stats.put("totalCreators", totalCreators);

        // Poll statistics
        long totalPolls = pollRepository.count();
        long activePolls = pollService.getActivePolls();
        long endedPolls = totalPolls - activePolls;

        stats.put("totalPolls", totalPolls);
        stats.put("activePolls", activePolls);
        stats.put("endedPolls", endedPolls);

        // Vote statistics
        long totalVotes = voteRepository.count();
        stats.put("totalVotes", totalVotes);
        stats.put("averageVotesPerPoll", totalPolls > 0 ? totalVotes / totalPolls : 0);

        return stats;
    }

    public long getTotalUsers() {
        return userRepository.count();
    }

    public long getTotalPolls() {
        return pollRepository.count();
    }

    public long getActivePolls() {
        return pollService.getActivePolls();
    }

    public long getTotalVotes() {
        return voteRepository.count();
    }
}
