package com.loan.application.dto;

import com.loan.application.model.User.Role;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotNull
    private Role role;

    private String fullName;
    private String phone;
    private String panNumber;
    private String dateOfBirth;
    private String monthlyIncome;
}
