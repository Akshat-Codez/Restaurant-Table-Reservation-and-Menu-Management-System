package com.restaurant;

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

import java.time.LocalDate;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class RestaurantWorkflowTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void menuCategoryProtectedDeleteReturns409() throws Exception {
        mockMvc.perform(delete("/api/menu-categories/1"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("menu items")));
    }

    @Test
    void menuItemIncludesCategoryName() throws Exception {
        mockMvc.perform(get("/api/menu-items/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categoryName").value("Chinese Starters"));
    }

    @Test
    void diningTableDuplicateOnCreateReturns409() throws Exception {
        String body = """
                {
                  "tableNumber": "T1",
                  "seatingCapacity": 4,
                  "sectionName": "Main Hall",
                  "tableStatus": "AVAILABLE"
                }
                """;
        mockMvc.perform(post("/api/dining-tables")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
    }

    @Test
    void reservationLifecycleOverlapCapacityAndStatusTransitions() throws Exception {
        String tomorrow = LocalDate.now().plusDays(1).toString();

        // 1. Capacity exceeded (T1 has capacity 2)
        String overCapacity = """
                {
                  "customerId": 1,
                  "tableId": 1,
                  "reservationDate": "%s",
                  "startTime": "18:00",
                  "endTime": "20:00",
                  "guestCount": 5,
                  "specialRequest": "Window"
                }
                """.formatted(tomorrow);
        mockMvc.perform(post("/api/reservations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(overCapacity))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("seating capacity")));

        // 2. Valid reservation creation
        String validRes = """
                {
                  "customerId": 1,
                  "tableId": 1,
                  "reservationDate": "%s",
                  "startTime": "18:00",
                  "endTime": "20:00",
                  "guestCount": 2,
                  "specialRequest": "Anniversary"
                }
                """.formatted(tomorrow);
        MvcResult created = mockMvc.perform(post("/api/reservations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validRes))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.customerName").value("Ayesha Sharma"))
                .andExpect(jsonPath("$.tableNumber").value("T1"))
                .andExpect(jsonPath("$.status").value("BOOKED"))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(created.getResponse().getContentAsString());
        int reservationId = createdNode.get("reservationId").asInt();

        // 3. Overlapping reservation on same table/date returns 409
        String overlappingRes = """
                {
                  "customerId": 2,
                  "tableId": 1,
                  "reservationDate": "%s",
                  "startTime": "19:00",
                  "endTime": "21:00",
                  "guestCount": 2
                }
                """.formatted(tomorrow);
        mockMvc.perform(post("/api/reservations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(overlappingRes))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already booked")));

        // 4. Blank status returns 400 (not 500)
        mockMvc.perform(put("/api/reservations/" + reservationId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"\"}"))
                .andExpect(status().isBadRequest());

        // 5. Check-in -> Completed transition
        mockMvc.perform(put("/api/reservations/" + reservationId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"CHECKED_IN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CHECKED_IN"));

        mockMvc.perform(put("/api/reservations/" + reservationId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"COMPLETED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // 6. Protected delete on reservation returns 409
        mockMvc.perform(delete("/api/reservations/" + reservationId))
                .andExpect(status().isConflict());
    }
}
