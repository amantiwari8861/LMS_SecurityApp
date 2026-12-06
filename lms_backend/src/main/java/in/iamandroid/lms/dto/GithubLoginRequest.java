package in.iamandroid.lms.dto;

import jakarta.validation.constraints.NotBlank;

public record GithubLoginRequest(

        @NotBlank(message = "GitHub authorization code is required")
        String code

) {
}
