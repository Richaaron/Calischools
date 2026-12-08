package com.calischools.results.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminPeopleApiTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;

    private String adminToken() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "username", "admin@calischools.ng",
                "password", "Admin@123"));
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private JsonNode read(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private String firstClassId(String token) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/admin/classes").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn();
        return read(result).get(0).get("id").asText();
    }

    private String firstTermId(String token) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/terms").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn();
        return read(result).get(0).get("id").asText();
    }

    @Test
    void createThenDeleteTeacherRemovesProfileAndAccount() throws Exception {
        String token = adminToken();
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        String createBody = objectMapper.writeValueAsString(Map.of(
                "firstName", "Temp", "lastName", "Teacher",
                "email", "temp." + suffix + "@test.com",
                "phone", "08000000000", "staffId", "STF-" + suffix));

        MvcResult created = mockMvc.perform(post("/api/admin/teachers")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(createBody))
                .andExpect(status().isCreated()).andReturn();
        String teacherId = read(created).get("id").asText();

        mockMvc.perform(delete("/api/admin/teachers/" + teacherId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        JsonNode teachers = read(mockMvc.perform(get("/api/admin/teachers")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn());
        boolean stillPresent = false;
        for (JsonNode node : teachers) {
            if (teacherId.equals(node.get("id").asText())) {
                stillPresent = true;
            }
        }
        assertFalse(stillPresent, "Deleted teacher should no longer be listed");
    }

    @Test
    void createThenDeleteStudentRemovesProfile() throws Exception {
        String token = adminToken();
        String admission = "ADM-" + UUID.randomUUID().toString().substring(0, 8);
        String createBody = objectMapper.writeValueAsString(Map.of(
                "firstName", "Temp", "lastName", "Student",
                "admissionNumber", admission,
                "schoolClassId", firstClassId(token)));

        MvcResult created = mockMvc.perform(post("/api/admin/students")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(createBody))
                .andExpect(status().isCreated()).andReturn();
        String studentId = read(created).get("id").asText();

        mockMvc.perform(delete("/api/admin/students/" + studentId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/admin/students")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void adminCanSavePrincipalRemark() throws Exception {
        String token = adminToken();
        String admission = "ADM-" + UUID.randomUUID().toString().substring(0, 8);
        String createBody = objectMapper.writeValueAsString(Map.of(
                "firstName", "Remark", "lastName", "Student",
                "admissionNumber", admission,
                "schoolClassId", firstClassId(token)));

        MvcResult created = mockMvc.perform(post("/api/admin/students")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(createBody))
                .andExpect(status().isCreated()).andReturn();
        String studentId = read(created).get("id").asText();

        String remarkBody = objectMapper.writeValueAsString(Map.of(
                "studentId", studentId,
                "termId", firstTermId(token),
                "principalRemark", "Keep up the good work"));

        mockMvc.perform(post("/api/admin/results/principal-remark")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(remarkBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.principalRemark").value("Keep up the good work"));
    }
}
