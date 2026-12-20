# API test results

PASS: 34; FAIL: 2; NOT RUN: 0
Executed against the local API with curl. GET all response record values are redacted; array counts are preserved. Other responses are from the API. Expected statuses follow the collection assertions.

## Create fixture category

POST http://localhost:8080/api/menu-categories

Request body:
```json
{
  "categoryName": "Report Starters 1797767929687",
  "description": "Evidence menu category",
  "active": true
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"categoryId":5,"categoryName":"Report Starters 1797767929687","description":"Evidence menu category","active":true,"createdAt":"2026-12-20T17:28:50.0164999","updatedAt":"2026-12-20T17:28:50.0164999"}
```

## Create fixture table

POST http://localhost:8080/api/dining-tables

Request body:
```json
{
  "tableNumber": "EV-1797767929687",
  "seatingCapacity": 4,
  "sectionName": "Terrace",
  "tableStatus": "AVAILABLE"
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"tableId":7,"tableNumber":"EV-1797767929687","seatingCapacity":4,"sectionName":"Terrace","tableStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:50.1941889","updatedAt":"2026-12-20T17:28:50.1941889"}
```

## Create fixture customer

POST http://localhost:8080/api/customers

Request body:
```json
{
  "customerName": "Report Guest 1797767929687",
  "phone": "2025550147",
  "email": "report@example.com",
  "notes": "Report evidence fixture"
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"customerId":6,"customerName":"Report Guest 1797767929687","phone":"2025550147","email":"report@example.com","notes":"Report evidence fixture","createdAt":"2026-12-20T17:28:50.2733857","updatedAt":"2026-12-20T17:28:50.2733857"}
```

## GET all menu-categories

GET http://localhost:8080/api/menu-categories

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  }
]
```

## POST menu-categories

POST http://localhost:8080/api/menu-categories

Request body:
```json
{
  "categoryName": "Report Specials 1797767929687",
  "description": "Evidence menu category",
  "active": true
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"categoryId":6,"categoryName":"Report Specials 1797767929687","description":"Evidence menu category","active":true,"createdAt":"2026-12-20T17:28:50.4315129","updatedAt":"2026-12-20T17:28:50.4315129"}
```

## GET menu-categories by id

GET http://localhost:8080/api/menu-categories/6

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"categoryId":6,"categoryName":"Report Specials 1797767929687","description":"Evidence menu category","active":true,"createdAt":"2026-12-20T17:28:50.431513","updatedAt":"2026-12-20T17:28:50.431513"}
```

## PUT menu-categories

PUT http://localhost:8080/api/menu-categories/6

Request body:
```json
{
  "categoryName": "Report Specials 1797767929687",
  "description": "Updated evidence category",
  "active": true
}
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"categoryId":6,"categoryName":"Report Specials 1797767929687","description":"Updated evidence category","active":true,"createdAt":"2026-12-20T17:28:50.431513","updatedAt":"2026-12-20T17:28:50.431513"}
```

## DELETE menu-categories

DELETE http://localhost:8080/api/menu-categories/6

Request body:
```json
(none)
```
Status: 204 (expected 204). Result: PASS.

Response body:
```json
(empty)
```

## GET all menu-items

GET http://localhost:8080/api/menu-items

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  }
]
```

## POST menu-items

POST http://localhost:8080/api/menu-items

Request body:
```json
{
  "itemCode": "EV-1797767929687",
  "itemName": "Roasted Tomato Soup",
  "categoryId": 5,
  "price": 8.5,
  "dietaryLabel": "VEGETARIAN",
  "availabilityStatus": "AVAILABLE"
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"menuItemId":10,"itemCode":"EV-1797767929687","itemName":"Roasted Tomato Soup","categoryId":5,"categoryName":"Report Starters 1797767929687","price":8.5,"dietaryLabel":"VEGETARIAN","availabilityStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:51.1053037","updatedAt":"2026-12-20T17:28:51.1053037"}
```

## GET menu-items by id

GET http://localhost:8080/api/menu-items/10

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"menuItemId":10,"itemCode":"EV-1797767929687","itemName":"Roasted Tomato Soup","categoryId":5,"categoryName":"Report Starters 1797767929687","price":8.50,"dietaryLabel":"VEGETARIAN","availabilityStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:51.105304","updatedAt":"2026-12-20T17:28:51.105304"}
```

## PUT menu-items

PUT http://localhost:8080/api/menu-items/10

Request body:
```json
{
  "itemCode": "EV-1797767929687",
  "itemName": "Roasted Tomato Soup",
  "categoryId": 5,
  "price": 9,
  "dietaryLabel": "VEGETARIAN",
  "availabilityStatus": "AVAILABLE"
}
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"menuItemId":10,"itemCode":"EV-1797767929687","itemName":"Roasted Tomato Soup","categoryId":5,"categoryName":"Report Starters 1797767929687","price":9,"dietaryLabel":"VEGETARIAN","availabilityStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:51.105304","updatedAt":"2026-12-20T17:28:51.105304"}
```

