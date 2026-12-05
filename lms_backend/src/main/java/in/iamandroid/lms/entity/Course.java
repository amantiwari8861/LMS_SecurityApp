package in.iamandroid.lms.entity;

import in.iamandroid.lms.constants.CourseLevel;
import in.iamandroid.lms.constants.CourseType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name="courses")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private CourseType type;
    private String title;
    private String category;
    private String  subcategory;
    private String description;
    private double duration;
    private BigDecimal price;
    @Enumerated(EnumType.STRING)
    private CourseLevel level;
    private float rating;
    private long students;
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "course_tags",
            joinColumns = @JoinColumn(name = "course_id")
    )
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();
    private String image;
    private String url;
    private boolean featured;

    @Embedded
    private AuditInfo auditInfo;


}
