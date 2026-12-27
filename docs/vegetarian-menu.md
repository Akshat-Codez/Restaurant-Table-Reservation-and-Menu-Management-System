# Pure vegetarian menu

The development seed contains 21 dishes in five categories. Only the three prices supplied in the brief are set. Other dishes have no price and are unavailable until an administrator enters a price in Menu Items and changes their availability. Descriptions specify egg-free preparations and vegetarian sauces. Confirm actual ingredients with the kitchen.

For an existing MySQL database, back it up, review the existing menu and apply `backend/src/main/resources/db/pure-vegetarian-menu-mysql.sql` once before starting the updated backend. For PostgreSQL use `pure-vegetarian-menu-postgres.sql` instead. These migrations archive existing menu rows, deactivate old categories outside the new five and add the new dishes. They retain old rows and order snapshots. Review existing matching prices and item codes before applying, since the live database was unavailable during preparation. The migration does not infer prices from unknown records.

For a newly created, empty menu on the updated schema, `pure-vegetarian-menu-seed.sql` supplies the categories and dishes. Do not run it after the migration. The dev profile loads `seed-data.sql` automatically into its temporary H2 database.
