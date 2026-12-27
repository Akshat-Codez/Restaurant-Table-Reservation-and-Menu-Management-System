package com.restaurant.assistant;

public record AssistantCommand(Action action, String itemName, com.fasterxml.jackson.databind.JsonNode data) {
    public AssistantCommand(Action action, String itemName) { this(action, itemName, null); }
    public enum Action {
        TABLES_ALL, TABLES_AVAILABLE, COUNT_OCCUPIED, MENU_AVAILABLE,
        ITEM_PRICE, RESERVATIONS_TODAY, CREATE_CUSTOMER, CREATE_RESERVATION,
        SET_TABLE_STATUS, CREATE_MENU_ITEM, UPDATE_CUSTOMER, UPDATE_RESERVATION,
        UPDATE_MENU_ITEM, UPDATE_TABLE, CANCEL_RESERVATION, DELETE_CUSTOMER,
        DELETE_MENU_ITEM, DELETE_TABLE, CREATE_CATEGORY, UPDATE_CATEGORY, DELETE_CATEGORY,
        CREATE_ORDER, BILL_ORDER, CANCEL_ORDER, RECORD_PAYMENT, SALES_SUMMARY, PRINT_BILL, SEARCH, UNSUPPORTED, CLARIFY
    }
}
