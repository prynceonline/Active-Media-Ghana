-- Normalize locality labels into Ghana's official regional taxonomy.
-- Existing station_name, frequencies, source URLs, review states and rights states are unchanged.
update public.media_station_candidates
set region = 'Greater Accra Region', updated_at = now()
where media_type = 'radio'
  and region = 'Accra'
  and station_name in ('Joy FM', 'Adom FM', 'Hitz FM', 'Asempa FM');

update public.media_station_candidates
set region = 'Ashanti Region', updated_at = now()
where media_type = 'radio'
  and region = 'Kumasi'
  and station_name in ('Luv FM', 'Nhyira FM');
