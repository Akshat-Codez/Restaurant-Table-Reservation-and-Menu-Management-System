package com.restaurant.assistant;

import com.restaurant.dto.MenuItemDTO;
import com.restaurant.dto.CustomerDTO;
import com.restaurant.dto.ReservationDTO;
import com.restaurant.service.CustomerService;
import com.restaurant.service.MenuCategoryService;
import com.restaurant.service.RestaurantOrderService;
import com.restaurant.dto.MenuCategoryDTO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.restaurant.service.DiningTableService;
import com.restaurant.service.MenuItemService;
import com.restaurant.service.ReservationService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class RestaurantAssistantService {
    private final CommandInterpreter interpreter;
    private final DiningTableService tables;
    private final MenuItemService menu;
    private final ReservationService reservations;
    private final CustomerService customers;
    private final MenuCategoryService categories;
    private final RestaurantOrderService orders;
    private final ObjectMapper mapper;
    private record Pending(AssistantCommand command, long expires) {}
    private final java.util.concurrent.ConcurrentMap<String, Pending> pending = new java.util.concurrent.ConcurrentHashMap<>();

    @org.springframework.beans.factory.annotation.Autowired
    public RestaurantAssistantService(CommandInterpreter interpreter, DiningTableService tables,
            MenuItemService menu, ReservationService reservations, CustomerService customers, MenuCategoryService categories, RestaurantOrderService orders, ObjectMapper mapper) {
        this.interpreter = interpreter;
        this.tables = tables;
        this.menu = menu;
        this.reservations = reservations;
        this.customers = customers;
        this.categories = categories;
        this.orders = orders;
        this.mapper = mapper;
    }

    public RestaurantAssistantService(CommandInterpreter interpreter, DiningTableService tables,
                                      MenuItemService menu, ReservationService reservations) {
        this(interpreter, tables, menu, reservations, null, null, null, new ObjectMapper().findAndRegisterModules());
    }

    public AssistantReply answer(String message) {
        if (message == null || message.isBlank() || message.length() > 1000) {
            return new AssistantReply("NEEDS_INPUT", "Enter a question of up to 1,000 characters.");
        }
        if (message.startsWith("CONFIRM ")) {
            Pending proposal = pending.remove(message.substring(8).trim());
            if (proposal == null || proposal.expires() < System.currentTimeMillis()) {
                return new AssistantReply("NEEDS_INPUT", "This confirmation expired. Please request the change again.");
            }
            return execute(proposal.command());
        }
        String normalized = message.trim().toLowerCase(Locale.ROOT).replaceAll("[!?.]+$", "").trim();
        if (normalized.matches("hi|hello|hey|good morning|good afternoon|good evening")) {
            long today = reservations.findByDate(LocalDate.now()).stream()
                    .filter(r -> !"CANCELLED".equals(r.getStatus())).count();
            return new AssistantReply("SUCCESS", "Hello! Today's active reservations: " + today);
        }
        if (normalized.matches("(total|count|number of|total number of|how many) (menu items|dishes)( are there)?|menu item total|menu items total")) {
            return new AssistantReply("SUCCESS", "Total menu items: " + menu.findAll().size());
        }
        AssistantCommand command;
        try {
            command = interpreter.interpret(message.trim());
        } catch (IllegalStateException e) {
            return new AssistantReply("UNAVAILABLE", "The AI provider is unavailable or has not been configured.");
        }
        if (command == null || command.action() == null) {
            return new AssistantReply("NEEDS_INPUT", "Please rephrase your question.");
        }
        return switch (command.action()) {
            case TABLES_ALL -> tableList(null);
            case TABLES_AVAILABLE -> tableList("AVAILABLE");
            case COUNT_OCCUPIED -> new AssistantReply("SUCCESS", "Occupied tables: "
                    + tables.findByStatus("OCCUPIED").size());
            case MENU_AVAILABLE -> {
                List<MenuItemDTO> items = menu.findByAvailabilityStatus("AVAILABLE");
                String list = items.stream().map(i -> i.getItemName() + " — " + i.getPrice())
                        .collect(Collectors.joining("\n"));
                yield new AssistantReply("SUCCESS", list.isEmpty() ? "No dishes are currently available." : list);
            }
            case ITEM_PRICE -> itemPrice(command.itemName());
            case RESERVATIONS_TODAY -> {
                var list = reservations.findByDate(LocalDate.now()).stream()
                        .map(r -> "Table " + r.getTableNumber() + " · " + r.getStartTime()
                                + "–" + r.getEndTime() + " · " + r.getStatus())
                        .collect(Collectors.joining("\n"));
                yield new AssistantReply("SUCCESS", list.isEmpty() ? "No reservations today." : list);
            }
            case CREATE_CUSTOMER, CREATE_RESERVATION, SET_TABLE_STATUS, CREATE_MENU_ITEM, CREATE_CATEGORY -> execute(command);
            case UPDATE_CUSTOMER, UPDATE_RESERVATION, UPDATE_MENU_ITEM, UPDATE_TABLE,
                    CANCEL_RESERVATION, DELETE_CUSTOMER, DELETE_MENU_ITEM, DELETE_TABLE, UPDATE_CATEGORY, DELETE_CATEGORY,
                    CREATE_ORDER, BILL_ORDER, CANCEL_ORDER, RECORD_PAYMENT -> propose(command, message);
            case SEARCH -> search(command.data());
            case SALES_SUMMARY -> sales(command.data());
            case PRINT_BILL -> printableBill(command.data());
            case UNSUPPORTED -> new AssistantReply("UNAVAILABLE",
                    "This assistant currently answers questions only. Use the existing pages to make changes. Orders and bills are not available here.");
            case CLARIFY -> new AssistantReply("NEEDS_INPUT",
                    "Please ask about a table status, an available dish, a dish price or today's reservations.");
        };
    }

    private AssistantReply sales(JsonNode data) {
        try {
            var date = data == null || data.path("date").asText().isBlank() ? LocalDate.now()
                    : LocalDate.parse(data.path("date").asText());
            var s = orders.sales(date);
            return new AssistantReply("SUCCESS", "Sales " + date + "\nPaid orders: " + s.paidOrders()
                    + "\nSubtotal: " + s.subtotal() + "\nDiscounts: " + s.discounts()
                    + "\nTax: " + s.tax() + "\nRevenue: " + s.revenue());
        } catch (java.time.format.DateTimeParseException e) {
            return new AssistantReply("NEEDS_INPUT", "Please provide a date as YYYY-MM-DD.");
        }
    }

    private AssistantReply printableBill(JsonNode data) {
        if (data == null || !data.path("orderId").canConvertToInt() || data.path("orderId").asInt() <= 0)
            return new AssistantReply("NEEDS_INPUT", "Please provide the order ID.");
        try {
            var bill = orders.billDetails(data.path("orderId").asInt());
            String lines = bill.lines().stream().map(l -> l.quantity() + " x " + l.name() + " @ "
                    + l.unitPrice() + " = " + l.amount()).collect(Collectors.joining("\n"));
            return new AssistantReply("BILL_READY", "Restaurant bill #" + bill.id() + "\nTable: " + bill.tableId()
                    + "\n" + lines + "\nDiscount: " + bill.discountAmount() + "\nTax: " + bill.taxAmount()
                    + "\nTotal: " + bill.total() + "\nStatus: " + bill.status());
        } catch (com.restaurant.exception.BusinessRuleException | com.restaurant.exception.ResourceNotFoundException e) {
            return new AssistantReply("NEEDS_INPUT", e.getMessage());
        }
    }

    private AssistantReply propose(AssistantCommand command, String originalMessage) {
        JsonNode raw = command.data();
        if (raw == null || !raw.isObject()) {
            return new AssistantReply("NEEDS_INPUT", "Please provide details for this action.");
        }
        com.fasterxml.jackson.databind.node.ObjectNode data = ((com.fasterxml.jackson.databind.node.ObjectNode) raw).deepCopy();
        String key = switch (command.action()) {
            case UPDATE_CUSTOMER, DELETE_CUSTOMER -> "customerId";
            case UPDATE_RESERVATION, CANCEL_RESERVATION -> "reservationId";
            case UPDATE_MENU_ITEM, DELETE_MENU_ITEM -> "menuItemId";
            case UPDATE_CATEGORY, DELETE_CATEGORY -> "categoryId";
            case CREATE_ORDER -> "tableId";
            case BILL_ORDER, CANCEL_ORDER, RECORD_PAYMENT -> "orderId";
            default -> "tableId";
        };
        if (!data.path(key).canConvertToInt() || data.path(key).asInt() <= 0) {
            AssistantReply resolved = resolveIdByName(command.action(), command.itemName(), data, key, originalMessage);
            if (resolved != null) return resolved;
        }
        if (!data.path(key).canConvertToInt() || data.path(key).asInt() <= 0) {
            return new AssistantReply("NEEDS_INPUT", "Please provide " + key + ".");
        }
        if (command.action().name().startsWith("UPDATE_") && data.size() < 2) {
            return new AssistantReply("NEEDS_INPUT", "Which fields should change?");
        }
        if (command.action() == AssistantCommand.Action.CREATE_ORDER && !data.path("lines").isArray())
            return new AssistantReply("NEEDS_INPUT", "Provide menu item IDs and quantities for the order.");
        long now = System.currentTimeMillis();
        pending.entrySet().removeIf(entry -> entry.getValue().expires() < now);
        if (pending.size() >= 1000) return new AssistantReply("UNAVAILABLE", "Too many pending changes. Try again later.");
        String token = java.util.UUID.randomUUID().toString();
        AssistantCommand resolvedCommand = new AssistantCommand(command.action(), command.itemName(), data);
        pending.put(token, new Pending(resolvedCommand, now + 300_000));
        String preview = formatPreview(command.action(), data);
        return new AssistantReply("CONFIRMATION", preview + "?", token);
    }

    private AssistantReply resolveIdByName(AssistantCommand.Action action, String fallbackName,
                                           com.fasterxml.jackson.databind.node.ObjectNode data, String idKey,
                                           String originalMessage) {
        return switch (action) {
            case UPDATE_MENU_ITEM, DELETE_MENU_ITEM -> {
                String query = textOr(data, "itemName", fallbackName);
                if (query.isBlank()) query = textOr(data, "name", extractQueryFromMessage(originalMessage));
                if (query.isBlank()) yield null;
                var matches = findMatches(menu.findAll(), query, MenuItemDTO::getItemName);
                if (matches.isEmpty()) yield new AssistantReply("NEEDS_INPUT", "No menu item matched '" + query + "'.");
                if (matches.size() > 1) {
                    yield new AssistantReply("NEEDS_INPUT", "Multiple menu items matched '" + query + "':\n"
                            + matches.stream().map(m -> m.getMenuItemId() + " · " + m.getItemName()).collect(Collectors.joining("\n"))
                            + "\nPlease specify the menuItemId.");
                }
                data.put(idKey, matches.get(0).getMenuItemId());
                data.remove("itemName");
                data.remove("name");
                yield null;
            }
            case UPDATE_CUSTOMER, DELETE_CUSTOMER -> {
                String query = textOr(data, "customerName", fallbackName);
                if (query.isBlank()) yield null;
                var matches = findMatches(customers.findAll(), query, CustomerDTO::getCustomerName);
                if (matches.isEmpty()) yield new AssistantReply("NEEDS_INPUT", "No customer matched '" + query + "'.");
                if (matches.size() > 1) {
                    yield new AssistantReply("NEEDS_INPUT", "Multiple customers matched '" + query + "':\n"
                            + matches.stream().map(c -> c.getCustomerId() + " · " + c.getCustomerName()).collect(Collectors.joining("\n"))
                            + "\nPlease specify the customerId.");
                }
                data.put(idKey, matches.get(0).getCustomerId());
                data.remove("customerName");
                yield null;
            }
            case UPDATE_TABLE, DELETE_TABLE -> {
                String query = textOr(data, "tableNumber", fallbackName);
                if (query.isBlank()) yield null;
                var matches = tables.findAll().stream()
                        .filter(t -> t.getTableNumber().equalsIgnoreCase(query.trim())).toList();
                if (matches.isEmpty()) yield new AssistantReply("NEEDS_INPUT", "No table matched '" + query + "'.");
                data.put(idKey, matches.get(0).getTableId());
                yield null;
            }
            case UPDATE_CATEGORY, DELETE_CATEGORY -> {
                String query = textOr(data, "categoryName", fallbackName);
                if (query.isBlank()) yield null;
                var matches = findMatches(categories.findAll(), query, MenuCategoryDTO::getCategoryName);
                if (matches.isEmpty()) yield new AssistantReply("NEEDS_INPUT", "No category matched '" + query + "'.");
                if (matches.size() > 1) {
                    yield new AssistantReply("NEEDS_INPUT", "Multiple categories matched '" + query + "':\n"
                            + matches.stream().map(c -> c.getCategoryId() + " · " + c.getCategoryName()).collect(Collectors.joining("\n"))
                            + "\nPlease specify the categoryId.");
                }
                data.put(idKey, matches.get(0).getCategoryId());
                data.remove("categoryName");
                yield null;
            }
            default -> null;
        };
    }

    private String formatPreview(AssistantCommand.Action action, com.fasterxml.jackson.databind.node.ObjectNode data) {
        String label = action.name().toLowerCase(Locale.ROOT).replace('_', ' ');
        var parts = new java.util.ArrayList<String>();
        data.fields().forEachRemaining(e -> parts.add(e.getKey() + ": " + e.getValue().asText()));
        String preview = "Confirm " + label + " (" + String.join(", ", parts) + ")";
        if (action == AssistantCommand.Action.BILL_ORDER) {
            preview += " [tax %: " + data.path("taxPercent").asText("0") + ", discount %: " + data.path("discountPercent").asText("0") + "]";
        }
        return preview;
    }

    private String extractQueryFromMessage(String message) {
        if (message == null) return "";
        return normalize(message)
                .replaceAll("\\b(update|change|set|edit|modify|delete|remove|price|cost|availability|status|name|to|for|of|the|a|an|menu|item|dish|please)\\b", " ")
                .replaceAll("\\b\\d+\\b", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private String textOr(JsonNode data, String field, String fallback) {
        String val = data.path(field).asText("").trim();
        if (!val.isBlank()) return val;
        return fallback == null ? "" : fallback.trim();
    }

    private <T> List<T> findMatches(List<T> items, String query, java.util.function.Function<T, String> nameFn) {
        String normQuery = normalize(query);
        var exact = items.stream().filter(i -> normalize(nameFn.apply(i)).equals(normQuery)).toList();
        if (!exact.isEmpty()) return exact;
        var contains = items.stream().filter(i -> normalize(nameFn.apply(i)).contains(normQuery)).toList();
        if (!contains.isEmpty()) return contains;
        String[] qTokens = normQuery.split(" ");
        return items.stream().filter(i -> {
            String[] tTokens = normalize(nameFn.apply(i)).split(" ");
            for (String qt : qTokens) {
                if (qt.length() < 3) continue;
                boolean matched = java.util.Arrays.stream(tTokens).anyMatch(tt -> editDistance(qt, tt) <= 2);
                if (!matched) return false;
            }
            return qTokens.length > 0;
        }).toList();
    }

    private String normalize(String s) {
        if (s == null) return "";
        return s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", " ").trim();
    }

    private int editDistance(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1), dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length()][b.length()];
    }

    private AssistantReply search(JsonNode data) {
        if (data == null || data.path("resource").asText().isBlank())
            return new AssistantReply("NEEDS_INPUT", "Search customers, reservations, menu, categories or tables?");
        String query = data.path("query").asText("").toLowerCase(Locale.ROOT);
        List<String> rows = switch (data.path("resource").asText().toLowerCase(Locale.ROOT)) {
            case "customers" -> customers.findAll().stream().map(c -> c.getCustomerId() + " · " + c.getCustomerName()).toList();
            case "reservations" -> reservations.findAll().stream().map(r -> r.getReservationId() + " · " + r.getReservationDate() + " · " + r.getTableNumber() + " · " + r.getStatus()).toList();
            case "menu" -> menu.findAll().stream().map(m -> m.getMenuItemId() + " · " + m.getItemName() + " · " + m.getPrice()).toList();
            case "tables" -> tables.findAll().stream().map(t -> t.getTableId() + " · " + t.getTableNumber() + " · " + t.getTableStatus()).toList();
            case "categories" -> categories.findAll().stream().map(c -> c.getCategoryId() + " · " + c.getCategoryName()).toList();
            case "orders" -> orders.findAll().stream().map(o -> o.id() + " · table " + o.tableId() + " · " + o.status() + " · total " + o.total()
                    + " · tax " + o.taxAmount() + " · discount " + o.discountAmount()
                    + " · " + o.lines().stream().map(l -> l.quantity() + " x " + l.name() + " = " + l.amount()).collect(Collectors.joining(", "))).toList();
            default -> List.of();
        };
        var matches = rows.stream().filter(row -> row.toLowerCase(Locale.ROOT).contains(query)).toList();
        return new AssistantReply("SUCCESS", matches.isEmpty() ? "No matching records." : String.join("\n", matches));
    }

    private AssistantReply execute(AssistantCommand command) {
        JsonNode data = command.data();
        String[] required = switch (command.action()) {
            case CREATE_CUSTOMER -> new String[]{"customerName", "phone"};
            case CREATE_RESERVATION -> new String[]{"customerId", "tableId", "reservationDate", "startTime", "endTime", "guestCount"};
            case SET_TABLE_STATUS -> new String[]{"tableNumber", "tableStatus"};
            case CREATE_MENU_ITEM -> new String[]{"itemCode", "itemName", "categoryId", "price"};
            case UPDATE_CUSTOMER, DELETE_CUSTOMER -> new String[]{"customerId"};
            case UPDATE_RESERVATION, CANCEL_RESERVATION -> new String[]{"reservationId"};
            case UPDATE_MENU_ITEM, DELETE_MENU_ITEM -> new String[]{"menuItemId"};
            case UPDATE_TABLE, DELETE_TABLE -> new String[]{"tableId"};
            case CREATE_CATEGORY -> new String[]{"categoryName"};
            case UPDATE_CATEGORY, DELETE_CATEGORY -> new String[]{"categoryId"};
            default -> new String[]{};
        };
        var missing = java.util.Arrays.stream(required)
                .filter(key -> data == null || !data.hasNonNull(key) || data.path(key).asText().isBlank()).toList();
        if (!missing.isEmpty()) return new AssistantReply("NEEDS_INPUT", "Please provide: " + String.join(", ", missing) + ".");
        try {
            return switch (command.action()) {
                case CREATE_CUSTOMER -> {
                    var dto = mapper.treeToValue(data, CustomerDTO.class);
                    var saved = customers.create(dto);
                    yield new AssistantReply("SUCCESS", "Customer created. ID: " + saved.getCustomerId());
                }
                case CREATE_RESERVATION -> {
                    var saved = reservations.create(mapper.treeToValue(data, ReservationDTO.class));
                    yield new AssistantReply("SUCCESS", "Reservation booked. ID: " + saved.getReservationId());
                }
                case SET_TABLE_STATUS -> {
                    String number = data.path("tableNumber").asText();
                    var matches = tables.findAll().stream().filter(t -> number.equalsIgnoreCase(t.getTableNumber())).toList();
                    if (matches.size() != 1) yield new AssistantReply("NEEDS_INPUT", "Please provide an existing unique table number.");
                    String status = data.path("tableStatus").asText().toUpperCase(Locale.ROOT);
                    tables.setStatus(matches.get(0).getTableId(), status);
                    yield new AssistantReply("SUCCESS", number + " is now " + status + ".");
                }
                case CREATE_MENU_ITEM -> {
                    var saved = menu.create(mapper.treeToValue(data, MenuItemDTO.class));
                    yield new AssistantReply("SUCCESS", "Menu item created. ID: " + saved.getMenuItemId());
                }
                case UPDATE_CUSTOMER -> {
                    int id = data.path("customerId").asInt();
                    customers.update(id, merged(customers.findById(id), data, CustomerDTO.class));
                    yield new AssistantReply("SUCCESS", "Customer updated.");
                }
                case UPDATE_RESERVATION -> {
                    int id = data.path("reservationId").asInt();
                    reservations.update(id, merged(reservations.findById(id), data, ReservationDTO.class));
                    yield new AssistantReply("SUCCESS", "Reservation updated.");
                }
                case UPDATE_MENU_ITEM -> {
                    int id = data.path("menuItemId").asInt();
                    menu.update(id, merged(menu.findById(id), data, MenuItemDTO.class));
                    yield new AssistantReply("SUCCESS", "Menu item updated.");
                }
                case UPDATE_TABLE -> {
                    int id = data.path("tableId").asInt();
                    tables.update(id, merged(tables.findById(id), data, com.restaurant.dto.DiningTableDTO.class));
                    yield new AssistantReply("SUCCESS", "Table updated.");
                }
                case CANCEL_RESERVATION -> {
                    reservations.cancel(data.path("reservationId").asInt());
                    yield new AssistantReply("SUCCESS", "Reservation cancelled.");
                }
                case DELETE_CUSTOMER -> {
                    customers.delete(data.path("customerId").asInt());
                    yield new AssistantReply("SUCCESS", "Customer deleted.");
                }
                case DELETE_MENU_ITEM -> {
                    menu.delete(data.path("menuItemId").asInt());
                    yield new AssistantReply("SUCCESS", "Menu item deleted.");
                }
                case DELETE_TABLE -> {
                    tables.delete(data.path("tableId").asInt());
                    yield new AssistantReply("SUCCESS", "Table deleted.");
                }
                case CREATE_CATEGORY -> {
                    var saved = categories.create(mapper.treeToValue(data, MenuCategoryDTO.class));
                    yield new AssistantReply("SUCCESS", "Category created. ID: " + saved.getCategoryId());
                }
                case UPDATE_CATEGORY -> {
                    int id = data.path("categoryId").asInt();
                    categories.update(id, merged(categories.findById(id), data, MenuCategoryDTO.class));
                    yield new AssistantReply("SUCCESS", "Category updated.");
                }
                case DELETE_CATEGORY -> {
                    categories.delete(data.path("categoryId").asInt());
                    yield new AssistantReply("SUCCESS", "Category deleted.");
                }
                case CREATE_ORDER -> {
                    var order = orders.create(data);
                    yield new AssistantReply("SUCCESS", "Order " + order.id() + " created. Total: " + order.total());
                }
                case BILL_ORDER, CANCEL_ORDER, RECORD_PAYMENT -> {
                    int id = data.path("orderId").asInt();
                    var order = switch (command.action()) {
                        case BILL_ORDER -> orders.bill(id, decimal(data, "taxPercent"), decimal(data, "discountPercent"));
                        case RECORD_PAYMENT -> orders.recordPayment(id);
                        default -> orders.finish(id, false);
                    };
                    yield new AssistantReply("SUCCESS", "Order " + order.id() + " " + order.status() + ". Total: " + order.total());
                }
                default -> throw new IllegalStateException();
            };
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            return new AssistantReply("NEEDS_INPUT", "Some details have an invalid format. Please check the date, time, IDs and amounts.");
        } catch (com.restaurant.exception.BusinessRuleException | com.restaurant.exception.ResourceNotFoundException e) {
            return new AssistantReply("NEEDS_INPUT", e.getMessage());
        }
    }

    private java.math.BigDecimal decimal(JsonNode data, String field) {
        try { return new java.math.BigDecimal(data.path(field).asText("0")); }
        catch (NumberFormatException e) { throw new com.restaurant.exception.BusinessRuleException("Invalid " + field); }
    }

    private <T> T merged(T original, JsonNode changes, Class<T> type) throws com.fasterxml.jackson.core.JsonProcessingException {
        com.fasterxml.jackson.databind.node.ObjectNode node = mapper.valueToTree(original);
        node.setAll((com.fasterxml.jackson.databind.node.ObjectNode) changes);
        return mapper.treeToValue(node, type);
    }

    private AssistantReply tableList(String status) {
        var list = tables.findAll().stream()
                .filter(t -> status == null || status.equals(t.getTableStatus()))
                .map(t -> t.getTableNumber() + " · " + t.getTableStatus() + " · seats " + t.getSeatingCapacity())
                .collect(Collectors.joining("\n"));
        String heading = "Total " + (status == null ? "tables" : "available tables") + ": "
                + (list.isEmpty() ? 0 : list.lines().count());
        return new AssistantReply("SUCCESS", list.isEmpty() ? heading : heading + "\n" + list);
    }

    private AssistantReply itemPrice(String name) {
        if (name == null || name.isBlank()) {
            return new AssistantReply("NEEDS_INPUT", "Which dish price would you like?");
        }
        var matches = findMatches(menu.findAll(), name, MenuItemDTO::getItemName);
        if (matches.isEmpty()) return new AssistantReply("NEEDS_INPUT", "No dish matched '" + name + "'.");
        if (matches.size() > 1) {
            return new AssistantReply("SUCCESS", matches.stream()
                    .map(m -> m.getItemName() + ": " + (m.getPrice() == null ? "Set price" : "INR " + m.getPrice()))
                    .collect(Collectors.joining("\n")));
        }
        if (matches.get(0).getPrice() == null) return new AssistantReply("SUCCESS", "The price for " + matches.get(0).getItemName() + " has not been set.");
        return new AssistantReply("SUCCESS", matches.get(0).getItemName() + " costs INR " + matches.get(0).getPrice() + ".");
    }
}
