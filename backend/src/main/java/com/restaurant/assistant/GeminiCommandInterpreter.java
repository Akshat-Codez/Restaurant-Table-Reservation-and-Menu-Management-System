package com.restaurant.assistant;

import com.fasterxml.jackson.databind.JsonNode;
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
@ConditionalOnProperty(name = "assistant.provider", havingValue = "gemini")
public class GeminiCommandInterpreter implements CommandInterpreter {
    private final ObjectMapper json;
    private final String apiKey;
    private final String model;
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10)).build();

    public GeminiCommandInterpreter(ObjectMapper json,
            @Value("${GEMINI_API_KEY:}") String apiKey,
            @Value("${GEMINI_MODEL:gemini-2.5-flash}") String model) {
        this.json = json;
        this.apiKey = apiKey;
        this.model = model;
    }

    @Override
    public AssistantCommand interpret(String message) {
        if (apiKey.isBlank() || !model.matches("[a-zA-Z0-9._-]+")) {
            throw new IllegalStateException("Gemini is not configured.");
        }
        try {
            var schema = Map.of("type", "OBJECT", "properties", Map.of(
                    "action", Map.of("type", "STRING", "enum", List.of("TABLES_ALL", "TABLES_AVAILABLE",
                            "COUNT_OCCUPIED", "MENU_AVAILABLE", "ITEM_PRICE", "RESERVATIONS_TODAY",
                            "UNSUPPORTED", "CLARIFY")),
                    "itemName", Map.of("type", "STRING")), "required", List.of("action", "itemName"));
            String instructions = """
                    Classify the restaurant staff question. TABLES_ALL lists all tables.
                    TABLES_AVAILABLE lists available tables. COUNT_OCCUPIED counts occupied tables.
                    MENU_AVAILABLE lists available dishes. ITEM_PRICE looks up one dish by name.
                    RESERVATIONS_TODAY lists today's reservations. Use UNSUPPORTED for changes,
                    orders, bills or other unsupported work. Use CLARIFY for ambiguous questions.
                    Set itemName to an empty string unless the action is ITEM_PRICE.
                    """;
            String body = json.writeValueAsString(Map.of(
                    "systemInstruction", Map.of("parts", List.of(Map.of("text", instructions))),
                    "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", message)))),
                    "generationConfig", Map.of("responseMimeType", "application/json", "responseSchema", schema)));
            var request = HttpRequest.newBuilder(URI.create("https://generativelanguage.googleapis.com/v1beta/models/"
                            + model + ":generateContent"))
                    .timeout(Duration.ofSeconds(30)).header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) {
                throw new IllegalStateException("Gemini returned an unsuccessful status.");
            }
            JsonNode parts = json.readTree(response.body()).path("candidates").path(0).path("content").path("parts");
            for (JsonNode part : parts) {
                if (part.has("text") && !part.path("thought").asBoolean(false)) {
                    return json.readValue(part.path("text").asText(), AssistantCommand.class);
                }
            }
            throw new IllegalStateException("Gemini returned no command.");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Gemini request interrupted.", e);
        } catch (Exception e) {
            throw new IllegalStateException("Gemini is unavailable.", e);
        }
    }
}
