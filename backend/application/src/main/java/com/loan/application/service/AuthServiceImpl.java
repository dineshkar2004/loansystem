package com.loan.application.service;

import com.loan.application.dto.AuthResponse;
import com.loan.application.dto.LoginRequest;
import com.loan.application.dto.OtpLoginRequest;
import com.loan.application.dto.RegisterRequest;
import com.loan.application.model.User;
import com.loan.application.model.UserProfile;
import com.loan.application.repository.UserRepository;
import com.loan.application.repository.UserProfileRepository;
import com.loan.application.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    private final Map<String, String> otpMap = new ConcurrentHashMap<>();
    private final Random random = new Random();

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .build();

        User savedUser = userRepository.save(user);

        if (user.getRole() == User.Role.APPLICANT) {
            UserProfile profile = UserProfile.builder()
                    .user(savedUser)
                    .fullName(request.getFullName())
                    .phone(request.getPhone())
                    .panNumber(request.getPanNumber())
                    .dateOfBirth(request.getDateOfBirth())
                    .monthlyIncome(request.getMonthlyIncome())
                    .build();
            userProfileRepository.save(profile);
        }

        String token = tokenProvider.generateToken(savedUser.getEmail(), savedUser.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .email(savedUser.getEmail())
                .role(savedUser.getRole().name())
                .userId(savedUser.getId())
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .role(user.getRole().name())
                .userId(user.getId())
                .build();
    }

    @Override
    public void sendOtp(String email) {
        if (!userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is not registered. Please register first.");
        }

        String otp = String.format("%06d", random.nextInt(1000000));
        otpMap.put(email, otp);
        log.info("--------------------------------------------------");
        log.info("MOCK OTP Generated for user {}: {}", email, otp);
        log.info("--------------------------------------------------");
        System.out.println("--------------------------------------------------");
        System.out.println("MOCK OTP Generated for user " + email + ": " + otp);
        System.out.println("--------------------------------------------------");
    }

    @Override
    public AuthResponse loginWithOtp(OtpLoginRequest request) {
        String savedOtp = otpMap.get(request.getEmail());
        if (savedOtp == null || !savedOtp.equals(request.getOtp())) {
            throw new BadCredentialsException("Invalid or expired OTP");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("User not found"));

        otpMap.remove(request.getEmail());

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .role(user.getRole().name())
                .userId(user.getId())
                .build();
    }
}
