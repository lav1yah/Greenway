export interface Locality {
  id: string
  name: string
  lat: number
  lng: number
}

export interface City {
  id: string
  name: string
  hasMetro: boolean
  metroName: string
  roadFactor: number
  localities: Locality[]
}

export const CITIES: City[] = [
  {
    id: "bengaluru",
    name: "Bengaluru",
    hasMetro: true,
    metroName: "Namma Metro",
    roadFactor: 1.35,
    localities: [
      { id: "indiranagar", name: "Indiranagar", lat: 12.9784, lng: 77.6408 },
      { id: "mg-road", name: "MG Road", lat: 12.9756, lng: 77.6066 },
      { id: "koramangala", name: "Koramangala", lat: 12.9352, lng: 77.6245 },
      { id: "hsr", name: "HSR Layout", lat: 12.9121, lng: 77.6446 },
      { id: "jayanagar", name: "Jayanagar", lat: 12.925, lng: 77.5938 },
      { id: "hebbal", name: "Hebbal", lat: 13.0358, lng: 77.597 },
      { id: "whitefield", name: "Whitefield", lat: 12.9698, lng: 77.75 },
      { id: "e-city", name: "Electronic City", lat: 12.8456, lng: 77.6603 },
    ],
  },
  {
    id: "delhi",
    name: "Delhi NCR",
    hasMetro: true,
    metroName: "Delhi Metro",
    roadFactor: 1.3,
    localities: [
      { id: "cp", name: "Connaught Place", lat: 28.6315, lng: 77.2167 },
      { id: "saket", name: "Saket", lat: 28.5245, lng: 77.2066 },
      { id: "dwarka", name: "Dwarka", lat: 28.5921, lng: 77.046 },
      { id: "noida-62", name: "Noida Sector 62", lat: 28.6279, lng: 77.3649 },
      { id: "gurugram-cyber", name: "Gurugram Cyber City", lat: 28.495, lng: 77.0895 },
      { id: "rohini", name: "Rohini", lat: 28.7495, lng: 77.0565 },
    ],
  },
  {
    id: "mumbai",
    name: "Mumbai",
    hasMetro: true,
    metroName: "Mumbai Metro",
    roadFactor: 1.35,
    localities: [
      { id: "colaba", name: "Colaba", lat: 18.9067, lng: 72.8147 },
      { id: "dadar", name: "Dadar", lat: 19.0178, lng: 72.8478 },
      { id: "bandra", name: "Bandra", lat: 19.0596, lng: 72.8295 },
      { id: "andheri", name: "Andheri", lat: 19.1136, lng: 72.8697 },
      { id: "powai", name: "Powai", lat: 19.1176, lng: 72.906 },
      { id: "thane", name: "Thane", lat: 19.2183, lng: 72.9781 },
    ],
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    hasMetro: true,
    metroName: "Hyderabad Metro",
    roadFactor: 1.3,
    localities: [
      { id: "hitech", name: "HITEC City", lat: 17.4435, lng: 78.3772 },
      { id: "gachibowli", name: "Gachibowli", lat: 17.4401, lng: 78.3489 },
      { id: "banjara", name: "Banjara Hills", lat: 17.4126, lng: 78.4482 },
      { id: "secunderabad", name: "Secunderabad", lat: 17.4399, lng: 78.4983 },
      { id: "charminar", name: "Charminar", lat: 17.3616, lng: 78.4747 },
      { id: "uppal", name: "Uppal", lat: 17.4058, lng: 78.5591 },
    ],
  },
  {
    id: "chandigarh",
    name: "Chandigarh / Mohali",
    hasMetro: false,
    metroName: "",
    roadFactor: 1.25,
    localities: [
      { id: "sec-17", name: "Sector 17", lat: 30.7415, lng: 76.7822 },
      { id: "sec-35", name: "Sector 35", lat: 30.7228, lng: 76.7595 },
      { id: "it-park", name: "IT Park", lat: 30.7276, lng: 76.8442 },
      { id: "mohali-70", name: "Mohali Sector 70", lat: 30.6975, lng: 76.7179 },
      { id: "kharar", name: "Kharar", lat: 30.7499, lng: 76.6411 },
      { id: "panchkula", name: "Panchkula", lat: 30.6942, lng: 76.8606 },
    ],
  },
  {
    id: "pune",
    name: "Pune",
    hasMetro: true,
    metroName: "Pune Metro",
    roadFactor: 1.32,
    localities: [
      { id: "shivajinagar", name: "Shivajinagar", lat: 18.5308, lng: 73.8475 },
      { id: "koregaon", name: "Koregaon Park", lat: 18.5362, lng: 73.894 },
      { id: "kothrud", name: "Kothrud", lat: 18.5074, lng: 73.8077 },
      { id: "hinjewadi", name: "Hinjewadi", lat: 18.5913, lng: 73.7389 },
      { id: "viman-nagar", name: "Viman Nagar", lat: 18.5679, lng: 73.9143 },
      { id: "hadapsar", name: "Hadapsar", lat: 18.5089, lng: 73.9259 },
    ],
  },
  {
    id: "chennai",
    name: "Chennai",
    hasMetro: true,
    metroName: "Chennai Metro",
    roadFactor: 1.3,
    localities: [
      { id: "t-nagar", name: "T. Nagar", lat: 13.0418, lng: 80.2341 },
      { id: "adyar", name: "Adyar", lat: 13.0012, lng: 80.2565 },
      { id: "anna-nagar", name: "Anna Nagar", lat: 13.085, lng: 80.2101 },
      { id: "velachery", name: "Velachery", lat: 12.9815, lng: 80.218 },
      { id: "omr", name: "OMR (Sholinganallur)", lat: 12.901, lng: 80.2279 },
      { id: "central", name: "Chennai Central", lat: 13.0827, lng: 80.2707 },
    ],
  },
  {
    id: "kolkata",
    name: "Kolkata",
    hasMetro: true,
    metroName: "Kolkata Metro",
    roadFactor: 1.33,
    localities: [
      { id: "park-street", name: "Park Street", lat: 22.5535, lng: 88.3525 },
      { id: "salt-lake", name: "Salt Lake Sector V", lat: 22.5735, lng: 88.4331 },
      { id: "new-town", name: "New Town", lat: 22.5867, lng: 88.4748 },
      { id: "howrah", name: "Howrah", lat: 22.5958, lng: 88.2636 },
      { id: "ballygunge", name: "Ballygunge", lat: 22.528, lng: 88.3659 },
      { id: "dumdum", name: "Dum Dum", lat: 22.642, lng: 88.4312 },
    ],
  },
  {
    id: "ahmedabad",
    name: "Ahmedabad",
    hasMetro: true,
    metroName: "Ahmedabad Metro",
    roadFactor: 1.28,
    localities: [
      { id: "navrangpura", name: "Navrangpura", lat: 23.0365, lng: 72.5611 },
      { id: "sg-highway", name: "SG Highway", lat: 23.0497, lng: 72.5117 },
      { id: "maninagar", name: "Maninagar", lat: 22.9962, lng: 72.601 },
      { id: "bopal", name: "Bopal", lat: 23.0338, lng: 72.4633 },
      { id: "gandhinagar", name: "GIFT City / Gandhinagar", lat: 23.1645, lng: 72.6832 },
    ],
  },
  {
    id: "jaipur",
    name: "Jaipur",
    hasMetro: true,
    metroName: "Jaipur Metro",
    roadFactor: 1.28,
    localities: [
      { id: "mi-road", name: "MI Road", lat: 26.9154, lng: 75.8081 },
      { id: "malviya-nagar", name: "Malviya Nagar", lat: 26.8549, lng: 75.8243 },
      { id: "vaishali-nagar", name: "Vaishali Nagar", lat: 26.9115, lng: 75.7434 },
      { id: "mansarovar", name: "Mansarovar", lat: 26.8686, lng: 75.764 },
      { id: "sitapura", name: "Sitapura", lat: 26.7842, lng: 75.8453 },
    ],
  },
  {
    id: "kochi",
    name: "Kochi",
    hasMetro: true,
    metroName: "Kochi Metro",
    roadFactor: 1.35,
    localities: [
      { id: "mg-road-kochi", name: "MG Road", lat: 9.9715, lng: 76.2836 },
      { id: "edappally", name: "Edappally", lat: 10.0261, lng: 76.3125 },
      { id: "kakkanad", name: "Kakkanad (Infopark)", lat: 10.0159, lng: 76.3419 },
      { id: "aluva", name: "Aluva", lat: 10.1004, lng: 76.357 },
      { id: "fort-kochi", name: "Fort Kochi", lat: 9.9658, lng: 76.2421 },
    ],
  },
  {
    id: "lucknow",
    name: "Lucknow",
    hasMetro: true,
    metroName: "Lucknow Metro",
    roadFactor: 1.28,
    localities: [
      { id: "hazratganj", name: "Hazratganj", lat: 26.8467, lng: 80.9462 },
      { id: "gomti-nagar", name: "Gomti Nagar", lat: 26.851, lng: 80.9963 },
      { id: "alambagh", name: "Alambagh", lat: 26.8141, lng: 80.9038 },
      { id: "indira-nagar", name: "Indira Nagar", lat: 26.8834, lng: 80.9934 },
      { id: "airport-lko", name: "Amausi Airport", lat: 26.7606, lng: 80.8893 },
    ],
  },
  {
    id: "indore",
    name: "Indore",
    hasMetro: true,
    metroName: "Indore Metro",
    roadFactor: 1.28,
    localities: [
      { id: "rajwada", name: "Rajwada", lat: 22.7196, lng: 75.8577 },
      { id: "vijay-nagar", name: "Vijay Nagar", lat: 22.7533, lng: 75.8937 },
      { id: "palasia", name: "Palasia", lat: 22.7244, lng: 75.8839 },
      { id: "bhawarkua", name: "Bhawarkua", lat: 22.6926, lng: 75.8676 },
      { id: "rau", name: "Rau", lat: 22.6341, lng: 75.8056 },
    ],
  },
  {
    id: "guwahati",
    name: "Guwahati",
    hasMetro: false,
    metroName: "",
    roadFactor: 1.32,
    localities: [
      { id: "paltan-bazar", name: "Paltan Bazar", lat: 26.1818, lng: 91.7513 },
      { id: "gs-road", name: "GS Road (Dispur)", lat: 26.1445, lng: 91.7867 },
      { id: "zoo-road", name: "Zoo Road", lat: 26.1656, lng: 91.7788 },
      { id: "jalukbari", name: "Jalukbari", lat: 26.1536, lng: 91.662 },
      { id: "khanapara", name: "Khanapara", lat: 26.1205, lng: 91.8168 },
    ],
  },
  {
    id: "bhopal",
    name: "Bhopal",
    hasMetro: false,
    metroName: "",
    roadFactor: 1.28,
    localities: [
      { id: "mp-nagar", name: "MP Nagar", lat: 23.2313, lng: 77.4326 },
      { id: "arera-colony", name: "Arera Colony", lat: 23.2132, lng: 77.4347 },
      { id: "new-market", name: "New Market", lat: 23.2356, lng: 77.4005 },
      { id: "kolar-road", name: "Kolar Road", lat: 23.1765, lng: 77.4193 },
      { id: "bhel", name: "BHEL", lat: 23.2335, lng: 77.4728 },
    ],
  },
]

export function getCity(id: string): City {
  return CITIES.find((c) => c.id === id) ?? CITIES[0]
}