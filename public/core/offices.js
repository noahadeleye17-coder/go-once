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

const OFFICES = {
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
