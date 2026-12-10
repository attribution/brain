### A6b. Events the customer names

When the customer names an event or an order type for a read ("draft
orders", "created orders", "demo requests"), match it against the project's
event list from `get_project_context` (or `list_event_names`) **before any
read**. An exact match (case and spacing aside) is used and named in the
audit line. With no exact match, the next output is **one line asking which
event they mean**, listing the closest names from the list with numbers
("I don't see an event called draft orders. Did you mean 1 Draft Order
Created or 2 Draft Order Completed?"), and no read runs on a guessed name (a read on an event
name the project does not track has to be replaced). An answer by number or name is used as given.
