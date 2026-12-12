-- ════════════════════════════════════════════════════════════════════════════
-- St. Joseph website content update — December 2026
-- Run once in Supabase → SQL Editor → New query → Run.
-- Safe to re-run. Photos and team members are NOT touched (manage them in the admin).
-- ════════════════════════════════════════════════════════════════════════════

begin;

-- 1) PORTS / MARKETS: names, tags, descriptions, highlights and products
--    (matched by name, so it works whatever the market_key is)
update public.markets m set
  market_name = r.market_name, tag = r.tag, location_short = r.location_short, location_full = r.location_full,
  description = r.description, highlights = r.highlights, products_available = r.products_available,
  stall_count = coalesce(r.stall_count, m.stall_count)
from jsonb_populate_record(null::public.markets, $json${"market_name": "Navotas Fish Port Complex", "tag": "Flagship Port", "location_short": "Navotas City", "location_full": "Navotas Fish Port Complex, North Bay Blvd. South, Navotas City, Metro Manila", "description": "Our flagship operation at the Philippines' largest fish port. Through Market 1, Market 2, Market 3, Market 4, Market 5 and Mylene, St. Joseph handles every known variety of bangus and nearly every kind of fish landed in Luzon, including prized isdang bato, traded fresh through the night for buyers across Metro Manila.", "highlights": ["Markets: Market 1, Market 2, Market 3, Market 4, Market 5 and Mylene", "Every known bangus variety, from table size to large premium grades", "All kinds of fish, including isdang bato (reef fish)", "Overnight trading, so catches reach buyers before sunrise", "Wholesale volumes for traders, restaurants, supermarkets and processors"], "products_available": ["Bangus (all known varieties)", "Isdang bato (reef fish)", "Galunggong", "Tilapia", "Tuna", "Assorted fresh fish"], "stall_count": 6}$json$::jsonb) r
where m.market_name ilike '%navotas%';
update public.markets m set
  market_name = r.market_name, tag = r.tag, location_short = r.location_short, location_full = r.location_full,
  description = r.description, highlights = r.highlights, products_available = r.products_available,
  stall_count = coalesce(r.stall_count, m.stall_count)
from jsonb_populate_record(null::public.markets, $json${"market_name": "Malabon Consignacion", "tag": "Reef Fish Specialist", "location_short": "Malabon City", "location_full": "Malabon Bayan Market, Malabon City, Metro Manila", "description": "Malabon is where St. Joseph is known for isdang bato. Through Bayan 1, Bayan 2 and Bayan 4, we consign premium reef fish shipped in from Palawan and Bicol, sorted and sold fresh to the restaurants, traders and households of Metro Manila.", "highlights": ["Markets: Bayan 1, Bayan 2 and Bayan 4", "Known for isdang bato (reef fish)", "Regular supply from Palawan and Bicol fishing grounds", "Consignment trading with transparent, fair pricing", "Sorted by size and grade for restaurants and resellers"], "products_available": ["Isdang bato from Palawan", "Isdang bato from Bicol", "Assorted reef fish", "Assorted fresh fish"], "stall_count": 3}$json$::jsonb) r
where m.market_name ilike '%malabon%';
update public.markets m set
  market_name = r.market_name, tag = r.tag, location_short = r.location_short, location_full = r.location_full,
  description = r.description, highlights = r.highlights, products_available = r.products_available,
  stall_count = coalesce(r.stall_count, m.stall_count)
from jsonb_populate_record(null::public.markets, $json${"market_name": "Lucena Fish Port Complex", "tag": "Cameo Fishing Corporation", "location_short": "Lucena City, Quezon", "location_full": "Lucena Fish Port Complex, Lucena City, Quezon", "description": "In Lucena, St. Joseph operates as Cameo Fishing Corporation, a company under St. Joseph Fish Brokerage Inc. It brings our standards of fair trading and fresh handling to Quezon province, linking local fishermen at the Lucena Fish Port Complex with buyers in Southern Luzon and Metro Manila.", "highlights": ["Operates as Cameo Fishing Corporation, under St. Joseph Fish Brokerage Inc.", "Based at the Lucena Fish Port Complex, Quezon", "Fresh fish sourced from local Quezon fishermen", "Same fair-pricing and quality standards as all St. Joseph ports", "Supplies buyers across Southern Luzon and Metro Manila"], "products_available": []}$json$::jsonb) r
where m.market_name ilike '%lucena%';
update public.markets m set
  market_name = r.market_name, tag = r.tag, location_short = r.location_short, location_full = r.location_full,
  description = r.description, highlights = r.highlights, products_available = r.products_available,
  stall_count = coalesce(r.stall_count, m.stall_count)
