/** IATA codes of the cities visitors are most likely to write from, in French and English. */
const CODES: Record<string, string> = Object.fromEntries(
  `lome LFW, kara LRL, cotonou COO, accra ACC, lagos LOS, abuja ABV, abidjan ABJ, ouagadougou OUA, bamako BKO,
  niamey NIM, dakar DKR, conakry CKY, freetown FNA, monrovia MLW, nouakchott NKC, douala DLA, yaounde YAO,
  libreville LBV, brazzaville BZV, kinshasa FIH, ndjamena NDJ, bangui BGF, casablanca CMN, rabat RBA,
  marrakech RAK, tunis TUN, alger ALG, algiers ALG, le caire CAI, cairo CAI, addis abeba ADD, addis ababa ADD,
  nairobi NBO, kigali KGL, johannesburg JNB, le cap CPT, cape town CPT, luanda LAD, antananarivo TNR,
  paris PAR, lyon LYS, marseille MRS, toulouse TLS, bordeaux BOD, nantes NTE, lille LIL, nice NCE,
  strasbourg SXB, montpellier MPL, rennes RNS, bruxelles BRU, brussels BRU, geneve GVA, geneva GVA, zurich ZRH,
  luxembourg LUX, londres LON, london LON, manchester MAN, dublin DUB, amsterdam AMS, berlin BER, munich MUC,
  francfort FRA, frankfurt FRA, hambourg HAM, hamburg HAM, madrid MAD, barcelone BCN, barcelona BCN,
  lisbonne LIS, lisbon LIS, porto OPO, rome ROM, milan MIL, vienne VIE, vienna VIE, prague PRG, varsovie WAW,
  warsaw WAW, stockholm STO, oslo OSL, copenhague CPH, copenhagen CPH, helsinki HEL, istanbul IST, athenes ATH,
  athens ATH, montreal YUL, quebec YQB, toronto YYZ, ottawa YOW, vancouver YVR, new york NYC, washington WAS,
  boston BOS, chicago CHI, atlanta ATL, miami MIA, houston HOU, dallas DFW, san francisco SFO, los angeles LAX,
  seattle SEA, mexico MEX, sao paulo SAO, rio de janeiro RIO, buenos aires BUE, dubai DXB, doha DOH,
  abu dhabi AUH, beyrouth BEY, beirut BEY, mumbai BOM, delhi DEL, pekin PEK, beijing PEK, shanghai PVG,
  hong kong HKG, tokyo TYO, seoul ICN, singapour SIN, singapore SIN, sydney SYD, melbourne MEL`
    .split(",")
    .map((entry) => entry.trim())
    .map((entry) => [entry.slice(0, -4), entry.slice(-3)]),
);

/** Capitals from A to Z and digits only: what a boarding pass bar code can hold. */
export const plainCapitals = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z\d]+/g, " ")
    .trim();

/** The IATA code of a city, or three of its own letters for a place without one we know. */
export function cityCode(city: string): string | null {
  const plain = plainCapitals(city);
  const known = CODES[plain.toLowerCase()];
  if (known) return known;
  const words = plain.split(" ");
  const letters = words.length > 2 ? words.map((word) => word[0]).join("") : words.join("");
  return letters.length < 3 ? null : letters.slice(0, 3);
}
