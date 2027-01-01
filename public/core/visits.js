// What offices ask for, as published. Every line names the page it came from.
// Nothing here is a guess: where pages disagree, the visit lists each claim.
// kind: "before" do it at home, "bring" put it in your bag, "pay" money, "know" good to know.

import { officeFor } from "./offices.js";
import { BANK, NIGERIA } from "./visits-nigeria.js";

export const VISITS = [
  {
    id: "doctor", group: "health", title: "See a doctor", office: "Doctor's surgery or clinic", country: "Anywhere",
    words: "doctor appointment clinic gp checkup physician medical sick health specialist",
    variants: [],
    sources: [
      { id: "nih", title: "US National Institute on Aging: talking with your doctor", url: "https://www.nia.nih.gov/health/medical-care-and-appointments/how-prepare-doctors-appointment", type: "official", checked: "2027-01-01" },
      { id: "merck", title: "Merck Manual: making the most of a visit", url: "https://www.merckmanuals.com/en-ca/home/special-subjects/making-the-most-of-health-care/making-the-most-of-a-health-care-visit", type: "guide", checked: "2027-01-01" },
    ],
    items: [
      { id: "worries", kind: "before", label: "Write down what's worrying you, most important first", source: "nih" },
      { id: "early", kind: "before", label: "Plan to arrive 10 to 15 minutes early", detail: "More so on a first visit, because of forms.", source: "merck" },
      { id: "meds", kind: "bring", label: "Every medicine you take, or a full list", detail: "Include vitamins, herbs and anything bought without a prescription. Putting them all in one bag is fine.", source: "nih" },
      { id: "others", kind: "bring", label: "Names and numbers of other doctors you see", source: "nih" },
      { id: "records", kind: "bring", optional: true, label: "Medical records this doctor doesn't have", source: "nih" },
      { id: "glasses", kind: "bring", optional: true, label: "Your glasses or hearing aid", source: "nih" },
      { id: "friend", kind: "bring", optional: true, label: "Someone you trust, to listen with you", source: "nih" },
      { id: "card", kind: "pay", optional: true, label: "Insurance card, and a way to pay any fee", source: "merck" },
    ],
    disagreements: [],
    unknowns: ["Whether your clinic wants ID or a referral letter. Ask when you book."],
  },
  BANK,
  {
    id: "uk-hospital", group: "health", title: "Go into hospital", office: "NHS hospital", country: "England",
    words: "hospital admission operation surgery ward patient stay nhs outpatient",
    variants: [],
    sources: [{ id: "nhs", title: "NHS: going into hospital as a patient", url: "https://www.nhs.uk/nhs-services/hospitals/going-into-hospital/going-into-hospital-as-a-patient/", type: "official", checked: "2027-01-01" }],
    items: [
      { id: "letter", kind: "before", label: "Read your admission letter again", detail: "It has the time, the ward and who to call.", source: "nhs" },
      { id: "food", kind: "before", label: "Check if you must stop eating or drinking", detail: "The letter says if, and for how long.", source: "nhs" },
      { id: "ill", kind: "before", optional: true, label: "Tell the hospital if you've been ill", detail: "Above all if you've had diarrhoea or vomiting. They may move your date.", source: "nhs" },
      { id: "samples", kind: "bring", label: "Any samples or medicines the letter asks for", source: "nhs" },
      { id: "changes", kind: "bring", optional: true, label: "Your new address or GP, if either changed", source: "nhs" },
      { id: "proof", kind: "bring", optional: true, label: "Proof that you get free prescriptions or travel", source: "nhs" },
      { id: "cash", kind: "pay", label: "A little money for a drink or snack", source: "nhs" },
      { id: "cancel", kind: "know", label: "Can't make it? Tell them first", detail: "Missing it without notice can lose you the referral.", source: "nhs" },
    ],
    disagreements: [],
    unknowns: ["What to do with valuables. The NHS page doesn't say, so ask the ward."],
  },
  {
    id: "uk-gp", group: "health", title: "Register with a GP", office: "GP surgery", country: "England",
    words: "gp doctor surgery register nhs join new patient",
    variants: [],
    sources: [{ id: "nhs", title: "NHS: how to register with a GP surgery", url: "https://www.nhs.uk/nhs-services/gps/how-to-register-with-a-gp-surgery/", type: "official", checked: "2027-01-01" }],
    items: [
      { id: "online", kind: "before", label: "Check if the surgery lets you register online", detail: "The form takes about 15 minutes, and you may not need to go at all.", source: "nhs" },
      { id: "details", kind: "bring", label: "Your name, date of birth and address", source: "nhs" },
      { id: "contact", kind: "bring", label: "Name and address of an emergency contact", source: "nhs" },
      { id: "number", kind: "bring", optional: true, label: "Your NHS number, if you know it", source: "nhs" },
      { id: "child", kind: "bring", optional: true, label: "A birth certificate, for a child", detail: "Some surgeries ask for it.", source: "nhs" },
      { id: "free", kind: "pay", label: "Registering is free", source: "nhs" },
      { id: "noid", kind: "know", label: "You don't need ID, proof of address or immigration papers", detail: "If they refuse you, they must write to you within 14 days and say why.", source: "nhs" },
    ],
    disagreements: [],
    unknowns: [],
  },
  {
    id: "child-vaccine", group: "health", title: "Take a child for vaccines", office: "Clinic or health centre", country: "Anywhere",
    words: "child baby vaccine vaccination immunisation immunization shots jab injection clinic",
    variants: [],
    sources: [
      { id: "phac", title: "Government of Canada: vaccination appointment checklist", url: "https://www.canada.ca/en/public-health/services/publications/vaccines-immunization/childhood-vaccinations-appointment-checklist.html", type: "official", checked: "2027-01-01" },
      { id: "cdc", title: "US CDC: before, during and after shots", url: "https://www.cdc.gov/vaccines-children/before-during-after-shots/", type: "official", checked: "2027-01-01" },
    ],
    items: [
      { id: "explain", kind: "before", label: "Tell an older child what will happen", detail: "A day or two before is enough.", source: "phac" },
      { id: "record", kind: "bring", label: "The child's vaccination card or record", source: "cdc" },
      { id: "sleeve", kind: "bring", label: "A short-sleeved top, or one that comes off easily", source: "phac" },
      { id: "toy", kind: "bring", optional: true, label: "A favourite toy, book or blanket", source: "cdc" },
      { id: "update", kind: "know", label: "Get the record filled in before you leave", source: "phac" },
    ],
    disagreements: [],
    unknowns: ["Whether your clinic wants ID or a health card. Ask when you book."],
  },
  {
    id: "us-blood", group: "health", title: "Give blood", office: "Red Cross donation centre", country: "United States",
    words: "blood donate donation donor red cross",
    variants: [],
    sources: [
      { id: "prep", title: "American Red Cross: before, during and after", url: "https://www.redcrossblood.org/donate-blood/blood-donation-process/before-during-after.html", type: "official", checked: "2027-01-01" },
      { id: "id", title: "American Red Cross, Michigan: what to bring", url: "https://www.redcross.org/local/michigan/about-us/news-and-events/press-releases/donating-blood-soon--remember-to-hydrate--eat-well.html", type: "official", checked: "2027-01-01" },
      { id: "rules", title: "American Red Cross: who can give", url: "https://www.redcrossblood.org/donate-blood/how-to-donate/eligibility-requirements.html", type: "official", checked: "2027-01-01" },
    ],
    items: [
      { id: "eat", kind: "before", label: "Eat a healthy meal", source: "id" },
      { id: "water", kind: "before", label: "Drink an extra 16 oz (about half a litre) of water", source: "prep" },
      { id: "id", kind: "bring", label: "Donor card or driver's licence, or two other forms of ID", source: "id" },
      { id: "meds", kind: "bring", label: "A list of all the medicines you take", source: "prep" },
      { id: "unwell", kind: "know", label: "Feeling unwell that day? Call and cancel", source: "rules" },
      { id: "gap", kind: "know", label: "Leave at least 56 days between whole blood donations", source: "rules" },
    ],
    disagreements: [],
    unknowns: [],
  },
  {
    id: "schengen", group: "travel", title: "Schengen visa appointment", office: "Consulate or visa centre", country: "Europe",
    words: "visa schengen europe travel consulate embassy france germany spain italy tourist",
    variants: [],
    sources: [{ id: "ec", title: "European Commission: applying for a Schengen visa", url: "https://home-affairs.ec.europa.eu/policies/schengen/visa-policy/applying-schengen-visa_en", type: "official", checked: "2027-01-01" }],
    items: [
      { id: "when", kind: "before", label: "Apply between 6 months and 15 days before your trip", detail: "You may have to book an appointment first.", source: "ec" },
      { id: "form", kind: "bring", label: "Filled visa application form", source: "ec" },
      { id: "passport", kind: "bring", label: "Passport valid 3 months past the day you leave", source: "ec" },
      { id: "photo", kind: "bring", label: "A photo that meets passport photo rules", source: "ec" },
      { id: "insurance", kind: "bring", label: "Travel medical insurance", detail: "It must cover emergency care, hospital and being brought home.", source: "ec" },
      { id: "why", kind: "bring", label: "Proof of why you're going, where you'll stay and how you'll pay", source: "ec" },
      { id: "return", kind: "bring", label: "Proof that you'll go back home", source: "ec" },
      { id: "fee", kind: "pay", label: "€90 for an adult, €45 for a child aged 6 to 12", detail: "Some nationalities pay a different fee, and a visa centre may add its own charge.", source: "ec" },
      { id: "prints", kind: "know", label: "They may take your fingerprints", source: "ec" },
      { id: "wait", kind: "know", label: "A decision normally takes 15 days, and can take 45", source: "ec" },
    ],
    disagreements: [],
    unknowns: ["Extra papers your consulate wants. Each one can ask for more, so check its own list."],
  },
  {
    id: "ca-sin", group: "id", title: "Get a SIN", office: "Service Canada Centre", country: "Canada",
    words: "sin social insurance number service canada work newcomer",
    variants: [],
    sources: [{ id: "gc", title: "Government of Canada: apply for a SIN", url: "https://www.canada.ca/en/employment-social-development/services/sin/apply.html", type: "official", checked: "2027-01-01" }],
    items: [
      { id: "book", kind: "before", label: "Ask for an appointment online, and check the office is open", source: "gc" },
      { id: "primary", kind: "bring", label: "Your main identity document", detail: "Such as a birth certificate, citizenship certificate or permanent resident card.", source: "gc" },
      { id: "second", kind: "bring", label: "A second document with your legal name and date of birth", detail: "Such as a passport, provincial ID or driver's licence. This is for adults.", source: "gc" },
      { id: "form", kind: "bring", label: "Application form, filled and signed", source: "gc" },
      { id: "name", kind: "bring", optional: true, label: "Papers for a name change", source: "gc" },
      { id: "free", kind: "pay", label: "There is no fee", source: "gc" },
      { id: "sameday", kind: "know", label: "If everything is in order, you get your SIN that same visit", source: "gc" },
    ],
    disagreements: [],
    unknowns: [],
  },
  {
    id: "in-aadhaar", group: "id", title: "Enrol for Aadhaar", office: "Aadhaar enrolment centre", country: "India",
    words: "aadhaar aadhar uidai india identity id card enrolment",
    variants: [],
    sources: [{ id: "uidai", title: "UIDAI: enrolment questions", url: "https://uidai.gov.in/contact-support/have-any-question/295-faqs/enrolment-update.html", type: "official", checked: "2027-01-01" }],
    items: [
      { id: "find", kind: "before", label: "Find your nearest centre on the UIDAI site", source: "uidai" },
      { id: "poi", kind: "bring", label: "Original proof of identity", source: "uidai" },
      { id: "poa", kind: "bring", label: "Original proof of address", source: "uidai" },
      { id: "dob", kind: "bring", optional: true, label: "Original proof of date of birth, or of relationship", detail: "For a child born on or after 1 October 2023, a birth certificate is a must.", source: "uidai" },
      { id: "free", kind: "pay", label: "Enrolment is free", source: "uidai" },
      { id: "back", kind: "know", label: "They scan your originals and hand them back", source: "uidai" },
    ],
    disagreements: [],
    unknowns: [],
  },
  {
    id: "gh-card", group: "id", title: "Get a Ghana Card", office: "NIA registration office", country: "Ghana",
    words: "ghana card nia national identity id registration",
    variants: [],
    sources: [{ id: "nia", title: "NIA: registration of Ghanaians in Ghana", url: "https://nia.gov.gh/?p=494", type: "official", checked: "2027-01-01" }],
    items: [
      { id: "proof", kind: "bring", label: "Birth certificate, valid Ghana passport or citizenship certificate", detail: "One is enough.", source: "nia" },
      { id: "address", kind: "bring", label: "Your digital address code", source: "nia" },
      { id: "cards", kind: "bring", optional: true, label: "Any other ID you have", detail: "SSNIT, tax number, driver's licence, voter ID or NHIS card.", source: "nia" },
      { id: "free", kind: "pay", label: "Your first card is free at district offices", detail: "A Premium Centre charges a fee.", source: "nia" },
      { id: "vouch", kind: "know", label: "No papers? Someone can vouch for you", detail: "A relative aged 18 or older with a Ghana Card can do it.", source: "nia" },
    ],
    disagreements: [],
    unknowns: [],
  },
  {
    id: "ke-passport", group: "travel", title: "Passport appointment", office: "Immigration office", country: "Kenya",
    words: "passport kenya ecitizen immigration travel biometrics nyayo",
    variants: [{ id: "first", label: "First passport" }, { id: "replace", label: "Replacing one" }],
    sources: [
      { id: "req", title: "Kenya Immigration: application requirements", url: "https://immigration.go.ke/application-requirements/", type: "official", checked: "2027-01-01" },
      { id: "steps", title: "Kenya Immigration: passport services", url: "https://immigration.go.ke/?p=47", type: "official", checked: "2027-01-01" },
    ],
    items: [
      { id: "apply", kind: "before", label: "Apply, pay and book your appointment on eCitizen", source: "steps" },
      { id: "form", kind: "bring", label: "Printed application form and 2 payment invoices", source: "req" },
      { id: "id", kind: "bring", label: "Original national ID card, and a copy", source: "req" },
      { id: "birth", for: ["first"], kind: "bring", label: "Original birth certificate, and a copy", source: "req" },
      { id: "parents", for: ["first"], kind: "bring", label: "Your parents' birth certificates and ID copies", detail: "The page asks for ID cards or death certificates where they apply.", source: "req" },
      { id: "old", for: ["replace"], kind: "bring", label: "Your previous passport, and a copy", source: "req" },
      { id: "fee", kind: "pay", label: "Pay the fee on eCitizen before you go", source: "steps" },
    ],
    disagreements: [],
    unknowns: [],
  },
  {
    id: "us-realid", group: "driving", title: "Get a REAL ID", office: "DMV office", country: "California, US",
    words: "real id dmv california driver license licence usa fly",
    variants: [],
    sources: [
      { id: "dmv", title: "California DMV: what is REAL ID?", url: "https://www.dmv.ca.gov/portal/what-is-real-id/", type: "official", checked: "2027-01-01" },
      { id: "list", title: "California DMV: list of documents", url: "https://www.dmv.ca.gov/portal/file/list-of-docs-realid", type: "official", checked: "2027-01-01" },
    ],
    items: [
      { id: "form", kind: "before", label: "Fill the form online, and book or check wait times", source: "dmv" },
      { id: "identity", kind: "bring", label: "One identity document, original or certified", detail: "Such as a valid US passport, a US birth certificate or a permanent resident card. Bring it even if the DMV has seen it before.", source: "list" },
      { id: "address", kind: "bring", label: "Two printed proofs of your California address", detail: "Such as a utility bill and an insurance document. They must match your application.", source: "list" },
      { id: "ssn", kind: "bring", label: "Know your Social Security number", source: "dmv" },
      { id: "name", kind: "bring", optional: true, label: "Papers for a name change", detail: "Such as a certified marriage certificate.", source: "list" },
    ],
    disagreements: [],
    unknowns: ["Other states have their own lists. This one is for California only."],
  },
  {
    id: "ng-nin", group: "id",
    title: "Get a NIN",
    office: "NIMC enrolment centre",
    country: "Nigeria",
    words: "nin nimc national identity number id card enrolment slip",
    variants: [
      { id: "adult", label: "For me (16 or older)" },
      { id: "child", label: "For a child (0 to 15)" },
    ],
    sources: [
      { id: "nimc", title: "NIMC: NIN issuance", url: "https://nimc.gov.ng/nin/nin-issuance/", type: "official", checked: "2027-01-01" },
      { id: "pryme", title: "Pryme: NIN enrolment guide", url: "https://www.mypryme.com/blog/nin-enrolment-documents-and-process", type: "guide", checked: "2027-01-01" },
    ],
    items: [
      { id: "pre-enrol", kind: "before", optional: true, label: "Fill the form online and print the sheet with the barcode", detail: "At penrol.nimc.gov.ng. It saves time, but you still have to go in for fingerprints and a photo.", source: "nimc" },
      { id: "id-doc", for: ["adult"], kind: "bring", label: "One original ID or document", detail: "For example a voter's card, driver's licence, passport, birth certificate, declaration of age, school ID or certificate of origin.", source: "nimc" },
      { id: "bvn", for: ["adult"], kind: "bring", optional: true, label: "Your BVN, if you have one", source: "nimc" },
      { id: "parent-nin", for: ["child"], kind: "bring", label: "The parent's or guardian's NIN slip", source: "nimc" },
      { id: "child-birth", for: ["child"], kind: "bring", label: "The child's registered birth certificate or age declaration", detail: "Bring the original.", source: "nimc" },
      { id: "guardian", for: ["child"], kind: "bring", optional: true, label: "Proof that you are the guardian", detail: "Only if you use a guardian's NIN instead of a parent's.", source: "nimc" },
      { id: "child-present", for: ["child"], kind: "bring", label: "The child, with a parent or guardian", source: "nimc" },
      { id: "free", kind: "pay", label: "Enrolment is free", source: "nimc" },
      { id: "wait", for: ["child"], kind: "know", label: "Come back for the NIN in 1 to 5 working days", detail: "It depends on the network.", source: "nimc" },
      { id: "twice", kind: "know", label: "Don't enrol again if you already have a NIN", source: "nimc" },
      { id: "hours", for: ["child"], kind: "know", label: "Open Monday to Friday, 8am to 4pm", detail: "NIMC gives these hours with the steps for children.", source: "nimc" },
    ],
    disagreements: [
      {
        for: ["adult"],
        topic: "How long the NIN takes",
        claims: [
          { value: "7 to 14 working days", source: "nimc" },
          { value: "1 to 5 working days", source: "pryme" },
        ],
        advice: "Plan for the longer time. The official page says 7 to 14.",
      },
    ],
    unknowns: ["Whether your centre has network today. Call or ask someone nearby before you leave."],
  },
  {
    id: "ng-passport", group: "travel",
    title: "Passport appointment",
    office: "Nigeria Immigration Service centre",
    country: "Nigeria",
    words: "passport immigration nis international travel biometric",
    variants: [
      { id: "fresh", label: "First passport" },
      { id: "renew", label: "Renewal" },
    ],
    sources: [
      { id: "nis", title: "Nigeria Immigration Service: 2026 service agreement", url: "https://immigration.gov.ng/wp-content/uploads/2026/04/SERVICE-LEVEL-AGREEMENT-2026_.pdf", type: "official", checked: "2027-01-01" },
      { id: "leadership", title: "Leadership newspaper: passport steps for 2026", url: "https://leadership.ng/easy-steps-to-apply-for-or-renew-a-nigerian-passport-online-in-2026/", type: "news", checked: "2027-01-01" },
    ],
    items: [
      { id: "apply", kind: "before", label: "Apply online and upload your documents", detail: "You'll need your NIN slip, birth certificate or High Court declaration of age, local government certificate and a photo that passes their checker. For a renewal, also your passport data page.", source: "nis" },
      { id: "book", kind: "before", label: "Pay online and book your appointment", source: "nis" },
      { id: "slips", kind: "bring", label: "Appointment slip and payment receipt, printed", source: "nis" },
      { id: "old", for: ["renew"], kind: "bring", label: "Your old passport booklet", source: "nis" },
      { id: "originals", kind: "bring", label: "The originals of what you uploaded", detail: "The official page doesn't say to bring them, but a news report does. Take them to be safe.", source: "leadership" },
      { id: "fee", kind: "pay", label: "₦100,000 for 32 pages and 5 years, or ₦200,000 for 64 pages and 10 years", detail: "You pay online before you go. Bank charges are extra.", source: "nis" },
      { id: "wait-fresh", for: ["fresh"], kind: "know", label: "A first passport takes 42 days after your fingerprints and photo", source: "nis" },
      { id: "wait-renew", for: ["renew"], kind: "know", label: "A renewal takes 21 days after your fingerprints and photo", source: "nis" },
      { id: "hours", kind: "know", label: "Open Monday to Friday, 8am to 4pm", source: "nis" },
    ],
    disagreements: [],
    unknowns: ["Changing your name or other details needs extra papers. Check the official page for those."],
  },
  {
    id: "ng-licence", group: "driving",
    title: "Get or renew a driver's licence",
    office: "FRSC Driver's Licence Centre",
    country: "Nigeria",
    words: "driver driving license licence frsc car motorcycle dlc vio renewal new first fresh learner get school",
    variants: [
      { id: "first", label: "My first licence" },
      { id: "renew", label: "Renewal" },
    ],
    sources: [
      { id: "frsc", title: "FRSC driver's licence portal", url: "https://nigeriadriverslicence.frsc.gov.ng/", type: "official", checked: "2027-01-01" },
      { id: "faq", title: "FRSC portal: questions and answers", url: "https://nigeriadriverslicence.frsc.gov.ng/faq", type: "official", checked: "2027-01-01" },
      { id: "legit", title: "Legit.ng: applying online, August 2026", url: "https://www.legit.ng/nigeria/1727610-how-apply-a-nigerian-drivers-licence-online-spending-a-day-frsc-office/", type: "news", checked: "2027-01-01" },
      { id: "within", title: "Within Nigeria: first licence guide, July 2026", url: "https://www.withinnigeria.com/2026/07/01/how-to-get-a-drivers-licence-in-nigeria-in-2026-full-frsc-requirements-and-process/", type: "guide", checked: "2027-01-01" },
      { id: "9ja", title: "9jaToday: renewal guide", url: "https://9jatoday.com/how-to-renew-your-frsc-drivers-license/", type: "guide", checked: "2027-01-01" },
      { id: "getitdone", title: "GetItDone: renewal guide", url: "https://getitdone.ng/drivers-license-renewal-in-nigeria-your-guide-to-staying-legal-on-the-road/", type: "guide", checked: "2027-01-01" },
      { id: "sabi", title: "SabiGuide: renewal guide", url: "https://sabiguide.com/how-to-renew-your-drivers-license-in-nigeria/", type: "guide", checked: "2027-01-01" },
      { id: "naijasabi", title: "NaijaSabi: licence guide", url: "https://naijasabi.com.ng/how-to-get-drivers-licence-frsc-nigeria-2026/", type: "guide", checked: "2027-01-01" },
    ],
    items: [
      { id: "school", for: ["first"], kind: "before", label: "Finish training at an accredited driving school", detail: "Do this first. You can't start the form without the number on the school's certificate.", source: "faq" },
      { id: "apply", for: ["first"], kind: "before", label: "Fill the \"New Driver's Licence\" form online and pay", detail: "When it asks if you have had a licence before, answer No.", source: "faq" },
      { id: "test", for: ["first"], kind: "before", label: "Take the driving test at the VIO office", source: "frsc" },
      { id: "bir", for: ["first"], kind: "before", label: "Confirm your payment at the state BIR office", detail: "FRSC puts this before fingerprints. Ask if they do it at your licence centre.", source: "frsc" },
      { id: "form", for: ["renew"], kind: "before", label: "Fill the renewal form online and pay", detail: "You can start from 30 days before your licence expires.", source: "frsc" },
      { id: "vio", for: ["renew"], kind: "before", label: "Ask if you need the VIO test first", detail: "The FRSC portal lists a VIO test before fingerprints. The guides we read leave it out.", source: "frsc" },
      { id: "certificate", for: ["first"], kind: "bring", label: "Your driving school certificate", source: "legit" },
      { id: "first-slip", for: ["first"], kind: "bring", label: "Printed receipt and acknowledgement slip", source: "legit" },
      { id: "first-nin", for: ["first"], kind: "bring", label: "Your NIN", detail: "Your name on the form must match it.", source: "legit" },
      { id: "first-id", for: ["first"], kind: "bring", label: "A valid ID", detail: "One guide gives a National ID card, international passport or voter's card.", source: "legit" },
      { id: "photo", for: ["first"], kind: "bring", label: "A passport photograph", source: "legit" },
      { id: "eye", for: ["first"], kind: "bring", optional: true, label: "Eye test certificate", detail: "One guide asks for it, from a clinic FRSC approves. FRSC's own pages don't mention it, so ask before you pay for one.", source: "within" },
      { id: "slip", for: ["renew"], kind: "bring", label: "Printed acknowledgement slip and payment receipt", source: "9ja" },
      { id: "old", for: ["renew"], kind: "bring", label: "Your old licence", source: "9ja" },
      { id: "nin", for: ["renew"], kind: "bring", label: "Your NIN", source: "9ja" },
      { id: "fee", kind: "pay", label: "Car: ₦15,000 for 3 years or ₦21,000 for 5", detail: "Motorcycle: ₦7,000 or ₦11,000. The way you pay can add a charge.", source: "faq" },
      { id: "school-fee", for: ["first"], kind: "know", label: "The driving school costs extra", detail: "One guide says ₦15,000 to ₦35,000. Ask the school.", source: "within" },
      { id: "age", for: ["first"], kind: "know", label: "You must be 18 or older", source: "frsc" },
      { id: "lagos", for: ["first"], kind: "know", label: "In Lagos, ask about a LASDRI certificate too", detail: "One guide says you need it before fingerprints.", source: "within" },
      { id: "temporary", for: ["first"], kind: "know", label: "You get a temporary licence for 60 days while the card is made", source: "legit" },
      { id: "self", kind: "know", label: "You must go yourself for fingerprints and a photo", source: "faq" },
    ],
    disagreements: [
      {
        for: ["first"],
        topic: "The fee for a first car licence",
        claims: [
          { value: "₦15,000 for 3 years, ₦21,000 for 5", source: "faq" },
          { value: "₦6,350 to ₦6,875 for 3 years", source: "naijasabi" },
        ],
        advice: "Go by FRSC's own page, and pay only the amount the portal shows you.",
      },
      {
        for: ["renew"],
        topic: "The fee for a car licence",
        claims: [
          { value: "₦15,000 for 3 years, ₦21,000 for 5", source: "faq" },
          { value: "About ₦10,350 for 3 years, ₦15,450 for 5", source: "getitdone" },
          { value: "₦6,000 for 5 years, ₦10,000 for 10", source: "sabi" },
        ],
        advice: "Go by FRSC's own page, and pay only the amount the portal shows you.",
      },
    ],
    unknowns: [
      { for: ["first"], text: "FRSC doesn't list the papers to bring for a first licence. That part comes from a news report and a guide." },
      { for: ["renew"], text: "FRSC doesn't list the papers to bring for a renewal. That part comes from a guide." },
    ],
  },
  {
    id: "us-passport", group: "travel",
    title: "Apply for a passport in person",
    office: "Passport acceptance facility",
    country: "United States",
    words: "passport usa america post office ds-11 travel first",
    variants: [],
    sources: [
      { id: "state", title: "US State Department: apply in person", url: "https://travel.state.gov/content/travel/en/passports/need-passport/apply-in-person.html", type: "official", checked: "2027-01-01" },
    ],
    items: [
      { id: "form", kind: "before", label: "Fill and print Form DS-11, but don't sign it", detail: "Print on one side only. You sign in front of the agent.", source: "state" },
      { id: "appt", kind: "before", label: "Ask the place if you need an appointment", source: "state" },
      { id: "citizen", kind: "bring", label: "Original proof of US citizenship", detail: "Such as a US birth certificate or naturalization certificate. Phone or digital copies are not accepted.", source: "state" },
      { id: "photo-id", kind: "bring", label: "Your physical photo ID", detail: "If it is from another state, bring a second photo ID.", source: "state" },
      { id: "copies", kind: "bring", label: "Photocopies of both", detail: "One-sided, on 8.5 x 11 inch paper, with the front and back of your ID.", source: "state" },
      { id: "photo", kind: "bring", label: "One passport photo, not stapled", source: "state" },
      { id: "cheque", kind: "pay", label: "$130 for a passport book, by check or money order", detail: "Payable to the US Department of State.", source: "state" },
      { id: "exec", kind: "pay", label: "$35 to the place itself", detail: "Ask how they take payment. It varies.", source: "state" },
    ],
    disagreements: [],
    unknowns: [],
  },
  ...NIGERIA,
];

