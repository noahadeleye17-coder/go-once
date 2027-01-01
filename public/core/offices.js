// Who to call, where the official list of offices is, and when they open. Each fact names its page.
// hours are written the way maps write them, so one reader handles both (see days.js).
// map: what to search for on the map, best first.
const CHECKED = "2027-01-01";
const from = (title, url, type = "official") => ({ title, url, type, checked: CHECKED });

const NIMC = from("NIMC: contact us", "https://nimc.gov.ng/contact-us");
const NIS = from("Nigeria Immigration Service: contact", "https://immigration.gov.ng/?p=contact");
const FRSC = from("FRSC driver's licence site", "https://nigeriadriverslicence.frsc.gov.ng/login");
const NIA = from("NIA Ghana: contact", "https://nia.gov.gh/?p=10491");
const KENYA = from("Kenya Immigration service charter 2025", "https://immigration.go.ke/wp-content/uploads/2025/07/DIRECTORATE-OF-IMMIGRATION-SERVICE-DELIVERY-CHARTER-2025.pdf");
const UIDAI = from("UIDAI: getting help", "https://uidai.gov.in/contact-support/grievance-redressal");
const SIN = from("Contact the SIN program", "https://www.canada.ca/en/employment-social-development/corporate/contact/sin.html");
const DMV = from("California DMV: contact us", "https://www.dmv.ca.gov/contacts/contacts.htm");
const STATE = from("US passports: make an appointment", "https://adoption.state.gov/content/travel/en/passports/get-fast/passport-agencies.html");
const RED_CROSS = from("Red Cross blood: contact us", "https://www.redcrossblood.org/blood-donor-app/blood-app-contact-us.html");
const NHS_111 = { kind: "phone", value: "111", label: "NHS 111, if you need medical help and can't reach your GP", hours: "24/7", source: from("NHS Surrey and Sussex: NHS 111", "https://www.surreysussex.icb.nhs.uk/nhs-111") };

const TECHCABAL = from("TechCabal: bank customer care numbers, May 2026", "https://techcabal.com/2026/05/22/customer-care-numbers-banks-fintechs-nigeria/", "news");
const PRYME = from("Pryme, quoting GTBank's contact page, October 2026", "https://www.mypryme.com/blog/customer-care-numbers-all-nigerian-banks", "guide");
const CBN = from("Legit.ng: how to report a bank to the Central Bank, November 2026", "https://www.legit.ng/business-economy/money/1742254-failed-transfers-missing-funds-how-nigerians-report-banks-cbn-recover-money/", "news");
const JAMB = from("JAMB: offices", "https://www.jamb.gov.ng/Office");
const WAEC = from("WAEC: private candidates' portal", "https://registration.waecdirect.org/");
const NPC = from("National Population Commission: questions and answers", "https://nationalpopulation.gov.ng/faq-vitalreg");
const SHORT_CODES = from("NCC: the same short codes on every network", "https://consumer.ncc.gov.ng/articles/77-harmonized-short-codes-for-all-service-providers-13-new-universal-short-codes");
const bank = (name, value, source = TECHCABAL) => ({ name, contacts: [{ kind: "phone", value, label: `${name} helpline`, source }] });

