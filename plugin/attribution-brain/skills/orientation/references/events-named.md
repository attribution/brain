### A6b. Events the customer names

An event or order type the customer names for a read ("draft orders") is
matched against `get_project_context`'s event list (or `list_event_names`)
**before any read**. An exact match (case and spacing aside) is used and named
in the audit line. Otherwise the next output is **one line asking which**,
numbered closest names ("I don't see an event called draft orders. Did you
mean 1 Draft Order Created or 2 Draft Order Completed?"); never a read on a
guessed name.
