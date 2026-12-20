# Postman evidence

## Import and run

1. Open Postman. Select **Import**, then choose `docs/postman/Restaurant_Reservation.postman_collection.json`.
2. Open the collection's **Variables** tab. Set `baseUrl` to `http://localhost:8080` (or your running backend URL). Save the collection.
3. Start the backend with its MySQL database available. Use a local database intended for report fixtures.
4. Run folders in the displayed order: **00 · Create evidence fixtures**, **menu-categories**, **menu-items**, **dining-tables**, **customers**, **reservations**, **Business rules**, **Cleanup**. Within each folder, send requests from top to bottom. The Collection Runner can run the whole collection in order. The response scripts save the newly created IDs in collection variables.
5. The reservation DELETE returns 409 by design. The cancellation request uses PUT on the status route; the following availability request should return an empty array. Capacity and missing-field requests currently return 409; their requested 400 assertions therefore fail. Malformed JSON returns 400.
6. Cleanup deletes the fixture category. The fixture customer and table remain linked to the cancelled reservation for its audit trail. Use the labeled records only in a local report database.

## Screenshot 7

Capture the actual Postman window after sending each request. Suggested captures:

- **GET**: menu-categories → GET by id, after its POST.
- **POST**: menu-categories → POST, showing the 201 response.
- **PUT**: menu-categories → PUT, showing the updated response.
- **DELETE**: menu-categories → DELETE, showing 204 and the empty response. Alternatively capture reservation cancellation and its 200 response.

For each capture, show the method and resolved URL, the **Body** tab for requests with a body, and the response status and body. For GET and DELETE, show that no request body is sent. A 204 response has no body. Capture POST before sending PUT or DELETE. Hide any personal data or secrets before saving the report image. Capture the real application window directly.

The recorded curl run is in `docs/api-evidence/api_test_results.md`. GET all record values are redacted there.
