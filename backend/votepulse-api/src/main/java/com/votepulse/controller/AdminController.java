package com.votepulse.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.votepulse.model.dto.ApiResponse;
import com.votepulse.service.AdminService;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {
    @Autowired
    private AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSystemStats() {
        try {
            Map<String, Object> stats = adminService.getSystemStats();
            return ResponseEntity.ok(new ApiResponse<>(true, stats, "System statistics retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, null, "Error retrieving statistics"));
        }
    }

    @GetMapping("/users/count")
    public ResponseEntity<ApiResponse<Long>> getTotalUsers() {
        try {
            long count = adminService.getTotalUsers();
            return ResponseEntity.ok(new ApiResponse<>(true, count, "Total users count retrieved"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, 0L, "Error retrieving user count"));
        }
    }

    @GetMapping("/polls/count")
    public ResponseEntity<ApiResponse<Long>> getTotalPolls() {
        try {
            long count = adminService.getTotalPolls();
            return ResponseEntity.ok(new ApiResponse<>(true, count, "Total polls count retrieved"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, 0L, "Error retrieving poll count"));
        }
    }

    @GetMapping("/polls/active")
    public ResponseEntity<ApiResponse<Long>> getActivePolls() {
        try {
            long count = adminService.getActivePolls();
            return ResponseEntity.ok(new ApiResponse<>(true, count, "Active polls count retrieved"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, 0L, "Error retrieving active polls count"));
        }
    }

    @GetMapping("/votes/count")
    public ResponseEntity<ApiResponse<Long>> getTotalVotes() {
        try {
            long count = adminService.getTotalVotes();
            return ResponseEntity.ok(new ApiResponse<>(true, count, "Total votes count retrieved"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ApiResponse<>(false, 0L, "Error retrieving vote count"));
        }
    }
}
