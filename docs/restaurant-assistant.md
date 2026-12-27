# Restaurant assistant

Every page includes the floating assistant for typed questions. Press Enter to send or Shift + Enter for a newline.

## Setup

For FreeLLMAPI, start the gateway on port 3001 and select a working provider in its dashboard. Set `ASSISTANT_PROVIDER=freellmapi` and `FREELLMAPI_API_KEY` to the gateway's unified key in the backend process environment. The default `FREELLMAPI_BASE_URL` is `http://localhost:3001/v1` and `FREELLMAPI_MODEL` is `auto`. Restart the backend after changing these values. The gateway must be reachable from the backend process.

For Gemini, set `ASSISTANT_PROVIDER=gemini` and `GEMINI_API_KEY` in the backend process environment. Optionally set `GEMINI_MODEL`; the default is `gemini-2.5-flash`. Restart the backend after changing its environment.

For OpenAI, the default provider, set `OPENAI_API_KEY`. Optionally set `OPENAI_MODEL` to a model that supports structured outputs. The default is `gpt-4o-mini`.

The assistant sends the submitted question to the selected provider for classification. Restaurant data is read locally through the existing services and is not included in that request. Without a configured provider, the panel reports that the assistant is unavailable.

## Supported questions

- Show all tables or available tables.
- How many tables are occupied?
- What dishes are available?
- What is the price of Dosa?
- Show today's reservations.

Use the exact menu name for price lookup. Today's date follows the backend server's local date.

## Limits

With FreeLLMAPI, the assistant can create customers, reservations and menu items, change table status, search customers, reservations, menu and tables, update records, cancel reservations and delete customers, menu items or tables subject to existing service rules. Updates, cancellations and deletions require a confirmation click within five minutes. Supply required fields when prompted. Reservations require existing customer and table IDs, a date, start and end times, and guest count. Menu items require a code, name, category ID and price. OpenAI and Gemini currently retain their read-only classification schemas.

FreeLLMAPI also supports creating, searching, updating and deleting menu categories. Category updates and deletions require confirmation.

FreeLLMAPI supports creating, searching, cancelling and billing orders. Provide a table ID and menu item IDs with quantities. Order creation, cancellation, billing and recording a received payment require confirmation. Prices are captured from the menu when the order is created. Billing applies the optional discount percentage first, then tax to the discounted subtotal, rounding each amount to two decimals. Both rates default to zero. Recording payment marks a billed order PAID; it does not charge a customer.

For an existing MySQL database, apply `backend/src/main/resources/db/restaurant-order-mysql.sql` before starting with the MySQL profile. The dev profile creates the order table in its temporary H2 database automatically. The Antideploy schema also includes the table.

If you already applied the earlier order migration, apply `backend/src/main/resources/db/restaurant-order-billing-upgrade-mysql.sql` once instead.

Manager authorization and operation audit history remain unimplemented. Customer, reservation, menu and category creation and table-status changes execute immediately. Live provider behavior requires testing with a running gateway.

Ask “Show today's sales summary” for revenue from orders marked PAID on the backend's local date. Ask “Print bill for order 1” and select Print bill for a billed or paid order. Browser printing can save a PDF where supported.


## Verification

The Angular build and the four new browser tests passed. The seven new backend tests passed with the Java 26 Byte Buddy compatibility option. One existing workflow test expects 409 for an over-capacity reservation, while the current handler returns 400. The live OpenAI integration requires a configured API credential and was not exercised in these tests.
