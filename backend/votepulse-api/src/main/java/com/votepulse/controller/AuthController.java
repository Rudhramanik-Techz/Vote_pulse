package com.votepulse.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.votepulse.model.UserModel;
import com.votepulse.model.dto.SignupRequest;
import com.votepulse.model.dto.LoginRequest;
import com.votepulse.model.dto.ApiResponse;
import com.votepulse.service.UserService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {
    @Autowired
    private UserService userService;

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<UserModel>> signup(@RequestBody SignupRequest request) {
        try {
            UserModel user = userService.signup(request);
            return ResponseEntity.ok(new ApiResponse<>(true, user, "Signup successful"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<UserModel>> login(@RequestBody LoginRequest request) {
        try {
            UserModel user = userService.login(request);
            return ResponseEntity.ok(new ApiResponse<>(true, user, "Login successful"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        }
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<ApiResponse<UserModel>> getUser(@PathVariable String id) {
        try {
            UserModel user = userService.getUserById(id);
            return ResponseEntity.ok(new ApiResponse<>(true, user, "User retrieved successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        }
    }

    @PutMapping("/user/{id}")
    public ResponseEntity<ApiResponse<UserModel>> updateProfile(
            @PathVariable String id,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String bio,
            @RequestParam(required = false) String avatar) {
        try {
            UserModel user = userService.updateProfile(id, name, bio, avatar);
            return ResponseEntity.ok(new ApiResponse<>(true, user, "Profile updated successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, e.getMessage()));
        }
    }
}
