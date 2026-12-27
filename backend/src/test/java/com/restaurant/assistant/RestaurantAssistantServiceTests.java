package com.restaurant.assistant;

import com.restaurant.dto.DiningTableDTO;
import com.restaurant.dto.MenuItemDTO;
import com.restaurant.dto.ReservationDTO;
import com.restaurant.service.DiningTableService;
import com.restaurant.service.MenuItemService;
import com.restaurant.service.ReservationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static com.restaurant.assistant.AssistantCommand.Action.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class RestaurantAssistantServiceTests {
    private final CommandInterpreter interpreter = mock(CommandInterpreter.class);
    private final DiningTableService tables = mock(DiningTableService.class);
    private final MenuItemService menu = mock(MenuItemService.class);
    private final ReservationService reservations = mock(ReservationService.class);
    private RestaurantAssistantService service;

    @BeforeEach
    void setUp() {
        service = new RestaurantAssistantService(interpreter, tables, menu, reservations);
    }

    @Test
    void listsAllAndAvailableTables() {
        DiningTableDTO table = new DiningTableDTO();
        table.setTableNumber("T1");
        table.setTableStatus("AVAILABLE");
        table.setSeatingCapacity(4);
        when(tables.findAll()).thenReturn(List.of(table));
        when(interpreter.interpret("tables")).thenReturn(new AssistantCommand(TABLES_ALL, null));
        when(interpreter.interpret("available")).thenReturn(new AssistantCommand(TABLES_AVAILABLE, null));
        assertTrue(service.answer("tables").message().contains("T1"));
        assertTrue(service.answer("available").message().contains("T1"));
    }

    @Test
    void countsOccupiedTables() {
        when(interpreter.interpret("occupied")).thenReturn(new AssistantCommand(COUNT_OCCUPIED, null));
        when(tables.findByStatus("OCCUPIED")).thenReturn(List.of(new DiningTableDTO()));
        assertEquals("Occupied tables: 1", service.answer("occupied").message());
    }

    @Test
    void listsAvailableMenuAndLooksUpPrice() {
        MenuItemDTO item = new MenuItemDTO();
        item.setItemName("Dosa");
        item.setPrice(new BigDecimal("120.00"));
        when(interpreter.interpret("menu")).thenReturn(new AssistantCommand(MENU_AVAILABLE, null));
        when(interpreter.interpret("price")).thenReturn(new AssistantCommand(ITEM_PRICE, "dosa"));
        when(menu.findByAvailabilityStatus("AVAILABLE")).thenReturn(List.of(item));
        when(menu.findAll()).thenReturn(List.of(item));
        assertTrue(service.answer("menu").message().contains("Dosa"));
        assertEquals("Dosa costs 120.00.", service.answer("price").message());
    }

    @Test
    void asksForUnmatchedDish() {
        when(interpreter.interpret("price")).thenReturn(new AssistantCommand(ITEM_PRICE, "Unknown"));
        when(menu.findAll()).thenReturn(List.of());
        assertEquals("NEEDS_INPUT", service.answer("price").status());
    }

    @Test
    void listsTodaysReservations() {
        ReservationDTO reservation = new ReservationDTO();
        reservation.setTableNumber("T2");
        reservation.setStartTime(LocalTime.of(18, 0));
        reservation.setEndTime(LocalTime.of(19, 0));
        reservation.setStatus("BOOKED");
        when(interpreter.interpret("today")).thenReturn(new AssistantCommand(RESERVATIONS_TODAY, null));
        when(reservations.findByDate(LocalDate.now())).thenReturn(List.of(reservation));
        assertTrue(service.answer("today").message().contains("T2"));
    }

    @Test
    void handlesUnsupportedAndIncompleteQuestions() {
        when(interpreter.interpret("change")).thenReturn(new AssistantCommand(UNSUPPORTED, null));
        when(interpreter.interpret("what")).thenReturn(new AssistantCommand(CLARIFY, null));
        assertEquals("UNAVAILABLE", service.answer("change").status());
        assertEquals("NEEDS_INPUT", service.answer("what").status());
        assertEquals("NEEDS_INPUT", service.answer("").status());
        assertEquals("NEEDS_INPUT", service.answer(null).status());
    }

    @Test
    void reportsProviderFailure() {
        when(interpreter.interpret("tables")).thenThrow(new IllegalStateException());
        assertEquals("UNAVAILABLE", service.answer("tables").status());
    }
}
