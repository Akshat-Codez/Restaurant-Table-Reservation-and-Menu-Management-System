package com.restaurant.assistant;

public record AssistantReply(String status, String message, String confirmationToken) {
    public AssistantReply(String status, String message) { this(status, message, null); }
}
