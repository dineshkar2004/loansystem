package com.loan.application.model;

import com.loan.application.converter.AesEncryptConverter;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfile {

    @Id
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Convert(converter = AesEncryptConverter.class)
    private String fullName;

    @Convert(converter = AesEncryptConverter.class)
    private String phone;

    @Convert(converter = AesEncryptConverter.class)
    private String panNumber;

    @Convert(converter = AesEncryptConverter.class)
    private String dateOfBirth; // yyyy-MM-dd

    @Convert(converter = AesEncryptConverter.class)
    private String monthlyIncome;
}
