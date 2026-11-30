package com.jobhub.config;

import com.jobhub.user.User;
import com.jobhub.user.UserRepository;
import com.jobhub.user.UserType;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        seedUser("admin@jobhub.com", "admin123", "System", "Admin", UserType.ADMIN);
        seedUser("employer@jobhub.com", "employer123", "Acme", "Corp", UserType.EMPLOYER);
        seedUser("jobseeker@jobhub.com", "seeker123", "John", "Doe", UserType.JOBSEEKER);
    }

    private void seedUser(String email, String password, String firstName, String lastName, UserType userType) {
        if (userRepository.findByEmail(email).isEmpty()) {
            User user = new User();
            user.setFirstName(firstName);
            user.setLastName(lastName);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setUserType(userType);
            user.setEmailVerified(true);
            user.setEnabled(true);
            user.setIsActive(true);
            userRepository.save(user);
            System.out.println("✅ Seed user (" + userType + ") created successfully: " + email);
        }
    }
}