## DELETE menu-items

DELETE http://localhost:8080/api/menu-items/10

Request body:
```json
(none)
```
Status: 204 (expected 204). Result: PASS.

Response body:
```json
(empty)
```

## GET all dining-tables

GET http://localhost:8080/api/dining-tables

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  }
]
```

## POST dining-tables

POST http://localhost:8080/api/dining-tables

Request body:
```json
{
  "tableNumber": "CRUD-1797767929687",
  "seatingCapacity": 4,
  "sectionName": "Terrace",
  "tableStatus": "AVAILABLE"
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"tableId":8,"tableNumber":"CRUD-1797767929687","seatingCapacity":4,"sectionName":"Terrace","tableStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:51.3805637","updatedAt":"2026-12-20T17:28:51.3805637"}
```

## GET dining-tables by id

GET http://localhost:8080/api/dining-tables/8

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"tableId":8,"tableNumber":"CRUD-1797767929687","seatingCapacity":4,"sectionName":"Terrace","tableStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:51.380564","updatedAt":"2026-12-20T17:28:51.380564"}
```

## PUT dining-tables

PUT http://localhost:8080/api/dining-tables/8

Request body:
```json
{
  "tableNumber": "CRUD-1797767929687",
  "seatingCapacity": 4,
  "sectionName": "Garden",
  "tableStatus": "AVAILABLE"
}
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"tableId":8,"tableNumber":"CRUD-1797767929687","seatingCapacity":4,"sectionName":"Garden","tableStatus":"AVAILABLE","createdAt":"2026-12-20T17:28:51.380564","updatedAt":"2026-12-20T17:28:51.380564"}
```

## DELETE dining-tables

DELETE http://localhost:8080/api/dining-tables/8

Request body:
```json
(none)
```
Status: 204 (expected 204). Result: PASS.

Response body:
```json
(empty)
```

## GET all customers

GET http://localhost:8080/api/customers

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  },
  {
    "redacted": "record values"
  }
]
```

## POST customers

POST http://localhost:8080/api/customers

Request body:
```json
{
  "customerName": "CRUD Guest 1797767929687",
  "phone": "2025550147",
  "email": "report@example.com",
  "notes": "Report evidence fixture"
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"customerId":7,"customerName":"CRUD Guest 1797767929687","phone":"2025550147","email":"report@example.com","notes":"Report evidence fixture","createdAt":"2026-12-20T17:28:51.6859237","updatedAt":"2026-12-20T17:28:51.6859237"}
```

## GET customers by id

GET http://localhost:8080/api/customers/7

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"customerId":7,"customerName":"CRUD Guest 1797767929687","phone":"2025550147","email":"report@example.com","notes":"Report evidence fixture","createdAt":"2026-12-20T17:28:51.685924","updatedAt":"2026-12-20T17:28:51.685924"}
```

## PUT customers

PUT http://localhost:8080/api/customers/7

Request body:
```json
{
  "customerName": "Updated Guest 1797767929687",
  "phone": "2025550147",
  "email": "report@example.com",
  "notes": "Report evidence fixture"
}
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"customerId":7,"customerName":"Updated Guest 1797767929687","phone":"2025550147","email":"report@example.com","notes":"Report evidence fixture","createdAt":"2026-12-20T17:28:51.685924","updatedAt":"2026-12-20T17:28:51.685924"}
```

## DELETE customers

DELETE http://localhost:8080/api/customers/7

Request body:
```json
(none)
```
Status: 204 (expected 204). Result: PASS.

Response body:
```json
(empty)
```

## GET all reservations

GET http://localhost:8080/api/reservations

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[]
```

## POST reservations

POST http://localhost:8080/api/reservations

Request body:
```json
{
  "customerId": 6,
  "tableId": 7,
  "reservationDate": "2027-01-03",
  "startTime": "18:00",
  "endTime": "19:30",
  "guestCount": 3,
  "specialRequest": "Window seat"
}
```
Status: 201 (expected 201). Result: PASS.

Response body:
```json
{"reservationId":1,"reservationCode":"RES-EE230449","customerId":6,"customerName":"Report Guest 1797767929687","tableId":7,"tableNumber":"EV-1797767929687","reservationDate":"2027-01-03","startTime":"18:00:00","endTime":"19:30:00","guestCount":3,"status":"BOOKED","specialRequest":"Window seat","createdAt":"2026-12-20T17:28:51.9816041","updatedAt":"2026-12-20T17:28:51.9816041"}
```

## GET reservations by id

GET http://localhost:8080/api/reservations/1

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"reservationId":1,"reservationCode":"RES-EE230449","customerId":6,"customerName":"Report Guest 1797767929687","tableId":7,"tableNumber":"EV-1797767929687","reservationDate":"2027-01-03","startTime":"18:00:00","endTime":"19:30:00","guestCount":3,"status":"BOOKED","specialRequest":"Window seat","createdAt":"2026-12-20T17:28:51.981604","updatedAt":"2026-12-20T17:28:51.981604"}
```