/** The parts of a visit that apply to one variant, with each source written in. */
export function requirements(visitId, variantId) {
  const visit = VISITS.find((entry) => entry.id === visitId);
  if (!visit) return null;
  const variant = visit.variants.find((entry) => entry.id === variantId) ?? visit.variants[0] ?? null;
  const applies = (entry) => !entry.for || (variant && entry.for.includes(variant.id));
  const source = (id) => visit.sources.find((entry) => entry.id === id);
  return {
    id: visit.id,
    group: visit.group,
    title: visit.title,
    office: visit.office,
    country: visit.country,
    ask: visit.ask ?? null,
    variant: variant ? choice(variant) : null,
    variants: visit.variants.map(choice),
    items: visit.items.filter(applies).map(({ for: _, source: id, ...item }) => ({ ...item, optional: Boolean(item.optional), source: { ...source(id) } })),
    disagreements: visit.disagreements.filter(applies).map((entry) => ({
      topic: entry.topic,
      advice: entry.advice,
      claims: entry.claims.map((claim) => ({ value: claim.value, source: { ...source(claim.source) } })),
    })),
    contact: officeFor(visit.id),
    unknowns: visit.unknowns.filter(applies).map((entry) => entry.text ?? entry),
    checked: visit.sources.map((entry) => entry.checked).sort()[0],
  };
}

