// Mock data for the design sample. Hard-coded, no network calls.
// No real PINs, keys or customer prices. Supplier bill amounts are made up.
window.MOCK = {
  today: "2026-12-17",
  people: {
    moideen: { name: "Moideen", initials: "MO", role: "tech", lang: "ml", balance: 12.5 },
    ariful: { name: "Ariful", initials: "AR", role: "tech", lang: "bn", balance: -4.25 },
    mubeen: { name: "Mubeen", initials: "MU", role: "engineer", lang: "en", balance: 30 },
    admin: { name: "AITEK office", initials: "AI", role: "admin", lang: "en", balance: 0 }
  },
  tabs: {
    tech: ["today", "tasks", "petty", "goods"],
    engineer: ["today", "tasks", "petty", "goods", "car"],
    admin: ["admin", "today", "goods"]
  },
  jobs: [
    {
      id: "J-1217-01", pid: "PSAA-2601195", name: "Sayed Villa", place: "Saar", time: "07:30 – 16:00",
      crew: [["mubeen", "lead"], ["moideen", ""], ["ariful", ""]],
      tasks: [
        { no: 1, en: "Pull CAT6 cable to 8 cameras", ml: "8 ക്യാമറകളിലേക്ക് CAT6 കേബിൾ വലിക്കുക", bn: "৮টি ক্যামেরায় CAT6 কেবল টানুন", done: true },
        { no: 2, en: "Fix camera brackets at the gate", ml: "ഗേറ്റിൽ ക്യാമറ ബ്രാക്കറ്റ് ഫിറ്റ് ചെയ്യുക", bn: "গেটে ক্যামেরার ব্র্যাকেট লাগান", done: false },
        { no: 3, en: "Terminate the patch panel", ml: "പാച്ച് പാനൽ ടെർമിനേറ്റ് ചെയ്യുക", bn: "প্যাচ প্যানেল টার্মিনেট করুন", done: false },
        { no: 4, en: "Test NVR recording", ml: "NVR റെക്കോർഡിങ് ടെസ്റ്റ് ചെയ്യുക", bn: "NVR রেকর্ডিং পরীক্ষা করুন", done: false }
      ]
    }
  ],
  tomorrow: [
    {
      pid: "SEC1-2601161", name: "Westin", place: "Seef", time: "08:00 – 17:00", crew: ["mubeen", "moideen"],
      tasks: { en: ["Survey the lobby access doors", "Mark cable routes on level 2"], ml: ["ലോബിയിലെ ആക്സസ് ഡോറുകൾ സർവേ ചെയ്യുക", "ലെവൽ 2-ൽ കേബിൾ റൂട്ട് മാർക്ക് ചെയ്യുക"], bn: ["লবির অ্যাক্সেস দরজা সার্ভে করুন", "লেভেল ২-এ কেবলের পথ চিহ্নিত করুন"] },
      materials: { en: ["Card readers × 4", "Exit buttons × 4"], ml: ["കാർഡ് റീഡർ × 4", "എക്സിറ്റ് ബട്ടൺ × 4"], bn: ["কার্ড রিডার × ৪", "এক্সিট বাটন × ৪"] },
      tools: { en: ["Ladder", "Drill", "Fish tape"], ml: ["ഏണി", "ഡ്രിൽ", "ഫിഷ് ടേപ്പ്"], bn: ["মই", "ড্রিল", "ফিশ টেপ"] }
    }
  ],
  bills: [
    { id: "B1", supplier: "Al Haddad Electrical", billNo: "4471", date: "14 Dec", amount: 18.4, pid: "PSAA-2601195" },
    { id: "B2", supplier: "Gulf Cables", billNo: "2209", date: "16 Dec", amount: 6.75, pid: "PSAA-2601195" }
  ],
  scan: {
    fields: [
      ["Brand", "Hikvision", 98],
      ["Model", "DS-2CD2143G2-I", 96],
      ["P/N", "311315842", 91],
      ["S/N", "Q04567821", 94],
      ["MAC", "BC:BA:C2:4F:19:7A", 88],
      ["EAN", "6941264012345", 62]
    ],
    match: "4MP dome camera, 2.8 mm",
    matchNote: "Stock item, 6 in store"
  },
  serials: [
    { sn: "Q04567821", item: "4MP dome camera" },
    { sn: "Q04567822", item: "4MP dome camera" },
    { sn: "Q04567830", item: "4MP dome camera" },
    { sn: "L20931774", item: "8-port PoE switch" }
  ],
  returns: [
    { en: "CAT6 cable, box", ml: "CAT6 കേബിൾ, ബോക്സ്", bn: "CAT6 কেবল, বাক্স", qty: 1 },
    { en: "Camera bracket", ml: "ക്യാമറ ബ്രാക്കറ്റ്", bn: "ক্যামেরার ব্র্যাকেট", qty: 2 }
  ],
  car: { name: "Hiace van", lastKm: 84210, fills: [["12 Dec", "84,210 km", "BD 9.200"], ["5 Dec", "83,742 km", "BD 8.900"]] },
  admin: {
    bills: [
      { who: "moideen", supplier: "Al Haddad Electrical", billNo: "4471", amount: 18.4, pid: "PSAA-2601195", flag: "" },
      { who: "ariful", supplier: "City Hardware", billNo: "903", amount: 3.6, pid: "SEC1-2601161", flag: "No receipt photo" }
    ],
    crew: [
      { who: "moideen", state: "ok", note: "Started 07:34" },
      { who: "ariful", state: "warn", note: "2 items missing from the pick list" },
      { who: "mubeen", state: "bad", note: "No Start yet" }
    ],
    requests: [{ who: "ariful", pid: "SEC1-2601161", name: "Westin", why: "Helping Mubeen tomorrow" }],
    tomorrow: [
      { pid: "SEC1-2601161", name: "Westin", time: "08:00", crew: "Mubeen, Moideen" },
      { pid: "PSAA-2601195", name: "Sayed Villa", time: "07:30", crew: "Ariful" }
    ]
  }
};
