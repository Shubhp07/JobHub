package com.jobhub.admin;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jobhub.admin.dto.AdminUserResponse;
import com.jobhub.admin.dto.AdminUserUpdateRequest;
import com.jobhub.application.JobApplicationRepository;
import com.jobhub.exception.BadRequestException;
import com.jobhub.exception.ResourceNotFoundException;
import com.jobhub.job.Job;
import com.jobhub.job.JobRepository;
import com.jobhub.job.SavedJobRepository;
import com.jobhub.message.MessageRepository;
import com.jobhub.user.User;
import com.jobhub.user.UserRepository;
import com.jobhub.user.UserType;

import jakarta.persistence.EntityManager;

@Service
@Transactional
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private JobApplicationRepository jobApplicationRepository;

    @Autowired
    private SavedJobRepository savedJobRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private EntityManager entityManager;

    public Page<AdminUserResponse> getAllUsers(String keyword, UserType userType, Pageable pageable) {
        String normalizedKeyword = (keyword == null) ? "" : keyword.trim();
        Page<User> users = (userType != null)
                ? userRepository.searchAllUsersForAdminByType(normalizedKeyword, userType, pageable)
                : userRepository.searchAllUsersForAdmin(normalizedKeyword, pageable);
        return users.map(this::convertToAdminUserResponse);
    }

    public AdminUserResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return convertToAdminUserResponse(user);
    }

    public AdminUserResponse updateUser(Long userId, AdminUserUpdateRequest request, String adminEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        String newEmail = request.getEmail().trim();
        if (userRepository.existsByEmailAndIdNot(newEmail, userId)) {
            throw new BadRequestException("Email is already in use by another account");
        }

        boolean isSelf = user.getEmail().equalsIgnoreCase(adminEmail);
        if (isSelf) {
            if (request.getUserType() != UserType.ADMIN) {
                throw new BadRequestException("You cannot change your own admin role");
            }
            if (Boolean.FALSE.equals(request.getIsActive()) || Boolean.FALSE.equals(request.getEnabled())) {
                throw new BadRequestException("You cannot deactivate your own admin account");
            }
        }

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(newEmail);
        user.setPhone(request.getPhone());
        user.setLocation(request.getLocation());
        user.setTitle(request.getTitle());
        user.setBio(request.getBio());
        user.setUserType(request.getUserType());

        if (request.getJobSearchStatus() != null) {
            user.setJobSearchStatus(request.getJobSearchStatus());
        }
        if (request.getEmailVerified() != null) {
            user.setEmailVerified(request.getEmailVerified());
        }
        if (request.getIsActive() != null) {
            user.setIsActive(request.getIsActive());
        }
        if (request.getEnabled() != null) {
            user.setEnabled(request.getEnabled());
        }

        User updatedUser = userRepository.save(user);
        return convertToAdminUserResponse(updatedUser);
    }

    public void deleteUser(Long userId, String adminEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (user.getEmail().equalsIgnoreCase(adminEmail)) {
            throw new BadRequestException("You cannot delete your own admin account");
        }

        // Remove messages, applications, and saved jobs before deleting posted jobs and user
        messageRepository.deleteAllByUser(user);
        jobApplicationRepository.deleteAllByUser(user);
        savedJobRepository.deleteAllByUser(user);

        List<Job> employerJobs = jobRepository.findByEmployer(user);
        if (!employerJobs.isEmpty()) {
            jobRepository.deleteAll(employerJobs);
        }

        entityManager.flush();
        entityManager.clear();

        User managedUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        userRepository.delete(managedUser);
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalJobs", jobRepository.count());
        stats.put("activeJobs", jobRepository.findByStatus(Job.JobStatus.ACTIVE, Pageable.unpaged()).getTotalElements());
        stats.put("employersCount", userRepository.findByUserType(UserType.EMPLOYER, Pageable.unpaged()).getTotalElements());
        stats.put("jobSeekersCount", userRepository.findByUserType(UserType.JOBSEEKER, Pageable.unpaged()).getTotalElements());
        stats.put("totalApplications", jobApplicationRepository.count());
        return stats;
    }

    private AdminUserResponse convertToAdminUserResponse(User user) {
        AdminUserResponse dto = new AdminUserResponse();
        dto.setId(user.getId());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setLocation(user.getLocation());
        dto.setTitle(user.getTitle());
        dto.setBio(user.getBio());
        dto.setUserType(user.getUserType());
        dto.setJobSearchStatus(user.getJobSearchStatus());
        dto.setProfilePicture(user.getProfilePicture());
        dto.setEmailVerified(user.getEmailVerified());
        dto.setIsActive(user.getIsActive());
        dto.setEnabled(user.getEnabled());
        dto.setPostedJobsCount(jobRepository.countByEmployer(user));
        dto.setApplicationsCount(jobApplicationRepository.countApplicationsByUser(user));
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        return dto;
    }
}
