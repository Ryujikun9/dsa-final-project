import type { DisasterGuide } from '../types/infoCenter';

/** Disaster guides copied from the Figma guide components (typhoon component, volcanic component, ...). */
export const DISASTER_GUIDES: readonly DisasterGuide[] = [
  {
    topic: 'typhoon',
    title: 'Typhoon Guide',
    phases: {
      before: {
        sections: [
          {
            title: 'Talk to your family about typhoons',
            items: [
              'Spend time together talking about typhoons, why they occur and explain the potential dangers they pose. Make sure everyone knows what to do and where to go if a typhoon strikes.',
            ],
          },
          {
            title: 'Practice your safety plan',
            items: [
              'Choose the safest shelter for all family members. Prepare an "emergency kit" that includes essential items such as non-perishable food, water, medication, a first-aid kit, flashlights, batteries, and important documents. If your house is not strong enough to withstand the storm\'s intensity, you should either evacuate voluntarily or follow evacuation orders from local authorities.',
              'In rural areas: Elevate valuables, store important documents in the safest place, reinforce your home, move vehicles to higher ground, check and prepare a contingency plan for evacuation when ordered by local authorities (it advised to evacuate voluntarily to a safer location). Take advantage of any spare time to harvest agricultural products.',
            ],
          },
          {
            title: 'Know your risk',
            items: [
              'Understand specific typhoon risks in your community, such as the likelihood of typhoons or severe thunderstorms. Stay informed by monitoring weather forecasts and learn about local alert systems so you can receive timely warnings. Save emergency phone numbers for rescue and assistance when needed.',
            ],
          },
          {
            title: 'Trim trees',
            items: [
              'Regularly trim trees and remove dead branches to reduce the risk of them falling during a storm. Secure outdoor items that could be picked up by strong winds and become dangerous projectiles.',
            ],
          },
          {
            title: 'Reinforce your home',
            items: [
              'Consider installing storm shutters or boarding up windows to protect them from high winds and flying debris. Ensure your roof is in good condition and check for areas that may need reinforcing.',
            ],
          },
          {
            title: 'Keep documents safe',
            items: [
              'Store any important papers, like ID papers, elevated above any potential flood lines or in something that can protect against water damage.',
            ],
          },
        ],
      },
      during: {
        sections: [
          {
            title: 'Stay sheltered',
            items: [
              'Remain indoors or at an evacuation center away from glass windows, skylights, and weak structures.',
            ],
          },
          {
            title: 'Evacuate early',
            items: [
              'Leave immediately if authorities order an evacuation or if flooding, storm surge, or structural damage threatens your area.',
            ],
          },
          {
            title: 'Avoid water and hazards',
            items: [
              'Never walk, swim, or drive through floodwaters—they may hide debris, sweep vehicles away, or carry electrical currents.',
            ],
          },
          {
            title: 'Manage utilities and battery',
            items: [
              'Unplug appliances, switch off the main breaker if flooding enters or instructed, check LPG tanks for leaks, and conserve phone battery for emergencies.',
            ],
          },
        ],
      },
      after: {
        sections: [
          { title: 'Wait for clearance', items: ['Stay put until officials declare it safe to return or travel.'] },
          {
            title: 'Watch for physical hazards',
            items: [
              'Stay clear of downed power lines, damaged buildings, uprooted trees, and wildlife or snakes displaced by water.',
            ],
          },
          {
            title: 'Make water and food safe',
            items: [
              'Boil questionable water for at least three minutes or use safe bottled water, and throw out perishable food that lost refrigeration or contacted floodwater.',
            ],
          },
          {
            title: 'Check electricals and clean safely',
            items: [
              'Inspect outlets and wiring for moisture before restoring power, wear protective gear when cleaning mud or debris, and empty stagnant water to prevent mosquito breeding.',
            ],
          },
          {
            title: 'Document and report',
            items: [
              'Take photos of property damage for insurance or assistance, check on neighbors, and contact emergency services,',
            ],
          },
        ],
      },
    },
  },
  {
    topic: 'volcanic',
    title: 'Volcanic Guide',
    phases: {
      before: {
        sections: [
          {
            title: 'Monitor alerts and danger zones',
            items: [
              "Follow official updates and alert levels from PHIVOLCS and local authorities, and know your area's designated danger zones and evacuation routes.",
            ],
          },
          {
            title: 'Build a go-bag and home kit',
            items: [
              'Pack at least a 3-day supply of clean drinking water, non-perishable food, N95 masks, goggles, flashlights, extra batteries/power banks, a battery-operated radio, first-aid supplies, maintenance medications, extra cash, and copies of important documents.',
            ],
          },
          {
            title: 'Make a family plan',
            items: [
              'Agree on evacuation routes, meeting points, and communication steps—especially if members are at school or work.',
            ],
          },
          {
            title: 'Harden your home',
            items: [
              'Check roof stability, prepare to seal doors and windows against ash, and cover open water containers.',
            ],
          },
        ],
      },
      during: {
        sections: [
          {
            title: 'Evacuate immediately if ordered',
            items: [
              'Leave right away when authorities issue evacuation orders, and stay out of permanent danger zones, river channels, and low-lying valleys prone to lahars or pyroclastic flows.',
            ],
          },
          {
            title: 'Shelter indoors if not evacuating',
            items: [
              'Close doors and windows, place damp cloths along gaps or drafts, turn off fans or air conditioning that pulls outside air in, and keep pets inside.',
            ],
          },
          {
            title: 'Protect airways, eyes, and skin',
            items: [
              'Wear a well-fitting N95 mask (or damp cloth if unavailable), protective goggles (skip contact lenses), and long sleeves and pants if exposed to ash.',
            ],
          },
          {
            title: 'Avoid driving',
            items: [
              'Ash reduces visibility, clogs engines, and makes roads slick—stay off the roads unless told to evacuate.',
            ],
          },
        ],
      },
      after: {
        sections: [
          {
            title: 'Wait for clearance',
            items: ['Do not return to evacuated areas or restricted zones until authorities declare it safe.'],
          },
          {
            title: 'Watch out for lahars and secondary hazards',
            items: [
              'Stay clear of river channels, gullies, and bridges—especially during or after heavy rain, which can trigger dangerous mudflows even after volcanic activity calms.',
            ],
          },
          {
            title: 'Clean ash safely',
            items: [
              'Wear masks, goggles, and protective clothing. Lightly mist ash with water before sweeping or shoveling so it does not billow into the air, and clear heavy ash from roofs before rain adds weight.',
            ],
          },
          {
            title: 'Check water, food, and power',
            items: [
              'Use safe or bottled water, discard uncovered food exposed to ash, and check wiring and appliances before turning power back on.',
            ],
          },
        ],
      },
    },
  },
  {
    topic: 'landslide',
    title: 'Landslide Guide',
    phases: {
      before: {
        intro:
          'Preparation centers around understanding your local landscape and setting up dynamic household emergency systems.',
        sections: [
          {
            title: 'Assess Local Risk',
            items: [
              'Research whether landslides or mudflows have historically occurred in your area, as they are highly likely to happen in the same channels. You can check community hazard maps provided by local authorities.',
            ],
          },
          {
            title: 'Spot Structural Warning Signs',
            items: [
              'Watch for new cracks forming in plaster, brickwork, foundations, or walkways. Be alert if doors or windows begin sticking or jamming for the first time.',
            ],
          },
          {
            title: 'Monitor the Landscape',
            items: [
              'Look for newly tilted trees, fences, or utility poles, and notice if the ground begins to bulge or shift downward. Watch where storm-water runoff converges on nearby slopes.',
            ],
          },
          {
            title: 'Secure Property',
            items: [
              'Plant deep-rooted ground cover like vetiver grass or bamboo on slopes to minimize erosion. If advised by geotechnical professionals, install retaining walls or deflection channels to divert potential mudflows away from buildings.',
            ],
          },
          {
            title: 'Establish Plans',
            items: [
              'Assemble a grab-and-go emergency kit containing a first-aid kit, water, flashlights, batteries, and non-perishable food. Sign up for local emergency alerts and build a family evacuation plan.',
            ],
          },
        ],
      },
      during: {
        intro: 'When a landslide is imminent or actively occurring, split-second actions save lives.',
        sections: [
          {
            title: 'Stay Awake and Informed',
            items: [
              'During intense storms or prolonged heavy rainfall, stay awake and listen to local news or battery-powered weather radios. Intense, short bursts of rain following long damp periods are exceptionally hazardous.',
            ],
          },
          {
            title: 'Listen for Sounds',
            items: [
              'Pay attention to unusual sounds such as trees cracking, boulders knocking together, or a low rumbling sound that gradually increases in volume.',
            ],
          },
          {
            title: 'Evacuate Immediately',
            items: [
              'If you are near a steep slope or drainage valley and feel unsafe, evacuate right away. Do not wait for an official warning if you see active mud or rock movement.',
            ],
          },
          {
            title: 'Evade the Path',
            items: [
              'If you are outside, run to the nearest high ground away from the slide area. Avoid river valleys, creeks, and low-lying channels where debris flow rapidly accumulates.',
            ],
          },
          {
            title: 'Take Cover Inside',
            items: [
              'If you are trapped indoors, move to an upper story if possible. If escape is completely cut off, shelter under a sturdy piece of furniture and curl into a tight ball to protect your head.',
            ],
          },
        ],
      },
      after: {
        intro: 'The danger does not end when the ground stops moving; secondary hazards present substantial risk.',
        sections: [
          {
            title: 'Avoid the Slide Zone',
            items: [
              'Stay completely away from the slide area. Debris fields remain highly unstable, and additional landslides or structural collapses frequently occur.',
            ],
          },
          {
            title: 'Watch for Flooding',
            items: [
              'Landslides often block river channels and drainage systems, creating sudden, unexpected flash floods upstream or downstream.',
            ],
          },
          {
            title: 'Report Utility Hazards',
            items: [
              'Look for and immediately report broken gas lines, downed power lines, and damaged roads to local authorities. If you smell gas or chemical fumes inside your home, leave immediately.',
            ],
          },
          {
            title: 'Assist Safely',
            items: [
              'Check for injured or trapped individuals near the slide without directly entering the unstable impact zone. Guide professional rescue teams to their locations.',
            ],
          },
          {
            title: 'Evaluate Structural Integrity',
            items: [
              "Have structural engineers or geotechnical experts examine your property's foundation, retaining walls, and surrounding soil stability before moving back in. Replant damaged ground quickly to reduce future erosion.",
            ],
          },
        ],
      },
    },
  },
  {
    topic: 'flood',
    title: 'Flood Guide',
    phases: {
      before: {
        intro:
          'Taking steps ahead of time significantly reduces property damage and ensures your family can evacuate smoothly if required.',
        sections: [
          {
            title: 'Assess and Monitor Risk',
            items: [
              "Check your area's historical threat level. Sign up for local emergency notifications or monitor updates from official meteorological agencies like PAGASA.",
            ],
          },
          {
            title: 'Build a Disaster Go-Bag',
            items: [
              'Pack an easy-to-carry bag containing a three-day supply of water (one gallon per person per day), non-perishable food, flashlights, a battery-powered radio, extra batteries, a first-aid kit, and essential medications.',
            ],
          },
          {
            title: 'Secure Vital Records',
            items: [
              'Keep copies of birth certificates, passports, insurance policies, and medical records in a waterproof, portable container.',
            ],
          },
          {
            title: 'Retrofit Your Property',
            items: [
              'Elevate critical utilities such as your electrical panel, water heater, and air conditioning units above potential flood levels. Install "check valves" in drainage pipes to prevent sewer water from backing up into your home.',
            ],
          },
        ],
      },
      during: {
        intro: 'When flooding occurs, focus entirely on physical safety rather than protecting material items.',
        sections: [
          {
            title: 'Evacuate Early',
            items: [
              'If local officials issue an evacuation order, leave immediately. Follow recommended evacuation routes and do not take shortcuts, as secondary roads may already be blocked or washed out.',
            ],
          },
          {
            title: 'Move to High Ground',
            items: [
              'If you are caught in a flash flood, immediately move to higher terrain or the upper levels of a sturdy building. If you are trapped inside a building, get to the roof rather than locking yourself in an enclosed attic where rising water could trap you.',
            ],
          },
          {
            title: 'Avoid Moving Water',
            items: [
              'Never attempt to walk, swim, or drive through floodwaters. As little as 6 inches of moving water can knock an adult off their feet, and 12 to 24 inches can sweep away most vehicles, including large trucks and SUVs.',
            ],
          },
          {
            title: 'Disconnect Utilities',
            items: [
              'If time permits before evacuating—and only if you can do so safely without standing in water—turn off your home’s main electricity breaker and gas valve to minimize fire and electrocution hazards.',
            ],
          },
        ],
      },
      after: {
        intro:
          'The dangers do not end when the water begins to recede. Returning home requires extreme caution regarding environmental and structural hazards.',
        sections: [
          {
            title: 'Await Official Clearance',
            items: [
              'Do not return to your neighborhood or enter your home until structural engineers and local emergency management authorities declare the area safe.',
            ],
          },
          {
            title: 'Inspect for Hidden Hazards',
            items: [
              'Watch for downed power lines, exposed wiring, gas leaks, and weakened foundations or flooring before entering any structure. Do not turn on your electricity until a licensed professional has thoroughly inspected your electrical system.',
            ],
          },
          {
            title: 'Wear Protective Gear',
            items: [
              'When cleaning up, wear heavy-duty rubber boots, gloves, and N95 masks to prevent skin contact or inhalation of dangerous mold, sewage, and chemical contaminants left behind by residual water.',
            ],
          },
          {
            title: 'Discard Contaminated Items',
            items: [
              'Throw away any food, beverages, or medicines that came into contact with floodwaters. If your local tap water supply is under a boil advisory, use bottled water or boil utility water vigorously for at least 10 minutes before consumption.',
            ],
          },
          {
            title: 'Drain Basements Gradually',
            items: [
              'If your basement or lower level is filled with water, pump it out gradually, roughly one-third of the total volume per day. Draining the water too quickly can cause a sudden shift in external soil pressure, resulting in a total collapse of the foundation walls.',
            ],
          },
        ],
      },
    },
  },
  {
    topic: 'earthquake',
    title: 'Earthquake Guide',
    phases: {
      before: {
        intro:
          'Preparation focuses on safeguarding your home and establishing communication protocols before shaking occurs.',
        sections: [
          {
            title: 'Secure Heavy Items',
            items: [
              'Anchor tall furniture, bookcases, wardrobes, and large appliances to wall studs to prevent tipping. Move heavy objects to lower shelves.',
            ],
          },
          {
            title: 'Pack a Go-Bag',
            items: [
              'Keep a self-sustaining emergency kit with food, water, medications, a flashlight, a battery-powered radio, extra batteries, sturdy shoes, and important documents.',
            ],
          },
          {
            title: 'Create a Communication Plan',
            items: ['Identify an out-of-state emergency contact and a designated family meeting place.'],
          },
          {
            title: 'Learn Utility Shutoffs',
            items: ["Know exactly how and when to turn off your home's gas, electricity, and water supplies."],
          },
          {
            title: 'Set Up Alerts',
            items: [
              'Enable mobile notifications like emergency alerts or regional earthquake early warning apps on your smartphone.',
            ],
          },
        ],
      },
      during: {
        intro: 'Your reaction depends entirely on your immediate surroundings when the shaking begins.',
        sections: [
          {
            title: 'If Indoors',
            items: [
              'Practice DROP, COVER and HOLD ON. Drop onto your hands and knees, cover your head and neck under a sturdy desk or table, and hold on until the shaking stops. Stay away from windows, glass, and exterior walls. Do not use elevators.',
            ],
          },
          { title: 'If in Bed', items: ['Stay there, turn face down, and protect your head and neck with a pillow.'] },
          {
            title: 'If Outdoors',
            items: [
              'Move to an open area away from buildings, power lines, streetlights, trees, and overhead hazards, then drop to the ground.',
            ],
          },
          {
            title: 'If Driving',
            items: [
              'Pull over safely to a clear area away from overpasses, bridges, trees, and power lines. Set the parking brake and remain inside the vehicle.',
            ],
          },
        ],
      },
      after: {
        intro:
          'The moments following an earthquake carry secondary risks such as aftershocks, fires, and structural collapses.',
        sections: [
          {
            title: 'Expect Aftershocks',
            items: [
              'Be prepared for additional tremors and repeat the "Drop, Cover, and Hold On" protocol if shaking resumes.',
            ],
          },
          {
            title: 'Check for Injuries',
            items: ['Administer basic first aid to yourself and those nearby before checking for secondary hazards.'],
          },
          {
            title: 'Inspect Utilities',
            items: [
              'Check for gas leaks (evacuate immediately if you smell gas), downed power lines, and structural damage. Do not use matches, lighters, or open flames due to potential gas leaks.',
            ],
          },
          {
            title: 'Evacuate Carefully',
            items: [
              'Exit damaged buildings using the stairs, not elevators. If near a coastline and the shaking lasts for an extended period, immediately move inland or to higher ground to avoid potential tsunamis.',
            ],
          },
          {
            title: 'Stay Informed',
            items: [
              "Monitor a battery-powered radio or official local authorities' channels for emergency updates and evacuation routing. Keep phone lines clear for emergency services.",
            ],
          },
        ],
      },
    },
  },
  {
    topic: 'fire',
    title: 'Fire Guide',
    phases: {
      before: {
        intro: 'Preparation focuses on mitigating fire hazards and establishing a flawless escape routine.',
        sections: [
          {
            title: 'Smoke & CO Alarms',
            items: [
              'Test smoke and Carbon Monoxide (CO) detectors monthly. Replace detector batteries every six months and replace the entire unit every 10 years.',
            ],
          },
          {
            title: 'Escape Plan',
            items: [
              'Map out at least two clear exits for every room. Conduct family fire drills across different times of the day to build muscle memory.',
            ],
          },
          {
            title: 'Fire Extinguishers',
            items: [
              'Place multi-purpose ABC fire extinguishers on every floor, specifically near exits in the kitchen and garage. Master the PASS method: Pull the pin, Aim at the base, Squeeze the handle, and Sweep side-to-side.',
            ],
          },
          {
            title: 'Hazard Mitigation',
            items: [
              'Avoid overloading electrical sockets and replace frayed wires. Keep flammable items, heaters, and open flames at least 3 feet away from curtains or furniture. Never store gasoline or volatile chemicals indoors.',
            ],
          },
        ],
      },
      during: {
        intro:
          'When a fire triggers, survival depends entirely on immediate, calm execution without stopping to gather belongings.',
        sections: [
          {
            title: 'Crawl Low',
            items: [
              'Smoke and toxic gases rise. Fall to the floor and crawl on your hands and knees to stay below the smoke layer where air is cleanest.',
            ],
          },
          {
            title: 'Check Doors',
            items: [
              'Before opening any closed door, feel it with the back of your hand. If it is hot, do not open it; use your alternative escape route.',
            ],
          },
          {
            title: 'No Elevators',
            items: [
              'Always use the stairs. Power grid failures can trap elevator cars between floors during a live fire.',
            ],
          },
          {
            title: 'Stop, Drop, and Roll',
            items: [
              'If your clothes ignite, immediately stop running, drop to the ground, cover your face, and roll back and forth to smother the flames.',
            ],
          },
          {
            title: 'If Trapped',
            items: [
              'Close all doors between you and the fire. Seal the cracks around doors and vents with wet towels or clothing. Wave a bright cloth or white sheet out of a window to signal rescue teams.',
            ],
          },
        ],
      },
      after: {
        intro:
          'The period following a fire requires extreme caution due to hidden structural, chemical, and environmental dangers.',
        sections: [
          {
            title: 'Wait for Clearance',
            items: [
              'Never re-enter a burned structure until local fire department officials explicitly declare it structurally safe.',
            ],
          },
          {
            title: 'Inspect for Hazards',
            items: [
              'Watch out for weakened floors, loose debris, exposed electrical wiring, and the smell of gas. Use a flashlight rather than an open flame or match to inspect dark areas, as pockets of leaking gas may ignite.',
            ],
          },
          {
            title: 'Document and Report',
            items: [
              'Take comprehensive photos and videos of all property damage for insurance adjusters. Request a formal copy of the fire report from local authorities.',
            ],
          },
          {
            title: 'Health and Support',
            items: [
              'Seek medical evaluations for anyone exposed to heavy smoke inhalation. Do not forget to prioritize mental health check-ins and counseling services for family members processing the trauma.',
            ],
          },
        ],
      },
    },
  },
];
