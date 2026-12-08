-- Preparedness guides for the Information Center (Typhoon, Volcanic, Landslide, Flood, Earthquake, Fire).
-- Generated from backend/src/main/resources/seed/preparedness-guides.json; edit that file and regenerate
-- instead of editing this one, so the seed data and the database stay the same.
--
-- Replaces every row in preparedness_guides. Run it in the Supabase SQL editor.
-- Each line of "content" is one bullet point; rows with is_intro = true are the italic line above a phase.

BEGIN;

TRUNCATE TABLE public.preparedness_guides RESTART IDENTITY;

INSERT INTO public.preparedness_guides
  (disaster_type, phase, display_order, title, content, is_intro, is_active)
VALUES
  ('TYPHOON', 'BEFORE', 1, 'Intro', 'Typhoons are forecast days ahead. Use that time to prepare your family and your home.', true, true),
  ('TYPHOON', 'BEFORE', 2, 'Talk to your family about typhoons', E'Explain why typhoons happen and what PAGASA Tropical Cyclone Wind Signals No. 1 to 5 mean for your area.
Agree on your evacuation center, the route to get there, and a meeting point in case family members get separated.
Save emergency numbers (911, your barangay hall, and the local DRRMO) on every phone and write them on paper too.', false, true),
  ('TYPHOON', 'BEFORE', 3, 'Practice your safety plan & build a go-bag', E'Pack at least 3 days of drinking water and non-perishable food for each family member.
Add medicines, a first-aid kit, a flashlight, extra batteries, a power bank, and a battery-powered radio.
Seal IDs, birth certificates, land titles, and medical records in waterproof plastic bags.', false, true),
  ('TYPHOON', 'BEFORE', 4, 'Reinforce your home and trim trees', E'Secure loose roofing sheets and bring inside or tie down anything strong winds could throw around.
Cover large windows with plywood or storm shutters if available.
Clear gutters and drainage canals, and trim dead or overhanging branches near your house.
Report branches touching power lines to your electric cooperative instead of cutting them yourself.', false, true),
  ('TYPHOON', 'DURING', 5, 'Intro', 'Stay indoors, stay informed, and leave right away if you are told to evacuate.', true, true),
  ('TYPHOON', 'DURING', 6, 'Stay sheltered away from windows', E'Stay inside a sturdy building or your assigned evacuation center until the typhoon has fully passed.
Keep away from glass windows, skylights, and weak walls. A small interior room is safest during strong winds.
If the wind suddenly calms, stay put. It may be the eye of the storm, and strong winds will return from the opposite direction.', false, true),
  ('TYPHOON', 'DURING', 7, 'Evacuate early & avoid floodwaters', E'Follow evacuation orders from barangay officials or the DRRMO immediately. Do not wait for the water to rise.
Never walk, swim, or drive through floodwater.
Stay away from the shoreline and riverbanks because of storm surge and rising rivers.', false, true),
  ('TYPHOON', 'DURING', 8, 'Manage utilities and battery', E'Unplug appliances, and switch off the main breaker if water starts to enter your home.
Close the LPG tank valve and use flashlights instead of candles.
Save phone battery for emergency calls, and keep a battery-powered radio on for PAGASA updates.', false, true),
  ('TYPHOON', 'AFTER', 9, 'Intro', 'Danger continues after the winds die down. Return home only when it is safe.', true, true),
  ('TYPHOON', 'AFTER', 10, 'Wait for official clearance', E'Stay in the evacuation center until barangay officials or the DRRMO declare it safe to return.
Keep following PAGASA and local advisories, since rain and flooding can continue after the typhoon leaves.', false, true),
  ('TYPHOON', 'AFTER', 11, 'Watch for electrical & water hazards', E'Stay away from fallen power lines and report them to your electric cooperative or barangay.
Have wet wiring checked by an electrician before turning the power back on.
If you are unsure your water is safe, bring it to a rolling boil for at least 2 minutes before drinking.
Drain stagnant water around your home so dengue-carrying mosquitoes cannot breed.', false, true),
  ('TYPHOON', 'AFTER', 12, 'Check on your family and neighbors', E'Check everyone for injuries and give first aid. Call 911 for serious injuries.
Take photos of damage before cleaning up, for relief assistance and insurance claims.', false, true),
  ('VOLCANIC', 'BEFORE', 1, 'Intro', 'Volcanoes usually show warning signs. Know your risk and prepare before PHIVOLCS raises the alert level.', true, true),
  ('VOLCANIC', 'BEFORE', 2, 'Monitor PHIVOLCS alerts and danger zones', E'Follow PHIVOLCS Alert Levels 0 to 5 and the advisories of your local DRRMO.
Find out if your home, school, or workplace is inside the Permanent Danger Zone or near a lahar-prone river channel.
Know your evacuation center and the route to get there.', false, true),
  ('VOLCANIC', 'BEFORE', 3, 'Prepare ashfall respiratory and home protection', E'Stock N95 masks for every family member, protective goggles, and extra drinking water.
Keep plastic sheeting, tape, and damp cloths ready to seal gaps around doors and windows.
Prepare a go-bag with food, medicines, a flashlight, a radio, and important documents.', false, true),
  ('VOLCANIC', 'BEFORE', 4, 'Make a family evacuation plan', E'Plan how to move elderly family members, children, persons with disabilities, and pets or livestock.
Agree on a meeting point outside the danger zone.', false, true),
  ('VOLCANIC', 'DURING', 5, 'Intro', 'Act quickly on official orders. Volcanic hazards can reach communities within minutes.', true, true),
  ('VOLCANIC', 'DURING', 6, 'Evacuate restricted zones immediately', E'Leave the danger zone, valleys, and river channels as soon as an evacuation order is given.
Avoid driving through heavy ashfall. Ash reduces visibility and makes roads slippery.', false, true),
  ('VOLCANIC', 'DURING', 7, 'Shelter indoors and protect airways', E'If you are outside the danger zone, stay indoors with doors and windows closed.
Turn off fans and air conditioners that pull in outside air.
If you must go outside, wear an N95 mask, goggles instead of contact lenses, and long sleeves.', false, true),
  ('VOLCANIC', 'DURING', 8, 'Protect food and water', E'Cover water containers and store food in sealed containers to keep ash out.
Bring pets and livestock into covered shelters if it is safe to do so.', false, true),
  ('VOLCANIC', 'AFTER', 9, 'Intro', 'Ash and lahars stay dangerous long after an eruption ends.', true, true),
  ('VOLCANIC', 'AFTER', 10, 'Wait for official clearance', E'Return home only when PHIVOLCS lowers the alert level and local officials allow it.', false, true),
  ('VOLCANIC', 'AFTER', 11, 'Watch for rain-triggered lahars', E'Stay away from river channels and bridges during and after heavy rain.
Remember that lahars can happen months or even years after an eruption.', false, true),
  ('VOLCANIC', 'AFTER', 12, 'Clean volcanic ash safely', E'Wear a mask and goggles while cleaning.
Lightly mist ash with water before sweeping so it does not fly back into the air. Too much water turns it into heavy mud.
Clear thick ash from roofs carefully and never alone. Wet ash is heavy enough to collapse a roof.
Do not wash ash into drains or gutters, where it can clog them.', false, true),
  ('LANDSLIDE', 'BEFORE', 1, 'Intro', 'Landslides often give warning signs. Learn to spot them early.', true, true),
  ('LANDSLIDE', 'BEFORE', 2, 'Assess slope risk and spot warning signs', E'Check the MGB geohazard map or ask your barangay whether your area is landslide-prone.
Look for new cracks in walls, floors, or the ground; doors or windows that suddenly stick; and tilted trees, poles, or fences.
Watch for new springs, seepage, or muddy water coming out of slopes.', false, true),
  ('LANDSLIDE', 'BEFORE', 3, 'Strengthen drainage and prepare a go-bag', E'Keep drainage canals on and around slopes clear so rainwater does not soak into the soil.
Plant deep-rooted vegetation on slopes where advised by local authorities.
Prepare a grab-and-go kit and agree on an evacuation route that leads away from slopes.', false, true),
  ('LANDSLIDE', 'DURING', 4, 'Intro', 'When a landslide is about to happen or is already moving, act fast. Seconds matter.', true, true),
  ('LANDSLIDE', 'DURING', 5, 'Stay alert and listen for warning sounds', E'Stay awake and alert during intense or long periods of rain.
Listen for rumbling, cracking trees, or knocking boulders, which can mean debris is moving.
Watch for a sudden rise or drop in stream water or a change from clear to muddy water. It can mean a landslide upstream.', false, true),
  ('LANDSLIDE', 'DURING', 6, 'Evacuate away from the slide path', E'Move quickly to higher, stable ground away from the path of the landslide.
Avoid river valleys, drainage gullies, and low-lying areas.
If you cannot escape, curl into a tight ball and protect your head.', false, true),
  ('LANDSLIDE', 'AFTER', 7, 'Intro', 'The danger does not end when the ground stops moving.', true, true),
  ('LANDSLIDE', 'AFTER', 8, 'Stay clear of the unstable slide zone', E'Stay away from the slide area, since more slides can follow.
Watch for flash floods. Debris can block streams and release water suddenly.
Do not enter the slide area to rescue people. Point rescuers to anyone injured or trapped.', false, true),
  ('LANDSLIDE', 'AFTER', 9, 'Report damaged utilities and seek inspection', E'Report broken power lines, water pipes, gas leaks, and damaged roads to your barangay or DRRMO.
Have a qualified engineer check the foundation, walls, and nearby slope before moving back in.', false, true),
  ('FLOOD', 'BEFORE', 1, 'Intro', 'Floods can rise quickly. Prepare while the skies are still clear.', true, true),
  ('FLOOD', 'BEFORE', 2, 'Monitor rainfall warnings & waterproof documents', E'Follow PAGASA Yellow, Orange, and Red rainfall warnings and local flood advisories.
Know how high floods have reached in your area before and where your nearest evacuation center is.
Keep IDs, birth certificates, and medical records in waterproof bags or containers.', false, true),
  ('FLOOD', 'BEFORE', 3, 'Elevate utilities and assemble a go-bag', E'Move appliances, outlets, and valuables above expected flood levels where possible.
Prepare a go-bag with at least 3 days of water and food, medicines, a flashlight, and a power bank.
Clear garbage from drains and canals near your home.', false, true),
  ('FLOOD', 'DURING', 4, 'Intro', 'When flooding starts, focus on staying safe, not on saving belongings.', true, true),
  ('FLOOD', 'DURING', 5, 'Move to high ground & avoid moving water', E'Evacuate early using official routes when ordered or as soon as the water starts to rise.
Never walk, swim, or drive through floodwater. Just 15 cm (6 inches) of moving water can knock an adult down, and 30 cm can float a car.
Watch out for open manholes and canals hidden under the water.', false, true),
  ('FLOOD', 'DURING', 6, 'Disconnect utilities safely', E'If it is safe and you are not standing in water, switch off the main breaker and close the LPG valve before leaving.
Never touch electrical equipment while you are wet or standing in water.', false, true),
  ('FLOOD', 'AFTER', 7, 'Intro', 'Floodwater leaves hidden dangers behind. Clean up carefully.', true, true),
  ('FLOOD', 'AFTER', 8, 'Await clearance and wear protective gear', E'Return home only when officials say it is safe.
Wear rubber boots, gloves, and a mask during cleanup to protect against leptospirosis and mold.
If you waded through floodwater, see a doctor or visit your health center, especially if you develop fever or muscle pain.', false, true),
  ('FLOOD', 'AFTER', 9, 'Inspect electrical systems and discard unsafe food', E'Have a licensed electrician check wet wiring before turning the power back on.
Throw away food and medicines that touched floodwater.
Drink boiled or bottled water until your water supply is declared safe.
Clean and disinfect surfaces that were underwater.', false, true),
  ('EARTHQUAKE', 'BEFORE', 1, 'Intro', 'Earthquakes strike without warning. Prepare your home and family now.', true, true),
  ('EARTHQUAKE', 'BEFORE', 2, 'Secure heavy furniture and identify safe spots', E'Anchor tall cabinets, bookshelves, and water heaters to the wall.
Keep heavy and breakable items on lower shelves.
Find a safe spot in each room: under a sturdy table or against an interior wall away from windows.', false, true),
  ('EARTHQUAKE', 'BEFORE', 3, 'Prepare an emergency kit and family meeting point', E'Keep sturdy shoes, a flashlight, a whistle, water, and a first-aid kit near your bed and exits.
Choose a family meeting point in an open area away from buildings.
Join your barangay''s or school''s earthquake drills, such as the Nationwide Simultaneous Earthquake Drill.', false, true),
  ('EARTHQUAKE', 'DURING', 4, 'Intro', 'What you do depends on where you are when the shaking begins.', true, true),
  ('EARTHQUAKE', 'DURING', 5, 'Drop, Cover, and Hold On', E'Drop to your hands and knees.
Cover your head and neck under a sturdy table or against an interior wall.
Hold on until the shaking stops.', false, true),
  ('EARTHQUAKE', 'DURING', 6, 'Stay away from glass, elevators, and hazards', E'Stay away from windows, outside walls, and hanging objects. Do not use elevators.
If you are outdoors, move to an open area away from buildings, trees, and power lines.
If you are driving, pull over away from bridges, overpasses, and poles, and stay inside the vehicle until the shaking stops.', false, true),
  ('EARTHQUAKE', 'AFTER', 7, 'Intro', 'Expect aftershocks and stay alert for other hazards.', true, true),
  ('EARTHQUAKE', 'AFTER', 8, 'Expect aftershocks and check for tsunami risk', E'Leave damaged buildings using the stairs and be ready for aftershocks.
If you are near the coast and the shaking was strong or long, move to high ground immediately. Do not wait for an official warning.
If you smell gas, do not light matches or flip switches. Leave and report it.', false, true),
  ('EARTHQUAKE', 'AFTER', 9, 'Give first aid and monitor advisories', E'Check yourself and others for injuries and give first aid. Call 911 for serious injuries.
Follow PHIVOLCS and local DRRMO advisories on the radio or their official pages.
Send text messages instead of calling, to keep phone lines free for emergencies.', false, true),
  ('FIRE', 'BEFORE', 1, 'Intro', 'Most home fires can be prevented. Reduce hazards and plan your escape.', true, true),
  ('FIRE', 'BEFORE', 2, 'Install smoke alarms & map two exits', E'Install smoke alarms and test them every month.
Plan two ways out of every room and keep exits free of clutter.
Practice a fire drill with your family and agree on a meeting place outside.', false, true),
  ('FIRE', 'BEFORE', 3, 'Reduce electrical hazards & keep an extinguisher ready', E'Avoid "octopus" connections and overloaded extension cords, and unplug appliances when not in use.
Store LPG tanks, gasoline, and other flammables away from heat.
Keep a fire extinguisher and learn the PASS method: Pull, Aim, Squeeze, Sweep.
Never leave cooking or lit candles unattended.', false, true),
  ('FIRE', 'DURING', 4, 'Intro', 'Get out fast and stay out. Fire can spread through a house in minutes.', true, true),
  ('FIRE', 'DURING', 5, 'Crawl low under smoke and check doors', E'Alert everyone and get out immediately. Call 911 or the BFP once you are safe.
Stay low where the air is cleaner, and cover your nose and mouth with a cloth.
Feel closed doors with the back of your hand. If a door is hot, use another way out.
Never use elevators.', false, true),
  ('FIRE', 'DURING', 6, 'Stop, Drop, and Roll or signal if trapped', E'If your clothes catch fire, stop, drop, and roll until the flames are out.
If you are trapped, close the door, seal the gaps with wet cloths, and signal from a window with a light-colored cloth or a flashlight.
Never go back inside a burning building for belongings.', false, true),
  ('FIRE', 'AFTER', 7, 'Intro', 'Stay careful even after the fire is out.', true, true),
  ('FIRE', 'AFTER', 8, 'Wait for BFP clearance before re-entry', E'Do not go back inside until fire officials say the structure is safe. Hidden embers can reignite.', false, true),
  ('FIRE', 'AFTER', 9, 'Use flashlights and report utility damage', E'Use battery-powered flashlights, never matches or lighters.
Report damaged electrical lines or LPG tanks to the BFP or your utility provider.', false, true),
  ('FIRE', 'AFTER', 10, 'Treat burns and get help', E'Cool burns under clean running water for 20 minutes, and do not apply toothpaste, butter, or ice.
See a doctor for large, deep, or facial burns, or if anyone inhaled a lot of smoke.', false, true);

COMMIT;