from jsonb_populate_record(null::public.markets, $json${"market_name": "Davao Toril Fish Port", "tag": "Mindanao Hub", "location_short": "Toril, Davao City", "location_full": "Toril Fish Port, Toril District, Davao City", "description": "Our Mindanao hub in Toril, Davao City, known for bangus and tilapia. The Davao team buys directly from local fish farms and fishermen and supplies fresh fish to markets, traders and food businesses across Mindanao.", "highlights": ["Known for bangus (milkfish) and tilapia", "Direct sourcing from Mindanao fish farms and fishermen", "Steady year-round supply for markets and food businesses", "Fair, transparent pricing for growers and buyers", "St. Joseph's gateway to the Mindanao seafood trade"], "products_available": ["Bangus (milkfish)", "Tilapia"]}$json$::jsonb) r
where m.market_name ilike '%davao%';

-- 2) EVENTS: Year-End Party 2026 as a DRAFT (set the real date, venue and photos in Admin → Events, then publish)
insert into public.events (event_title, event_slug, event_status, event_date, event_time, event_location, event_category, event_audience, event_excerpt, event_content, event_gallery, event_meta_title, event_meta_description)
select r.event_title, r.event_slug, r.event_status, r.event_date, r.event_time, r.event_location, r.event_category, r.event_audience, r.event_excerpt, r.event_content, r.event_gallery, r.event_meta_title, r.event_meta_description
from jsonb_populate_record(null::public.events, $json${"event_title": "Year-End Party 2026", "event_slug": "year-end-party-2026", "event_status": "draft", "event_date": "2026-12-20", "event_time": "6:00 PM", "event_location": "To be announced", "event_category": "Company Celebration", "event_audience": "Employees", "event_excerpt": "Our biggest night of the year: celebrating 40 years of St. Joseph with the whole team across Navotas, Malabon, Lucena and Davao.", "event_content": "<p>The St. Joseph family closes 2026, our <strong>40th year</strong>, with the annual Year-End Party. It is our way of thanking every market team, checker, cashier, office staff member and partner who kept fresh fish moving every night of the year.</p><p>Expect dinner, games, raffle prizes, awards for our outstanding teammates, and performances from each port team.</p><ul><li><strong>Who:</strong> all St. Joseph Fish Brokerage Inc. and Cameo Fishing Corporation employees</li><li><strong>Dress code:</strong> to be announced</li><li><strong>Venue and time:</strong> to be announced</li></ul>", "event_gallery": [], "event_meta_title": "Year-End Party 2026 | St. Joseph Fish Brokerage Inc.", "event_meta_description": "St. Joseph Fish Brokerage Inc. celebrates its 40th year with the 2026 Year-End Party for employees across Navotas, Malabon, Lucena and Davao."}$json$::jsonb) r
where not exists (select 1 from public.events where event_slug = 'year-end-party-2026');

-- 2b) The company is 40 years old in 2026 (founded 1986): fix any "47th anniversary" title.
--     The web address (slug) is kept so existing links keep working.
update public.events set event_title = regexp_replace(event_title, '47th', '40th', 'i')
where event_title ~* '47th' and event_title ~* 'anniversary';

-- 3) PAGE TEXT: remove only the saved fields that changed, so the new wording in the
--    website code shows instead. Everything else you edited in Page Content stays.
update public.site_content set data = data - array['heroEyebrow','heroText','stats','exploreEyebrow','overviewText'] where key = 'home';
update public.site_content set data = data - array['heroBadge','heroText','heroPills','storyYear','storyText','todayText'] where key = 'about';
update public.site_content set data = data - array['heroText','heroPills','why'] where key = 'services';
update public.site_content set data = data - array['externalText','externalItems','subscribeTitle','subscribeText'] where key = 'events_page';
update public.site_content set data = data - array['locations'] where key = 'contact';
delete from public.site_content where key = 'sustainability';  -- page removed

commit;

-- Check the result:
select market_name, tag, stall_count, jsonb_array_length(to_jsonb(highlights)) as highlights from public.markets order by display_order;
select event_title, event_status, event_date from public.events where event_slug = 'year-end-party-2026';
