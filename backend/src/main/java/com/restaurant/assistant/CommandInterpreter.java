package com.restaurant.assistant;

public interface CommandInterpreter {
    AssistantCommand interpret(String message);
}
