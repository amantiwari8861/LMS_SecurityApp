package in.iamandroid.lms.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class DemoController {


    @GetMapping("/admin/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public String adminDashboard() {

        return "Welcome to Admin Dashboard";
    }


    @GetMapping("/instructor/dashboard")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public String instructorDashboard() {

        return "Welcome to Instructor Dashboard";
    }


    @GetMapping("/trainee/dashboard")
    @PreAuthorize("hasRole('TRAINEE')")
    public String traineeDashboard() {

        return "Welcome to Trainee Dashboard";
    }


    @GetMapping("/courses")
    @PreAuthorize("""
        hasAnyRole('ADMIN', 'INSTRUCTOR', 'TRAINEE')
    """)
    public String getCourses() {

        return "List of all courses";
    }


    @PostMapping("/courses")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public String createCourse() {

        return "Course created successfully";
    }


    @DeleteMapping("/courses/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteCourse(@PathVariable Long id) {

        return "Course deleted: " + id;
    }


    @PostMapping("/courses/{id}/enroll")
    @PreAuthorize("hasRole('TRAINEE')")
    public String enroll(@PathVariable Long id) {

        return "Enrolled in course: " + id;
    }


    @GetMapping("/me")
    public Map<String, Object> currentUser(
            @AuthenticationPrincipal Jwt jwt
    ) {

        return Map.of(

                "userId", jwt.getSubject(),

                "email", jwt.getClaimAsString("email"),

                "roles", jwt.getClaimAsStringList("roles"),

                "sessionId", jwt.getClaimAsString("sid")
        );
    }
}