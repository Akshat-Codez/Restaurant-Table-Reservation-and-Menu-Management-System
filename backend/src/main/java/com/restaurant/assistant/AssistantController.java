package com.restaurant.assistant;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assistant")
public class AssistantController {
    private final RestaurantAssistantService assistant;

    public AssistantController(RestaurantAssistantService assistant) {
        this.assistant = assistant;
    }

    public record MessageRequest(String message) {
    }

    @PostMapping("/message")
    public AssistantReply message(@RequestBody MessageRequest request) {
        return assistant.answer(request.message());
    }
}
