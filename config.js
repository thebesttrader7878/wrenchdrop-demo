// Change BRAND here to rename the whole site.
module.exports = {
  BRAND: process.env.BRAND || 'WrenchDrop',
  TAGLINE: 'Mobile mechanics across Dallas',
  CITY: 'Dallas',
  DEPOSIT: 25, // demo only, never charged
  DEFAULT_CUT: 20,
  JOBS: [
    { id: 'diag', name: 'Check engine diagnostic', price: 89, time: '30 to 60 min', note: 'Scan, test and a plain answer on what is wrong.' },
    { id: 'oil', name: 'Full synthetic oil change', price: 79, time: '30 min', note: 'Oil, filter and a quick look under the hood.' },
    { id: 'battery', name: 'Battery replacement', price: 179, time: '30 to 45 min', note: 'New battery installed and charging system tested.' },
    { id: 'brakes-front', name: 'Front brake pads', price: 159, time: '1 hr', note: 'Per axle. Pads installed, brakes tested.' },
    { id: 'brakes-rotors', name: 'Brake pads + rotors', price: 349, time: '1.5 to 2 hr', note: 'Per axle. New pads and rotors.' },
    { id: 'alternator', name: 'Alternator replacement', price: 399, time: '1.5 to 3 hr', note: 'Swap plus charging test before we leave.' },
    { id: 'starter', name: 'Starter replacement', price: 379, time: '1 to 3 hr', note: 'For the click, no crank kind of morning.' },
    { id: 'belt', name: 'Serpentine belt', price: 129, time: '30 to 60 min', note: 'New belt, tensioner checked.' },
    { id: 'plugs', name: 'Spark plugs (4 cyl)', price: 169, time: '1 to 2 hr', note: 'V6 and V8 quoted on your vehicle.' },
    { id: 'thermostat', name: 'Thermostat replacement', price: 189, time: '1 to 2 hr', note: 'Thermostat, gasket and coolant top off.' },
    { id: 'waterpump', name: 'Water pump replacement', price: 449, time: '2 to 4 hr', note: 'Externally mounted pumps. Coolant included.' },
    { id: 'radiator', name: 'Radiator replacement', price: 449, time: '1.5 to 3 hr', note: 'Radiator swap, coolant fill and bleed.' },
    { id: 'ac', name: 'A/C recharge', price: 149, time: '45 min', note: 'Recharge plus leak check. Dallas summers, right?' },
    { id: 'inspection', name: 'Pre-purchase inspection', price: 129, time: '1 hr', note: 'Buying used? We check it before you pay.' }
  ],
  AREAS: ['Downtown', 'Uptown', 'Deep Ellum', 'Oak Lawn', 'Bishop Arts', 'Oak Cliff', 'Lakewood', 'Lower Greenville', 'East Dallas', 'Knox/Henderson', 'Design District', 'Cedars', 'Fair Park', 'Medical District', 'Love Field', 'Preston Hollow', 'North Dallas', 'Lake Highlands', 'Pleasant Grove', 'Irving', 'Garland', 'Richardson', 'Mesquite', 'Other (type it in)'],
  MAKES: ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Nissan', 'Jeep', 'Hyundai', 'Kia', 'BMW', 'Mercedes-Benz', 'GMC', 'Dodge', 'Other'],
  MODELS: {
    Toyota: ['Camry', 'Corolla', 'RAV4', 'Tacoma', 'Tundra', 'Highlander', 'Prius'],
    Honda: ['Civic', 'Accord', 'CR-V', 'Pilot', 'Odyssey'],
    Ford: ['F-150', 'Escape', 'Explorer', 'Focus', 'Fusion', 'Mustang'],
    Chevrolet: ['Silverado', 'Equinox', 'Malibu', 'Tahoe', 'Cruze', 'Traverse'],
    Nissan: ['Altima', 'Rogue', 'Sentra', 'Frontier', 'Maxima'],
    Jeep: ['Wrangler', 'Grand Cherokee', 'Cherokee', 'Compass'],
    Hyundai: ['Elantra', 'Sonata', 'Tucson', 'Santa Fe'],
    Kia: ['Optima', 'Soul', 'Sorento', 'Forte', 'Sportage'],
    BMW: ['3 Series', '5 Series', 'X3', 'X5'],
    'Mercedes-Benz': ['C-Class', 'E-Class', 'GLC'],
    GMC: ['Sierra', 'Terrain', 'Acadia', 'Yukon'],
    Dodge: ['Charger', 'Challenger', 'Ram 1500', 'Durango']
  },
  ENGINES: ['1.5L 4-cyl', '1.8L 4-cyl', '2.0L 4-cyl', '2.0L Turbo', '2.4L 4-cyl', '2.5L 4-cyl', '3.3L V6', '3.5L V6', '3.6L V6', '5.0L V8', '5.3L V8', '5.7L V8'],
  ENGINE_OTHER: 'Other (type)',
  ENGINE_UNSURE: "I'm not sure",
  POPULAR_WINDOW: '10 AM to 12 PM',
  WINDOWS: ['8 to 10 AM', '10 AM to 12 PM', '12 to 2 PM', '2 to 4 PM', '4 to 6 PM', '6 to 8 PM'],
  MECHANICS: [
    { id: 'm1', email: 'mike@demo', password: 'demo123', name: 'Mike R.' },
    { id: 'm2', email: 'luis@demo', password: 'demo123', name: 'Luis G.' },
    { id: 'm3', email: 'dre@demo', password: 'demo123', name: 'Dre W.' }
  ],
  ADMIN: { email: 'seven@demo', password: 'admin123', name: 'Seven' }
};