const choice = ({ id, label }) => ({ id, label });

/**
 * Visits whose words match a search, best first. An empty search lists them all.
 * When the words fit one of a visit's choices, such as BVN at the bank, match names it.
 */
export function findVisits(query = "") {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2 && !STOP.has(word));
  // "bank" finds banks and "banks" finds bank, but "nin" must not find opening.
  const hits = (text) => {
    const known = text.toLowerCase().split(/[^a-z0-9]+/);
    return words.filter((word) => known.some((entry) => entry.startsWith(word) || (entry.length > 3 && word.startsWith(entry)))).length;
  };
  return VISITS.map((visit) => {
    const fits = visit.variants.map((variant) => ({ variant, score: hits(`${variant.label} ${variant.words ?? ""}`) })).sort((a, b) => b.score - a.score);
    const clear = fits[0]?.score > 0 && fits[0].score !== fits[1]?.score;
    const text = [visit.title, visit.office, visit.country, visit.words, ...visit.variants.map((variant) => `${variant.label} ${variant.words ?? ""}`)].join(" ");
    return { visit, score: hits(text) + hits(visit.title) / 2, match: clear ? choice(fits[0].variant) : null };
  })
    .filter((entry) => !words.length || entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ visit, match }) => ({ id: visit.id, group: visit.group, title: visit.title, office: visit.office, country: visit.country, variants: visit.variants.map(choice), match }));
}

const STOP = new Set(["the", "for", "and", "what", "need", "get", "want", "office", "bring", "how", "can", "new", "with", "see", "going", "take", "appointment"]);
