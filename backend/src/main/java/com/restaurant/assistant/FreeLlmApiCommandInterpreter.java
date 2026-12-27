package com.restaurant.assistant;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@ConditionalOnProperty(name = "assistant.provider", havingValue = "freellmapi")
public class FreeLlmApiCommandInterpreter implements CommandInterpreter {
    private final ObjectMapper json;
    private final String apiKey;
    private final String baseUrl;
    private final String model;
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10)).build();

    public FreeLlmApiCommandInterpreter(ObjectMapper json,
            @Value("${FREELLMAPI_API_KEY:}") String apiKey,
            @Value("${FREELLMAPI_BASE_URL:http://localhost:3001/v1}") String baseUrl,
            @Value("${FREELLMAPI_MODEL:auto}") String model) {
        this.json = json;
        this.apiKey = apiKey;
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.model = model;
    }

    @Override
    public AssistantCommand interpret(String message) {
        if (apiKey.isBlank()) throw new IllegalStateException("FreeLLMAPI is not configured.");
        String instructions = """
                Interpret a restaurant staff request. Return JSON only with action, itemName and data.
                action must be one of TABLES_ALL, TABLES_AVAILABLE, COUNT_OCCUPIED, MENU_AVAILABLE,
                ITEM_PRICE, RESERVATIONS_TODAY, UNSUPPORTED, CLARIFY.
                TABLES_ALL lists all tables, including total number of tables. TABLES_AVAILABLE lists
                available tables. COUNT_OCCUPIED counts occupied tables. MENU_AVAILABLE lists available dishes.
                ITEM_PRICE looks up one dish by name. RESERVATIONS_TODAY lists today's reservations.
                Additional actions are CREATE_CUSTOMER, CREATE_RESERVATION, SET_TABLE_STATUS, CREATE_MENU_ITEM.
                Also support UPDATE_CUSTOMER, UPDATE_RESERVATION, UPDATE_MENU_ITEM, UPDATE_TABLE,
                CANCEL_RESERVATION, DELETE_CUSTOMER, DELETE_MENU_ITEM, DELETE_TABLE, CREATE_CATEGORY,
                UPDATE_CATEGORY, DELETE_CATEGORY and SEARCH. Category data uses categoryName, description,
                active and categoryId as appropriate. SEARCH also supports resource categories.
                Also use CREATE_ORDER with tableId and lines, an array of objects with menuItemId and
                quantity. Use BILL_ORDER or CANCEL_ORDER with orderId. SEARCH supports resource orders.
                BILL_ORDER optionally accepts taxPercent and discountPercent, from 0 to 100.
                Use RECORD_PAYMENT with orderId only when staff explicitly say payment was already received.
                It records payment status without charging anyone.
                Use SALES_SUMMARY with optional date (YYYY-MM-DD, default today) for daily revenue reports.
                Use PRINT_BILL with orderId to show a printable itemized bill.
                Never invent IDs or quantities. Billing records a bill, it does not collect payment.
                Updates and deletes use the relevant customerId, reservationId, menuItemId or tableId.
                Updates include only changed fields. Cancellation uses reservationId. SEARCH uses query
                and resource (customers, reservations, menu, tables). Never interpret a question as a change.
                data is an object containing only explicitly supplied fields. For customers use customerName,
                phone, email, notes. For reservations use customerId, tableId, reservationDate (YYYY-MM-DD),
                startTime and endTime (HH:mm), guestCount. For table status use tableNumber (e.g. T1) and
                tableStatus (AVAILABLE, OCCUPIED or MAINTENANCE). For dishes use itemCode, itemName,
                categoryId, price, dietaryLabel, availabilityStatus (AVAILABLE or UNAVAILABLE).
                Never invent IDs, dates, times, prices or other missing details. Return the intended action
                with partial data if details are missing. Use UNSUPPORTED for other work
                without a matching action. Use CLARIFY for ambiguous questions. itemName is the dish name
                for ITEM_PRICE, otherwise an empty string. data may be empty for read-only actions.
                """;
        try {
            String body = json.writeValueAsString(Map.of("model", model, "stream", false,
                    "messages", List.of(Map.of("role", "system", "content", instructions),
                            Map.of("role", "user", "content", message))));
            var request = HttpRequest.newBuilder(URI.create(baseUrl + "/chat/completions"))
                    .timeout(Duration.ofSeconds(60)).header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) {
                throw new IllegalStateException("FreeLLMAPI returned HTTP " + response.statusCode());
            }
            String content = json.readTree(response.body()).path("choices").path(0)
                    .path("message").path("content").asText().trim();
            if (content.startsWith("```")) {
                int firstLine = content.indexOf('\n');
                int end = content.lastIndexOf("```");
                if (firstLine < 0 || end <= firstLine) throw new IllegalStateException("Invalid response.");
                content = content.substring(firstLine + 1, end).trim();
            }
            return json.readValue(content, AssistantCommand.class);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("FreeLLMAPI request interrupted.", e);
        } catch (Exception e) {
            throw new IllegalStateException("FreeLLMAPI is unavailable or returned an invalid response.", e);
        }
    }
}