## PUT reservations

PUT http://localhost:8080/api/reservations/1

Request body:
```json
{
  "customerId": 6,
  "tableId": 7,
  "reservationDate": "2027-01-03",
  "startTime": "18:00",
  "endTime": "19:30",
  "guestCount": 3,
  "specialRequest": "Window seat requested"
}
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"reservationId":1,"reservationCode":"RES-EE230449","customerId":6,"customerName":"Report Guest 1797767929687","tableId":7,"tableNumber":"EV-1797767929687","reservationDate":"2027-01-03","startTime":"18:00:00","endTime":"19:30:00","guestCount":3,"status":"BOOKED","specialRequest":"Window seat requested","createdAt":"2026-12-20T17:28:51.981604","updatedAt":"2026-12-20T17:28:52.1197402"}
```

## DELETE reservations (protected; expect 409)

DELETE http://localhost:8080/api/reservations/1

Request body:
```json
(none)
```
Status: 409 (expected 409). Result: PASS.

Response body:
```json
{"status":409,"error":"Conflict","message":"Reservations cannot be deleted; cancel them instead (PUT /api/reservations/1/status with status CANCELLED).","path":"/api/reservations/1","timestamp":"2026-12-20T17:28:52.1787726"}
```

## Reject overlapping reservation

POST http://localhost:8080/api/reservations

Request body:
```json
{
  "customerId": 6,
  "tableId": 7,
  "reservationDate": "2027-01-03",
  "startTime": "18:00",
  "endTime": "19:30",
  "guestCount": 3,
  "specialRequest": "Window seat"
}
```
Status: 409 (expected 400 or 409). Result: PASS.

Response body:
```json
{"status":409,"error":"Conflict","message":"Table 7 is already booked from 18:00 to 19:30 on 2027-01-03 by reservation RES-EE230449. Choose a different time.","path":"/api/reservations","timestamp":"2026-12-20T17:28:52.2483255"}
```

## Reject guest count above capacity (expected 400)

POST http://localhost:8080/api/reservations

Request body:
```json
{
  "customerId": 6,
  "tableId": 7,
  "reservationDate": "2027-01-03",
  "startTime": "18:00",
  "endTime": "19:30",
  "guestCount": 5,
  "specialRequest": "Window seat"
}
```
Status: 409 (expected 400). Result: FAIL.

Response body:
```json
{"status":409,"error":"Conflict","message":"Guest count 5 exceeds the seating capacity (4) of table EV-1797767929687","path":"/api/reservations","timestamp":"2026-12-20T17:28:52.3134938"}
```

## Availability before cancellation

GET http://localhost:8080/api/reservations/availability?tableId=7&date=2027-01-03&startTime=18:00&endTime=19:30

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[{"reservationId":1,"reservationCode":"RES-EE230449","customerId":6,"customerName":"Report Guest 1797767929687","tableId":7,"tableNumber":"EV-1797767929687","reservationDate":"2027-01-03","startTime":"18:00:00","endTime":"19:30:00","guestCount":3,"status":"BOOKED","specialRequest":"Window seat requested","createdAt":"2026-12-20T17:28:51.981604","updatedAt":"2026-12-20T17:28:52.11974"}]
```

## Cancel reservation

PUT http://localhost:8080/api/reservations/1/status

Request body:
```json
{
  "status": "CANCELLED"
}
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
{"reservationId":1,"reservationCode":"RES-EE230449","customerId":6,"customerName":"Report Guest 1797767929687","tableId":7,"tableNumber":"EV-1797767929687","reservationDate":"2027-01-03","startTime":"18:00:00","endTime":"19:30:00","guestCount":3,"status":"CANCELLED","specialRequest":"Window seat requested","createdAt":"2026-12-20T17:28:51.981604","updatedAt":"2026-12-20T17:28:52.11974"}
```

## Availability shows slot free

GET http://localhost:8080/api/reservations/availability?tableId=7&date=2027-01-03&startTime=18:00&endTime=19:30

Request body:
```json
(none)
```
Status: 200 (expected 200). Result: PASS.

Response body:
```json
[]
```

## Reject missing required fields (expected 400)

POST http://localhost:8080/api/reservations

Request body:
```json
{}
```
Status: 409 (expected 400). Result: FAIL.

Response body:
```json
{"status":409,"error":"Conflict","message":"Customer is required for a reservation","path":"/api/reservations","timestamp":"2026-12-20T17:28:52.5359876"}
```

## Reject malformed JSON

POST http://localhost:8080/api/reservations

Request body:
```json
{"customerId":
```
Status: 400 (expected 400). Result: PASS.

Response body:
```json
{"status":400,"error":"Bad Request","message":"Malformed JSON request body","path":"/api/reservations","timestamp":"2026-12-20T17:28:52.5827843"}
```

## Delete fixture category

DELETE http://localhost:8080/api/menu-categories/5

Request body:
```json
(none)
```
Status: 204 (expected 204). Result: PASS.

Response body:
```json
(empty)
```

