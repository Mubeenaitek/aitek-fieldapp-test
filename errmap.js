// AITEK InstallPro - what the phone says when the server refuses something.
// One plain sentence per server error code, in English, Malayalam and Bengali.
// Raw server text is never shown: callAPI (script.js) swaps it for the sentence below.
// Format: CODE: [English, Malayalam, Bengali, fix]. "fix" names the button the
// submit sheet can offer: photo | scan | start | login | pick (or '' for none).
// The Malayalam and Bengali wording must be checked by a native speaker before go-live.
// A test (dev/test-backend.js) fails if the server has a code that is missing here.
const FA_ERRS = {
  // --- Not allowed / login ---
  FORBIDDEN: ['This is not allowed for you', 'ഇത് നിങ്ങൾക്ക് അനുവദിച്ചിട്ടില്ല', 'এটি আপনার জন্য অনুমোদিত নয়', ''],
  AUTH: ['Please log in again', 'ദയവായി വീണ്ടും ലോഗിൻ ചെയ്യുക', 'অনুগ্রহ করে আবার লগইন করুন', 'login'],
  BAD_PIN: ['PIN must be 4 digits', 'PIN 4 അക്കം ആയിരിക്കണം', 'PIN ৪ সংখ্যার হতে হবে', ''],
  NO_PIN: ['No PIN yet. Ask the office.', 'PIN ഇല്ല. ഓഫീസിനോട് ചോദിക്കുക', 'এখনো PIN নেই। অফিসকে বলুন', ''],
  LOCKED: ['Too many wrong PINs. Wait a few minutes', 'തെറ്റായ PIN കൂടുതൽ ആയി. കുറച്ച് മിനിറ്റ് കാത്തിരിക്കുക', 'ভুল PIN অনেকবার হয়েছে। কিছুক্ষণ অপেক্ষা করুন', ''],
  PROJECT_DENIED: ['This project is not on your list', 'ഈ പ്രോജക്റ്റ് നിങ്ങളുടെ ലിസ്റ്റിൽ ഇല്ല', 'এই প্রজেক্ট আপনার তালিকায় নেই', 'pick'],
  PROJECT_CLOSED: ['This project is closed', 'ഈ പ്രോജക്റ്റ് അടച്ചു', 'এই প্রজেক্ট বন্ধ', 'pick'],
  ON_LEAVE: ['You are on approved leave that day', 'ആ ദിവസം നിങ്ങൾ അനുവദിച്ച ലീവിലാണ്', 'ওই দিন আপনি অনুমোদিত ছুটিতে আছেন', ''],
  // --- Something to fill in or choose ---
  NEED_PROJECT: ['Choose the project', 'പ്രോജക്റ്റ് തിരഞ്ഞെടുക്കുക', 'প্রজেক্ট বেছে নিন', 'pick'],
  NEED_REASON: ['Say why', 'കാരണം പറയുക', 'কারণ বলুন', ''],
  NEED_NOTE: ['Say or write what it was', 'എന്തായിരുന്നു എന്ന് പറയുക അല്ലെങ്കിൽ എഴുതുക', 'কী ছিল বলুন বা লিখুন', ''],
  NEED_TEXT: ['Write the customer, site or project number', 'ഉപഭോക്താവ്, സൈറ്റ് അല്ലെങ്കിൽ പ്രോജക്റ്റ് നമ്പർ എഴുതുക', 'গ্রাহক, সাইট বা প্রজেক্ট নম্বর লিখুন', ''],
  NEED_STATUS: ['Pick the status', 'സ്റ്റാറ്റസ് തിരഞ്ഞെടുക്കുക', 'স্ট্যাটাস বেছে নিন', ''],
  NEED_DATE: ['Pick the day(s)', 'ദിവസം തിരഞ്ഞെടുക്കുക', 'দিন বেছে নিন', ''],
  NEED_CAR: ['Pick the car', 'കാർ തിരഞ്ഞെടുക്കുക', 'গাড়ি বেছে নিন', ''],
  NEED_ODO: ['Enter the odometer (km)', 'ഓഡോമീറ്റർ (km) എഴുതുക', 'ওডোমিটার (km) লিখুন', ''],
  NEED_ITEM: ['Say what the item is', 'സാധനം എന്താണെന്ന് പറയുക', 'জিনিসটি কী বলুন', ''],
  NEED_ITEMS: ['Add at least one item', 'ഒരു സാധനമെങ്കിലും ചേർക്കുക', 'অন্তত একটি জিনিস যোগ করুন', ''],
  NEED_CODE: ['Type the item code', 'സാധനത്തിന്റെ കോഡ് എഴുതുക', 'জিনিসের কোড লিখুন', ''],
  NEED_UNIT: ['Add the unit (pcs, m, box)', 'യൂണിറ്റ് ചേർക്കുക (pcs, m, box)', 'একক যোগ করুন (pcs, m, box)', ''],
  NEED_SUPPLIER: ['Choose the supplier', 'സപ്ലയറെ തിരഞ്ഞെടുക്കുക', 'সরবরাহকারী বেছে নিন', ''],
  NEED_BILLNO: ['Type the bill number', 'ബിൽ നമ്പർ എഴുതുക', 'বিল নম্বর লিখুন', ''],
  NEED_TOTAL: ['Type the bill total', 'ബില്ലിന്റെ ആകെ തുക എഴുതുക', 'বিলের মোট লিখুন', ''],
  NEED_PAYMENT: ['Say how the bill was paid', 'ബിൽ എങ്ങനെ അടച്ചു എന്ന് പറയുക', 'বিল কীভাবে দেওয়া হয়েছে বলুন', ''],
  NEED_FROM: ['Choose where it comes from', 'എവിടെ നിന്നാണ് എന്ന് തിരഞ്ഞെടുക്കുക', 'কোথা থেকে আসছে বেছে নিন', ''],
  NEED_TO: ['Choose where it goes', 'എവിടേക്ക് പോകുന്നു എന്ന് തിരഞ്ഞെടുക്കുക', 'কোথায় যাবে বেছে নিন', ''],
  NEED_FROM_TO: ['Choose from where and to where', 'എവിടെ നിന്ന്, എവിടേക്ക് എന്ന് തിരഞ്ഞെടുക്കുക', 'কোথা থেকে ও কোথায় বেছে নিন', ''],
  NEED_GOES_TO: ['Choose where the goods go', 'സാധനങ്ങൾ എവിടേക്ക് പോകുന്നു എന്ന് തിരഞ്ഞെടുക്കുക', 'জিনিস কোথায় যাবে বেছে নিন', ''],
  NEED_FROM_PROJECT: ['Choose the old project', 'പഴയ പ്രോജക്റ്റ് തിരഞ്ഞെടുക്കുക', 'পুরনো প্রজেক্ট বেছে নিন', 'pick'],
  NEED_DN: ['Choose the delivery note', 'ഡെലിവറി നോട്ട് തിരഞ്ഞെടുക്കുക', 'ডেলিভারি নোট বেছে নিন', ''],
  NEED_CONDITION: ['Say the condition of each line', 'ഓരോ വരിയുടെയും അവസ്ഥ പറയുക', 'প্রতিটি লাইনের অবস্থা বলুন', ''],
  NEED_NAME: ['Name and company are needed', 'പേരും കമ്പനിയും വേണം', 'নাম ও কোম্পানি দরকার', ''],
  NEED_NUMBER: ['Type the full CPR or mobile number', 'പൂർണ്ണ CPR അല്ലെങ്കിൽ മൊബൈൽ നമ്പർ എഴുതുക', 'পুরো CPR বা মোবাইল নম্বর লিখুন', ''],
  NEED_WORKERS: ['Tick at least one worker', 'ഒരു തൊഴിലാളിയെങ്കിലും ടിക്ക് ചെയ്യുക', 'অন্তত একজন কর্মী টিক দিন', ''],
  NEED_CUSTOMER: ['Customer name and designation are needed', 'ഉപഭോക്താവിന്റെ പേരും പദവിയും വേണം', 'গ্রাহকের নাম ও পদবি দরকার', ''],
  NEED_MOBILE: ['Customer mobile number is needed', 'ഉപഭോക്താവിന്റെ മൊബൈൽ നമ്പർ വേണം', 'গ্রাহকের মোবাইল নম্বর দরকার', ''],
  NEED_REF: ['Say who confirmed it, and how', 'ആര് എങ്ങനെ സ്ഥിരീകരിച്ചു എന്ന് പറയുക', 'কে কীভাবে নিশ্চিত করেছে বলুন', ''],
  NEED_PENDING: ['Add what is still pending', 'ബാക്കിയുള്ളത് ചേർക്കുക', 'যা বাকি আছে তা যোগ করুন', ''],
  NEED_PENDING_TEXT: ['Write what the pending item is', 'ബാക്കിയുള്ള കാര്യം എന്താണെന്ന് എഴുതുക', 'বাকি কাজটি কী লিখুন', ''],
  NEED_WAITING: ['Say what the pending item is waiting for', 'ബാക്കിയുള്ളത് എന്തിനായി കാത്തിരിക്കുന്നു എന്ന് പറയുക', 'বাকি কাজটি কীসের অপেক্ষায় বলুন', ''],
  // --- Photos and signatures ---
  NEED_PHOTO: ['Take a photo', 'ഫോട്ടോ എടുക്കുക', 'ছবি তুলুন', 'photo'],
  NEED_RECEIPT: ['Take a photo of the receipt', 'രസീതിന്റെ ഫോട്ടോ എടുക്കുക', 'রসিদের ছবি তুলুন', 'photo'],
  NEED_CPR_PHOTO: ['Take a photo of the CPR (front)', 'CPR-ന്റെ (മുൻവശം) ഫോട്ടോ എടുക്കുക', 'CPR-এর (সামনের দিক) ছবি তুলুন', 'photo'],
  NEED_SIGNATURE: ['The customer must sign', 'ഉപഭോക്താവ് ഒപ്പിടണം', 'গ্রাহককে সই করতে হবে', ''],
  NEED_SIGN: ['The customer must sign (or say why not)', 'ഉപഭോക്താവ് ഒപ്പിടണം (ഇല്ലെങ്കിൽ കാരണം പറയുക)', 'গ্রাহককে সই করতে হবে (না হলে কারণ বলুন)', ''],
  NEED_AITEK_SIGN: ['Sign for AITEK', 'AITEK-ന് വേണ്ടി ഒപ്പിടുക', 'AITEK-এর পক্ষে সই করুন', ''],
  BAD_SIGNATURE: ['The signature could not be read – sign again', 'ഒപ്പ് വായിക്കാൻ കഴിഞ്ഞില്ല – വീണ്ടും ഒപ്പിടുക', 'সই পড়া যায়নি – আবার সই করুন', ''],
  TOO_MANY_PHOTOS: ['Too many photos waiting – send them in smaller parts', 'ഫോട്ടോകൾ വളരെ കൂടുതൽ – ചെറിയ ഭാഗങ്ങളായി അയക്കുക', 'অনেক ছবি অপেক্ষায় – ছোট ভাগে পাঠান', ''],
  // --- Something is wrong with what was typed or picked ---
  BAD_PROJECT: ['Project not found', 'പ്രോജക്റ്റ് കണ്ടെത്തിയില്ല', 'প্রজেক্ট পাওয়া যায়নি', 'pick'],
  BAD_QTY: ['Quantity must be more than 0', 'എണ്ണം 0-ൽ കൂടുതൽ ആയിരിക്കണം', 'সংখ্যা ০-এর বেশি হতে হবে', ''],
  BAD_AMOUNT: ['Check the amount', 'തുക പരിശോധിക്കുക', 'টাকার পরিমাণ দেখুন', ''],
  BAD_PRICE: ['Check the price', 'വില പരിശോധിക്കുക', 'দাম দেখুন', ''],
  BAD_DATE: ['Check the date', 'തീയതി പരിശോധിക്കുക', 'তারিখ দেখুন', ''],
  BAD_RANGE: ['The last day is before the first day', 'അവസാന ദിവസം ആദ്യ ദിവസത്തിന് മുമ്പാണ്', 'শেষ দিন প্রথম দিনের আগে', ''],
  BAD_REASON: ['Pick a reason', 'കാരണം തിരഞ്ഞെടുക്കുക', 'কারণ বেছে নিন', ''],
  BAD_PERSON: ['Pick the person', 'ആളെ തിരഞ്ഞെടുക്കുക', 'ব্যক্তিকে বেছে নিন', ''],
  BAD_CATEGORY: ['Pick what it was for', 'എന്തിനായിരുന്നു എന്ന് തിരഞ്ഞെടുക്കുക', 'কীসের জন্য ছিল বেছে নিন', ''],
  BAD_TYPE: ['Choose the type', 'തരം തിരഞ്ഞെടുക്കുക', 'ধরন বেছে নিন', ''],
  BAD_STATE: ['Choose one of the options', 'ഒരു ഓപ്ഷൻ തിരഞ്ഞെടുക്കുക', 'একটি অপশন বেছে নিন', ''],
  BAD_KIND: ['This report is not used for this project', 'ഈ റിപ്പോർട്ട് ഈ പ്രോജക്റ്റിന് ഉപയോഗിക്കുന്നില്ല', 'এই রিপোর্ট এই প্রজেক্টে ব্যবহার হয় না', ''],
  BAD_ITEMS: ['Check the item lines', 'സാധനങ്ങളുടെ വരികൾ പരിശോധിക്കുക', 'জিনিসের লাইনগুলো দেখুন', ''],
  BAD_REQUEST: ['Check the lines and try again', 'വരികൾ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക', 'লাইনগুলো দেখে আবার চেষ্টা করুন', ''],
  BAD_MAC: ['Check the MAC address', 'MAC വിലാസം പരിശോധിക്കുക', 'MAC ঠিকানা দেখুন', 'scan'],
  UNKNOWN_CODE: ['This item code is not in the list', 'ഈ സാധനത്തിന്റെ കോഡ് ലിസ്റ്റിൽ ഇല്ല', 'এই জিনিসের কোড তালিকায় নেই', ''],
  CODE_NOT_FOUND: ['This item code is not in the list', 'ഈ സാധനത്തിന്റെ കോഡ് ലിസ്റ്റിൽ ഇല്ല', 'এই জিনিসের কোড তালিকায় নেই', ''],
  NOT_IN_LIST: ['This item is not in the project list any more', 'ഈ സാധനം ഇപ്പോൾ പ്രോജക്റ്റ് ലിസ്റ്റിൽ ഇല്ല', 'এই জিনিস আর প্রজেক্ট তালিকায় নেই', ''],
  SAME_PLACE: ['From and to are the same place', 'എവിടെ നിന്നും എവിടേക്കും ഒരേ സ്ഥലമാണ്', 'কোথা থেকে আর কোথায় একই জায়গা', ''],
  FROM_NOT_YOURS: ['Deliver from the Store, a company car or your own stock', 'സ്റ്റോർ, കമ്പനി കാർ അല്ലെങ്കിൽ നിങ്ങളുടെ സ്വന്തം സ്റ്റോക്കിൽ നിന്ന് നൽകുക', 'স্টোর, কোম্পানির গাড়ি বা নিজের স্টক থেকে দিন', ''],
  TO_NOT_YOURS: ['Return to the Store, a company car or yourself', 'സ്റ്റോർ, കമ്പനി കാർ അല്ലെങ്കിൽ നിങ്ങൾക്ക് തന്നെ തിരികെ നൽകുക', 'স্টোর, কোম্পানির গাড়ি বা নিজের কাছে ফেরত দিন', ''],
  TOO_MANY: ['More than what is left to return', 'തിരികെ നൽകാൻ ബാക്കിയുള്ളതിലും കൂടുതലാണ്', 'ফেরত দেওয়ার বাকির চেয়ে বেশি', ''],
  TOO_LONG: ['Too many days at once', 'ഒരേസമയം വളരെ കൂടുതൽ ദിവസം', 'একসাথে অনেক দিন', ''],
  TOO_OLD: ['Too far back – ask the admin', 'വളരെ പഴയതാണ് – അഡ്മിനോട് ചോദിക്കുക', 'অনেক আগের – অ্যাডমিনকে বলুন', ''],
  // --- Serial numbers ---
  SERIAL_COUNT: ['The serial numbers and the quantity do not match', 'സീരിയൽ നമ്പറുകളും എണ്ണവും ഒത്തുവരുന്നില്ല', 'সিরিয়াল নম্বর আর সংখ্যা মিলছে না', 'scan'],
  SERIAL_DUP: ['This serial number is already recorded', 'ഈ സീരിയൽ നമ്പർ മുമ്പേ രേഖപ്പെടുത്തിയതാണ്', 'এই সিরিয়াল নম্বর আগেই লেখা আছে', 'scan'],
  MAC_DUP: ['This MAC address is already recorded', 'ഈ MAC വിലാസം മുമ്പേ രേഖപ്പെടുത്തിയതാണ്', 'এই MAC ঠিকানা আগেই লেখা আছে', 'scan'],
  SERIAL_UNKNOWN: ['This serial number is not known', 'ഈ സീരിയൽ നമ്പർ അറിയില്ല', 'এই সিরিয়াল নম্বর চেনা নেই', 'scan'],
  SERIAL_ELSEWHERE: ['This serial number is somewhere else', 'ഈ സീരിയൽ നമ്പർ മറ്റൊരിടത്താണ്', 'এই সিরিয়াল নম্বর অন্য জায়গায় আছে', 'scan'],
  SERIAL_NOT_AVAILABLE: ['This serial number is not available here', 'ഈ സീരിയൽ നമ്പർ ഇവിടെ ലഭ്യമല്ല', 'এই সিরিয়াল নম্বর এখানে নেই', 'scan'],
  SERIAL_NOT_DELIVERED: ['This serial number was not delivered to the site', 'ഈ സീരിയൽ നമ്പർ സൈറ്റിൽ എത്തിച്ചിട്ടില്ല', 'এই সিরিয়াল নম্বর সাইটে পৌঁছানো হয়নি', 'scan'],
  SERIAL_NOT_ON_DN: ['This serial number is not on that delivery note', 'ഈ സീരിയൽ നമ്പർ ആ ഡെലിവറി നോട്ടിൽ ഇല്ല', 'এই সিরিয়াল নম্বর ওই ডেলিভারি নোটে নেই', 'scan'],
  SERIAL_OTHER_DN: ['This serial number is on a different delivery note', 'ഈ സീരിയൽ നമ്പർ മറ്റൊരു ഡെലിവറി നോട്ടിലാണ്', 'এই সিরিয়াল নম্বর অন্য ডেলিভারি নোটে আছে', 'scan'],
  NOT_ON_DN: ['This line is not on that delivery note', 'ഈ വരി ആ ഡെലിവറി നോട്ടിൽ ഇല്ല', 'এই লাইন ওই ডেলিভারি নোটে নেই', ''],
  DUP_BILL: ['This bill is already recorded', 'ഈ ബിൽ മുമ്പേ രേഖപ്പെടുത്തിയതാണ്', 'এই বিল আগেই লেখা আছে', ''],
  // --- Already done / not found / nothing to do ---
  BAD_VALUE: ['Check the value you typed', 'നിങ്ങൾ ടൈപ്പ് ചെയ്തത് പരിശോധിക്കുക', 'আপনি যা লিখেছেন তা দেখে নিন', ''], // check (native speaker)
  EDIT_FAILED: ['The change was not saved. Try again', 'മാറ്റം സേവ് ആയില്ല. വീണ്ടും ശ്രമിക്കുക', 'পরিবর্তন সেভ হয়নি। আবার চেষ্টা করুন', ''], // check (native speaker)
  ALREADY: ['This is already done', 'ഇത് ഇതിനകം ചെയ്തതാണ്', 'এটি আগেই করা হয়েছে', ''],
  DECIDED: ['Already decided', 'ഇത് മുമ്പേ തീരുമാനിച്ചതാണ്', 'এটি আগেই সিদ্ধান্ত হয়ে গেছে', ''],
  NOT_PENDING: ['Already decided', 'ഇത് മുമ്പേ തീരുമാനിച്ചതാണ്', 'এটি আগেই সিদ্ধান্ত হয়ে গেছে', ''],
  CLOSED: ['Already closed', 'ഇത് ഇതിനകം അടച്ചു', 'এটি আগেই বন্ধ হয়েছে', ''],
  NOT_FAILED: ['Already read', 'ഇത് ഇതിനകം വായിച്ചു', 'এটি আগেই পড়া হয়েছে', ''],
  NOT_FOUND: ['Not found', 'കണ്ടെത്തിയില്ല', 'পাওয়া যায়নি', ''],
  NOTHING: ['Nothing to save', 'സേവ് ചെയ്യാൻ ഒന്നുമില്ല', 'সেভ করার কিছু নেই', ''],
  NOT_DONE: ['Not translated yet', 'ഇതുവരെ വിവർത്തനം ചെയ്തിട്ടില്ല', 'এখনো অনুবাদ হয়নি', ''],
  OVERLAP: ['You already asked for leave on these days', 'ഈ ദിവസങ്ങളിൽ നിങ്ങൾ ഇതിനകം ലീവ് ചോദിച്ചിട്ടുണ്ട്', 'এই দিনগুলোতে আপনি আগেই ছুটি চেয়েছেন', ''],
  NO_PDF: ['All lines were refused – there is no PDF', 'എല്ലാ വരികളും നിരസിച്ചു – PDF ഇല്ല', 'সব লাইন বাতিল – PDF নেই', ''],
  ADMIN_NO_PETTY: ['Admin pays for AITEK – nothing to claim', 'അഡ്മിൻ AITEK-ന് വേണ്ടി പണം നൽകുന്നു – ക്ലെയിം ചെയ്യാനില്ല', 'অ্যাডমিন AITEK-এর হয়ে দেয় – ক্লেইম করার কিছু নেই', ''],
  USE_GRN: ['Materials: record the bill in Goods, Receive first', 'സാധനങ്ങൾ: ആദ്യം Goods, Receive-ൽ ബിൽ രേഖപ്പെടുത്തുക', 'জিনিস: আগে Goods, Receive-এ বিল লিখুন', ''],
  SETUP_FAILED: ['The set-up did not finish – tell the admin', 'സെറ്റ്-അപ്പ് പൂർത്തിയായില്ല – അഡ്മിനോട് പറയുക', 'সেট-আপ শেষ হয়নি – অ্যাডমিনকে বলুন', ''],
  // --- Not from the server: the phone's own cases ---
  NOT_STARTED: ['Press Start first', 'ആദ്യം Start അമർത്തുക', 'আগে Start চাপুন', 'start'],
  NETWORK: ['No signal. It is saved on the phone and will send by itself', 'സിഗ്നൽ ഇല്ല. ഫോണിൽ സേവ് ആയി, തനിയെ അയക്കും', 'সিগন্যাল নেই। ফোনে সেভ আছে, নিজে থেকে পাঠানো হবে', ''],
  ERROR: ['Something went wrong. Nothing is lost – tell the admin', 'എന്തോ പിശക് പറ്റി. ഒന്നും നഷ്ടപ്പെട്ടിട്ടില്ല – അഡ്മിനോട് പറയുക', 'কিছু একটা ভুল হয়েছে। কিছু হারায়নি – অ্যাডমিনকে বলুন', ''],
  // --- Transport (pickups) ---
  NEED_TIME: ['Pick the pickup time', 'പിക്കപ്പ് സമയം തിരഞ്ഞെടുക്കുക', 'পিকআপের সময় বেছে নিন', ''],
  NEED_PLACE: ['Say where to pick them up', 'എവിടെ നിന്ന് കയറ്റണം എന്ന് പറയുക', 'কোথা থেকে তুলতে হবে বলুন', ''],
  BAD_DRIVER: ['Choose the driver', 'ഡ്രൈവറെ തിരഞ്ഞെടുക്കുക', 'ড্রাইভার বেছে নিন', ''],
  BAD_PASSENGER: ['One of the people is not on the team list', 'ഒരാൾ ടീം ലിസ്റ്റിൽ ഇല്ല', 'একজন টিম তালিকায় নেই', ''],
  NEED_PASSENGERS: ['Choose who is picked up', 'ആരെയാണ് കയറ്റുന്നത് എന്ന് തിരഞ്ഞെടുക്കുക', 'কাকে তোলা হবে বেছে নিন', ''],
  UNKNOWN_TRANSPORT: ['This pickup was not found', 'ഈ പിക്കപ്പ് കണ്ടില്ല', 'এই পিকআপ পাওয়া যায়নি', ''],
  TRANSPORT_CANCELLED: ['This pickup is cancelled', 'ഈ പിക്കപ്പ് റദ്ദാക്കി', 'এই পিকআপ বাতিল হয়েছে', ''],
  NOT_DRIVER: ['You are not the driver of this pickup', 'ഈ പിക്കപ്പിന്റെ ഡ്രൈവർ നിങ്ങളല്ല', 'এই পিকআপের ড্রাইভার আপনি নন', ''],
  NOT_PASSENGER: ['You are not on this pickup', 'ഈ പിക്കപ്പിൽ നിങ്ങൾ ഇല്ല', 'এই পিকআপে আপনি নেই', ''],
  OWN_PRESS: ['Each person presses their own button', 'ഓരോരുത്തരും സ്വന്തം ബട്ടൺ അമർത്തണം', 'প্রত্যেকে নিজের বোতাম চাপবেন', ''],   // ML/BN: check (native speaker)
  NOT_TODAY: ['This pickup is not today', 'ഈ പിക്കപ്പ് ഇന്നല്ല', 'এই পিকআপ আজ নয়', ''],   // ML/BN: check
  NO_DROP: ['Press Finish on your job first', 'ആദ്യം ജോലിയിൽ Finish അമർത്തുക', 'আগে কাজে Finish চাপুন', ''],   // ML/BN: check
  FINISH_BY_ADMIN: ['The project is closed. The admin will enter your finish time', 'പ്രോജക്ട് ക്ലോസ് ചെയ്തു. നിങ്ങളുടെ Finish സമയം അഡ്മിൻ ചേർക്കും', 'প্রজেক্ট বন্ধ। অ্যাডমিন আপনার Finish সময় দেবেন', ''],   // ML/BN: check
  BAD_FINISH_TIME: ['The finish time must be after the start and not in the future', 'Finish സമയം Start-ന് ശേഷമായിരിക്കണം, ഭാവിയിലാകരുത്', 'Finish সময় Start এর পরে হতে হবে, ভবিষ্যতে নয়', ''],   // ML/BN: check
  SAME_TIME: ['That is the same time as now', 'ഇത് ഇപ്പോഴത്തെ അതേ സമയമാണ്', 'এটি এখনকার একই সময়', ''],
  CHANGE_PENDING: ['A change is already waiting for the office', 'ഒരു മാറ്റം ഇതിനകം ഓഫീസിന്റെ അനുമതിക്കായി കാത്തിരിക്കുന്നു', 'একটি পরিবর্তন আগে থেকেই অফিসের অনুমোদনের অপেক্ষায়', ''],
  UNKNOWN_REQUEST: ['This request was not found', 'ഈ അപേക്ഷ കണ്ടില്ല', 'এই অনুরোধ পাওয়া যায়নি', ''],
  NOT_PICKED_UP: ['Press Picked up first', 'ആദ്യം പിക്കപ്പ് ചെയ്തു എന്ന് അമർത്തുക', 'আগে তোলা হয়েছে চাপুন', ''],
  NO_CALENDAR_EMAIL: ['Add your calendar e-mail first (Users tab)', 'ആദ്യം നിങ്ങളുടെ കലണ്ടർ ഇ-മെയിൽ ചേർക്കുക (Users tab)', 'আগে আপনার ক্যালেন্ডার ই-মেইল যোগ করুন (Users tab)', ''],
  // --- Points (Phase 4); ML/BN: check (native speaker) ---
  UNKNOWN_POINT: ['That point line was not found', 'ആ പോയിന്റ് വരി കണ്ടെത്തിയില്ല', 'সেই পয়েন্ট লাইন পাওয়া যায়নি', ''],
  NOT_WAIVABLE: ['Only a minus line can be checked', 'മൈനസ് വരി മാത്രമേ പരിശോധിക്കാൻ കഴിയൂ', 'শুধু মাইনাস লাইন যাচাই করা যায়', ''],
  REVIEW_OPEN: ['You already asked the office to check this', 'ഇത് പരിശോധിക്കാൻ നിങ്ങൾ ഇതിനകം ഓഫീസിനോട് ചോദിച്ചു', 'আপনি ইতিমধ্যে অফিসকে এটি দেখতে বলেছেন', ''],
  UNKNOWN_REVIEW: ['That request was not found', 'ആ അഭ്യർത്ഥന കണ്ടെത്തിയില്ല', 'সেই অনুরোধ পাওয়া যায়নি', ''],
  UNKNOWN_TASK: ['That task was not found', 'ആ ജോലി കണ്ടെത്തിയില്ല', 'ওই কাজটি পাওয়া যায়নি', ''],
  PUSH_OFF: ['Phone alerts are not set up yet. The owner has to finish the setup first', 'ഫോൺ അലർട്ടുകൾ ഇതുവരെ സജ്ജമായിട്ടില്ല', 'ফোন অ্যালার্ট এখনো চালু হয়নি', ''],
  NO_DEVICE: ['This phone has no alerts on yet. Turn them on first', 'ഈ ഫോണിൽ അലർട്ട് ഓണല്ല. ആദ്യം ഓണാക്കുക', 'এই ফোনে অ্যালার্ট চালু নেই। আগে চালু করুন', ''],
  BAD_DEVICE: ['This phone could not be registered. Try again', 'ഈ ഫോൺ രജിസ്റ്റർ ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക', 'এই ফোন নিবন্ধন করা যায়নি। আবার চেষ্টা করুন', ''],
  MISSING_COLUMN: ['The sheet is missing a column, so nothing was saved. Please tell the office', 'ഷീറ്റിൽ ഒരു കോളം ഇല്ല, അതിനാൽ ഒന്നും സേവ് ചെയ്തില്ല. ഓഫീസിനെ അറിയിക്കുക', 'শিটে একটি কলাম নেই, তাই কিছু সংরক্ষণ হয়নি। অফিসকে জানান', ''],
  // Dispatch queue (ML and BN: check with a native speaker)
  BLOCKED: ['This row has a problem that cannot be overridden', 'ഈ വരിയിൽ ഒഴിവാക്കാനാകാത്ത പ്രശ്നമുണ്ട്', 'এই সারিতে এমন সমস্যা আছে যা এড়ানো যায় না', ''],
  DISPATCH_FAILED: ['The jobs were made, but the pickup was not', 'ജോലികൾ ഉണ്ടാക്കി, പക്ഷേ പിക്കപ്പ് ഉണ്ടാക്കിയില്ല', 'কাজগুলো তৈরি হয়েছে, কিন্তু পিকআপ তৈরি হয়নি', ''],
  JOB_FAILED: ['The jobs could not be made', 'ജോലികൾ ഉണ്ടാക്കാൻ കഴിഞ്ഞില്ല', 'কাজগুলো তৈরি করা যায়নি', ''],
  OVERRIDE_REASON_NEEDED: ['Type a reason to go on', 'തുടരാൻ ഒരു കാരണം എഴുതുക', 'এগোতে একটি কারণ লিখুন', ''],
  PICKUP_FAILED: ['The pickup could not be made', 'പിക്കപ്പ് ഉണ്ടാക്കാൻ കഴിഞ്ഞില്ല', 'পিকআপ তৈরি করা যায়নি', ''],
  // Phase 5 admin edits. ML/BN: check (native speaker).
  EDIT_FAILED: ['The edit could not be saved. Nothing was changed', 'മാറ്റം സേവ് ചെയ്യാനായില്ല. ഒന്നും മാറിയിട്ടില്ല', 'পরিবর্তন সেভ করা যায়নি। কিছুই বদলায়নি', ''],
  HISTORY_FAILED: ['The history could not be written, so the edit was not made', 'ചരിത്രം എഴുതാനായില്ല, അതിനാൽ മാറ്റം വരുത്തിയില്ല', 'ইতিহাস লেখা যায়নি, তাই পরিবর্তন করা হয়নি', ''],
  JOB_CANCELLED: ['This job is already cancelled', 'ഈ ജോലി ഇതിനകം റദ്ദാക്കി', 'এই কাজ আগেই বাতিল হয়েছে', ''],
  NEED_CLIENT_ID: ['Please try again', 'ദയവായി വീണ്ടും ശ്രമിക്കുക', 'আবার চেষ্টা করুন', ''],
  NOT_ALLOWED: ['This cannot be changed here', 'ഇത് ഇവിടെ മാറ്റാൻ പറ്റില്ല', 'এটি এখানে বদলানো যায় না', ''],
  NO_CHANGE: ['Nothing was changed', 'ഒന്നും മാറ്റിയിട്ടില്ല', 'কিছুই বদলানো হয়নি', ''],
  UNKNOWN_JOB: ['This job was not found', 'ഈ ജോലി കണ്ടില്ല', 'এই কাজ পাওয়া যায়নি', ''],
  UNKNOWN_RECORD: ['This record was not found', 'ഈ രേഖ കണ്ടില്ല', 'এই রেকর্ড পাওয়া যায়নি', ''],
  UNKNOWN_TASK: ['This task was not found', 'ഈ ടാസ്ക് കണ്ടില്ല', 'এই কাজটি পাওয়া যায়নি', ''],
  CALENDAR_FAILED: ['Saved, but the calendar could not be updated', 'സേവ് ചെയ്തു, പക്ഷേ കലണ്ടർ അപ്ഡേറ്റ് ചെയ്യാനായില്ല', 'সেভ হয়েছে, কিন্তু ক্যালেন্ডার আপডেট করা যায়নি', ''],
  REASON_NEEDED: ['Type the reason first', 'ആദ്യം കാരണം എഴുതുക', 'আগে কারণ লিখুন', ''],
  UNKNOWN_DISPATCH: ['This dispatch request was not found', 'ഈ ഡിസ്പാച്ച് അഭ്യർത്ഥന കണ്ടില്ല', 'এই ডিসপ্যাচ অনুরোধ পাওয়া যায়নি', ''],
  BAD_SETTING: ['Check the setting: use a whole number', 'ക്രമീകരണം പരിശോധിക്കുക: പൂർണ്ണ സംഖ്യ ഉപയോഗിക്കുക', 'সেটিং দেখুন: পূর্ণ সংখ্যা দিন', ''],
  NEED_THANKS: ['Write or record a thank-you first', 'ആദ്യം ഒരു നന്ദി എഴുതുക അല്ലെങ്കിൽ റെക്കോർഡ് ചെയ്യുക', 'আগে ধন্যবাদ লিখুন বা রেকর্ড করুন', ''],
  NOT_LATE: ['No reason is needed', 'കാരണം ആവശ്യമില്ല', 'কারণ লাগবে না', ''],
};

// Put the sentences into the same table every label uses (key err_CODE).
(function () {
  const langs = ['en', 'ml', 'bn'];
  Object.keys(FA_ERRS).forEach(code => langs.forEach((l, i) => { FA_I18N[l]['err_' + code] = FA_ERRS[code][i]; }));
})();

// The plain sentence for a server answer { success:false, code }. Unknown codes
// get the "something went wrong" sentence; the raw server text is never returned.
function faErrMsg(res) {
  const code = res && res.code;
  const key = 'err_' + (code && FA_ERRS[code] ? code : 'ERROR');
  const table = FA_I18N[(typeof faLang === 'function' && faLang()) || 'en'] || FA_I18N.en;
  return table[key] || FA_I18N.en[key];
}

// Which fix button belongs to this answer (photo | scan | start | login | pick), or ''.
function faErrFix(res) {
  const code = res && res.code;
  return code && FA_ERRS[code] ? FA_ERRS[code][3] : '';
}
