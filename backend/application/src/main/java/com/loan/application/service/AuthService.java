package com.loan.application.service;

import com.loan.application.dto.AuthResponse;
import com.loan.application.dto.LoginRequest;
import com.loan.application.dto.OtpLoginRequest;
import com.loan.application.dto.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void sendOtp(String email);
    AuthResponse loginWithOtp(OtpLoginRequest request);
}
