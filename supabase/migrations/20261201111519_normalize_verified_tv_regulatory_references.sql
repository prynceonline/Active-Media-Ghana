-- Keep regulator URLs in the regulatory_reference_url column only.
-- Do not present the NCA website as an individual broadcaster's website.
update public.media_station_candidates
set official_site_url = null,
    updated_at = now()
where media_type='tv'
  and station_name in (
    'Second Chance TV','3Music TV','Wontumi TV','Ghana Police TV',
    'Movement TV','ABC News GH TV','Alpha TV','OTV','Royal TV',
    'Tosh TV','Kyirifo TV','Coastal TV'
  )
  and official_site_url = 'https://nca.org.gh/television/';