const OFFICES = {
  // brands: the visitor picks theirs, and gets that one's helpline and branches.
  "ng-bank": {
    country: "NG", zone: "Africa/Lagos", map: ["Bank"],
    brands: {
      label: "Which bank?",
      options: [
        bank("Access Bank", "07002255222377"), bank("FCMB", "07003290000"), bank("Fidelity Bank", "070034335489"), bank("First Bank", "+2342019052326"),
        bank("GTBank", "+2342014480000", PRYME), bank("Sterling Bank", "070078375464"), bank("UBA", "07002255822"), bank("Zenith Bank", "02012787000"),
      ],
    },
    contacts: [
      { kind: "phone", value: "+2347002255226", label: "Central Bank, if your bank didn't solve it in 2 weeks", source: CBN },
      { kind: "email", value: "cpd@cbn.gov.ng", source: CBN },
    ],
    finder: null,
    note: "Each bank sets its own branch hours. Call first, or see what the map says for your branch. No bank will ask for your PIN or password.",
  },
  "ng-sim": {
    country: "NG", zone: "Africa/Lagos", map: ["MTN", "Airtel", "Glo"],
    brands: { label: "Which network?", options: ["MTN", "Airtel", "Glo", "9mobile"].map((name) => ({ name, contacts: [] })) },
    contacts: [
      { kind: "phone", value: "300", label: "Your network's helpline, from your own line", source: SHORT_CODES },
      { kind: "phone", value: "622", label: "NCC, if your network didn't help", hours: "Mo-Sa 08:00-20:00", source: from("NCC: how to complain", "https://www.ncc.gov.ng/sites/default/files/2024-11/Documents/CAB-Consumer_Complaint_Report_202004.pdf") },
    ],
    finder: null,
    note: "Shops set their own hours.",
  },
  "ng-jamb": {
    country: "NG", zone: "Africa/Lagos", map: ["JAMB", "CBT centre"],
    contacts: [
      { kind: "phone", value: "+2348123658955", label: "JAMB support", source: JAMB },
      { kind: "phone", value: "+2347002200016", label: "JAMB support, second line", source: JAMB },
      { kind: "email", value: "enquiries@jamb.gov.ng", source: JAMB },
    ],
    finder: { label: "JAMB's offices in every state", url: JAMB.url },
    note: "JAMB's page doesn't give opening hours. The list of accredited centres is on jamb.gov.ng.",
  },
  "ng-waec": {
    country: "NG", zone: "Africa/Lagos", map: ["WAEC", "West African Examinations Council"],
    contacts: [
      { kind: "phone", value: "07008283272", label: "WAEC portal customer care", source: WAEC },
      { kind: "email", value: "customersupport@vatebra.com", label: "Portal support", source: WAEC },
    ],
    finder: { label: "WAEC Nigeria's site, with its offices under Contact", url: "https://www.waecnigeria.org/" },
    note: "WAEC's pages don't give opening hours for its offices.",
  },
  "ng-birth": {
    country: "NG", zone: "Africa/Lagos", map: ["National Population Commission"],
    contacts: [
      { kind: "phone", value: "+2347000236787", label: "National Population Commission", source: NPC },
      { kind: "email", value: "info@nationalpopulation.gov.ng", source: NPC },
    ],
    finder: { label: "The Commission's website", url: "https://nationalpopulation.gov.ng/" },
    note: "The Commission's page doesn't give opening hours for its centres.",
  },
  "ng-nysc": {
    country: "NG", zone: "Africa/Lagos", map: ["NYSC"],
    contacts: [{ kind: "email", value: "info@nysc.gov.ng", label: "NYSC head office", source: from("Within Nigeria: NYSC offices", "https://www.withinnigeria.com/piece/?p=7633", "news") }],
    finder: { label: "Phone numbers and camp addresses for every state", url: "https://www.withinnigeria.com/piece/2023/12/08/all-nysc-state-secretariats-addresses-in-nigeria-and-their-contact-information/" },
    note: "Your camp, its address and your reporting date are on your call-up letter.",
  },
  "ng-nin": {
    country: "NG", zone: "Africa/Lagos", map: ["NIMC", "National Identity Management Commission"],
    contacts: [
      { kind: "phone", value: "08000616462", label: "Free customer line", source: NIMC },
      { kind: "whatsapp", value: "2347015666971", label: "+234 701 566 6971", source: from("The Guardian Nigeria: NIMC adds WhatsApp support", "https://guardian.ng/?p=2838610", "news") },
      { kind: "email", value: "nimccustomercare@nimc.gov.ng", source: NIMC },
    ],
    finder: { label: "NIMC's list of centres", url: "https://nimc.gov.ng/enrolment-centres" },
    hours: { text: "Mo-Fr 08:00-16:00", label: "NIMC gives these hours in its steps for children. Centres run by partners may differ.", source: from("NIMC: how to enrol", "https://nimc.gov.ng/nin/nin-issuance/") },
  },
  "ng-passport": {
    country: "NG", zone: "Africa/Lagos", map: ["Nigeria Immigration Service", "Passport office"],
    contacts: [
      { kind: "phone", value: "09121900655", label: "Contact centre", hours: "24/7", hoursSource: from("Gazette Nigeria, quoting the Immigration Service", "https://gazettengr.com/?p=467519", "news"), source: NIS },
      { kind: "phone", value: "09121556359", label: "Contact centre, second line", source: NIS },
      { kind: "email", value: "nis.servicom@nigeriaimmigration.gov.ng", source: from("Nigeria Immigration Service agreement 2026", "https://immigration.gov.ng/wp-content/uploads/2026/04/SERVICE-LEVEL-AGREEMENT-2026_.pdf") },
    ],
    finder: null,
    hours: { text: "Mo-Fr 08:00-16:00", label: "Passport service hours in the Immigration Service's 2026 agreement.", source: from("Nigeria Immigration Service agreement 2026", "https://immigration.gov.ng/wp-content/uploads/2026/04/SERVICE-LEVEL-AGREEMENT-2026_.pdf") },
  },
  "ng-licence": {
    country: "NG", zone: "Africa/Lagos", map: ["FRSC", "Driver's Licence Centre"],
    contacts: [
      { kind: "phone", value: "070022553772", label: "FRSC", source: FRSC },
      { kind: "phone", value: "08077690362", label: "FRSC, second line", source: FRSC },
    ],
    finder: { label: "FRSC's list of capture centres", url: "https://nigeriadriverslicence.frsc.gov.ng/capturecenter" },
    note: "We found no official page with opening hours for licence centres.",
  },
  "gh-card": {
    country: "GH", zone: "Africa/Accra", map: ["National Identification Authority", "NIA"],
    contacts: [
      { kind: "phone", value: "0302999306", label: "NIA contact centre", source: NIA },
      { kind: "phone", value: "0549889525", label: "NIA mobile line", source: NIA },
      { kind: "email", value: "info@nia.gov.gh", source: NIA },
    ],
    finder: { label: "NIA's list of registration centres", url: "https://nia.gov.gh/office-locations/" },
    note: "NIA's contact page doesn't give opening hours for its offices.",
  },
  "ke-passport": {
    country: "KE", zone: "Africa/Nairobi", map: ["Immigration", "Nyayo House"],
    contacts: [
      { kind: "phone", value: "+254202222022", label: "Immigration call centre", source: KENYA },
      { kind: "email", value: "info@immigration.go.ke", source: KENYA },
    ],
    finder: { label: "Kenya Immigration's website", url: "https://immigration.go.ke/" },
    note: "Kenya Immigration's service charter doesn't give opening hours.",
  },
  "in-aadhaar": {
    country: "IN", zone: "Asia/Kolkata", map: ["Aadhaar Seva Kendra"],
    hours: { text: "Mo-Su 09:30-17:30", label: "Aadhaar Seva Kendras run by UIDAI. Other centres set their own hours.", source: from("UIDAI: Aadhaar Seva Kendra timings", "https://uidai.gov.in/en/1131-english-uk/faqs/enrolment-update/aadhaar-seva-kendra/15181-what-are-the-timings-of-uidai-asks-aadhaar-seva-kendras.html") },
    contacts: [
      { kind: "phone", value: "1947", label: "Free Aadhaar helpline", hours: "Mo-Sa 07:00-23:00; Su 08:00-17:00", source: UIDAI },
      { kind: "email", value: "help@uidai.gov.in", source: from("UIDAI: contact centre", "https://uidai.gov.in/crm-division") },
    ],
    finder: { label: "About Aadhaar Seva Kendras", url: "https://uidai.gov.in/en/aadhaar-seva-kendra" },
  },
  "ca-sin": {
    country: "CA", zone: null, map: ["Service Canada"],
    contacts: [{ kind: "phone", value: "18662746627", label: "SIN program, free in Canada", hours: "Mo-Fr 08:30-16:30", source: SIN }],
    finder: { label: "SIN program contact page", url: SIN.url },
  },
  "us-realid": {
    country: "US", zone: "America/Los_Angeles", map: ["Department of Motor Vehicles", "DMV"], near: "California",
    contacts: [{ kind: "phone", value: "18007770133", label: "DMV customer service", hours: "Mo-Fr 08:00-17:00", source: DMV }],
    finder: { label: "DMV offices and their hours", url: "https://www.dmv.ca.gov/portal/locations/" },
    note: "Hours differ between DMV offices, and some open only two or three days a week.",
  },
  "us-passport": {
    country: "US", zone: "America/New_York", map: ["Post office"],
    contacts: [{ kind: "phone", value: "18774872778", label: "National Passport Information Center", hours: "Mo-Fr 08:00-22:00; Sa-Su 10:00-15:00", hoursNote: "Eastern Time", source: STATE }],
    finder: { label: "Official search for places that take passport applications", url: "https://passportfacilitylocator.travel.state.gov/" },
    note: "Not every post office takes passport applications. Check the official search first.",
  },
  "us-blood": {
    country: "US", zone: null, map: ["Red Cross blood donation", "American Red Cross"],
    contacts: [{ kind: "phone", value: "18007332767", label: "Red Cross", hours: "24/7", source: RED_CROSS }],
    finder: { label: "Find a blood drive and book", url: "https://www.redcrossblood.org/give.html/find-drive" },
  },
  "uk-gp": {
    country: "GB", zone: "Europe/London", map: ["GP surgery", "Medical centre"],
    contacts: [NHS_111],
    finder: { label: "NHS: find a GP, with phone numbers and hours", url: "https://www.nhs.uk/service-search/find-a-gp" },
  },
  "uk-hospital": {
    country: "GB", zone: "Europe/London", map: ["Hospital"],
    contacts: [NHS_111],
    finder: { label: "NHS: find a hospital and its contact details", url: "https://www.nhs.uk/service-search" },
    note: "For questions about your stay, call the number on your admission letter.",
  },
  schengen: {
    country: null, zone: null, map: ["Consulate", "Visa application centre"],
    contacts: [],
    finder: { label: "EU page: which consulate to use", url: "https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/applying-schengen-visa_en" },
    note: "Each country's consulate has its own number and hours. Search for the country and your city.",
  },
  doctor: { country: null, zone: null, map: ["Clinic", "Doctor"], contacts: [], finder: null, note: "Every clinic has its own number and hours. Find yours on the map." },
  "child-vaccine": { country: null, zone: null, map: ["Clinic", "Health centre"], contacts: [], finder: null, note: "Every clinic has its own number and hours. Find yours on the map." },
};

/** The office facts for one visit, copied so nobody can change the originals. */
export const officeFor = (visitId) => (OFFICES[visitId] ? structuredClone(OFFICES[visitId]) : null);
