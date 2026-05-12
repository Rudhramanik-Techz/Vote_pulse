package com.votepulse.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.votepulse.model.UserModel;
import com.votepulse.model.Role;
import com.votepulse.model.dto.SignupRequest;
import com.votepulse.model.dto.LoginRequest;
import com.votepulse.repository.UserRepository;
import java.util.Base64;
import java.util.Optional;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    public UserModel signup(SignupRequest request) throws IllegalArgumentException {
        // Check if user already exists
        Optional<UserModel> existing = userRepository.findByEmail(request.getEmail());
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Email already registered");
        }

        // Hash password using Base64
        String passwordHash = Base64.getEncoder().encodeToString(request.getPassword().getBytes());

        // Create new user
        UserModel user = new UserModel();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordHash);
        user.setRole(Role.valueOf(request.getRole().toUpperCase()));
        user.setBio("");

        return userRepository.save(user);
    }

    public UserModel login(LoginRequest request) throws IllegalArgumentException {
        Optional<UserModel> user = userRepository.findByEmail(request.getEmail());
        if (user.isEmpty()) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        String passwordHash = Base64.getEncoder().encodeToString(request.getPassword().getBytes());
        if (!user.get().getPasswordHash().equals(passwordHash)) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        return user.get();
    }

    public UserModel getUserById(String id) throws IllegalArgumentException {
        Optional<UserModel> user = userRepository.findById(id);
        if (user.isEmpty()) {
            throw new IllegalArgumentException("User not found");
        }
        return user.get();
    }

    public UserModel updateProfile(String id, String name, String bio, String avatar) throws IllegalArgumentException {
        Optional<UserModel> user = userRepository.findById(id);
        if (user.isEmpty()) {
            throw new IllegalArgumentException("User not found");
        }

        UserModel updatedUser = user.get();
        if (name != null && !name.isEmpty()) {
            updatedUser.setName(name);
        }
        if (bio != null) {
            updatedUser.setBio(bio);
        }
        if (avatar != null && !avatar.isEmpty()) {
            updatedUser.setAvatar(avatar);
        }

        return userRepository.save(updatedUser);
    }

    public long getTotalUsers() {
        return userRepository.count();
    }
}
