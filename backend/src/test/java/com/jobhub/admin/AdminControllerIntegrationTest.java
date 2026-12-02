package com.jobhub.admin;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobhub.application.JobApplication;
import com.jobhub.application.JobApplicationRepository;
import com.jobhub.job.Job;
import com.jobhub.job.JobRepository;
import com.jobhub.job.SavedJob;
import com.jobhub.job.SavedJobRepository;
import com.jobhub.message.Message;
import com.jobhub.message.MessageRepository;
import com.jobhub.user.User;
import com.jobhub.user.UserRepository;
import com.jobhub.user.UserType;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:jobhub_admin_test;DB_CLOSE_DELAY=-1;MODE=PostgreSQL",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "app.jwt.secret=test-jwt-secret-key-that-is-at-least-64-characters-long-for-hs512-signing",
    "app.cors.allowed-origins=http://localhost:5173"
})
class AdminControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
    private PasswordEncoder passwordEncoder;

    private User admin;
    private User employer;
    private User seeker;
    private Job activeJob;
    private Job pausedJob;

    @BeforeEach
    void setUp() {
        messageRepository.deleteAll();
        jobApplicationRepository.deleteAll();
        savedJobRepository.deleteAll();
        jobRepository.deleteAll();
        userRepository.deleteAll();

        admin = createUser("admin@jobhub.com", "System", "Admin", UserType.ADMIN);
        employer = createUser("employer@jobhub.com", "Acme", "Corp", UserType.EMPLOYER);
        seeker = createUser("seeker@jobhub.com", "Jane", "Doe", UserType.JOBSEEKER);

        activeJob = createJob("Senior Backend Engineer", "Acme Corp", Job.JobStatus.ACTIVE, employer);
        pausedJob = createJob("Staff Frontend Engineer", "Acme Corp", Job.JobStatus.PAUSED, employer);

        JobApplication application = new JobApplication();
        application.setJob(activeJob);
        application.setUser(seeker);
        application.setStatus(JobApplication.ApplicationStatus.APPLIED);
        jobApplicationRepository.save(application);

        SavedJob saved = new SavedJob();
        saved.setJob(activeJob);
        saved.setUser(seeker);
        savedJobRepository.save(saved);

        Message msg = new Message();
        msg.setSender(seeker);
        msg.setReceiver(employer);
        msg.setContent("Hello!");
        messageRepository.save(msg);
    }

    private User createUser(String email, String first, String last, UserType role) {
        User u = new User();
        u.setFirstName(first);
        u.setLastName(last);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode("password123"));
        u.setUserType(role);
        u.setEmailVerified(true);
        u.setIsActive(true);
        u.setEnabled(true);
        return userRepository.save(u);
    }

    private Job createJob(String title, String company, Job.JobStatus status, User owner) {
        Job j = new Job();
        j.setTitle(title);
        j.setCompany(company);
        j.setDescription("Build scalable systems.");
        j.setRequirements("5+ years experience.");
        j.setLocation("Remote");
        j.setJobType(Job.JobType.FULL_TIME);
        j.setExperienceLevel(Job.ExperienceLevel.SENIOR_LEVEL);
        j.setSalaryMin(new BigDecimal("100000"));
        j.setSalaryMax(new BigDecimal("150000"));
        j.setStatus(status);
        j.setEmployer(owner);
        return jobRepository.save(j);
    }

    @Test
    void nonAdminCannotAccessAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/jobs")
                .with(user(employer.getEmail()).roles("EMPLOYER")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/users")
                .with(user(seeker.getEmail()).roles("JOBSEEKER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanListFilterEditAndDeleteAllJobs() throws Exception {
        mockMvc.perform(get("/api/admin/jobs")
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[*].title", hasItem("Senior Backend Engineer")))
                .andExpect(jsonPath("$.content[*].title", hasItem("Staff Frontend Engineer")));

        mockMvc.perform(get("/api/admin/jobs")
                .param("status", "PAUSED")
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].title").value("Staff Frontend Engineer"));

        Map<String, Object> updatePayload = Map.ofEntries(
                Map.entry("title", "Principal Backend Engineer"),
                Map.entry("description", "Updated description"),
                Map.entry("requirements", "Updated requirements"),
                Map.entry("location", "New York, NY"),
                Map.entry("jobType", "FULL_TIME"),
                Map.entry("experienceLevel", "EXECUTIVE"),
                Map.entry("salaryMin", 140000),
                Map.entry("salaryMax", 190000),
                Map.entry("company", "Acme Labs"),
                Map.entry("status", "CLOSED"),
                Map.entry("skills", List.of("Java", "Spring Boot"))
        );

        mockMvc.perform(put("/api/admin/jobs/{jobId}", activeJob.getId())
                .with(user(admin.getEmail()).roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatePayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Principal Backend Engineer"))
                .andExpect(jsonPath("$.status").value("CLOSED"))
                .andExpect(jsonPath("$.company").value("Acme Labs"));

        mockMvc.perform(delete("/api/admin/jobs/{jobId}", activeJob.getId())
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk());

        assertFalse(jobRepository.findById(activeJob.getId()).isPresent());
    }

    @Test
    void adminCanListEditAndSafelyDeleteUsers() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(3)));

        mockMvc.perform(get("/api/admin/users")
                .param("userType", "EMPLOYER")
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].email").value("employer@jobhub.com"));

        Map<String, Object> userUpdatePayload = Map.of(
                "firstName", "Janet",
                "lastName", "Smith",
                "email", "janet@jobhub.com",
                "location", "Austin, TX",
                "title", "Senior Designer",
                "userType", "JOBSEEKER",
                "isActive", false,
                "enabled", true,
                "emailVerified", true
        );

        mockMvc.perform(put("/api/admin/users/{userId}", seeker.getId())
                .with(user(admin.getEmail()).roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(userUpdatePayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Janet"))
                .andExpect(jsonPath("$.email").value("janet@jobhub.com"))
                .andExpect(jsonPath("$.isActive").value(false));

        // Admin cannot delete themselves
        mockMvc.perform(delete("/api/admin/users/{userId}", admin.getId())
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isBadRequest());

        // Deleting seeker with applications, saved jobs, and messages succeeds cleanly
        mockMvc.perform(delete("/api/admin/users/{userId}", seeker.getId())
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk());
        assertFalse(userRepository.findById(seeker.getId()).isPresent());

        // Deleting employer with posted jobs succeeds cleanly
        mockMvc.perform(delete("/api/admin/users/{userId}", employer.getId())
                .with(user(admin.getEmail()).roles("ADMIN")))
                .andExpect(status().isOk());
        assertFalse(userRepository.findById(employer.getId()).isPresent());
    }
}
