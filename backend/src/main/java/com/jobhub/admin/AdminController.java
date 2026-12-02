package com.jobhub.admin;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.jobhub.admin.dto.AdminUserResponse;
import com.jobhub.admin.dto.AdminUserUpdateRequest;
import com.jobhub.job.Job;
import com.jobhub.job.JobService;
import com.jobhub.job.dto.JobResponse;
import com.jobhub.job.dto.JobUpdateRequest;
import com.jobhub.user.UserType;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin Management", description = "Admin APIs for managing all jobs and users")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private JobService jobService;

    @GetMapping("/stats")
    @Operation(summary = "Get system-wide admin statistics")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    // ---------- JOBS ----------

    @GetMapping("/jobs")
    @Operation(summary = "Get all jobs across all statuses and employers")
    public ResponseEntity<Page<JobResponse>> getAllJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Job.JobStatus status,
            @PageableDefault(size = 50, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(jobService.getAllJobsForAdmin(keyword, status, pageable));
    }

    @PutMapping("/jobs/{jobId}")
    @Operation(summary = "Update any job as admin")
    public ResponseEntity<JobResponse> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody JobUpdateRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(jobService.updateJob(jobId, request, authentication.getName()));
    }

    @PutMapping("/jobs/{jobId}/status")
    @Operation(summary = "Update any job status as admin")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable Long jobId,
            @RequestParam Job.JobStatus status,
            Authentication authentication) {
        return ResponseEntity.ok(jobService.updateJobStatus(jobId, status, authentication.getName()));
    }

    @DeleteMapping("/jobs/{jobId}")
    @Operation(summary = "Delete any job as admin")
    public ResponseEntity<Map<String, String>> deleteJob(
            @PathVariable Long jobId,
            Authentication authentication) {
        jobService.deleteJob(jobId, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully"));
    }

    // ---------- USERS ----------

    @GetMapping("/users")
    @Operation(summary = "Get all users in the system")
    public ResponseEntity<Page<AdminUserResponse>> getAllUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) UserType userType,
            @PageableDefault(size = 50, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(adminService.getAllUsers(keyword, userType, pageable));
    }

    @GetMapping("/users/{userId}")
    @Operation(summary = "Get user details by ID")
    public ResponseEntity<AdminUserResponse> getUserById(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.getUserById(userId));
    }

    @PutMapping("/users/{userId}")
    @Operation(summary = "Update a user as admin")
    public ResponseEntity<AdminUserResponse> updateUser(
            @PathVariable Long userId,
            @Valid @RequestBody AdminUserUpdateRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(adminService.updateUser(userId, request, authentication.getName()));
    }

    @DeleteMapping("/users/{userId}")
    @Operation(summary = "Delete a user as admin")
    public ResponseEntity<Map<String, String>> deleteUser(
            @PathVariable Long userId,
            Authentication authentication) {
        adminService.deleteUser(userId, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
    }
}
