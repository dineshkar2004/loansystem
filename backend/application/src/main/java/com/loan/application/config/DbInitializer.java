package com.loan.application.config;

import com.loan.application.model.User;
import com.loan.application.model.UserProfile;
import com.loan.application.repository.UserProfileRepository;
import com.loan.application.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;

@Component
@RequiredArgsConstructor
@Slf4j
public class DbInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Altering constraint on users table if needed...");
        try {
            // Drop constraint if it exists
            entityManager.createNativeQuery("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check").executeUpdate();
            
            // Add it back with ADMIN role included
            entityManager.createNativeQuery("ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('APPLICANT', 'LOAN_OFFICER', 'COMPLIANCE', 'ADMIN'))").executeUpdate();
            log.info("Successfully updated users_role_check constraint to include ADMIN");
        } catch (Exception e) {
            log.warn("Could not alter constraint users_role_check, trying just to drop it: {}", e.getMessage());
            try {
                entityManager.createNativeQuery("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check").executeUpdate();
                log.info("Successfully dropped users_role_check constraint");
            } catch (Exception ex) {
                log.error("Failed to drop users_role_check constraint: {}", ex.getMessage());
            }
        }

        if (!userRepository.existsByEmail("officer@bank.com")) {
            User officer = User.builder()
                    .email("officer@bank.com")
                    .password(passwordEncoder.encode("password123"))
                    .role(User.Role.LOAN_OFFICER)
                    .build();
            userRepository.save(officer);
            log.info("Default Loan Officer created: officer@bank.com / password123");
        }

        if (!userRepository.existsByEmail("compliance@bank.com")) {
            User compliance = User.builder()
                    .email("compliance@bank.com")
                    .password(passwordEncoder.encode("password123"))
                    .role(User.Role.COMPLIANCE)
                    .build();
            userRepository.save(compliance);
            log.info("Default Compliance Officer created: compliance@bank.com / password123");
        }

        if (!userRepository.existsByEmail("applicant@test.com")) {
            User applicant = User.builder()
                    .email("applicant@test.com")
                    .password(passwordEncoder.encode("password123"))
                    .role(User.Role.APPLICANT)
                    .build();
            User savedApplicant = userRepository.save(applicant);

            UserProfile profile = UserProfile.builder()
                    .user(savedApplicant)
                    .fullName("John Doe")
                    .phone("+919876543210")
                    .panNumber("ABCDE1234F")
                    .dateOfBirth("1990-01-01")
                    .monthlyIncome("150000")
                    .build();
            userProfileRepository.save(profile);
            log.info("Default Applicant created: applicant@test.com / password123 (PAN: ABCDE1234F -> Auto-Approve)");
        }
        
        if (!userRepository.existsByEmail("review@test.com")) {
            User applicant2 = User.builder()
                    .email("review@test.com")
                    .password(passwordEncoder.encode("password123"))
                    .role(User.Role.APPLICANT)
                    .build();
            User savedApplicant2 = userRepository.save(applicant2);

            UserProfile profile2 = UserProfile.builder()
                    .user(savedApplicant2)
                    .fullName("Alice Smith")
                    .phone("+919876543211")
                    .panNumber("MBCDE1234F")
                    .dateOfBirth("1992-05-15")
                    .monthlyIncome("95000")
                    .build();
            userProfileRepository.save(profile2);
            log.info("Default Applicant for review created: review@test.com / password123 (PAN: MBCDE1234F -> Manual Review)");
        }

        if (!userRepository.existsByEmail("reject@test.com")) {
            User applicant3 = User.builder()
                    .email("reject@test.com")
                    .password(passwordEncoder.encode("password123"))
                    .role(User.Role.APPLICANT)
                    .build();
            User savedApplicant3 = userRepository.save(applicant3);

            UserProfile profile3 = UserProfile.builder()
                    .user(savedApplicant3)
                    .fullName("Bob Johnson")
                    .phone("+919876543212")
                    .panNumber("FBCDE1234F")
                    .dateOfBirth("1988-11-20")
                    .monthlyIncome("30000")
                    .build();
            userProfileRepository.save(profile3);
            log.info("Default Applicant for reject created: reject@test.com / password123 (PAN: FBCDE1234F -> Auto-Reject)");
        }

        if (!userRepository.existsByEmail("admin@bank.com")) {
            User admin = User.builder()
                    .email("admin@bank.com")
                    .password(passwordEncoder.encode("password123"))
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);
            log.info("Default Admin created: admin@bank.com / password123");
        }
    }
}
