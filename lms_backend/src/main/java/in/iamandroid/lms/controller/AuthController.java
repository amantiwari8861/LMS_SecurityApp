package in.iamandroid.lms.controller;

import in.iamandroid.lms.dto.AuthResponse;
import in.iamandroid.lms.dto.GithubLoginRequest;
import in.iamandroid.lms.dto.GoogleLoginRequest;
import in.iamandroid.lms.dto.LoginRequest;
import in.iamandroid.lms.dto.RefreshRequest;
import in.iamandroid.lms.dto.RegisterRequest;
import in.iamandroid.lms.service.AuthService;
import in.iamandroid.lms.service.OAuthService;
import in.iamandroid.lms.service.RefreshTokenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    private final OAuthService oauthService;

    private final RefreshTokenService refreshTokenService;


    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(
            @Valid @RequestBody RegisterRequest request
    ) {

        authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                        "message",
                        "User registered successfully"
                ));
    }


    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {

        return ResponseEntity.ok()

                .cacheControl(CacheControl.noStore())

                .body(authService.login(request));
    }


    @PostMapping("/oauth/google")
    public ResponseEntity<AuthResponse> loginWithGoogle(
            @Valid @RequestBody GoogleLoginRequest request
    ) {

        return ResponseEntity.ok()

                .cacheControl(CacheControl.noStore())

                .body(oauthService.loginWithGoogle(request));
    }


    @PostMapping("/oauth/github")
    public ResponseEntity<AuthResponse> loginWithGithub(
            @Valid @RequestBody GithubLoginRequest request
    ) {

        return ResponseEntity.ok()

                .cacheControl(CacheControl.noStore())

                .body(oauthService.loginWithGithub(request));
    }


    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @Valid @RequestBody RefreshRequest request
    ) {

        return ResponseEntity.ok()

                .cacheControl(CacheControl.noStore())

                .body(
                        refreshTokenService.refresh(
                                request.refreshToken()
                        )
                );
    }


    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @Valid @RequestBody RefreshRequest request
    ) {

        refreshTokenService.revoke(
                request.refreshToken()
        );

        return ResponseEntity.noContent().build();
    }
}