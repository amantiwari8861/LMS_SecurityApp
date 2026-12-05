package in.iamandroid.lms.dto;


import in.iamandroid.lms.constants.Role;

import java.util.Set;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long accessExpiresIn,
        long refreshExpiresIn,
        Set<Role> roles
) {}