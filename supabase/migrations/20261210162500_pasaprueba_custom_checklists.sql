alter table public.pasaprueba_checklists drop constraint pasaprueba_items_array,
  add constraint pasaprueba_items_array check (
    case when jsonb_typeof(items) = 'array'
      then jsonb_array_length(items) between 1 and 20 and octet_length(items::text) <= 65536
      else false end
  );