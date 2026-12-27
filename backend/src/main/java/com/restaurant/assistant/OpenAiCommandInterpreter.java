package com.restaurant.assistant;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@ConditionalOnProperty(name = "assistant.provider", havingValue = "openai", matchIfMissing = true)
public class OpenAiCommandInterpreter implements CommandInterpreter {
    private final ObjectMapper json;
    private final String apiKey;
    private final String model;
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10)).build();

    public OpenAiCommandInterpreter(ObjectMapper json,
            @Value("${OPENAI_API_KEY:}") String apiKey,
            @Value("${OPENAI_MODEL:gpt-4o-mini}") String model) {
        this.json = json;
        this.apiKey = apiKey;
        this.model = model;
    }

    @Override
    public AssistantCommand interpret(String message) {
        if (apiKey.isBlank()) {
            throw new IllegalStateException("Assistant provider is not configured.");
        }
        try {
            Map<String, Object> schema = Map.of(
                    "type", "object",
                    "properties", Map.of(
                            "action", Map.of("type", "string", "enum",
                                    List.of("TABLES_ALL", "TABLES_AVAILABLE", "COUNT_OCCUPIED",
                                            "MENU_AVAILABLE", "ITEM_PRICE", "RESERVATIONS_TODAY",
                                            "UNSUPPORTED", "CLARIFY")),
                            "itemName", Map.of("type", List.of("string", "null"))),
                    "required", List.of("action", "itemName"),
                    "additionalProperties", false);
            Map<String, Object> format = Map.of("type", "json_schema", "name", "restaurant_query",
                    "strict", true, "schema", schema);
            String instructions = """
                    Classify a restaurant staff question. Return only the requested structured result.
                    TABLES_ALL lists all tables. TABLES_AVAILABLE lists available tables.
                    COUNT_OCCUPIED counts tables whose status is OCCUPIED.
                    MENU_AVAILABLE lists available dishes. ITEM_PRICE looks up one dish by name.
                    RESERVATIONS_TODAY lists today's reservations.
                    Use UNSUPPORTED for any request to change data, orders, bills, or other unsupported work.
                    Use CLARIFY for ambiguous or incomplete questions. Set itemName only for ITEM_PRICE.
                    """;
            String body = json.writeValueAsString(Map.of(
                    "model", model, "instructions", instructions, "input", message,
                    "text", Map.of("format", format)));
            HttpRequest request = HttpRequest.newBuilder(URI.create("https://api.openai.com/v1/responses"))
                    .timeout(Duration.ofSeconds(30))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) {
                throw new IllegalStateException("Assistant provider request failed.");
            }
            JsonNode root = json.readTree(response.body());
            if (!"completed".equals(root.path("status").asText())) {
                throw new IllegalStateException("Assistant provider response was incomplete.");
            }
            for (JsonNode output : root.path("output")) {
                if (!"message".equals(output.path("type").asText())) continue;
                for (JsonNode content : output.path("content")) {
                    if ("output_text".equals(content.path("type").asText())) {
                        return json.readValue(content.path("text").asText(), AssistantCommand.class);
                    }
                }
            }
            throw new IllegalStateException("Assistant provider returned no command.");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Assistant provider request was interrupted.", e);
        } catch (Exception e) {
            throw new IllegalStateException("Assistant provider is unavailable.", e);
        }
    }
}
