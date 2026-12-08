package com.calischools.results.config;

import com.calischools.results.domain.AcademicSession;
import com.calischools.results.domain.GradingScale;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Subject;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.User;
import com.calischools.results.domain.enums.Department;
import com.calischools.results.domain.enums.Role;
import com.calischools.results.domain.enums.SchoolSection;
import com.calischools.results.domain.enums.TermName;
import com.calischools.results.repository.AcademicSessionRepository;
import com.calischools.results.repository.GradingScaleRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.SubjectRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Value("${app.seed.admin.username:admin@calischools.ng}")
    private String adminUsername;

    @Value("${app.seed.admin.password:Admin@123}")
    private String adminPassword;

    private final UserRepository userRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final TermRepository termRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final SubjectRepository subjectRepository;
    private final GradingScaleRepository gradingScaleRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      AcademicSessionRepository academicSessionRepository,
                      TermRepository termRepository,
                      SchoolClassRepository schoolClassRepository,
                      SubjectRepository subjectRepository,
                      GradingScaleRepository gradingScaleRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.academicSessionRepository = academicSessionRepository;
        this.termRepository = termRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.subjectRepository = subjectRepository;
        this.gradingScaleRepository = gradingScaleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAdmin();
        AcademicSession session = seedSessionAndTerms();
        seedClasses();
        seedSubjects();
        seedGradingScales();
        if (session == null) {
            // nothing else to do
        }
    }

    private void seedAdmin() {
        if (userRepository.existsByUsernameIgnoreCase(adminUsername)) {
            return;
        }
        User admin = new User();
        admin.setUsername(adminUsername);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        admin.setMustChangePassword(false);
        admin.setDisplayName("System Administrator");
        userRepository.save(admin);
    }

    private AcademicSession seedSessionAndTerms() {
        AcademicSession session = academicSessionRepository.findByName("2025/2026").orElseGet(() -> {
            AcademicSession s = new AcademicSession();
            s.setName("2025/2026");
            s.setStartDate(LocalDate.of(2025, 9, 1));
            s.setEndDate(LocalDate.of(2026, 7, 31));
            s.setCurrent(true);
            return academicSessionRepository.save(s);
        });

        createTermIfAbsent(session, TermName.FIRST_TERM, LocalDate.of(2025, 9, 1), LocalDate.of(2025, 12, 19), true);
        createTermIfAbsent(session, TermName.SECOND_TERM, LocalDate.of(2026, 1, 12), LocalDate.of(2026, 4, 3), false);
        createTermIfAbsent(session, TermName.THIRD_TERM, LocalDate.of(2026, 4, 20), LocalDate.of(2026, 7, 31), false);
        return session;
    }

    private void createTermIfAbsent(AcademicSession session, TermName name, LocalDate start, LocalDate end, boolean current) {
        if (termRepository.findByAcademicSession_IdAndName(session.getId(), name).isPresent()) {
            return;
        }
        Term term = new Term();
        term.setAcademicSession(session);
        term.setName(name);
        term.setStartDate(start);
        term.setEndDate(end);
        term.setCurrent(current);
        termRepository.save(term);
    }

    private void seedClasses() {
        createClass("Pre-Nursery 1", SchoolSection.PRE_NURSERY, 1);
        createClass("Nursery 1", SchoolSection.NURSERY, 1);
        createClass("Nursery 2", SchoolSection.NURSERY, 2);
        for (int i = 1; i <= 6; i++) {
            createClass("Primary " + i, SchoolSection.PRIMARY, i);
        }
        for (int i = 1; i <= 3; i++) {
            createClass("JSS " + i, SchoolSection.JUNIOR_SECONDARY, i);
        }
        for (int i = 1; i <= 3; i++) {
            createClass("SSS " + i, SchoolSection.SENIOR_SECONDARY, i);
        }
    }

    private void createClass(String name, SchoolSection section, int level) {
        if (schoolClassRepository.existsByName(name)) {
            return;
        }
        SchoolClass sc = new SchoolClass();
        sc.setName(name);
        sc.setSchoolSection(section);
        sc.setLevel(level);
        schoolClassRepository.save(sc);
    }

    private void seedSubjects() {
        // Pre-Nursery
        addSubject("PNU-LIT", "Literacy", SchoolSection.PRE_NURSERY, Department.NONE);
        addSubject("PNU-NUM", "Numeracy", SchoolSection.PRE_NURSERY, Department.NONE);
        addSubject("PNU-RHY", "Rhymes", SchoolSection.PRE_NURSERY, Department.NONE);
        addSubject("PNU-SOC", "Social Habits", SchoolSection.PRE_NURSERY, Department.NONE);
        addSubject("PNU-HLT", "Health Habits", SchoolSection.PRE_NURSERY, Department.NONE);
        addSubject("PNU-PSC", "Pre-Science", SchoolSection.PRE_NURSERY, Department.NONE);

        // Nursery
        addSubject("NUR-LIT", "Literacy", SchoolSection.NURSERY, Department.NONE);
        addSubject("NUR-NUM", "Numeracy", SchoolSection.NURSERY, Department.NONE);
        addSubject("NUR-RHY", "Rhymes", SchoolSection.NURSERY, Department.NONE);
        addSubject("NUR-SOC", "Social Habits", SchoolSection.NURSERY, Department.NONE);
        addSubject("NUR-HLT", "Health Habits", SchoolSection.NURSERY, Department.NONE);
        addSubject("NUR-PSC", "Pre-Science", SchoolSection.NURSERY, Department.NONE);

        // Primary
        addSubject("PRI-ENG", "English Studies", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-MTH", "Mathematics", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-BST", "Basic Science & Technology", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-NVE", "National Values Education", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-PVS", "Pre-Vocational Studies", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-NGL", "Nigerian Language", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-CRS", "CRS", SchoolSection.PRIMARY, Department.NONE);
        addSubject("PRI-CCA", "Cultural & Creative Arts", SchoolSection.PRIMARY, Department.NONE);

        // JSS
        addSubject("JSS-ENG", "English Studies", SchoolSection.JUNIOR_SECONDARY, Department.NONE);
        addSubject("JSS-MTH", "Mathematics", SchoolSection.JUNIOR_SECONDARY, Department.NONE);
        addSubject("JSS-BSC", "Intermediate Science", SchoolSection.JUNIOR_SECONDARY, Department.SCIENCE);
        addSubject("JSS-BUS", "Business Studies", SchoolSection.JUNIOR_SECONDARY, Department.COMMERCIAL);
        addSubject("JSS-CIV", "Social and Citizenship Studies", SchoolSection.JUNIOR_SECONDARY, Department.NONE);
        addSubject("JSS-AGR", "Pre-vocational Studies", SchoolSection.JUNIOR_SECONDARY, Department.NONE);
        addSubject("JSS-HIS", "History", SchoolSection.JUNIOR_SECONDARY, Department.ARTS);
        addSubject("JSS-CRS", "CRS", SchoolSection.JUNIOR_SECONDARY, Department.ARTS);
        addSubject("JSS-NGL", "Nigerian Language", SchoolSection.JUNIOR_SECONDARY, Department.NONE);
        addSubject("JSS-CMP", "Digital Technology", SchoolSection.JUNIOR_SECONDARY, Department.SCIENCE);
        addSubject("JSS-PHE", "Physical & Health Education", SchoolSection.JUNIOR_SECONDARY, Department.NONE);
        addSubject("JSS-CCA", "Cultural & Creative Arts", SchoolSection.JUNIOR_SECONDARY, Department.NONE);

        // SSS
        addSubject("SSS-ENG", "English Language", SchoolSection.SENIOR_SECONDARY, Department.NONE);
        addSubject("SSS-MTH", "Mathematics", SchoolSection.SENIOR_SECONDARY, Department.NONE);
        addSubject("SSS-CIV", "Citizenship and Heritage Studies", SchoolSection.SENIOR_SECONDARY, Department.NONE);
        addSubject("SSS-DTC", "Digital Technology", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
        addSubject("SSS-NGH", "Nigeria History", SchoolSection.SENIOR_SECONDARY, Department.ARTS);
        addSubject("SSS-HIS", "History", SchoolSection.SENIOR_SECONDARY, Department.ARTS);
        addSubject("SSS-BIO", "Biology", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
        addSubject("SSS-CHE", "Chemistry", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
        addSubject("SSS-PHY", "Physics", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
        addSubject("SSS-FMT", "Further Mathematics", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
        addSubject("SSS-AGR", "Agricultural Science", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
        addSubject("SSS-ECO", "Economics", SchoolSection.SENIOR_SECONDARY, Department.COMMERCIAL);
        addSubject("SSS-GOV", "Government", SchoolSection.SENIOR_SECONDARY, Department.ARTS);
        addSubject("SSS-LIE", "Literature-in-English", SchoolSection.SENIOR_SECONDARY, Department.ARTS);
        addSubject("SSS-CRS", "Christian Religious Studies", SchoolSection.SENIOR_SECONDARY, Department.ARTS);
        addSubject("SSS-GEO", "Geography", SchoolSection.SENIOR_SECONDARY, Department.ARTS);
        addSubject("SSS-FAC", "Financial Accounting", SchoolSection.SENIOR_SECONDARY, Department.COMMERCIAL);
        addSubject("SSS-COM", "Commerce", SchoolSection.SENIOR_SECONDARY, Department.COMMERCIAL);
        addSubject("SSS-MKT", "Marketing", SchoolSection.SENIOR_SECONDARY, Department.COMMERCIAL);
        addSubject("SSS-TDR", "Technical Drawing", SchoolSection.SENIOR_SECONDARY, Department.NONE);
        addSubject("SSS-FON", "Food & Nutrition", SchoolSection.SENIOR_SECONDARY, Department.SCIENCE);
    }

    private void addSubject(String code, String name, SchoolSection section, Department department) {
        if (subjectRepository.existsByCode(code)) {
            return;
        }
        Subject subject = new Subject();
        subject.setCode(code);
        subject.setName(name);
        subject.setSchoolSection(section);
        subject.setDepartment(department);
        subject.setCore(true);
        subjectRepository.save(subject);
    }

    private void seedGradingScales() {
        for (SchoolSection section : SchoolSection.values()) {
            if (!gradingScaleRepository.findBySchoolSection(section).isEmpty()) {
                continue;
            }
            List<GradingScale> scales = switch (section) {
                case PRE_NURSERY, NURSERY -> List.of(
                        scale(section, "A", 80, 100, "Excellent", 1),
                        scale(section, "B", 70, 79, "Very Good", 2),
                        scale(section, "C", 60, 69, "Good", 3),
                        scale(section, "D", 50, 59, "Fair", 4),
                        scale(section, "E", 0, 49, "Needs Improvement", 5)
                );
                case PRIMARY -> List.of(
                        scale(section, "A", 70, 100, "Excellent", 1),
                        scale(section, "B", 60, 69, "Very Good", 2),
                        scale(section, "C", 50, 59, "Good", 3),
                        scale(section, "D", 40, 49, "Fair", 4),
                        scale(section, "F", 0, 39, "Fail", 5)
                );
                case JUNIOR_SECONDARY, SENIOR_SECONDARY -> List.of(
                        scale(section, "A1", 75, 100, "Excellent", 1),
                        scale(section, "B2", 70, 74, "Very Good", 2),
                        scale(section, "B3", 65, 69, "Good", 3),
                        scale(section, "C4", 60, 64, "Credit", 4),
                        scale(section, "C5", 55, 59, "Credit", 5),
                        scale(section, "C6", 50, 54, "Credit", 6),
                        scale(section, "D7", 45, 49, "Pass", 7),
                        scale(section, "E8", 40, 44, "Pass", 8),
                        scale(section, "F9", 0, 39, "Fail", 9)
                );
            };
            gradingScaleRepository.saveAll(scales);
        }
    }

    private GradingScale scale(SchoolSection section, String grade, int min, int max, String remark, int order) {
        GradingScale s = new GradingScale();
        s.setSchoolSection(section);
        s.setGrade(grade);
        s.setMinScore(min);
        s.setMaxScore(max);
        s.setRemark(remark);
        s.setOrderIndex(order);
        return s;
    }
}
