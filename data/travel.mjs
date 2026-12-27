// Prices behind the travel calculators. Update these figures, then run: node build.mjs
// Sources are listed on the calculators page (build.mjs, "tools.html").
export const travel={
 checked:'27 December 2026',
 usd:12.035,          // cedis for one US dollar, Bank of Ghana, 24 Dec 2026
 cfa:614,             // CFA francs for one US dollar (fixed to the euro at 655.957)
 ngn:1396.5,          // naira for one US dollar, official close 24 Dec 2026
 petrol:13.80,diesel:17.28, // GOIL pump prices, 16 to 31 Dec 2026
 // published coach fares in cedis, [lowest, highest]
 coach:{
  Accra:{Kumasi:[125,150],'Sekondi-Takoradi':[110,140],'Cape Coast':[110,140],Tamale:[245,360],Ho:[75,75],Aflao:[85,85],Bolgatanga:[260,410],Wa:[275,275],Techiman:[170,200],Sunyani:[170,200],Bekwai:[170,170],Hamile:[450,450],Bawku:[340,430],Navrongo:[420,420],Paga:[420,420],Garu:[350,350],Wenchi:[180,180],'Dormaa Ahenkro':[220,220],Sampa:[230,230],Drobo:[180,220],Kintampo:[220,220],Nkoranza:[210,210],Juaboso:[220,220],Goaso:[200,200],'Dunkwa-on-Offin':[160,190],Mampong:[170,170],Obuasi:[180,180],Tarkwa:[150,150],Enchi:[190,190],Asankragua:[180,180],'Wassa-Akropong':[200,200]},
  Kumasi:{'Sekondi-Takoradi':[145,145],Tamale:[145,210],Wa:[190,240]}},
 // one-way fares from Accra in cedis, [ordinary lowest seen, Christmas peak seen]; seen:false means our estimate
 air:{Kumasi:{f:[1140,1690],seen:true},Tamale:{f:[1310,2280],seen:true},'Sekondi-Takoradi':{f:[1250,2590],seen:true},Sunyani:{f:[1200,2300],seen:false}},
 // return flights from Accra in US dollars; seen:false means our estimate from distance
 africa:[
  {"c": "Algeria", "city": "Algiers", "a": "ALG", "km": 3474, "f": [720, 1270], "seen": false, "v": "visa", "days": 0, "vc": 100},
  {"c": "Angola", "city": "Luanda", "a": "NBJ", "km": 2225, "f": [670, 1170], "seen": false, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Benin", "city": "Cotonou", "a": "COO", "km": 294, "f": [600, 1030], "seen": false, "v": "free", "days": 90, "vc": 0, "road": [20000, "CFA"]},
  {"c": "Botswana", "city": "Gaborone", "a": "GBE", "km": 4385, "f": [750, 1340], "seen": false, "v": "free", "days": 0, "vc": 0},
  {"c": "Burkina Faso", "city": "Ouagadougou", "a": "OUA", "km": 764, "f": [602, 869], "seen": true, "v": "free", "days": 0, "vc": 0, "warn": 1},
  {"c": "Burundi", "city": "Bujumbura", "a": "BJM", "km": 3422, "f": [720, 1260], "seen": false, "v": "arrival", "days": 0, "vc": 80},
  {"c": "Cameroon", "city": "Douala", "a": "DLA", "km": 1110, "f": [1073, 1485], "seen": true, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Cape Verde", "city": "Praia", "a": "RAI", "km": 2751, "f": [1279, 1449], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Central African Republic", "city": "Bangui", "a": "BGF", "km": 2074, "f": [670, 1160], "seen": false, "v": "visa", "days": 0, "vc": 100, "warn": 1},
  {"c": "Chad", "city": "N'Djamena", "a": "NDJ", "km": 1819, "f": [660, 1140], "seen": false, "v": "evisa", "days": 0, "vc": 80, "warn": 1},
  {"c": "Comoros", "city": "Moroni", "a": "HAH", "km": 5169, "f": [780, 1400], "seen": false, "v": "arrival", "days": 0, "vc": 80},
  {"c": "Congo, Democratic Republic", "city": "Kinshasa", "a": "FIH", "km": 2059, "f": [670, 1160], "seen": false, "v": "evisa", "days": 0, "vc": 80, "warn": 1},
  {"c": "Congo, Republic", "city": "Brazzaville", "a": "BZV", "km": 2033, "f": [670, 1160], "seen": false, "v": "visa", "days": 0, "vc": 100},
  {"c": "Côte d'Ivoire", "city": "Abidjan", "a": "ABJ", "km": 418, "f": [443, 501], "seen": true, "v": "free", "days": 90, "vc": 0, "road": [23000, "CFA"]},
  {"c": "Djibouti", "city": "Djibouti", "a": "JIB", "km": 4805, "f": [770, 1370], "seen": false, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Egypt", "city": "Cairo", "a": "CAI", "km": 4283, "f": [756, 987], "seen": true, "v": "visa", "days": 0, "vc": 100},
  {"c": "Equatorial Guinea", "city": "Malabo", "a": "SSG", "km": 1005, "f": [630, 1080], "seen": false, "v": "evisa", "days": 0, "vc": 75},
  {"c": "Eritrea", "city": "Asmara", "a": "ASM", "km": 4398, "f": [760, 1340], "seen": false, "v": "visa", "days": 0, "vc": 100},
  {"c": "Eswatini", "city": "Manzini", "a": "SHO", "km": 4943, "f": [1031, 1187], "seen": true, "v": "free", "days": 30, "vc": 0},
  {"c": "Ethiopia", "city": "Addis Ababa", "a": "ADD", "km": 4312, "f": [854, 1522], "seen": true, "v": "either", "days": 0, "vc": 80},
  {"c": "Gabon", "city": "Libreville", "a": "LBV", "km": 1207, "f": [630, 1090], "seen": false, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Gambia", "city": "Banjul", "a": "BJL", "km": 2001, "f": [774, 1022], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Guinea", "city": "Conakry", "a": "CKY", "km": 1546, "f": [810, 1259], "seen": true, "v": "free", "days": 0, "vc": 0},
  {"c": "Guinea-Bissau", "city": "Bissau", "a": "OXB", "km": 1839, "f": [660, 1140], "seen": false, "v": "free", "days": 90, "vc": 0},
  {"c": "Kenya", "city": "Nairobi", "a": "NBO", "km": 4191, "f": [673, 907], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Lesotho", "city": "Maseru", "a": "MSU", "km": 4895, "f": [770, 1380], "seen": false, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Liberia", "city": "Monrovia", "a": "ROB", "km": 1130, "f": [459, 598], "seen": true, "v": "free", "days": 0, "vc": 0},
  {"c": "Libya", "city": "Tripoli", "a": "MJI", "km": 3338, "f": [720, 1260], "seen": false, "v": "evisa", "days": 0, "vc": 80, "warn": 1},
  {"c": "Madagascar", "city": "Antananarivo", "a": "TNR", "km": 5882, "f": [810, 1450], "seen": false, "v": "either", "days": 0, "vc": 80},
  {"c": "Malawi", "city": "Lilongwe", "a": "LLW", "km": 4323, "f": [750, 1330], "seen": false, "v": "free", "days": 90, "vc": 0},
  {"c": "Mali", "city": "Bamako", "a": "BKO", "km": 1150, "f": [833, 1113], "seen": true, "v": "free", "days": 0, "vc": 0, "warn": 1},
  {"c": "Mauritania", "city": "Nouakchott", "a": "NKC", "km": 2222, "f": [670, 1170], "seen": false, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Mauritius", "city": "Port Louis", "a": "MRU", "km": 6946, "f": [1174, 1594], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Morocco", "city": "Casablanca", "a": "CMN", "km": 3181, "f": [941, 1339], "seen": true, "v": "eta", "days": 0, "vc": 80},
  {"c": "Mozambique", "city": "Maputo", "a": "MPM", "km": 4976, "f": [780, 1380], "seen": false, "v": "free", "days": 30, "vc": 0},
  {"c": "Namibia", "city": "Windhoek", "a": "WDH", "km": 3665, "f": [738, 1069], "seen": true, "v": "either", "days": 0, "vc": 80},
  {"c": "Niger", "city": "Niamey", "a": "NIM", "km": 913, "f": [1104, 1183], "seen": true, "v": "free", "days": 0, "vc": 0, "warn": 1},
  {"c": "Nigeria", "city": "Lagos", "a": "LOS", "km": 400, "f": [349, 389], "seen": true, "v": "free", "days": 0, "vc": 0, "road": [105000, "NGN"]},
  {"c": "Rwanda", "city": "Kigali", "a": "KGL", "km": 3470, "f": [631, 782], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "São Tomé and Príncipe", "city": "São Tomé", "a": "TMS", "km": 959, "f": [435, 699], "seen": true, "v": "evisa", "days": 0, "vc": 80},
  {"c": "Senegal", "city": "Dakar", "a": "DSS", "km": 2105, "f": [992, 1244], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Seychelles", "city": "Victoria", "a": "SEZ", "km": 6288, "f": [959, 1278], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Sierra Leone", "city": "Freetown", "a": "FNA", "km": 1476, "f": [814, 978], "seen": true, "v": "free", "days": 0, "vc": 0},
  {"c": "Somalia", "city": "Mogadishu", "a": "MGQ", "km": 5059, "f": [780, 1390], "seen": false, "v": "evisa", "days": 0, "vc": 80, "warn": 1},
  {"c": "South Africa", "city": "Johannesburg", "a": "JNB", "km": 4674, "f": [619, 801], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "South Sudan", "city": "Juba", "a": "JUB", "km": 3518, "f": [720, 1270], "seen": false, "v": "evisa", "days": 0, "vc": 80, "warn": 1},
  {"c": "Sudan", "city": "Port Sudan", "a": "PZU", "km": 4327, "f": [750, 1330], "seen": false, "v": "visa", "days": 0, "vc": 100, "warn": 1},
  {"c": "Tanzania", "city": "Dar es Salaam", "a": "DAR", "km": 4584, "f": [708, 916], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Togo", "city": "Lomé", "a": "LFW", "km": 169, "f": [655, 785], "seen": true, "v": "free", "days": 0, "vc": 0, "road": [9000, "CFA"]},
  {"c": "Tunisia", "city": "Tunis", "a": "TUN", "km": 3632, "f": [730, 1280], "seen": false, "v": "visa", "days": 0, "vc": 100},
  {"c": "Uganda", "city": "Entebbe", "a": "EBB", "km": 3672, "f": [507, 656], "seen": true, "v": "free", "days": 90, "vc": 0},
  {"c": "Zambia", "city": "Lusaka", "a": "LUN", "km": 3919, "f": [836, 962], "seen": true, "v": "either", "days": 0, "vc": 80},
  {"c": "Zimbabwe", "city": "Harare", "a": "HRE", "km": 4314, "f": [594, 796], "seen": true, "v": "free", "days": 90, "vc": 0}
 ]};
