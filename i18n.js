// AITEK InstallPro - every label the technicians see, in one table.
// en = English (admin), ml = Malayalam (Moideen), bn = Bengali (Ariful).
// Keep labels SHORT: they sit under big icons on a phone.
// The Malayalam and Bengali wording should be checked by a native speaker
// before go-live; fix any word here and every screen picks it up.
// {t}, {n} are filled in by the app.
const FA_I18N = {
  en: {
    app_title: 'AITEK InstallPro',
    who: 'Who are you?',
    pin: 'Enter your 4-digit PIN',
    wrong_pin: 'Wrong PIN',
    locked: 'Too many tries. Wait',
    tries_left: 'Tries left',
    no_pin: 'No PIN yet. Ask the office.',
    need_internet_login: 'Internet needed to log in',
    today: 'Today',
    no_jobs: 'No job given for today',
    start: 'Start',
    finish: 'Finish',
    started: 'Started {t}',
    finished: 'Finished {t}',
    done: 'Done',
    problem: 'Problem',
    voice: 'Voice',
    photo: 'Photo',
    change: 'Change on site',
    absent: 'Absent today',
    absent_q: 'Not working today?',
    absent_done: 'Absent today – recorded',
    finish_q: 'Finish work here?',
    start_first: 'Press ▶️ Start first',
    undo: 'Undo',
    team: 'Team',
    // Petty Cash page
    petty_what: 'What for?',
    cat_food: 'Food at site',
    cat_tools: 'Tools',
    cat_materials: 'Materials',
    cat_parking: 'Parking',
    cat_taxi: 'Taxi / transport',
    cat_printing: 'Printing',
    cat_car: 'Car',
    cat_other: 'Other',
    car_fuel: 'Fuel', car_maint: 'Maintenance', ins_kmpl: 'km per litre', ins_km_month: 'km this month', ins_service: 'Since service', service_due: 'Service due', odometer_km: 'Odometer (km)', odo_last: 'Last: {km} km', maint_type: 'What was done?', mt_service: 'Service', mt_tyres: 'Tyres', tab_goods: "📦 Goods", g_grn: "Receive", g_transfer: "Move", g_return: "Return", g_stock: "Stock", g_supplier: "Which supplier?", g_choose: "Choose", g_other: "Other", g_supplier_name: "Supplier name", g_bill: "Photo of bill / delivery note", g_photo_opt: "Photo (if any)", g_photo_ok: "Photo taken", g_project: "For which project? (optional)", g_store_stock: "No project (stock)", g_to: "Where does it go?", g_from: "From where?", g_to2: "To where?", g_items: "Items", g_pick_item: "Choose item", g_add_item: "Add another item", g_serials: "Serial numbers", g_save: "Save", g_store: "Store", g_me: "Me", g_there: "{n} there", g_nothing: "Nothing here", g_items_n: "items", g_search: "Search", g_not_listed: "Not in the list – use what I typed", ip_start: "Start", ip_all: "All items", ip_every: "Search all items (slower)", ip_q_div: "Which group?", ip_q_sub: "Which type?", ip_q_brand: "Which brand?", ip_nobrand: "No brand", ip_project: "This project", ip_more: "{n} more – type to narrow", ip_type: "Type a word to search", ip_first: "Choose a group first", ip_loading: "Loading items…", ip_offline: "No item list yet. Connect to the internet.", ip_div_CTV: "CCTV", ip_div_DAC: "Door access", ip_div_NET: "Network", ip_div_EMS: "Containment", ip_div_CAB: "Cables", ip_div_COM: "Computer", ip_div_AV: "Audio / video", ip_div_INC: "Intercom", ip_div_PWR: "Power", ip_div_RACK: "Rack", ip_div_SMART: "Smart home", ip_div_FA: "Fire alarm", ip_div_FF: "Fire fighting", ip_div_MIS: "Small materials", ip_div_TOOL: "Tools", ip_div_SVC: "Service", ip_div_INS: "Installation work", ip_div_OTHER: "Other", g_scope_only: "Items for this project only", g_need_supplier: "Choose the supplier", g_need_bill: "Take a photo of the bill 📷", g_need_from: "Choose from where", g_need_to: "Choose where it goes", g_need_items: "Choose at least one item", g_need_qty: "Quantity must be more than 0", gw_NOT_ENOUGH: "More than was there", gw_OFF_SCOPE: "Item not in the project list", gw_SERIAL_COUNT: "Serial count is not the same as quantity", g_dn: "Delivery Note", dn_project: "Which project?", dn_needs_ok: "Needs admin approval", dn_customer: "Customer who receives", dn_name: "Name", dn_designation: "Designation", dn_mobile: "Mobile", dn_sign: "Customer signs here", dn_clear: "Clear", dn_need_project: "Choose the project", dn_need_customer: "Customer name and designation are needed", dn_need_mobile: "Customer mobile number is needed", dn_need_sign: "The customer must sign", dn_my: "My delivery notes", dn_share: "Share PDF", dn_ready: "Ready", dn_waiting: "Waiting for admin", dn_no_pdf: "PDF after admin approval", gw_NEEDS_APPROVAL: "Some lines need admin approval", wk_btn: "Outside workers", wk_title: "Outside workers today", wk_in: "In", wk_out: "Out", wk_now: "Now", wk_all_out: "Everyone out now", wk_new: "New worker", wk_name: "Name", wk_company: "Company", wk_role: "Job (optional)", wk_cpr_no: "CPR No (if you can read it)", wk_cpr_front: "CPR photo – front", wk_cpr_back: "CPR photo – back", wk_face: "Face photo", wk_pass: "Site pass (CPR)", wk_pass_q: "Show this worker’s CPR for the site pass? This is recorded.", wk_find_ph: "CPR or mobile number", wk_find: "Find worker", wk_find_none: "Not found – add him as a new worker", wk_find_inactive: "{name} is switched off – ask the admin", wk_find_short: "Type the full CPR or mobile number", wk_found: "{name} added to the list ✅", wk_none: "No workers seen lately – find one by CPR / mobile, or add a new one", wk_need_in: "Enter the time in", wk_need_tick: "Tick at least one worker", wk_need_name: "Write the name", wk_need_company: "Choose the company", wk_need_cpr: "Take a photo of the CPR (front)", close: "Close", my_month: 'My month', our_scope: 'Our scope', sc_tools: 'Tools to carry', pk_hint: "Tap ⬜ = ✅ picked from store. Hold for more: ♻️ old project, 🔑 rent, ❌ not using, 🛒 missing.", pk_ready: "Ready {r} / {t}", pk_green: "All ready – go to site ✅", pk_PICKED: "Picked from store", pk_LEFTOVER: "From old project (no need to buy)", pk_RENT: "Rent this", pk_NOTUSED: "Not using it", pk_MISSING: "Missing – must buy", pk_CLEAR: "Not checked", pk_delivered: "Already delivered", pk_how_many: "How many did you take?", pk_why: "Why not using it? Say it", pk_from: "From which old project?", pk_from_stock: "These sites still have it:", pk_other: "Other project:", pk_start_warn: "{n} items not ready. Start anyway? The admin will be told.", pk_crew_ready: "Crew ready for site (today / tomorrow)", pk_today: "Today", up_title: 'Coming up – get ready', up_hint: 'Your next jobs. Check the tasks, the materials and the tools the day before.', up_tomorrow: 'Tomorrow', up_subtasks: 'Work list', sc_open: '{n} open', sc_quoted: 'Quoted', sc_delivered: 'Delivered', sc_left: 'Left', all_customers: 'All customers', scope_only: 'Items for this project only ({n})', scope_show_all: 'Show all items', scope_all: 'All items', scope_back: 'Only items for this project', scope_none: 'No item list for this project yet – all items shown', days_worked: 'Days worked', total_hours: 'Total hours', avg_day: 'Per day (average)', over_8: 'Above 8 h', early_days: 'Started before 7 am', late_days: 'Worked after 6 pm', friday_days: 'Fridays', holiday_days: 'Holidays', vs_last: 'vs last month', lv_light: 'Light', lv_normal: 'Normal', lv_heavy: 'Heavy', paid_hours: 'Paid hours (basis)', thanks: 'Thank you for your hard work, {name}! 🙏', thanks_none: 'Have a good month, {name}! 👋', planned: 'Planned start {t}', hours_today: 'Hours today', late_q: 'What happened? (one tap)', r_traffic: 'Traffic', r_client: 'Client not ready', r_overrun: 'Previous job took longer', r_car: 'Car / fuel', r_other: 'Other – say it', mt_battery: 'Battery', garage_ph: 'Garage / who did the work (or say it 🎤)', need_receipt: 'Take a photo of the receipt 📷', mt_repair: 'Repair', mt_wash: 'Wash', mt_registration: 'Registration / Insurance', car_recent: 'Recent work', need_car: 'Pick the car', need_odo: 'Enter the odometer', need_type: 'Pick what was done', saved_pending: 'Saved on phone – sending…',
    cat_communication: 'Communication', bill_month: 'Which month?', this_month: 'This month', last_month: 'Last month', proj_optional: '(optional)', proj_optional_tool: '(optional – company tool)', no_project: 'No project', note_ph: 'Short note', need_voice_or_note: 'Say 🎤 or write what it was',
    petty_project: 'Which project?',
    petty_amount: 'Amount (total on receipt)',
    vat_10: 'VAT 10%',
    vat_on: 'VAT {p}%',
    no_vat: 'No VAT',
    excl_vat: 'excl. VAT',
    paid_with: 'Paid with',
    pay_cash: 'Cash',
    pay_card: 'Card',
    pay_transfer: 'Transfer',
    receipt: 'Receipt',
    voice_what: 'Say what you bought',
    petty_save: 'Save',
    need_cat: 'Tap what it was for',
    need_project: 'Pick the project',
    need_amount: 'Enter the amount',
    ins_today: 'Today',
    ins_week: '7 days',
    ins_month: 'This month',
    ins_cash: 'Cash in hand',
    ins_cash_na: 'Not set yet',
    recent: 'Recent',
    w_NO_RECEIPT: 'No receipt',
    w_DUPLICATE: 'Possible duplicate',
    w_HIGH: 'Unusually high',
    reading_receipt: 'Reading receipt…',
    read_ok: 'Amount read from the receipt – check it',
    undo_q: 'Mark this task as NOT done?',
    yes: 'Yes',
    no: 'No',
    cancel: 'Cancel',
    send: 'Send',
    record: 'Tap to record',
    recording: 'Recording… tap to stop',
    redo: 'Again',
    skip: 'Skip',
    voice_title: 'Voice message',
    problem_voice: 'Say what the problem is',
    change_photo: '1. Take a photo',
    change_voice: '2. Say what changed',
    need_one: 'Add a photo or voice',
    mic_denied: 'Microphone not allowed',
    saved: 'Saved',
    waiting: 'Waiting to send',
    failed: 'Not saved',
    all_saved: 'All saved',
    n_waiting: '{n} waiting',
    n_failed: '{n} not saved',
    offline: 'No internet – kept on phone',
    sending: 'Sending…',
    retry: 'Try again',
    delete: 'Delete',
    delete_q: 'Delete this? It will NOT be sent.',
    other_project: 'Other project',
    choose_project: 'Choose project',
    switch_user: 'Change user',
    more: 'More', refresh: 'Refresh',
    queue_title: 'Sending list',
    nothing_waiting: 'Nothing waiting',
    tab_today: '🏠 Today',
    tab_petrol: '🚗 Car',
    tab_petty: '💰 Petty',
    sr_btn: 'Report / job finished', sr_title: 'Job report', sr_loading: 'Loading what was recorded…', sr_offline: 'No internet – the report is made from what was saved when it is sent.', sr_days: 'days',
    sr_k_service: 'Service report', sr_k_progress: 'Progress', sr_k_final: 'Final completion', sr_k_timesheet: 'Day timesheet',
    sr_status_q: 'How is the job?', sr_s_completed: 'Completed', sr_s_ready_handover: 'Ready for handover', sr_s_pending_items: 'Done – items pending', sr_s_on_hold: 'On hold', sr_s_revisit: 'Must come back', sr_s_in_progress: 'In progress',
    sr_hold_ph: 'Why on hold?', sr_pending: 'What is pending?', sr_pending_ph: 'What is pending (or use 🎤)', sr_expected: 'Expected', sr_add_item: 'Add pending item',
    sr_w_main_contractor: 'Main contractor', sr_w_customer: 'Customer', sr_w_supplier: 'Material', sr_w_other_trade: 'Other trade', sr_w_aitek: 'AITEK',
    sr_open_items: '{n} item(s) still open', sr_customer: 'Customer signs', sr_no_customer: 'Customer cannot sign now', sr_no_customer_ph: 'Why? (e.g. engineer not on site)',
    sr_aitek_sign: 'You sign for AITEK ({name})', sr_need_status: 'Tap how the job is', sr_need_hold: 'Write why it is on hold', sr_need_waiting: 'Pending item: tap who we wait for',
    sr_need_pending_text: 'Pending item: write or say what', sr_need_pending: 'Add the pending item', sr_need_no_customer: 'Write why the customer cannot sign', sr_need_aitek_sign: 'Sign for AITEK',
    sr_sent: 'Report sent', sr_mine: 'My reports',
    note_opt: '📝 Note (optional)', note_hint: 'Write if you want – or use 🎤', note_btn: 'Note', note_task: 'Note for task {n}', note_saved: 'Note saved',
    dn_pick_serials: 'Pick serials', dn_need_serials: 'Pick one serial for each unit', dn_serials_at: 'In stock at {where}: {n}', dn_scan_select: 'Scan to select', dn_no_serials: 'No serials of this item in stock here', dn_not_here: 'Not in stock here: {list}', dn_not_enough: 'Not enough here – waits for admin',
    g_site: 'Return from site', rt_dn: 'Which delivery note did it come on?', rt_scan_find: 'Scan a serial to find the DN', rt_none: 'No delivery note with goods to return', rt_items: 'What comes back?', rt_left: '{n} {unit} can come back', rt_good: 'Good', rt_faulty: 'Faulty', rt_missing: 'Missing', rt_pick_serials: 'Pick serials', rt_fault_q: 'What is wrong? (optional)', rt_missing_q: 'Note (optional)', rt_to: 'Where do the goods go now?', rt_sign_opt: 'Customer signature (optional)', rt_save: 'Save return', rt_my: 'My returns from site', rt_serials_on: 'Delivered on {dn}: {n}', rt_not_on_dn: 'Not delivered on this DN: {list}', rt_sn_unknown: 'Serial {sn} is not on any of your delivery notes', rt_need_dn: 'Choose the delivery note', rt_need_serials: 'Pick the serials', rt_need_to: 'Choose where the goods go', rt_too_many: '{name}: only {n} can come back', rt_offline: 'Needs internet to load the delivery notes',
    pc_title: 'Your bills to claim', pc_how: 'Bought materials? Record the bill in 📦 Goods → Receive and choose "I paid". Then claim it here.', pc_admin: 'Admin pays for AITEK – nothing to claim.', pc_claim: 'Claim this bill', pc_none: 'No bills to claim', pc_waiting: 'Waiting for admin', pc_settled: 'Paid back', pc_photo: 'Bill photo', pc_days: '{n} days', pc_balance_title: 'My petty balance – {m}', pc_opening: 'Start of month', pc_given: 'Cash given to me', pc_settled_amt: 'Bills paid back', pc_other: 'Other petty', pc_owed_you: 'AITEK owes you', pc_you_hold: 'You hold AITEK cash', pc_pending: '{a} BHD claimed, waiting for admin', pc_amount: 'Amount to claim (BHD)', pc_reason: 'Why less than the bill?', pc_bad_amount: 'Amount must be more than 0 and not more than the bill', pc_need_reason: 'Write why you claim less', pc_queued: 'Claim saved – will send when online', pc_done: 'Claim sent {id}',
    g_pay: 'Who paid the bill?', g_pay_me: 'I paid', g_pay_aitek: 'AITEK paid (card / transfer)', g_pay_credit: 'Supplier credit', g_billno: 'Bill / invoice no.', g_billtotal: 'Bill total (BHD)', g_need_pay: 'Choose who paid the bill', g_need_billno: 'Type the bill number', g_need_total: 'Type the bill total', g_dup_bill: 'Already recorded on {doc}', sc_scan_serials: 'Scan serials', sc_barcode_opt: 'Barcode (optional)', sc_starting: 'Starting the camera…', sc_point: 'Point at the barcode / QR / serial label', sc_scanned: 'Scanned', sc_already: 'Already scanned', sc_known: 'Already recorded ({where})', sc_full: 'All units scanned', sc_type: 'Type serial (if the label cannot be scanned)', sc_done: 'Done', sc_no_camera: 'Camera not available – type the serial below', sc_need_serials: 'Scan one serial for each unit', sc_reason_title: 'Why were serials typed by hand?', sc_reason_ph: 'E.g. label torn, no barcode', sc_need_reason: 'A reason is needed for typed serials',
    lb_title: 'Scan label', lb_scan: 'Scan label', lb_hint: 'Take 1–3 clear photos: the label on the item, the box label.', lb_take: 'Take photo', lb_more: 'Another photo (box label)', lb_read: 'Read the label', lb_reading: 'Reading the label…', lb_which: 'Which one is the serial number? Tap it', lb_type: 'Type the serial', lb_save: 'Save this unit', lb_use: 'Use this', lb_next: 'Next unit', lb_count: '{n} done', lb_known: 'Already recorded ({where})', lb_taken: 'Already on this list', lb_mac_known: 'MAC already recorded: {where}', lb_item: 'Which item is it? Tap one', lb_none: 'Not in the list – ask admin for a new item', lb_req_sent: 'Request {id} sent to admin', lb_no_serial: 'No serial number found – take a clearer photo or type it', lb_not_here: 'Not on this list: {list}', lb_no_label: 'No label found in the photo', lb_offline: 'No internet – only the barcodes were read. The photo is kept.', lb_by_photo: 'Find by photo', lb_find_dn: 'Find the DN by photo',
    rc_read: 'Read the bill', rc_reading: 'Reading the bill…', rc_check: 'Check the bill', rc_supplier: 'Shop', rc_billno: 'Bill no.', rc_date: 'Date', rc_total: 'Bill total', rc_vat: 'VAT', rc_lines_sum: 'Items total', rc_total_ok: 'Total matches the bill', rc_total_diff: 'Total is not the same as the bill', rc_in_list: 'In the project list', rc_wait: 'Admin will check', rc_choose: 'Which item is it?', rc_none: 'None of these – new item', rc_other: 'Search another item', rc_new_name: 'Item name', rc_unit: 'Unit (pcs, m, box…)', rc_qty: 'Qty', rc_price: 'Price', rc_confirm: 'Confirm', rc_ready: 'Bill ready to check', rc_failed: 'Could not read the bill – try again?', rc_later: 'No internet – the bill will be read later (see Today)', rc_not_receipt: 'This does not look like a bill', rc_add_line: 'Add a line', rc_need_choice: 'Choose the item for every line', rc_same_photo: 'This photo was already sent ({id})', rc_open_photo: 'Bill photo', rc_done: 'Items filled in below',
    req_title: 'Request a project', req_hint: 'Not in your list? Ask the admin. You can use it after the admin says yes.', req_what: 'Customer, site or project number', req_why_voice: 'Why? Say it', req_why_type: 'Or type why (optional)', req_voice_ok: 'Voice recorded', req_need_text: 'Write the customer, site or project number', req_need_why: 'Say why 🎤', req_pending: 'Waiting for admin', req_ok: 'Approved', req_no: 'Not approved', req_none: 'No projects for you today.', pk_no_site: 'No other site of yours has this item.',
    rc_dont_wait: 'Do not wait', rc_goes_on: 'Reading goes on. A button shows when it is ready.',
    leave_btn: 'Request leave', leave_from: 'First day', leave_to: 'Last day', leave_reason: 'Reason',
    lr_sick: 'Sick', lr_personal: 'Personal', lr_emergency: 'Emergency', lr_other: 'Other',
    leave_need_date: 'Pick the day', leave_bad_range: 'Last day is before the first day', leave_need_reason: 'Pick a reason',
    leave_sent: 'Leave request sent', leave_pending: 'Waiting', leave_approved: 'Approved', leave_rejected: 'Not approved', leave_days: 'Leave days',
    pg_items_opt: 'Items bought (optional)', pg_qty: 'Qty', pg_unit: 'Unit', pg_price: 'Price each', pg_sum: 'Items', pg_receipt: 'Receipt',
    pg_need_unit: 'Write the unit of the new item (pcs, m, box…)', w_LINES_DIFF: 'Items total is not the same as the receipt',
    f2_sent: 'Sent', f2_done: 'Done', f2_ref: 'Saved as {id}', f2_photos: 'Photos: {n}', f2_voices: 'Voice notes: {n}', f2_lines: 'Items: {n}', f2_loc: 'Location saved', f2_saved_plain: 'Saved', f2_next_admin: 'The admin can see it now', f2_next_approval: 'Waiting for the admin to approve', f2_bad_one: 'Not sent · 1 problem', f2_bad_n: 'Not sent · {n} problems', f2_kept: 'Your work is safe on this phone', f2_again: 'Send again', f2_close: 'Close', f2_fix_photo: 'Take photo', f2_fix_taken: 'Photo taken', f2_fix_login: 'Log in', f2_wait: 'Waiting for signal', f2_n_waiting: '{n} waiting', f2_wait_body: 'Saved on the phone. It sends by itself when there is signal.', f2_try: 'Try now', f2_keep: 'Keep working',
    f2_fix_start: 'Press Start now', f2_fix_started: 'Job started', f2_fix_scan: 'Scan label again', f2_fix_scanned: 'Scanned', f2_fix_pick: 'Choose again', f2_fix_picked: 'Chosen', f2_fix_open: 'Open the screen', f2_fix_line: 'Which item?',
    tab_points: '⭐ Points',
    pt_day_title: 'Team today',
    pt_day_of: '{n} of {t}',
    pt_streak: 'Team streak: {n} days',
    pt_streak0: 'Start the streak today',
    pt_thanks: 'Thank you from the office',
    pt_play: 'Play voice',
    pt_goal_title: 'Team goal this month',
    pt_goal_left: '{n} days left',
    pt_goal_reward: 'Reward',
    pt_my_month: 'My month',
    pt_plus: 'Gained',
    pt_minus: 'Lost',
    pt_total: 'Total',
    pt_good_days: 'Good days',
    pt_badges: 'Badges',
    pt_b_photo_pro: 'Photo pro',
    pt_b_on_time: 'On time',
    pt_b_clean_bills: 'Clean bills',
    pt_b_voice_star: 'Voice star',
    pt_b_stock_keeper: 'Stock keeper',
    pt_b_customer_signed: 'Customer signed',
    pt_b_got: 'Earned',
    pt_lines: 'My points',
    pt_none: 'No points yet this month',
    pt_team_line: 'Team',
    pt_how: 'How to avoid',
    pt_ask: 'Ask admin to check',
    pt_asked: 'Asked: waiting for the office',
    pt_waived: 'Waived',
    pt_nyf: 'Not your fault',
    pt_ask_why: 'What happened?',
    pt_ask_sent: 'Sent to the office',
    pt_job_done: 'Job finished',
    pt_job_team: '+{n} team points',
    pt_job_total: 'Points for this job: {n}',
    pt_ok: 'OK',
    pt_r_pickup_on_time: 'Pickup on time',
    pt_r_start_on_arrival: 'Started on arrival',
    pt_r_photos_all: 'Photos for every task',
    pt_r_no_problems: 'No problems at submit',
    pt_r_slip_no_photo: 'Task ticked without a photo',
    pt_r_slip_finish_no_start: 'Finish pressed without Start',
    pt_r_slip_after_finish: 'Task ticked after Finish',
    pt_r_missed_report: 'No report or voice note by 21:00',
    pt_r_driver_late: 'Pickup more than 15 min late',
    pt_r_crew_late: 'Late at the pickup point',
    pt_r_start_nyf: 'Late start after a late pickup',
    pt_t_pickup_on_time: 'Be ready at the pickup time.',
    pt_t_start_on_arrival: 'Press Start when you arrive on site.',
    pt_t_photos_all: 'Take a photo for every task you tick.',
    pt_t_no_problems: 'Fix or report red problems before you finish.',
    pt_t_slip_no_photo: 'Take the photo first, then tick the task.',
    pt_t_slip_finish_no_start: 'Press Start when you begin the job.',
    pt_t_slip_after_finish: 'Tick all tasks before you press Finish.',
    pt_t_missed_report: 'Send a voice note or report before 21:00.',
    pt_t_driver_late: 'If you will be late, tell the office and give the reason.',
    pt_t_crew_late: 'Be at the pickup point 5 minutes early.',
    pt_t_start_nyf: 'Nothing to do: this is not counted against you.',
    pt_adm_title: 'Points (office)',
    pt_thank_title: 'Send thank-you',
    pt_thank_ph: 'Write a thank-you',
    pt_thank_voice: 'Record voice',
    pt_thank_sent: 'Thank-you sent',
    pt_settings: 'Settings',
    pt_set_badge_photo_pro: 'Photo pro: jobs needed',
    pt_set_badge_on_time: 'On time: starts needed',
    pt_set_badge_clean_bills: 'Clean bills: bills needed',
    pt_set_badge_voice_star: 'Voice star: notes needed',
    pt_set_badge_stock_keeper: 'Stock keeper: records needed',
    pt_set_badge_customer_signed: 'Customer signed: notes needed',
    pt_set_day_target: 'Team points target for a day',
    pt_set_team_month_target: 'Team goal for the month (empty = hidden)',
    pt_set_team_reward_text: 'Reward text',
    pt_save: 'Save',
    pt_saved: 'Saved',
    pt_reviews: 'Checks asked by the team',
    pt_no_reviews: 'Nothing to check',
    pt_approve: 'Accept: remove the minus',
    pt_reject: 'Keep the minus',
    pt_people: 'This month (A to Z)',
    pt_photo_req: 'Photo required',
    pt_photo_list: 'Tasks that need a photo',
    pt_photo_none: 'No tasks on this day',
    pt_old_rule: 'Waive old photo minus lines',
    pt_old_rule_done: '{n} old lines waived',
    push_card_title: 'Get pickup alerts',
    push_card_sub: 'So you never miss your pickup',
    push_why_title: 'Pickup alerts',
    push_why_1: 'We send an alert before your pickup time, also when the app is closed.',
    push_why_2: 'The alert shows only the pickup time and the driver\'s name.',
    push_allow: 'Allow alerts',
    push_later: 'Not now',
    push_on: 'Pickup alerts are on',
    push_off_btn: 'Turn off',
    push_done: 'Alerts are on',
    push_err: 'Alerts could not be turned on. Try again later.',
    push_blocked_title: 'Alerts are blocked',
    push_blocked: 'Open the phone Settings, find this app and allow notifications.',
    push_ios_title: 'First add the app to your Home Screen',
    push_ios_1: 'Tap the Share button at the bottom of Safari.',
    push_ios_2: 'Tap Add to Home Screen.',
    push_ios_3: 'Open the app from the new icon on the Home Screen.',
    push_ios_4: 'Come back to this screen and tap Allow alerts.',
    push_adm_title: 'Phone alerts',
    push_adm_off: 'Phone alerts are not set up yet. The owner has to finish the setup (docs/push-setup.md). The app works as before.',
    push_adm_test: 'Send test notification',
    push_adm_sent: 'Test sent to this phone',
    push_adm_who: 'Who has alerts on',
    company_login: 'Company login',
    dsp_title: 'Dispatch',
    dsp_empty: 'No dispatch requests. Ask Claude to queue one.',
    dsp_load_fail: 'Could not load the dispatch requests. Try again.',
    dsp_recent: 'Recently decided',
    dsp_s_PENDING: 'Pending',
    dsp_s_APPROVED: 'Approved',
    dsp_s_REJECTED: 'Rejected',
    dsp_s_FAILED: 'Failed',
    dsp_problems: '{n} problems',
    dsp_site: 'Site arrival',
    dsp_pickup: 'Pickup',
    dsp_lead: 'Lead time',
    dsp_min: '{n} min',
    dsp_driver: 'Driver',
    dsp_car: 'Car',
    dsp_passengers: 'Picked up',
    dsp_crew: 'Crew',
    dsp_for: 'Customer visit',
    dsp_tasks: 'Tasks',
    dsp_photo: 'Photo needed',
    dsp_bring: 'Bring list',
    dsp_admin_only: 'Admin only',
    dsp_contact: 'Customer contact',
    dsp_access: 'Site access',
    dsp_checks: 'Problems found',
    dsp_no_checks: 'No problems found',
    dsp_why: 'Reason to go on anyway',
    dsp_why_hint: 'At least 5 letters',
    dsp_blocked: 'This request cannot be approved. Fix the problem in the Sheet first.',
    dsp_approve: 'Approve',
    dsp_edit: 'Edit', dsp_save: 'Save changes', dsp_e_project: 'Project', dsp_e_country: 'Country',
    dsp_reject: 'Reject',
    dsp_rej_why: 'Reason for rejecting',
    dsp_rej_go: 'Reject this request',
    dsp_rej_note: 'Nothing was made and nobody was told.',
    dsp_sending: 'Sending',
    dsp_sent: 'Approved',
    dsp_made_jobs: 'Jobs made: {n}',
    dsp_made_pickup: 'Pickup {id}',
    dsp_sent_pickup: 'Pickup at {t}. The driver must accept it.',
    dsp_sent_nopickup: 'No pickup was needed.',
    dsp_not_sent: 'Not approved',
    dsp_part: 'Only part of it was made',
    dsp_pickup_not: 'Not made: the pickup',
    dsp_part_next: 'Nothing was deleted. Make the pickup by hand in Transport.',
    dsp_wait_body: 'Nothing was approved. Try again when there is signal.',
    dsp_by: 'Decided by {name}',
    dsp_c_ON_LEAVE: '{who} on approved leave on {date}',
    dsp_c_FRIDAY: '{date} is a Friday, the weekly day off',
    dsp_c_HOLIDAY: '{date} is a holiday: {name}',
    dsp_c_CLASH: '{who} already has a job or a pickup around that time',
    dsp_c_BAD_PERSON: '{who} is not an active technician',
    dsp_c_BAD_PROJECT: 'Project {project} is missing or closed',
    dsp_c_BAD_ROW: 'The request is missing or has an unreadable value in: {what}',
    dsp_c_LEAD_RANGE: 'Lead time is {lead} min. It should be {min} to {max} min',
    dsp_place: 'Pickup place',
    dsp_w_JobDate: 'Day (JobDate)',
    dsp_w_TaskText: 'Tasks (TaskText)',
    dsp_w_Crew: 'Crew',
    dsp_w_PhotoTasks: 'Photo task numbers (PhotoTasks)',
    dsp_w_SiteArrival: 'Site arrival time (SiteArrival)',
    dsp_w_PickupTime: 'Pickup time (PickupTime)',
    dsp_w_Driver: 'Driver',
    dsp_w_Passengers: 'Who is picked up (Passengers)',
    dsp_w_PickupPlace: 'Pickup place (PickupPlace)',
    dsp_w_LeadMinutes: 'Lead time (LeadMinutes)',
    ed_edit: 'Edit',
    ed_cancel_job: 'Cancel job',
    ed_history: 'History',
    ed_jobs: 'Jobs',
    ed_chip_cancelled: 'Cancelled',
    ed_chip_edited: 'Edited',
    ed_chip_check: 'Check',
    ed_job_title: 'Edit job',
    ed_pickup_title: 'Edit pickup',
    ed_record_title: 'Edit record',
    ed_person: 'Person',
    ed_date: 'Day',
    ed_start: 'Start time',
    ed_end: 'End time',
    ed_tasks: 'Tasks',
    ed_task_n: 'Task {n}',
    ed_lang_en: 'English',
    ed_lang_ml: 'Malayalam',
    ed_lang_bn: 'Bengali',
    ed_photo: 'Photo needed',
    ed_add_person: 'Add a person',
    ed_none: 'None',
    ed_was: 'Was: {v}',
    ed_empty: 'Empty',
    ed_why: 'Reason for this change',
    ed_why_over: 'Reason to go on anyway',
    ed_why_hint: 'At least 5 letters',
    ed_told: 'Will be told: {names}',
    ed_told_none: 'Nobody will be told',
    ed_repend: 'The driver must accept the pickup again',
    ed_save: 'Save change',
    ed_checks: 'Problems found',
    ed_blocked: 'This cannot be saved. Fix the problem first.',
    ed_nothing: 'Nothing changed yet',
    ed_locked: 'This record is invoiced or signed. You can still edit it. It will be marked Check.',
    ed_saving: 'Saving',
    ed_saved: 'Saved',
    ed_not_saved: 'Not saved',
    ed_wait_body: 'No internet. Nothing was changed. Try again when the phone is online.',
    ed_cal_failed: 'The change is saved, but the calendar was not updated. Check the calendar.',
    ed_told_done: 'Told: {names}',
    ed_cancel_q: 'Cancel this job?',
    ed_cancel_go: 'Cancel job',
    ed_cancel_keep: 'Keep job',
    ed_cancel_note: 'The job stays in the list, greyed out. Nothing is deleted.',
    ed_cancel_done: 'Job cancelled',
    ed_hist_title: 'History',
    ed_hist_none: 'No changes yet',
    ed_hist_by: 'By {name}, {at}',
    ed_hist_old: 'Old',
    ed_hist_new: 'New',
    ed_hist_reason: 'Reason',
    ed_hist_readonly: 'Read only. Nothing here can be changed.',
    ed_f_AssignedTo: 'Person',
    ed_f_Date: 'Day',
    ed_f_ScheduledStart: 'Start time',
    ed_f_ScheduledEnd: 'End time',
    ed_f_Task_EN: 'Task (English)',
    ed_f_Task_ML: 'Task (Malayalam)',
    ed_f_Task_BN: 'Task (Bengali)',
    ed_f_PhotoRequired: 'Photo needed',
    ed_f_Status: 'Status',
    ed_f_CrewAdded: 'Person added',
    ed_f_EDIT_NOT_APPLIED: 'Not saved',
    ed_f_PickupTime: 'Pickup time',
    ed_f_PickupPlace: 'Pickup place',
    ed_f_Driver: 'Driver',
    ed_f_Passengers: 'Passengers',
    ed_f_Car: 'Car',
    ed_f_BringNote: 'Bring list',
    ed_f_Description: 'Description',
    ed_f_ProjectID: 'Project',
    ed_f_Notes: 'Notes',
    ed_f_Supplier: 'Supplier',
    ed_f_Summary: 'Summary',
    ed_f_HoldReason: 'Hold reason',
    ed_f_StatusNote: 'Status note',
    ed_f_CustomerRef: 'Customer reference',
    ed_f_Note: 'Note',
    ed_f_AdminNote: 'Admin note',
    ed_rec_petty: 'Petty cash entry',
    push_on_lbl: 'On',
    push_off_lbl: 'Off',
    tr_accept: 'Accept',
    tr_acc_pending: 'Waiting for the driver',
    tr_acc_ok: 'Accepted',
    tr_acc_need: 'Please accept the pickup at {t}',
    tr_drv_card: 'Pickup you drive',
    slow_server: 'The server is slow to answer. Your saved screen is shown. Try again in a moment.',
    l3_title: 'Getting your work ready', l3_in: 'Signed in', l3_jobs: 'Jobs', l3_scope: 'Tasks and scope', l3_bills: 'Bills', l3_offline: 'No signal – using what is saved on this phone',
    db_saved_updating: 'Saved {t} – getting new numbers…', db_saved_old: 'Saved {t} – could not update. Press Refresh.',
    tab_serial: '🔢 Serial',
    // check (native speaker): Phase 3 transport
    tab_transport: '🚐 Transport',
    tr_card_title: 'Your transport',
    tr_pickup_time: 'Pickup time',
    tr_driver: 'Driver',
    tr_today: 'Today',
    tr_tomorrow: 'Tomorrow',
    tr_bring: 'Bring',
    tr_in_car: 'I\'m in the car',
    tr_in_car_at: 'In the car {t}',
    cl_banner: 'Project closed by {name}. Press Finish before {t}',
    cl_warn: '{names}: not pressed Finish. They have {h} hours.',
    cl_need_title: 'Finish time needed',
    cl_row: 'Started {s}. Closed by {name} {t}',
    cl_enter: 'Enter finish time',
    cl_date: 'Date',
    cl_time: 'Finish time',
    pt_r_close_no_finish: 'No Finish within 5 hours of closing',
    pt_t_close_no_finish: 'Press Finish when your work is done.',
    tr_start: 'Start',
    tr_start_q: 'Start now? Everyone on this trip is told.',
    tr_started: 'Started {t}',
    tr_onway: 'Car is on the way',
    tr_im_dropped: 'I\'m dropped',
    tr_drop_title: 'Drop-off',
    tr_drop_need: 'Drop-off needed: {name}, {site}',
    tr_waiting: 'Waiting',
    tr_dropped: 'Dropped',
    tr_dropped_at: 'Dropped {t}',
    tr_status_OnWay: 'On the way',
    tr_fix_incar: 'Mark in car',
    tr_fix_dropped: 'Mark dropped',
    tr_fix_nodrop: 'Remove drop-off',
    tr_fix_why: 'Why? (at least 5 letters)',
    tr_picked: 'Picked up {t}',
    tr_in_min: 'Pickup in {n} min',
    tr_in_hm: 'Pickup in {h} h {n} min',
    tr_now: 'It is pickup time',
    tr_late_n: 'Driver is late by {n} min',
    tr_cancelled: 'Pickup cancelled',
    tr_not_fault: 'Late pickup – not your fault',
    tr_hist: 'Late pickups explained by the driver',
    tr_selfok: 'Self-approved',
    tr_r_traffic: 'Traffic',
    tr_r_car: 'Car problem',
    tr_r_waiting: 'Waiting for someone',
    tr_r_other: 'Other',
    tr_drv_title: 'My pickups',
    tr_none: 'No pickups',
    tr_picked_up: 'Picked up',
    tr_req_change: 'Request change',
    tr_new_time: 'New time',
    tr_why: 'Why?',
    tr_pending_change: 'Waiting for the office: {t}',
    tr_late_q: 'You were {n} min late. Say why',
    tr_late_sent: 'Reason sent to the office',
    tr_add_photo: 'Add a photo (optional)',
    tr_photo_added: 'Photo added',
    tr_place: 'Place',
    tr_people: 'People',
    tr_car: 'Car',
    tr_adm_title: 'Transport',
    tr_new: 'New pickup',
    tr_edit: 'Edit',
    tr_cancel_pick: 'Cancel pickup',
    tr_cancel_q: 'Cancel this pickup?',
    tr_save: 'Save',
    tr_saved: 'Saved',
    tr_date: 'Day',
    tr_time: 'Time',
    tr_place_l: 'Pickup place',
    tr_pl_store: 'AITEK Store',
    tr_pl_accom: 'Accommodation',
    tr_pl_other: 'Other place',
    tr_project: 'Project',
    tr_driver_l: 'Driver',
    tr_people_l: 'Who is picked up',
    tr_bring_l: 'Bring (note)',
    tr_car_l: 'Car',
    tr_inbox: 'Waiting for you',
    tr_changes: 'Time change requests',
    tr_lates: 'Late reasons to review',
    tr_approve: 'Approve',
    tr_reject: 'Reject',
    tr_next7: 'Next 7 days',
    tr_status_Planned: 'Planned',
    tr_status_PickedUp: 'Picked up',
    tr_status_Dropped: 'Dropped',
    tr_status_Cancelled: 'Cancelled',
    tr_none_adm: 'No pickups in these days',
    tr_late_min: '{n} min late',
    tr_cal_title: 'Calendar links',
    tr_linked: 'Linked',
    tr_not_linked: 'Not linked',
    tr_test_invite: 'Send test invite',
    tr_test_sent: 'Test invite sent to {a}',
    tr_guests_off: 'Calendar invitations to the crew are OFF (they are switched on at go-live)',
    tr_guests_on: 'Calendar invitations to the crew are ON',
    tr_cal_name: 'Calendar: {n}',
    tr_reminder_note: 'Tip: set each person\'s calendar reminder to 30 minutes.',
    tr_try_again: 'Try again',
    tr_loading: 'Loading…',
    tr_back: 'Back'
  },

  ml: {
    app_title: 'AITEK InstallPro',
    who: 'നിങ്ങൾ ആരാണ്?',
    pin: 'നിങ്ങളുടെ 4 അക്ക PIN അടിക്കുക',
    wrong_pin: 'PIN തെറ്റാണ്',
    locked: 'വളരെയധികം ശ്രമങ്ങൾ. കാത്തിരിക്കുക',
    tries_left: 'ബാക്കി ശ്രമങ്ങൾ',
    no_pin: 'PIN ഇല്ല. ഓഫീസിൽ ചോദിക്കുക.',
    need_internet_login: 'ലോഗിൻ ചെയ്യാൻ ഇന്റർനെറ്റ് വേണം',
    today: 'ഇന്ന്',
    no_jobs: 'ഇന്ന് ജോലി ഒന്നും നൽകിയിട്ടില്ല',
    start: 'തുടങ്ങുക',
    finish: 'തീർന്നു',
    started: 'തുടങ്ങിയത് {t}',
    finished: 'തീർന്നത് {t}',
    done: 'ചെയ്തു',
    problem: 'പ്രശ്നം',
    voice: 'ശബ്ദം',
    photo: 'ഫോട്ടോ',
    change: 'സൈറ്റിൽ മാറ്റം',
    absent: 'ഇന്ന് ലീവ്',
    absent_q: 'ഇന്ന് ജോലിക്ക് വരുന്നില്ലേ?',
    absent_done: 'ഇന്ന് ലീവ് – രേഖപ്പെടുത്തി',
    finish_q: 'ഇവിടെ ജോലി തീർന്നോ?',
    start_first: 'ആദ്യം ▶️ തുടങ്ങുക അമർത്തുക',
    undo: 'തെറ്റി',
    team: 'ടീം',
    // Petty Cash page
    petty_what: 'എന്തിന്?',
    cat_food: 'സൈറ്റിലെ ഭക്ഷണം',
    cat_tools: 'ടൂൾസ്',
    cat_materials: 'സാധനം',
    cat_parking: 'പാർക്കിങ്',
    cat_taxi: 'ടാക്സി / യാത്ര',
    cat_printing: 'പ്രിന്റിംഗ്',
    cat_car: 'കാർ',
    cat_other: 'മറ്റുള്ളവ',
    car_fuel: 'ഇന്ധനം', car_maint: 'അറ്റകുറ്റപ്പണി', ins_kmpl: 'കി.മീ / ലിറ്റർ', ins_km_month: 'ഈ മാസം കി.മീ', ins_service: 'സർവീസിന് ശേഷം', service_due: 'സർവീസ് സമയമായി', odometer_km: 'ഓഡോമീറ്റർ (കി.മീ)', odo_last: 'അവസാനം: {km} കി.മീ', maint_type: 'എന്ത് ജോലി ചെയ്തു?', mt_service: 'സർവീസ്', mt_tyres: 'ടയർ', tab_goods: "📦 സാധനങ്ങൾ", g_grn: "സ്വീകരിക്കുക", g_transfer: "മാറ്റുക", g_return: "തിരിച്ചുകൊടുക്കുക", g_stock: "സ്റ്റോക്ക്", g_supplier: "ഏത് സപ്ലയർ?", g_choose: "തിരഞ്ഞെടുക്കുക", g_other: "മറ്റുള്ളവ", g_supplier_name: "സപ്ലയറുടെ പേര്", g_bill: "ബില്ലിന്റെ / DO ഫോട്ടോ", g_photo_opt: "ഫോട്ടോ (ഉണ്ടെങ്കിൽ)", g_photo_ok: "ഫോട്ടോ എടുത്തു", g_project: "ഏത് പ്രോജക്റ്റിന്? (വേണമെങ്കിൽ)", g_store_stock: "പ്രോജക്റ്റ് ഇല്ല (സ്റ്റോക്ക്)", g_to: "എവിടേക്ക് പോകുന്നു?", g_from: "എവിടെ നിന്ന്?", g_to2: "എവിടേക്ക്?", g_items: "സാധനങ്ങൾ", g_pick_item: "സാധനം തിരഞ്ഞെടുക്കുക", g_add_item: "മറ്റൊരു സാധനം ചേർക്കുക", g_serials: "സീരിയൽ നമ്പറുകൾ", g_save: "സേവ് ചെയ്യുക", g_store: "സ്റ്റോർ", g_me: "ഞാൻ", g_there: "അവിടെ {n}", g_nothing: "ഒന്നുമില്ല", g_items_n: "സാധനങ്ങൾ", g_search: "തിരയുക", g_not_listed: "ലിസ്റ്റിൽ ഇല്ല – ടൈപ്പ് ചെയ്തത് ഉപയോഗിക്കുക", ip_start: "തുടക്കം", ip_all: "എല്ലാ സാധനങ്ങളും", ip_every: "എല്ലാത്തിലും തിരയുക (സമയമെടുക്കും)", ip_q_div: "ഏത് ഗ്രൂപ്പ്?", ip_q_sub: "ഏത് തരം?", ip_q_brand: "ഏത് ബ്രാൻഡ്?", ip_nobrand: "ബ്രാൻഡ് ഇല്ല", ip_project: "ഈ പ്രോജക്റ്റ്", ip_more: "{n} കൂടി ഉണ്ട് – ടൈപ്പ് ചെയ്യുക", ip_type: "തിരയാൻ ഒരു വാക്ക് ടൈപ്പ് ചെയ്യുക", ip_first: "ആദ്യം ഗ്രൂപ്പ് തിരഞ്ഞെടുക്കുക", ip_loading: "ലോഡ് ചെയ്യുന്നു…", ip_offline: "സാധനങ്ങളുടെ ലിസ്റ്റ് ഇല്ല. ഇന്റർനെറ്റ് ഓൺ ചെയ്യുക.", ip_div_CTV: "സിസിടിവി", ip_div_DAC: "ഡോർ ആക്സസ്", ip_div_NET: "നെറ്റ്‌വർക്ക്", ip_div_EMS: "കണ്ടെയ്ൻമെന്റ്", ip_div_CAB: "കേബിൾ", ip_div_COM: "കമ്പ്യൂട്ടർ", ip_div_AV: "ഓഡിയോ / വീഡിയോ", ip_div_INC: "ഇന്റർകോം", ip_div_PWR: "പവർ", ip_div_RACK: "റാക്ക്", ip_div_SMART: "സ്മാർട്ട് ഹോം", ip_div_FA: "ഫയർ അലാറം", ip_div_FF: "ഫയർ ഫൈറ്റിംഗ്", ip_div_MIS: "ചെറിയ സാധനങ്ങൾ", ip_div_TOOL: "ടൂൾസ്", ip_div_SVC: "സർവീസ്", ip_div_INS: "ഇൻസ്റ്റലേഷൻ പണി", ip_div_OTHER: "മറ്റുള്ളവ", g_scope_only: "ഈ പ്രോജക്റ്റിലെ സാധനങ്ങൾ മാത്രം", g_need_supplier: "സപ്ലയറെ തിരഞ്ഞെടുക്കുക", g_need_bill: "ബില്ലിന്റെ ഫോട്ടോ എടുക്കുക 📷", g_need_from: "എവിടെ നിന്ന് എന്ന് തിരഞ്ഞെടുക്കുക", g_need_to: "എവിടേക്ക് എന്ന് തിരഞ്ഞെടുക്കുക", g_need_items: "ഒരു സാധനമെങ്കിലും തിരഞ്ഞെടുക്കുക", g_need_qty: "എണ്ണം 0-ൽ കൂടുതൽ വേണം", gw_NOT_ENOUGH: "ഉണ്ടായിരുന്നതിനേക്കാൾ കൂടുതൽ", gw_OFF_SCOPE: "പ്രോജക്റ്റ് ലിസ്റ്റിൽ ഇല്ലാത്ത സാധനം", gw_SERIAL_COUNT: "സീരിയൽ എണ്ണം അളവിന് തുല്യമല്ല", g_dn: "ഡെലിവറി നോട്ട്", dn_project: "ഏത് പ്രോജക്റ്റ്?", dn_needs_ok: "അഡ്മിൻ അനുമതി വേണം", dn_customer: "സ്വീകരിക്കുന്ന കസ്റ്റമർ", dn_name: "പേര്", dn_designation: "പദവി", dn_mobile: "മൊബൈൽ", dn_sign: "കസ്റ്റമർ ഇവിടെ ഒപ്പിടുക", dn_clear: "മായ്ക്കുക", dn_need_project: "പ്രോജക്റ്റ് തിരഞ്ഞെടുക്കുക", dn_need_customer: "കസ്റ്റമറുടെ പേരും പദവിയും വേണം", dn_need_mobile: "കസ്റ്റമറുടെ മൊബൈൽ നമ്പർ വേണം", dn_need_sign: "കസ്റ്റമർ ഒപ്പിടണം", dn_my: "എന്റെ ഡെലിവറി നോട്ടുകൾ", dn_share: "PDF ഷെയർ ചെയ്യുക", dn_ready: "തയ്യാർ", dn_waiting: "അഡ്മിനെ കാത്തിരിക്കുന്നു", dn_no_pdf: "അഡ്മിൻ അനുമതിക്ക് ശേഷം PDF", gw_NEEDS_APPROVAL: "ചില സാധനങ്ങൾക്ക് അഡ്മിൻ അനുമതി വേണം", wk_btn: "പുറത്തെ ജോലിക്കാർ", wk_title: "ഇന്നത്തെ പുറത്തെ ജോലിക്കാർ", wk_in: "വന്നത്", wk_out: "പോയത്", wk_now: "ഇപ്പോൾ", wk_all_out: "എല്ലാവരും ഇപ്പോൾ പോയി", wk_new: "പുതിയ ജോലിക്കാരൻ", wk_name: "പേര്", wk_company: "കമ്പനി", wk_role: "ജോലി (വേണമെങ്കിൽ)", wk_cpr_no: "CPR നമ്പർ (വായിക്കാൻ പറ്റിയാൽ)", wk_cpr_front: "CPR ഫോട്ടോ – മുൻവശം", wk_cpr_back: "CPR ഫോട്ടോ – പിൻവശം", wk_face: "മുഖത്തിന്റെ ഫോട്ടോ", wk_pass: "സൈറ്റ് പാസ് (CPR)", wk_pass_q: "സൈറ്റ് പാസിനായി ഈ ജോലിക്കാരന്റെ CPR കാണിക്കണോ? ഇത് രേഖപ്പെടുത്തും.", wk_find_ph: "CPR അല്ലെങ്കിൽ മൊബൈൽ നമ്പർ", wk_find: "ജോലിക്കാരനെ കണ്ടെത്തുക", wk_find_none: "കണ്ടില്ല – പുതിയ ജോലിക്കാരനായി ചേർക്കുക", wk_find_inactive: "{name} ഓഫ് ആണ് – അഡ്മിനോട് ചോദിക്കുക", wk_find_short: "മുഴുവൻ CPR / മൊബൈൽ നമ്പർ അടിക്കുക", wk_found: "{name} ലിസ്റ്റിൽ ചേർത്തു ✅", wk_none: "പുറത്തെ ജോലിക്കാർ ഇല്ല – ഒരാളെ ചേർക്കുക", wk_need_in: "വന്ന സമയം ചേർക്കുക", wk_need_tick: "ഒരാളെയെങ്കിലും ടിക്ക് ചെയ്യുക", wk_need_name: "പേര് എഴുതുക", wk_need_company: "കമ്പനി തിരഞ്ഞെടുക്കുക", wk_need_cpr: "CPR (മുൻവശം) ഫോട്ടോ എടുക്കുക", close: "അടയ്ക്കുക", my_month: 'എന്റെ മാസം', our_scope: 'നമ്മുടെ ജോലി സാധനങ്ങൾ', sc_tools: 'കൊണ്ടുപോകേണ്ട ടൂളുകൾ', pk_hint: "⬜ തൊടുക = ✅ സ്റ്റോറിൽ നിന്ന് എടുത്തു. കൂടുതലിന് അമർത്തിപ്പിടിക്കുക: ♻️ പഴയ പ്രോജക്റ്റ്, 🔑 വാടക, ❌ ഉപയോഗിക്കില്ല, 🛒 ഇല്ല.", pk_ready: "തയ്യാർ {r} / {t}", pk_green: "എല്ലാം തയ്യാർ – സൈറ്റിലേക്ക് പോകാം ✅", pk_PICKED: "സ്റ്റോറിൽ നിന്ന് എടുത്തു", pk_LEFTOVER: "പഴയ പ്രോജക്റ്റിൽ നിന്ന് (വാങ്ങേണ്ട)", pk_RENT: "വാടകയ്ക്ക് എടുക്കണം", pk_NOTUSED: "ഉപയോഗിക്കുന്നില്ല", pk_MISSING: "ഇല്ല – വാങ്ങണം", pk_CLEAR: "നോക്കിയിട്ടില്ല", pk_delivered: "കൊടുത്തുകഴിഞ്ഞു", pk_how_many: "എത്ര എടുത്തു?", pk_why: "എന്തുകൊണ്ട് ഉപയോഗിക്കുന്നില്ല? പറയുക", pk_from: "ഏത് പഴയ പ്രോജക്റ്റിൽ നിന്ന്?", pk_from_stock: "ഈ സൈറ്റുകളിൽ ഇപ്പോഴും ഉണ്ട്:", pk_other: "മറ്റ് പ്രോജക്റ്റ്:", pk_start_warn: "{n} സാധനങ്ങൾ തയ്യാറല്ല. എന്നാലും തുടങ്ങണോ? അഡ്മിനെ അറിയിക്കും.", pk_crew_ready: "ടീം സൈറ്റിന് തയ്യാറാണോ (ഇന്ന് / നാളെ)", pk_today: "ഇന്ന്", up_title: 'വരാനുള്ള ജോലികൾ – തയ്യാറാകുക', up_hint: 'നിങ്ങളുടെ അടുത്ത ജോലികൾ. ജോലികളും സാധനങ്ങളും ടൂളുകളും തലേദിവസം നോക്കുക.', up_tomorrow: 'നാളെ', up_subtasks: 'ജോലി ലിസ്റ്റ്', sc_open: '{n} ബാക്കി', sc_quoted: 'ക്വോട്ട്', sc_delivered: 'കൊടുത്തത്', sc_left: 'ബാക്കി', all_customers: 'എല്ലാ കസ്റ്റമർമാരും', scope_only: 'ഈ പ്രോജക്റ്റിലെ സാധനങ്ങൾ മാത്രം ({n})', scope_show_all: 'എല്ലാ സാധനങ്ങളും കാണിക്കുക', scope_all: 'എല്ലാ സാധനങ്ങളും', scope_back: 'ഈ പ്രോജക്റ്റിലേത് മാത്രം', scope_none: 'ഈ പ്രോജക്റ്റിന് സാധന ലിസ്റ്റ് ഇല്ല – എല്ലാം കാണിക്കുന്നു', days_worked: 'ജോലി ചെയ്ത ദിവസം', total_hours: 'ആകെ മണിക്കൂർ', avg_day: 'ദിവസം ശരാശരി', over_8: '8 മണിക്കൂറിന് മുകളിൽ', early_days: 'രാവിലെ 7-ന് മുമ്പ്', late_days: 'വൈകിട്ട് 6-ന് ശേഷം', friday_days: 'വെള്ളിയാഴ്ച', holiday_days: 'അവധി ദിവസം', vs_last: 'കഴിഞ്ഞ മാസത്തേക്കാൾ', lv_light: 'കുറവ്', lv_normal: 'സാധാരണ', lv_heavy: 'കൂടുതൽ', paid_hours: 'ശമ്പള മണിക്കൂർ', thanks: 'നിങ്ങളുടെ കഠിനാധ്വാനത്തിന് നന്ദി, {name}! 🙏', thanks_none: 'നല്ലൊരു മാസം ആശംസിക്കുന്നു, {name}! 👋', planned: 'തുടങ്ങേണ്ട സമയം {t}', hours_today: 'ഇന്നത്തെ മണിക്കൂർ', late_q: 'എന്ത് സംഭവിച്ചു? (ഒന്ന് തൊടുക)', r_traffic: 'ട്രാഫിക്', r_client: 'ക്ലയന്റ് റെഡി ആയില്ല', r_overrun: 'മുമ്പത്തെ ജോലി നീണ്ടു', r_car: 'കാർ / ഇന്ധനം', r_other: 'മറ്റുള്ളവ – പറയുക', mt_battery: 'ബാറ്ററി', garage_ph: 'ഗാരേജ് / ആര് ചെയ്തു (അല്ലെങ്കിൽ 🎤 പറയുക)', need_receipt: 'ബില്ലിന്റെ ഫോട്ടോ എടുക്കുക 📷', mt_repair: 'റിപ്പയർ', mt_wash: 'വാഷ്', mt_registration: 'രജിസ്ട്രേഷൻ / ഇൻഷുറൻസ്', car_recent: 'അടുത്തിടെ ചെയ്തത്', need_car: 'കാർ തിരഞ്ഞെടുക്കുക', need_odo: 'ഓഡോമീറ്റർ നൽകുക', need_type: 'എന്ത് ജോലി എന്ന് തിരഞ്ഞെടുക്കുക', saved_pending: 'ഫോണിൽ സേവ് ചെയ്തു – അയയ്ക്കുന്നു…',
    cat_communication: 'ഫോൺ / ഇന്റർനെറ്റ്', bill_month: 'ഏത് മാസം?', this_month: 'ഈ മാസം', last_month: 'കഴിഞ്ഞ മാസം', proj_optional: '(ആവശ്യമെങ്കിൽ)', proj_optional_tool: '(ആവശ്യമെങ്കിൽ – കമ്പനി ടൂൾ)', no_project: 'പ്രോജക്റ്റ് ഇല്ല', note_ph: 'ചെറിയ കുറിപ്പ്', need_voice_or_note: 'എന്താണെന്ന് 🎤 പറയുക അല്ലെങ്കിൽ എഴുതുക',
    petty_project: 'ഏത് പ്രോജക്റ്റ്?',
    petty_amount: 'തുക (ബില്ലിലെ ആകെ)',
    vat_10: 'VAT 10%',
    vat_on: 'VAT {p}%',
    no_vat: 'VAT ഇല്ല',
    excl_vat: 'VAT ഇല്ലാതെ',
    paid_with: 'എങ്ങനെ കൊടുത്തു',
    pay_cash: 'കാശ്',
    pay_card: 'കാർഡ്',
    pay_transfer: 'ട്രാൻസ്ഫർ',
    receipt: 'ബിൽ',
    voice_what: 'എന്ത് വാങ്ങി എന്ന് പറയുക',
    petty_save: 'സേവ്',
    need_cat: 'എന്തിനാണെന്ന് തൊടുക',
    need_project: 'പ്രോജക്റ്റ് തിരഞ്ഞെടുക്കുക',
    need_amount: 'തുക അടിക്കുക',
    ins_today: 'ഇന്ന്',
    ins_week: '7 ദിവസം',
    ins_month: 'ഈ മാസം',
    ins_cash: 'കയ്യിലുള്ള കാശ്',
    ins_cash_na: 'സെറ്റ് ചെയ്തിട്ടില്ല',
    recent: 'അടുത്തിടെ',
    w_NO_RECEIPT: 'ബിൽ ഇല്ല',
    w_DUPLICATE: 'രണ്ടുതവണ ആകാം',
    w_HIGH: 'തുക കൂടുതലാണ്',
    reading_receipt: 'ബിൽ വായിക്കുന്നു…',
    read_ok: 'ബില്ലിൽ നിന്ന് തുക എടുത്തു – നോക്കുക',
    undo_q: 'ഈ ജോലി ചെയ്തിട്ടില്ല എന്ന് മാറ്റണോ?',
    yes: 'അതെ',
    no: 'ഇല്ല',
    cancel: 'വേണ്ട',
    send: 'അയയ്ക്കുക',
    record: 'റെക്കോർഡ് ചെയ്യാൻ തൊടുക',
    recording: 'റെക്കോർഡ് ചെയ്യുന്നു… നിർത്താൻ തൊടുക',
    redo: 'വീണ്ടും',
    skip: 'ഒഴിവാക്കുക',
    voice_title: 'ശബ്ദ സന്ദേശം',
    problem_voice: 'പ്രശ്നം എന്താണെന്ന് പറയൂ',
    change_photo: '1. ഫോട്ടോ എടുക്കുക',
    change_voice: '2. എന്ത് മാറി എന്ന് പറയൂ',
    need_one: 'ഫോട്ടോയോ ശബ്ദമോ ചേർക്കുക',
    mic_denied: 'മൈക്ക് അനുവദിച്ചിട്ടില്ല',
    saved: 'സേവ് ആയി',
    waiting: 'അയയ്ക്കാൻ കാത്തിരിക്കുന്നു',
    failed: 'സേവ് ആയില്ല',
    all_saved: 'എല്ലാം സേവ് ആയി',
    n_waiting: '{n} കാത്തിരിക്കുന്നു',
    n_failed: '{n} സേവ് ആയില്ല',
    offline: 'ഇന്റർനെറ്റ് ഇല്ല – ഫോണിൽ സൂക്ഷിച്ചു',
    sending: 'അയയ്ക്കുന്നു…',
    retry: 'വീണ്ടും ശ്രമിക്കുക',
    delete: 'കളയുക',
    delete_q: 'ഇത് കളയണോ? ഇത് അയയ്ക്കില്ല.',
    other_project: 'മറ്റൊരു പ്രോജക്റ്റ്',
    choose_project: 'പ്രോജക്റ്റ് തിരഞ്ഞെടുക്കുക',
    switch_user: 'ആളെ മാറ്റുക',
    more: 'കൂടുതൽ', refresh: 'പുതുക്കുക',
    queue_title: 'അയയ്ക്കാനുള്ളവ',
    nothing_waiting: 'ഒന്നും കാത്തിരിക്കുന്നില്ല',
    tab_today: '🏠 ഇന്ന്',
    tab_petrol: '🚗 കാർ',
    tab_petty: '💰 ചെലവ്',
    sr_btn: 'റിപ്പോർട്ട് / ജോലി കഴിഞ്ഞു', sr_title: 'ജോലി റിപ്പോർട്ട്', sr_loading: 'രേഖപ്പെടുത്തിയത് എടുക്കുന്നു…', sr_offline: 'ഇന്റർനെറ്റ് ഇല്ല – അയക്കുമ്പോൾ സേവ് ചെയ്തതിൽ നിന്ന് റിപ്പോർട്ട് ഉണ്ടാക്കും.', sr_days: 'ദിവസം',
    sr_k_service: 'സർവീസ് റിപ്പോർട്ട്', sr_k_progress: 'പുരോഗതി', sr_k_final: 'അവസാന പൂർത്തീകരണം', sr_k_timesheet: 'ദിവസ ടൈംഷീറ്റ്',
    sr_status_q: 'ജോലി എങ്ങനെ?', sr_s_completed: 'പൂർത്തിയായി', sr_s_ready_handover: 'കൈമാറാൻ തയ്യാർ', sr_s_pending_items: 'കഴിഞ്ഞു – ചിലത് ബാക്കി', sr_s_on_hold: 'നിർത്തിവച്ചു', sr_s_revisit: 'വീണ്ടും വരണം', sr_s_in_progress: 'നടക്കുന്നു',
    sr_hold_ph: 'എന്തുകൊണ്ട് നിർത്തി?', sr_pending: 'എന്താണ് ബാക്കി?', sr_pending_ph: 'ബാക്കി എന്ത് (അല്ലെങ്കിൽ 🎤)', sr_expected: 'പ്രതീക്ഷിക്കുന്ന ദിവസം', sr_add_item: 'ബാക്കി ചേർക്കുക',
    sr_w_main_contractor: 'മെയിൻ കോൺട്രാക്ടർ', sr_w_customer: 'കസ്റ്റമർ', sr_w_supplier: 'സാധനം', sr_w_other_trade: 'മറ്റ് ജോലിക്കാർ', sr_w_aitek: 'AITEK',
    sr_open_items: '{n} എണ്ണം ഇനിയും ബാക്കി', sr_customer: 'കസ്റ്റമർ ഒപ്പിടുന്നു', sr_no_customer: 'കസ്റ്റമർക്ക് ഇപ്പോൾ ഒപ്പിടാൻ പറ്റില്ല', sr_no_customer_ph: 'എന്തുകൊണ്ട്? (ഉദാ: എഞ്ചിനീയർ സൈറ്റിൽ ഇല്ല)',
    sr_aitek_sign: 'AITEK-നു വേണ്ടി നിങ്ങൾ ഒപ്പിടുക ({name})', sr_need_status: 'ജോലി എങ്ങനെ എന്ന് തൊടുക', sr_need_hold: 'നിർത്തിയതിന്റെ കാരണം എഴുതുക', sr_need_waiting: 'ബാക്കി: ആരെയാണ് കാത്തിരിക്കുന്നത് എന്ന് തൊടുക',
    sr_need_pending_text: 'ബാക്കി: എന്ത് എന്ന് എഴുതുക അല്ലെങ്കിൽ പറയുക', sr_need_pending: 'ബാക്കിയുള്ളത് ചേർക്കുക', sr_need_no_customer: 'കസ്റ്റമർ ഒപ്പിടാത്തതിന്റെ കാരണം എഴുതുക', sr_need_aitek_sign: 'AITEK-നു വേണ്ടി ഒപ്പിടുക',
    sr_sent: 'റിപ്പോർട്ട് അയച്ചു', sr_mine: 'എന്റെ റിപ്പോർട്ടുകൾ',
    note_opt: '📝 കുറിപ്പ് (വേണമെങ്കിൽ)', note_hint: 'വേണമെങ്കിൽ എഴുതുക – അല്ലെങ്കിൽ 🎤', note_btn: 'കുറിപ്പ്', note_task: 'ജോലി {n} – കുറിപ്പ്', note_saved: 'കുറിപ്പ് സേവ് ചെയ്തു',
    dn_pick_serials: 'സീരിയൽ തിരഞ്ഞെടുക്കുക', dn_need_serials: 'ഓരോ യൂണിറ്റിനും ഒരു സീരിയൽ തിരഞ്ഞെടുക്കുക', dn_serials_at: '{where}-ൽ സ്റ്റോക്കിൽ: {n}', dn_scan_select: 'സ്കാൻ ചെയ്ത് തിരഞ്ഞെടുക്കുക', dn_no_serials: 'ഈ സാധനത്തിന്റെ സീരിയൽ ഇവിടെ സ്റ്റോക്കിൽ ഇല്ല', dn_not_here: 'ഇവിടെ സ്റ്റോക്കിൽ ഇല്ല: {list}', dn_not_enough: 'ഇവിടെ മതിയായില്ല – അഡ്മിൻ അനുമതി വേണം',
    g_site: 'സൈറ്റിൽ നിന്ന് തിരികെ', rt_dn: 'ഏത് ഡെലിവറി നോട്ടിലാണ് വന്നത്?', rt_scan_find: 'സീരിയൽ സ്കാൻ ചെയ്ത് DN കണ്ടെത്തുക', rt_none: 'തിരികെ എടുക്കാനുള്ള ഡെലിവറി നോട്ട് ഇല്ല', rt_items: 'എന്താണ് തിരികെ വരുന്നത്?', rt_left: '{n} {unit} തിരികെ എടുക്കാം', rt_good: 'നല്ലത്', rt_faulty: 'കേടായത്', rt_missing: 'കാണാനില്ല', rt_pick_serials: 'സീരിയൽ തിരഞ്ഞെടുക്കുക', rt_fault_q: 'എന്താണ് കേട്? (ഐച്ഛികം)', rt_missing_q: 'കുറിപ്പ് (ഐച്ഛികം)', rt_to: 'സാധനം ഇപ്പോൾ എവിടേക്ക്?', rt_sign_opt: 'കസ്റ്റമറുടെ ഒപ്പ് (ഐച്ഛികം)', rt_save: 'തിരികെ സേവ് ചെയ്യുക', rt_my: 'എന്റെ സൈറ്റ് റിട്ടേണുകൾ', rt_serials_on: '{dn}-ൽ ഡെലിവർ ചെയ്തത്: {n}', rt_not_on_dn: 'ഈ DN-ൽ ഡെലിവർ ചെയ്തതല്ല: {list}', rt_sn_unknown: 'സീരിയൽ {sn} നിങ്ങളുടെ ഒരു DN-ലും ഇല്ല', rt_need_dn: 'ഡെലിവറി നോട്ട് തിരഞ്ഞെടുക്കുക', rt_need_serials: 'സീരിയലുകൾ തിരഞ്ഞെടുക്കുക', rt_need_to: 'സാധനം എവിടേക്ക് എന്ന് തിരഞ്ഞെടുക്കുക', rt_too_many: '{name}: {n} മാത്രം തിരികെ എടുക്കാം', rt_offline: 'ഡെലിവറി നോട്ടുകൾ കാണാൻ ഇന്റർനെറ്റ് വേണം',
    pc_title: 'ക്ലെയിം ചെയ്യാനുള്ള നിങ്ങളുടെ ബില്ലുകൾ', pc_how: 'സാധനം വാങ്ങിയോ? 📦 സാധനങ്ങൾ → സ്വീകരിക്കുക-ൽ ബിൽ ചേർത്ത് "ഞാൻ പണം നൽകി" തിരഞ്ഞെടുക്കുക. പിന്നെ ഇവിടെ ക്ലെയിം ചെയ്യുക.', pc_admin: 'അഡ്മിൻ AITEK-നു വേണ്ടി പണം നൽകുന്നു – ക്ലെയിം ഇല്ല.', pc_claim: 'ഈ ബിൽ ക്ലെയിം ചെയ്യുക', pc_none: 'ക്ലെയിം ചെയ്യാൻ ബില്ലില്ല', pc_waiting: 'അഡ്മിനു വേണ്ടി കാത്തിരിക്കുന്നു', pc_settled: 'തിരികെ ലഭിച്ചു', pc_photo: 'ബിൽ ഫോട്ടോ', pc_days: '{n} ദിവസം', pc_balance_title: 'എന്റെ പെറ്റി ബാലൻസ് – {m}', pc_opening: 'മാസാരംഭം', pc_given: 'എനിക്ക് തന്ന പണം', pc_settled_amt: 'തിരികെ തന്ന ബില്ലുകൾ', pc_other: 'മറ്റ് ചെലവുകൾ', pc_owed_you: 'AITEK നിങ്ങൾക്ക് തരാനുള്ളത്', pc_you_hold: 'നിങ്ങളുടെ കൈയിലുള്ള AITEK പണം', pc_pending: '{a} BHD ക്ലെയിം ചെയ്തു, അഡ്മിനു വേണ്ടി കാത്തിരിക്കുന്നു', pc_amount: 'ക്ലെയിം തുക (BHD)', pc_reason: 'ബില്ലിനേക്കാൾ കുറവ് എന്തുകൊണ്ട്?', pc_bad_amount: 'തുക 0-ൽ കൂടുതലും ബില്ലിൽ കൂടാത്തതും ആയിരിക്കണം', pc_need_reason: 'കുറവ് ക്ലെയിം ചെയ്യുന്നതിന്റെ കാരണം എഴുതുക', pc_queued: 'ക്ലെയിം സേവ് ചെയ്തു – ഇന്റർനെറ്റ് വന്നാൽ അയക്കും', pc_done: 'ക്ലെയിം അയച്ചു {id}',
    g_pay: 'ബിൽ ആരാണ് പണം നൽകിയത്?', g_pay_me: 'ഞാൻ പണം നൽകി', g_pay_aitek: 'AITEK നൽകി (കാർഡ് / ട്രാൻസ്ഫർ)', g_pay_credit: 'സപ്ലയർ ക്രെഡിറ്റ്', g_billno: 'ബിൽ / ഇൻവോയ്സ് നമ്പർ', g_billtotal: 'ബിൽ ആകെ (BHD)', g_need_pay: 'ആരാണ് പണം നൽകിയതെന്ന് തിരഞ്ഞെടുക്കുക', g_need_billno: 'ബിൽ നമ്പർ ടൈപ്പ് ചെയ്യുക', g_need_total: 'ബിൽ ആകെ ടൈപ്പ് ചെയ്യുക', g_dup_bill: 'ഇതിനകം {doc}-ൽ രേഖപ്പെടുത്തി', sc_scan_serials: 'സീരിയൽ സ്കാൻ ചെയ്യുക', sc_barcode_opt: 'ബാർകോഡ് (വേണമെങ്കിൽ)', sc_starting: 'ക്യാമറ തുടങ്ങുന്നു…', sc_point: 'ബാർകോഡ് / QR / സീരിയൽ ലേബലിലേക്ക് പിടിക്കുക', sc_scanned: 'സ്കാൻ ചെയ്തു', sc_already: 'ഇതിനകം സ്കാൻ ചെയ്തു', sc_known: 'ഇതിനകം രേഖപ്പെടുത്തി ({where})', sc_full: 'എല്ലാ യൂണിറ്റുകളും സ്കാൻ ചെയ്തു', sc_type: 'സീരിയൽ ടൈപ്പ് ചെയ്യുക (ലേബൽ സ്കാൻ ആകുന്നില്ലെങ്കിൽ)', sc_done: 'കഴിഞ്ഞു', sc_no_camera: 'ക്യാമറ ലഭ്യമല്ല – താഴെ സീരിയൽ ടൈപ്പ് ചെയ്യുക', sc_need_serials: 'ഓരോ യൂണിറ്റിനും ഒരു സീരിയൽ സ്കാൻ ചെയ്യുക', sc_reason_title: 'സീരിയൽ കൈകൊണ്ട് ടൈപ്പ് ചെയ്തത് എന്തുകൊണ്ട്?', sc_reason_ph: 'ഉദാ: ലേബൽ കീറി, ബാർകോഡ് ഇല്ല', sc_need_reason: 'ടൈപ്പ് ചെയ്ത സീരിയലിന് കാരണം വേണം',
    lb_title: 'ലേബൽ സ്കാൻ', lb_scan: 'ലേബൽ സ്കാൻ', lb_hint: '1–3 വ്യക്തമായ ഫോട്ടോ എടുക്കുക: സാധനത്തിലെ ലേബൽ, ബോക്സിലെ ലേബൽ.', lb_take: 'ഫോട്ടോ എടുക്കുക', lb_more: 'ഒരു ഫോട്ടോ കൂടി (ബോക്സ് ലേബൽ)', lb_read: 'ലേബൽ വായിക്കുക', lb_reading: 'ലേബൽ വായിക്കുന്നു…', lb_which: 'ഏതാണ് സീരിയൽ നമ്പർ? അതിൽ തൊടുക', lb_type: 'സീരിയൽ ടൈപ്പ് ചെയ്യുക', lb_save: 'ഈ യൂണിറ്റ് സേവ് ചെയ്യുക', lb_use: 'ഇത് ഉപയോഗിക്കുക', lb_next: 'അടുത്ത യൂണിറ്റ്', lb_count: '{n} കഴിഞ്ഞു', lb_known: 'ഇതിനകം രേഖപ്പെടുത്തി ({where})', lb_taken: 'ഈ ലിസ്റ്റിൽ ഇതിനകം ഉണ്ട്', lb_mac_known: 'MAC ഇതിനകം രേഖപ്പെടുത്തി: {where}', lb_item: 'ഏത് സാധനമാണ്? ഒന്നിൽ തൊടുക', lb_none: 'ലിസ്റ്റിൽ ഇല്ല – പുതിയ സാധനത്തിന് അഡ്മിനോട് ചോദിക്കുക', lb_req_sent: 'അപേക്ഷ {id} അഡ്മിന് അയച്ചു', lb_no_serial: 'സീരിയൽ നമ്പർ കിട്ടിയില്ല – വ്യക്തമായ ഫോട്ടോ എടുക്കുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക', lb_not_here: 'ഈ ലിസ്റ്റിൽ ഇല്ല: {list}', lb_no_label: 'ഫോട്ടോയിൽ ലേബൽ കാണുന്നില്ല', lb_offline: 'ഇന്റർനെറ്റ് ഇല്ല – ബാർകോഡ് മാത്രം വായിച്ചു. ഫോട്ടോ സൂക്ഷിച്ചിട്ടുണ്ട്.', lb_by_photo: 'ഫോട്ടോ വഴി കണ്ടെത്തുക', lb_find_dn: 'ഫോട്ടോ വഴി DN കണ്ടെത്തുക',
    rc_read: 'ബിൽ വായിക്കുക', rc_reading: 'ബിൽ വായിക്കുന്നു…', rc_check: 'ബിൽ പരിശോധിക്കുക', rc_supplier: 'കട', rc_billno: 'ബിൽ നമ്പർ', rc_date: 'തീയതി', rc_total: 'ബിൽ ആകെ', rc_vat: 'VAT', rc_lines_sum: 'സാധനങ്ങളുടെ ആകെ', rc_total_ok: 'ആകെ ബില്ലുമായി ശരിയാണ്', rc_total_diff: 'ആകെ ബില്ലുമായി ഒത്തുവരുന്നില്ല', rc_in_list: 'പ്രോജക്റ്റ് ലിസ്റ്റിൽ ഉണ്ട്', rc_wait: 'അഡ്മിൻ പരിശോധിക്കും', rc_choose: 'ഏത് സാധനമാണ്?', rc_none: 'ഇതൊന്നുമല്ല – പുതിയ സാധനം', rc_other: 'മറ്റൊരു സാധനം തിരയുക', rc_new_name: 'സാധനത്തിന്റെ പേര്', rc_unit: 'യൂണിറ്റ് (pcs, m, box…)', rc_qty: 'എണ്ണം', rc_price: 'വില', rc_confirm: 'ശരിയാണ്', rc_ready: 'ബിൽ പരിശോധിക്കാൻ തയ്യാർ', rc_failed: 'ബിൽ വായിക്കാൻ കഴിഞ്ഞില്ല – വീണ്ടും ശ്രമിക്കണോ?', rc_later: 'ഇന്റർനെറ്റ് ഇല്ല – ബിൽ പിന്നീട് വായിക്കും (ഇന്ന് നോക്കുക)', rc_not_receipt: 'ഇത് ബിൽ പോലെ തോന്നുന്നില്ല', rc_add_line: 'ഒരു വരി ചേർക്കുക', rc_need_choice: 'ഓരോ വരിക്കും സാധനം തിരഞ്ഞെടുക്കുക', rc_same_photo: 'ഈ ഫോട്ടോ മുമ്പ് അയച്ചതാണ് ({id})', rc_open_photo: 'ബിൽ ഫോട്ടോ', rc_done: 'സാധനങ്ങൾ താഴെ ചേർത്തു',
    req_title: 'പ്രോജക്റ്റ് ചോദിക്കുക', req_hint: 'നിങ്ങളുടെ ലിസ്റ്റിൽ ഇല്ലേ? അഡ്മിനോട് ചോദിക്കുക. അഡ്മിൻ സമ്മതിച്ചാൽ ഉപയോഗിക്കാം.', req_what: 'കസ്റ്റമർ, സൈറ്റ് അല്ലെങ്കിൽ പ്രോജക്റ്റ് നമ്പർ', req_why_voice: 'എന്തിന്? പറയുക', req_why_type: 'അല്ലെങ്കിൽ കാരണം എഴുതുക (വേണമെങ്കിൽ)', req_voice_ok: 'ശബ്ദം റെക്കോർഡ് ചെയ്തു', req_need_text: 'കസ്റ്റമർ, സൈറ്റ് അല്ലെങ്കിൽ പ്രോജക്റ്റ് നമ്പർ എഴുതുക', req_need_why: 'കാരണം പറയുക 🎤', req_pending: 'അഡ്മിന്റെ മറുപടി കാത്തിരിക്കുന്നു', req_ok: 'അനുവദിച്ചു', req_no: 'അനുവദിച്ചില്ല', req_none: 'ഇന്ന് നിങ്ങൾക്ക് പ്രോജക്റ്റുകൾ ഇല്ല.', pk_no_site: 'നിങ്ങളുടെ മറ്റൊരു സൈറ്റിലും ഈ സാധനം ഇല്ല.',
    rc_dont_wait: 'കാത്തിരിക്കേണ്ട', rc_goes_on: 'വായന തുടരുന്നു. തയ്യാറാകുമ്പോൾ ഒരു ബട്ടൺ കാണും.', // check (native speaker)
    leave_btn: 'ലീവ് ചോദിക്കുക', leave_from: 'ആദ്യ ദിവസം', leave_to: 'അവസാന ദിവസം', leave_reason: 'കാരണം',
    lr_sick: 'അസുഖം', lr_personal: 'സ്വകാര്യം', lr_emergency: 'അടിയന്തരം', lr_other: 'മറ്റുള്ളവ',
    leave_need_date: 'ദിവസം തിരഞ്ഞെടുക്കുക', leave_bad_range: 'അവസാന ദിവസം ആദ്യ ദിവസത്തിന് മുമ്പാണ്', leave_need_reason: 'കാരണം തിരഞ്ഞെടുക്കുക',
    leave_sent: 'ലീവ് അപേക്ഷ അയച്ചു', leave_pending: 'കാത്തിരിക്കുന്നു', leave_approved: 'അനുവദിച്ചു', leave_rejected: 'അനുവദിച്ചില്ല', leave_days: 'ലീവ് ദിവസങ്ങൾ',
    pg_items_opt: 'വാങ്ങിയ സാധനങ്ങൾ (വേണമെങ്കിൽ)', pg_qty: 'എണ്ണം', pg_unit: 'യൂണിറ്റ്', pg_price: 'ഒന്നിന്റെ വില', pg_sum: 'സാധനങ്ങൾ', pg_receipt: 'ബിൽ',
    pg_need_unit: 'പുതിയ സാധനത്തിന്റെ യൂണിറ്റ് എഴുതുക (pcs, m, box…)', w_LINES_DIFF: 'സാധനങ്ങളുടെ ആകെ ബില്ലുമായി ഒക്കുന്നില്ല',
    // check (native speaker): Phase 2 submit sheet
    f2_sent: 'അയച്ചു', f2_done: 'ശരി', f2_ref: '{id} ആയി സേവ് ചെയ്തു', f2_photos: 'ഫോട്ടോ: {n}', f2_voices: 'വോയ്സ് നോട്ട്: {n}', f2_lines: 'സാധനങ്ങൾ: {n}', f2_loc: 'ലൊക്കേഷൻ സേവ് ചെയ്തു', f2_saved_plain: 'സേവ് ചെയ്തു', f2_next_admin: 'അഡ്മിന് ഇപ്പോൾ കാണാം', f2_next_approval: 'അഡ്മിന്റെ അനുമതിക്കായി കാത്തിരിക്കുന്നു', f2_bad_one: 'അയച്ചില്ല · 1 പ്രശ്നം', f2_bad_n: 'അയച്ചില്ല · {n} പ്രശ്നങ്ങൾ', f2_kept: 'നിങ്ങളുടെ ജോലി ഈ ഫോണിൽ സുരക്ഷിതമാണ്', f2_again: 'വീണ്ടും അയക്കുക', f2_close: 'അടയ്ക്കുക', f2_fix_photo: 'ഫോട്ടോ എടുക്കുക', f2_fix_taken: 'ഫോട്ടോ എടുത്തു', f2_fix_login: 'ലോഗിൻ ചെയ്യുക', f2_wait: 'സിഗ്നലിനായി കാത്തിരിക്കുന്നു', f2_n_waiting: '{n} കാത്തിരിക്കുന്നു', f2_wait_body: 'ഫോണിൽ സേവ് ആയി. സിഗ്നൽ കിട്ടുമ്പോൾ തനിയെ അയക്കും.', f2_try: 'ഇപ്പോൾ ശ്രമിക്കുക', f2_keep: 'ജോലി തുടരുക',
    f2_fix_start: 'ഇപ്പോൾ Start അമർത്തുക', f2_fix_started: 'ജോലി തുടങ്ങി', f2_fix_scan: 'ലേബൽ വീണ്ടും സ്കാൻ ചെയ്യുക', f2_fix_scanned: 'സ്കാൻ ചെയ്തു', f2_fix_pick: 'വീണ്ടും തിരഞ്ഞെടുക്കുക', f2_fix_picked: 'തിരഞ്ഞെടുത്തു', f2_fix_open: 'സ്ക്രീൻ തുറക്കുക', f2_fix_line: 'ഏത് സാധനം?',
    // check (native speaker): Phase 2 loading screen
    // check (native speaker): Phase 4 points
    tab_points: '⭐ പോയിന്റ്',
    pt_day_title: 'ഇന്ന് ടീം',
    pt_day_of: '{n} / {t}',
    pt_streak: 'ടീം തുടർച്ച: {n} ദിവസം',
    pt_streak0: 'ഇന്ന് തുടർച്ച തുടങ്ങൂ',
    pt_thanks: 'ഓഫീസിൽ നിന്നുള്ള നന്ദി',
    pt_play: 'ശബ്ദം കേൾക്കുക',
    pt_goal_title: 'ഈ മാസത്തെ ടീം ലക്ഷ്യം',
    pt_goal_left: '{n} ദിവസം ബാക്കി',
    pt_goal_reward: 'സമ്മാനം',
    pt_my_month: 'എന്റെ മാസം',
    pt_plus: 'നേടിയത്',
    pt_minus: 'നഷ്ടം',
    pt_total: 'ആകെ',
    pt_good_days: 'നല്ല ദിവസങ്ങൾ',
    pt_badges: 'ബാഡ്ജുകൾ',
    pt_b_photo_pro: 'ഫോട്ടോ പ്രോ',
    pt_b_on_time: 'കൃത്യസമയം',
    pt_b_clean_bills: 'ശരിയായ ബില്ലുകൾ',
    pt_b_voice_star: 'വോയ്സ് സ്റ്റാർ',
    pt_b_stock_keeper: 'സ്റ്റോക്ക് കീപ്പർ',
    pt_b_customer_signed: 'കസ്റ്റമർ ഒപ്പിട്ടു',
    pt_b_got: 'നേടി',
    pt_lines: 'എന്റെ പോയിന്റുകൾ',
    pt_none: 'ഈ മാസം ഇതുവരെ പോയിന്റ് ഇല്ല',
    pt_team_line: 'ടീം',
    pt_how: 'എങ്ങനെ ഒഴിവാക്കാം',
    pt_ask: 'അഡ്മിനോട് പരിശോധിക്കാൻ ചോദിക്കുക',
    pt_asked: 'ചോദിച്ചു: ഓഫീസിനായി കാത്തിരിക്കുന്നു',
    pt_waived: 'ഒഴിവാക്കി',
    pt_nyf: 'നിങ്ങളുടെ തെറ്റല്ല',
    pt_ask_why: 'എന്ത് സംഭവിച്ചു?',
    pt_ask_sent: 'ഓഫീസിലേക്ക് അയച്ചു',
    pt_job_done: 'ജോലി തീർന്നു',
    pt_job_team: '+{n} ടീം പോയിന്റ്',
    pt_job_total: 'ഈ ജോലിയുടെ പോയിന്റ്: {n}',
    pt_ok: 'ശരി',
    pt_r_pickup_on_time: 'കൃത്യസമയത്ത് പിക്കപ്പ്',
    pt_r_start_on_arrival: 'എത്തിയ ഉടൻ തുടങ്ങി',
    pt_r_photos_all: 'എല്ലാ ജോലിക്കും ഫോട്ടോ',
    pt_r_no_problems: 'സമർപ്പിക്കുമ്പോൾ പ്രശ്നമില്ല',
    pt_r_slip_no_photo: 'ഫോട്ടോ ഇല്ലാതെ ജോലി ടിക്ക് ചെയ്തു',
    pt_r_slip_finish_no_start: 'സ്റ്റാർട്ട് ഇല്ലാതെ ഫിനിഷ് അമർത്തി',
    pt_r_slip_after_finish: 'ഫിനിഷിന് ശേഷം ജോലി ടിക്ക് ചെയ്തു',
    pt_r_missed_report: '21:00-നകം റിപ്പോർട്ടോ വോയ്സ് നോട്ടോ ഇല്ല',
    pt_r_driver_late: 'പിക്കപ്പ് 15 മിനിറ്റിലധികം വൈകി',
    pt_r_crew_late: 'പിക്കപ്പ് സ്ഥലത്ത് വൈകി',
    pt_r_start_nyf: 'വൈകിയ പിക്കപ്പിന് ശേഷം വൈകിയ തുടക്കം',
    pt_t_pickup_on_time: 'പിക്കപ്പ് സമയത്ത് തയ്യാറായിരിക്കുക.',
    pt_t_start_on_arrival: 'സൈറ്റിൽ എത്തിയാൽ ഉടൻ സ്റ്റാർട്ട് അമർത്തുക.',
    pt_t_photos_all: 'ടിക്ക് ചെയ്യുന്ന ഓരോ ജോലിക്കും ഫോട്ടോ എടുക്കുക.',
    pt_t_no_problems: 'ഫിനിഷ് ചെയ്യുംമുമ്പ് ചുവപ്പ് പ്രശ്നങ്ങൾ പരിഹരിക്കുക അല്ലെങ്കിൽ അറിയിക്കുക.',
    pt_t_slip_no_photo: 'ആദ്യം ഫോട്ടോ എടുക്കൂ, പിന്നെ ജോലി ടിക്ക് ചെയ്യൂ.',
    pt_t_slip_finish_no_start: 'ജോലി തുടങ്ങുമ്പോൾ സ്റ്റാർട്ട് അമർത്തുക.',
    pt_t_slip_after_finish: 'ഫിനിഷ് അമർത്തുംമുമ്പ് എല്ലാ ജോലിയും ടിക്ക് ചെയ്യുക.',
    pt_t_missed_report: '21:00-ന് മുമ്പ് വോയ്സ് നോട്ടോ റിപ്പോർട്ടോ അയയ്ക്കുക.',
    pt_t_driver_late: 'വൈകുമെങ്കിൽ ഓഫീസിനെ അറിയിച്ച് കാരണം നൽകുക.',
    pt_t_crew_late: 'പിക്കപ്പ് സ്ഥലത്ത് 5 മിനിറ്റ് നേരത്തെ എത്തുക.',
    pt_t_start_nyf: 'ഒന്നും ചെയ്യേണ്ട: ഇത് നിങ്ങൾക്കെതിരെ കണക്കാക്കില്ല.',
    pt_adm_title: 'പോയിന്റ് (ഓഫീസ്)',
    pt_thank_title: 'നന്ദി അയയ്ക്കുക',
    pt_thank_ph: 'ഒരു നന്ദി എഴുതുക',
    pt_thank_voice: 'ശബ്ദം റെക്കോർഡ് ചെയ്യുക',
    pt_thank_sent: 'നന്ദി അയച്ചു',
    pt_settings: 'ക്രമീകരണങ്ങൾ',
    pt_set_badge_photo_pro: 'ഫോട്ടോ പ്രോ: വേണ്ട ജോലികൾ',
    pt_set_badge_on_time: 'കൃത്യസമയം: വേണ്ട തുടക്കങ്ങൾ',
    pt_set_badge_clean_bills: 'ശരിയായ ബില്ലുകൾ: വേണ്ടവ',
    pt_set_badge_voice_star: 'വോയ്സ് സ്റ്റാർ: വേണ്ട നോട്ടുകൾ',
    pt_set_badge_stock_keeper: 'സ്റ്റോക്ക് കീപ്പർ: വേണ്ട രേഖകൾ',
    pt_set_badge_customer_signed: 'കസ്റ്റമർ ഒപ്പിട്ടു: വേണ്ടവ',
    pt_set_day_target: 'ഒരു ദിവസത്തെ ടീം പോയിന്റ് ലക്ഷ്യം',
    pt_set_team_month_target: 'മാസത്തെ ടീം ലക്ഷ്യം (ശൂന്യം = മറച്ചത്)',
    pt_set_team_reward_text: 'സമ്മാന വാചകം',
    pt_save: 'സേവ് ചെയ്യുക',
    pt_saved: 'സേവ് ചെയ്തു',
    pt_reviews: 'ടീം ചോദിച്ച പരിശോധനകൾ',
    pt_no_reviews: 'പരിശോധിക്കാൻ ഒന്നുമില്ല',
    pt_approve: 'സ്വീകരിക്കുക: മൈനസ് ഒഴിവാക്കുക',
    pt_reject: 'മൈനസ് നിലനിർത്തുക',
    pt_people: 'ഈ മാസം (A മുതൽ Z)',
    pt_photo_req: 'ഫോട്ടോ നിർബന്ധം', // check (native speaker)
    pt_photo_list: 'ഫോട്ടോ വേണ്ട ജോലികൾ', // check (native speaker)
    pt_photo_none: 'ഈ ദിവസം ജോലികളില്ല', // check (native speaker)
    pt_old_rule: 'പഴയ ഫോട്ടോ മൈനസ് ഒഴിവാക്കുക', // check (native speaker)
    pt_old_rule_done: '{n} പഴയ വരികൾ ഒഴിവാക്കി', // check (native speaker)
    push_card_title: 'പിക്കപ്പ് അലർട്ട് നേടുക', // check (native speaker)
    push_card_sub: 'പിക്കപ്പ് ഒരിക്കലും മിസ് ആകില്ല', // check (native speaker)
    push_why_title: 'പിക്കപ്പ് അലർട്ട്', // check (native speaker)
    push_why_1: 'പിക്കപ്പ് സമയത്തിന് മുമ്പ് ആപ്പ് അടച്ചാലും ഞങ്ങൾ അലർട്ട് അയയ്ക്കും.', // check (native speaker)
    push_why_2: 'അലർട്ടിൽ പിക്കപ്പ് സമയവും ഡ്രൈവറുടെ പേരും മാത്രം.', // check (native speaker)
    push_allow: 'അലർട്ട് അനുവദിക്കുക', // check (native speaker)
    push_later: 'ഇപ്പോൾ വേണ്ട', // check (native speaker)
    push_on: 'പിക്കപ്പ് അലർട്ട് ഓണാണ്', // check (native speaker)
    push_off_btn: 'ഓഫ് ചെയ്യുക', // check (native speaker)
    push_done: 'അലർട്ട് ഓണായി', // check (native speaker)
    push_err: 'അലർട്ട് ഓണാക്കാനായില്ല. പിന്നീട് ശ്രമിക്കുക.', // check (native speaker)
    push_blocked_title: 'അലർട്ട് തടഞ്ഞിരിക്കുന്നു', // check (native speaker)
    push_blocked: 'ഫോൺ സെറ്റിങ്സ് തുറന്ന് ഈ ആപ്പ് കണ്ടെത്തി നോട്ടിഫിക്കേഷൻ അനുവദിക്കുക.', // check (native speaker)
    push_ios_title: 'ആദ്യം ആപ്പ് ഹോം സ്ക്രീനിൽ ചേർക്കുക', // check (native speaker)
    push_ios_1: 'Safari-യുടെ താഴെ Share ബട്ടൺ അമർത്തുക.', // check (native speaker)
    push_ios_2: 'Add to Home Screen അമർത്തുക.', // check (native speaker)
    push_ios_3: 'ഹോം സ്ക്രീനിലെ പുതിയ ഐക്കണിൽ നിന്ന് ആപ്പ് തുറക്കുക.', // check (native speaker)
    push_ios_4: 'ഈ സ്ക്രീനിൽ തിരിച്ചെത്തി അലർട്ട് അനുവദിക്കുക അമർത്തുക.', // check (native speaker)
    push_adm_title: 'ഫോൺ അലർട്ടുകൾ', // check (native speaker)
    push_adm_off: 'ഫോൺ അലർട്ടുകൾ ഇതുവരെ സജ്ജമായിട്ടില്ല. ആപ്പ് പഴയതുപോലെ പ്രവർത്തിക്കും.', // check (native speaker)
    push_adm_test: 'ടെസ്റ്റ് നോട്ടിഫിക്കേഷൻ അയയ്ക്കുക', // check (native speaker)
    push_adm_sent: 'ടെസ്റ്റ് ഈ ഫോണിലേക്ക് അയച്ചു', // check (native speaker)
    push_adm_who: 'ആർക്കൊക്കെ അലർട്ട് ഓണാണ്', // check (native speaker)
    company_login: 'കമ്പനി ലോഗിൻ', // check (native speaker)
    dsp_title: 'ഡിസ്പാച്ച്', // check (native speaker)
    dsp_empty: 'ഡിസ്പാച്ച് അഭ്യർത്ഥനകൾ ഒന്നുമില്ല. ഒന്ന് ക്യൂവിൽ ഇടാൻ Claude-നോട് പറയുക.', // check (native speaker)
    dsp_load_fail: 'ഡിസ്പാച്ച് അഭ്യർത്ഥനകൾ ലോഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.', // check (native speaker)
    dsp_recent: 'അടുത്തിടെ തീരുമാനിച്ചവ', // check (native speaker)
    dsp_s_PENDING: 'കാത്തിരിക്കുന്നു', // check (native speaker)
    dsp_s_APPROVED: 'അംഗീകരിച്ചു', // check (native speaker)
    dsp_s_REJECTED: 'നിരസിച്ചു', // check (native speaker)
    dsp_s_FAILED: 'പരാജയപ്പെട്ടു', // check (native speaker)
    dsp_problems: '{n} പ്രശ്നങ്ങൾ', // check (native speaker)
    dsp_site: 'സൈറ്റിൽ എത്തുന്നത്', // check (native speaker)
    dsp_pickup: 'പിക്കപ്പ്', // check (native speaker)
    dsp_lead: 'മുൻകൂർ സമയം', // check (native speaker)
    dsp_min: '{n} മിനിറ്റ്', // check (native speaker)
    dsp_driver: 'ഡ്രൈവർ', // check (native speaker)
    dsp_car: 'കാർ', // check (native speaker)
    dsp_passengers: 'കൂടെ കയറുന്നവർ', // check (native speaker)
    dsp_crew: 'ക്രൂ', // check (native speaker)
    dsp_for: 'കസ്റ്റമർ സന്ദർശനം', // check (native speaker)
    dsp_tasks: 'ജോലികൾ', // check (native speaker)
    dsp_photo: 'ഫോട്ടോ വേണം', // check (native speaker)
    dsp_bring: 'കൊണ്ടുപോകേണ്ടവ', // check (native speaker)
    dsp_admin_only: 'അഡ്മിന് മാത്രം', // check (native speaker)
    dsp_contact: 'കസ്റ്റമർ കോൺടാക്റ്റ്', // check (native speaker)
    dsp_access: 'സൈറ്റ് പ്രവേശനം', // check (native speaker)
    dsp_checks: 'കണ്ടെത്തിയ പ്രശ്നങ്ങൾ', // check (native speaker)
    dsp_no_checks: 'പ്രശ്നങ്ങളൊന്നുമില്ല', // check (native speaker)
    dsp_why: 'എന്നിട്ടും തുടരാനുള്ള കാരണം', // check (native speaker)
    dsp_why_hint: 'കുറഞ്ഞത് 5 അക്ഷരം', // check (native speaker)
    dsp_blocked: 'ഇത് അംഗീകരിക്കാനാവില്ല. ആദ്യം ഷീറ്റിലെ പ്രശ്നം തിരുത്തുക.', // check (native speaker)
    dsp_approve: 'അംഗീകരിക്കുക', // check (native speaker)
    dsp_edit: 'തിരുത്തുക', dsp_save: 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക', dsp_e_project: 'പ്രോജക്റ്റ്', dsp_e_country: 'രാജ്യം', // check (native speaker)
    dsp_reject: 'നിരസിക്കുക', // check (native speaker)
    dsp_rej_why: 'നിരസിക്കാനുള്ള കാരണം', // check (native speaker)
    dsp_rej_go: 'ഈ അഭ്യർത്ഥന നിരസിക്കുക', // check (native speaker)
    dsp_rej_note: 'ഒന്നും ഉണ്ടാക്കിയില്ല, ആരെയും അറിയിച്ചില്ല.', // check (native speaker)
    dsp_sending: 'അയയ്ക്കുന്നു', // check (native speaker)
    dsp_sent: 'അംഗീകരിച്ചു', // check (native speaker)
    dsp_made_jobs: 'ഉണ്ടാക്കിയ ജോലികൾ: {n}', // check (native speaker)
    dsp_made_pickup: 'പിക്കപ്പ് {id}', // check (native speaker)
    dsp_sent_pickup: 'പിക്കപ്പ് {t}-ന്. ഡ്രൈവർ അത് സ്വീകരിക്കണം.', // check (native speaker)
    dsp_sent_nopickup: 'പിക്കപ്പ് ആവശ്യമില്ലായിരുന്നു.', // check (native speaker)
    dsp_not_sent: 'അംഗീകരിച്ചില്ല', // check (native speaker)
    dsp_part: 'ഒരു ഭാഗം മാത്രം ഉണ്ടാക്കി', // check (native speaker)
    dsp_pickup_not: 'ഉണ്ടാക്കിയില്ല: പിക്കപ്പ്', // check (native speaker)
    dsp_part_next: 'ഒന്നും ഇല്ലാതാക്കിയിട്ടില്ല. പിക്കപ്പ് ട്രാൻസ്പോർട്ടിൽ സ്വയം ഉണ്ടാക്കുക.', // check (native speaker)
    dsp_wait_body: 'ഒന്നും അംഗീകരിച്ചില്ല. സിഗ്നൽ കിട്ടുമ്പോൾ വീണ്ടും ശ്രമിക്കുക.', // check (native speaker)
    dsp_by: '{name} വഴി', // check (native speaker)
    dsp_c_ON_LEAVE: '{who} {date}-ന് അംഗീകൃത അവധിയിലാണ്', // check (native speaker)
    dsp_c_FRIDAY: '{date} വെള്ളിയാഴ്ച, പ്രതിവാര അവധി', // check (native speaker)
    dsp_c_HOLIDAY: '{date} അവധി ദിവസമാണ്: {name}', // check (native speaker)
    dsp_c_CLASH: '{who}-ന് ആ സമയത്ത് ഇതിനകം ജോലിയോ പിക്കപ്പോ ഉണ്ട്', // check (native speaker)
    dsp_c_BAD_PERSON: '{who} സജീവ ടെക്നീഷ്യൻ അല്ല', // check (native speaker)
    dsp_c_BAD_PROJECT: 'പ്രോജക്റ്റ് {project} ഇല്ല അല്ലെങ്കിൽ അടച്ചു', // check (native speaker)
    dsp_c_BAD_ROW: 'അഭ്യർത്ഥന അപൂർണ്ണമാണ് അല്ലെങ്കിൽ തെറ്റായ മൂല്യമുണ്ട്: {what}', // check (native speaker)
    dsp_c_LEAD_RANGE: 'മുൻകൂർ സമയം {lead} മിനിറ്റ്. അത് {min} മുതൽ {max} മിനിറ്റ് വരെ ആയിരിക്കണം', // check (native speaker)
    dsp_place: 'പിക്കപ്പ് സ്ഥലം', // check (native speaker)
    dsp_w_JobDate: 'ദിവസം (JobDate)', // check (native speaker)
    dsp_w_TaskText: 'ജോലികൾ (TaskText)', // check (native speaker)
    dsp_w_Crew: 'ക്രൂ (Crew)', // check (native speaker)
    dsp_w_PhotoTasks: 'ഫോട്ടോ ജോലി നമ്പറുകൾ (PhotoTasks)', // check (native speaker)
    dsp_w_SiteArrival: 'സൈറ്റിൽ എത്തുന്ന സമയം (SiteArrival)', // check (native speaker)
    dsp_w_PickupTime: 'പിക്കപ്പ് സമയം (PickupTime)', // check (native speaker)
    dsp_w_Driver: 'ഡ്രൈവർ (Driver)', // check (native speaker)
    dsp_w_Passengers: 'ആരെയാണ് കയറ്റുന്നത് (Passengers)', // check (native speaker)
    dsp_w_PickupPlace: 'പിക്കപ്പ് സ്ഥലം (PickupPlace)', // check (native speaker)
    dsp_w_LeadMinutes: 'മുൻകൂർ സമയം (LeadMinutes)', // check (native speaker)
    ed_edit: 'തിരുത്തുക', // check (native speaker)
    ed_cancel_job: 'ജോലി റദ്ദാക്കുക', // check (native speaker)
    ed_history: 'ചരിത്രം', // check (native speaker)
    ed_jobs: 'ജോലികൾ', // check (native speaker)
    ed_chip_cancelled: 'റദ്ദാക്കി', // check (native speaker)
    ed_chip_edited: 'തിരുത്തി', // check (native speaker)
    ed_chip_check: 'പരിശോധിക്കുക', // check (native speaker)
    ed_job_title: 'ജോലി തിരുത്തുക', // check (native speaker)
    ed_pickup_title: 'പിക്കപ്പ് തിരുത്തുക', // check (native speaker)
    ed_record_title: 'രേഖ തിരുത്തുക', // check (native speaker)
    ed_person: 'ആൾ', // check (native speaker)
    ed_date: 'ദിവസം', // check (native speaker)
    ed_start: 'തുടങ്ങുന്ന സമയം', // check (native speaker)
    ed_end: 'അവസാനിക്കുന്ന സമയം', // check (native speaker)
    ed_tasks: 'ജോലികൾ', // check (native speaker)
    ed_task_n: 'ജോലി {n}', // check (native speaker)
    ed_lang_en: 'ഇംഗ്ലീഷ്', // check (native speaker)
    ed_lang_ml: 'മലയാളം', // check (native speaker)
    ed_lang_bn: 'ബംഗാളി', // check (native speaker)
    ed_photo: 'ഫോട്ടോ വേണം', // check (native speaker)
    ed_add_person: 'ഒരാളെ ചേർക്കുക', // check (native speaker)
    ed_none: 'ആരുമില്ല', // check (native speaker)
    ed_was: 'മുമ്പ്: {v}', // check (native speaker)
    ed_empty: 'ശൂന്യം', // check (native speaker)
    ed_why: 'ഈ മാറ്റത്തിന്റെ കാരണം', // check (native speaker)
    ed_why_over: 'എന്നിട്ടും തുടരാനുള്ള കാരണം', // check (native speaker)
    ed_why_hint: 'കുറഞ്ഞത് 5 അക്ഷരം', // check (native speaker)
    ed_told: 'അറിയിക്കുന്നത്: {names}', // check (native speaker)
    ed_told_none: 'ആരെയും അറിയിക്കില്ല', // check (native speaker)
    ed_repend: 'ഡ്രൈവർ പിക്കപ്പ് വീണ്ടും സ്വീകരിക്കണം', // check (native speaker)
    ed_save: 'മാറ്റം സേവ് ചെയ്യുക', // check (native speaker)
    ed_checks: 'പ്രശ്നങ്ങൾ കണ്ടെത്തി', // check (native speaker)
    ed_blocked: 'ഇത് സേവ് ചെയ്യാനാവില്ല. ആദ്യം പ്രശ്നം പരിഹരിക്കുക.', // check (native speaker)
    ed_nothing: 'ഇതുവരെ ഒന്നും മാറിയിട്ടില്ല', // check (native speaker)
    ed_locked: 'ഈ രേഖ ഇൻവോയ്സ് ചെയ്തതോ ഒപ്പിട്ടതോ ആണ്. തിരുത്താം. "പരിശോധിക്കുക" എന്ന് അടയാളപ്പെടുത്തും.', // check (native speaker)
    ed_saving: 'സേവ് ചെയ്യുന്നു', // check (native speaker)
    ed_saved: 'സേവ് ചെയ്തു', // check (native speaker)
    ed_not_saved: 'സേവ് ചെയ്തില്ല', // check (native speaker)
    ed_wait_body: 'ഇന്റർനെറ്റ് ഇല്ല. ഒന്നും മാറിയിട്ടില്ല. ഓൺലൈൻ ആയ ശേഷം വീണ്ടും ശ്രമിക്കുക.', // check (native speaker)
    ed_cal_failed: 'മാറ്റം സേവ് ചെയ്തു, പക്ഷേ കലണ്ടർ അപ്ഡേറ്റ് ആയില്ല. കലണ്ടർ പരിശോധിക്കുക.', // check (native speaker)
    ed_told_done: 'അറിയിച്ചത്: {names}', // check (native speaker)
    ed_cancel_q: 'ഈ ജോലി റദ്ദാക്കണോ?', // check (native speaker)
    ed_cancel_go: 'ജോലി റദ്ദാക്കുക', // check (native speaker)
    ed_cancel_keep: 'ജോലി നിലനിർത്തുക', // check (native speaker)
    ed_cancel_note: 'ജോലി പട്ടികയിൽ ചാരനിറത്തിൽ തുടരും. ഒന്നും ഇല്ലാതാക്കില്ല.', // check (native speaker)
    ed_cancel_done: 'ജോലി റദ്ദാക്കി', // check (native speaker)
    ed_hist_title: 'ചരിത്രം', // check (native speaker)
    ed_hist_none: 'ഇതുവരെ മാറ്റങ്ങളില്ല', // check (native speaker)
    ed_hist_by: 'ചെയ്തത് {name}, {at}', // check (native speaker)
    ed_hist_old: 'പഴയത്', // check (native speaker)
    ed_hist_new: 'പുതിയത്', // check (native speaker)
    ed_hist_reason: 'കാരണം', // check (native speaker)
    ed_hist_readonly: 'വായിക്കാൻ മാത്രം. ഇവിടെ ഒന്നും മാറ്റാനാവില്ല.', // check (native speaker)
    ed_f_AssignedTo: 'ആൾ', // check (native speaker)
    ed_f_Date: 'ദിവസം', // check (native speaker)
    ed_f_ScheduledStart: 'തുടങ്ങുന്ന സമയം', // check (native speaker)
    ed_f_ScheduledEnd: 'അവസാനിക്കുന്ന സമയം', // check (native speaker)
    ed_f_Task_EN: 'ജോലി (ഇംഗ്ലീഷ്)', // check (native speaker)
    ed_f_Task_ML: 'ജോലി (മലയാളം)', // check (native speaker)
    ed_f_Task_BN: 'ജോലി (ബംഗാളി)', // check (native speaker)
    ed_f_PhotoRequired: 'ഫോട്ടോ വേണം', // check (native speaker)
    ed_f_Status: 'സ്ഥിതി', // check (native speaker)
    ed_f_CrewAdded: 'ചേർത്ത ആൾ', // check (native speaker)
    ed_f_EDIT_NOT_APPLIED: 'സേവ് ചെയ്തില്ല', // check (native speaker)
    ed_f_PickupTime: 'പിക്കപ്പ് സമയം', // check (native speaker)
    ed_f_PickupPlace: 'പിക്കപ്പ് സ്ഥലം', // check (native speaker)
    ed_f_Driver: 'ഡ്രൈവർ', // check (native speaker)
    ed_f_Passengers: 'യാത്രക്കാർ', // check (native speaker)
    ed_f_Car: 'കാർ', // check (native speaker)
    ed_f_BringNote: 'കൊണ്ടുവരേണ്ടവ', // check (native speaker)
    ed_f_Description: 'വിവരണം', // check (native speaker)
    ed_f_ProjectID: 'പ്രോജക്റ്റ്', // check (native speaker)
    ed_f_Notes: 'കുറിപ്പുകൾ', // check (native speaker)
    ed_f_Supplier: 'വിതരണക്കാരൻ', // check (native speaker)
    ed_f_Summary: 'സംഗ്രഹം', // check (native speaker)
    ed_f_HoldReason: 'തടഞ്ഞുവച്ച കാരണം', // check (native speaker)
    ed_f_StatusNote: 'സ്ഥിതി കുറിപ്പ്', // check (native speaker)
    ed_f_CustomerRef: 'ഉപഭോക്തൃ റഫറൻസ്', // check (native speaker)
    ed_f_Note: 'കുറിപ്പ്', // check (native speaker)
    ed_f_AdminNote: 'അഡ്മിൻ കുറിപ്പ്', // check (native speaker)
    ed_rec_petty: 'പെറ്റി ക്യാഷ് എൻട്രി', // check (native speaker)
    push_on_lbl: 'ഓൺ', // check (native speaker)
    push_off_lbl: 'ഓഫ്', // check (native speaker)
    tr_accept: 'സ്വീകരിക്കുക', // check (native speaker)
    tr_acc_pending: 'ഡ്രൈവറുടെ സ്വീകരണം കാത്തിരിക്കുന്നു', // check (native speaker)
    tr_acc_ok: 'സ്വീകരിച്ചു', // check (native speaker)
    tr_acc_need: '{t}-ലെ പിക്കപ്പ് സ്വീകരിക്കുക', // check (native speaker)
    tr_drv_card: 'നിങ്ങൾ ഓടിക്കുന്ന പിക്കപ്പ്', // check (native speaker)
    slow_server: 'സെർവർ മറുപടി നൽകാൻ വൈകുന്നു. സേവ് ചെയ്ത സ്ക്രീൻ കാണിക്കുന്നു. കുറച്ച് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.', // check (native speaker)
    l3_title: 'നിങ്ങളുടെ ജോലി ഒരുക്കുന്നു', l3_in: 'ലോഗിൻ ചെയ്തു', l3_jobs: 'ജോലികൾ', l3_scope: 'ടാസ്കുകളും സാധനങ്ങളും', l3_bills: 'ബില്ലുകൾ', l3_offline: 'സിഗ്നൽ ഇല്ല – ഫോണിൽ സേവ് ചെയ്തത് ഉപയോഗിക്കുന്നു',
    db_saved_updating: '{t}-ന് സേവ് ചെയ്തത് – പുതിയ കണക്ക് എടുക്കുന്നു…', db_saved_old: '{t}-ന് സേവ് ചെയ്തത് – പുതുക്കാൻ കഴിഞ്ഞില്ല. Refresh അമർത്തുക.', // check (native speaker)
    tab_serial: '🔢 സീരിയൽ',
    // check (native speaker): Phase 3 transport
    tab_transport: '🚐 ട്രാൻസ്പോർട്ട്',
    tr_card_title: 'നിങ്ങളുടെ യാത്ര',
    tr_pickup_time: 'പിക്കപ്പ് സമയം',
    tr_driver: 'ഡ്രൈവർ',
    tr_today: 'ഇന്ന്',
    tr_tomorrow: 'നാളെ',
    tr_bring: 'കൊണ്ടുവരിക',
    tr_in_car: 'ഞാൻ കാറിലുണ്ട്',
    tr_in_car_at: 'കാറിൽ {t}',
    cl_banner: '{name} പ്രോജക്ട് ക്ലോസ് ചെയ്തു. {t} നു മുമ്പ് Finish അമർത്തുക',   // check (native speaker)
    cl_warn: '{names}: Finish അമർത്തിയിട്ടില്ല. {h} മണിക്കൂർ സമയമുണ്ട്.',   // check (native speaker)
    cl_need_title: 'Finish സമയം വേണം',   // check (native speaker)
    cl_row: 'തുടക്കം {s}. ക്ലോസ് ചെയ്തത് {name} {t}',   // check (native speaker)
    cl_enter: 'Finish സമയം ചേർക്കുക',   // check (native speaker)
    cl_date: 'തീയതി',   // check (native speaker)
    cl_time: 'Finish സമയം',   // check (native speaker)
    pt_r_close_no_finish: 'ക്ലോസ് ചെയ്ത് 5 മണിക്കൂറിനുള്ളിൽ Finish ഇല്ല',   // check (native speaker)
    pt_t_close_no_finish: 'ജോലി തീർന്നാൽ Finish അമർത്തുക.',   // check (native speaker)
    tr_start: 'തുടങ്ങുക',   // check (native speaker)
    tr_start_q: 'ഇപ്പോൾ തുടങ്ങണോ? ഈ ട്രിപ്പിലെ എല്ലാവരെയും അറിയിക്കും.',   // check (native speaker)
    tr_started: 'തുടങ്ങി {t}',   // check (native speaker)
    tr_onway: 'വണ്ടി വരുന്നുണ്ട്',   // check (native speaker)
    tr_im_dropped: 'ഞാൻ ഇറങ്ങി',   // check (native speaker)
    tr_drop_title: 'ഇറക്കൽ',   // check (native speaker)
    tr_drop_need: 'ഇറക്കണം: {name}, {site}',   // check (native speaker)
    tr_waiting: 'കാത്തിരിക്കുന്നു',   // check (native speaker)
    tr_dropped: 'ഇറങ്ങി',   // check (native speaker)
    tr_dropped_at: 'ഇറങ്ങി {t}',   // check (native speaker)
    tr_status_OnWay: 'വരുന്നു',   // check (native speaker)
    tr_fix_incar: 'കാറിലുണ്ടെന്ന് രേഖപ്പെടുത്തുക',   // check (native speaker)
    tr_fix_dropped: 'ഇറങ്ങിയെന്ന് രേഖപ്പെടുത്തുക',   // check (native speaker)
    tr_fix_nodrop: 'ഇറക്കൽ ഒഴിവാക്കുക',   // check (native speaker)
    tr_fix_why: 'എന്തുകൊണ്ട്? (കുറഞ്ഞത് 5 അക്ഷരം)',   // check (native speaker)
    tr_picked: 'പിക്കപ്പ് ചെയ്തു {t}',
    tr_in_min: '{n} മിനിറ്റിൽ പിക്കപ്പ്',
    tr_in_hm: '{h} മണിക്കൂർ {n} മിനിറ്റിൽ പിക്കപ്പ്',
    tr_now: 'ഇപ്പോൾ പിക്കപ്പ് സമയം',
    tr_late_n: 'ഡ്രൈവർ {n} മിനിറ്റ് വൈകി',
    tr_cancelled: 'പിക്കപ്പ് റദ്ദാക്കി',
    tr_not_fault: 'പിക്കപ്പ് വൈകി – നിങ്ങളുടെ തെറ്റല്ല',
    tr_hist: 'ഡ്രൈവർ കാരണം പറഞ്ഞ വൈകിയ പിക്കപ്പുകൾ',
    tr_selfok: 'സ്വയം അംഗീകരിച്ചത്',
    tr_r_traffic: 'ട്രാഫിക്',
    tr_r_car: 'കാർ പ്രശ്നം',
    tr_r_waiting: 'ആരെയോ കാത്തിരുന്നു',
    tr_r_other: 'മറ്റുള്ളവ',
    tr_drv_title: 'എന്റെ പിക്കപ്പുകൾ',
    tr_none: 'പിക്കപ്പ് ഇല്ല',
    tr_picked_up: 'പിക്കപ്പ് ചെയ്തു',
    tr_req_change: 'മാറ്റം ആവശ്യപ്പെടുക',
    tr_new_time: 'പുതിയ സമയം',
    tr_why: 'എന്തുകൊണ്ട്?',
    tr_pending_change: 'ഓഫീസിനായി കാത്തിരിക്കുന്നു: {t}',
    tr_late_q: 'നിങ്ങൾ {n} മിനിറ്റ് വൈകി. കാരണം പറയുക',
    tr_late_sent: 'കാരണം ഓഫീസിലേക്ക് അയച്ചു',
    tr_add_photo: 'ഫോട്ടോ ചേർക്കുക (വേണമെങ്കിൽ)',
    tr_photo_added: 'ഫോട്ടോ ചേർത്തു',
    tr_place: 'സ്ഥലം',
    tr_people: 'ആളുകൾ',
    tr_car: 'കാർ',
    tr_adm_title: 'ട്രാൻസ്പോർട്ട്',
    tr_new: 'പുതിയ പിക്കപ്പ്',
    tr_edit: 'തിരുത്തുക',
    tr_cancel_pick: 'പിക്കപ്പ് റദ്ദാക്കുക',
    tr_cancel_q: 'ഈ പിക്കപ്പ് റദ്ദാക്കണോ?',
    tr_save: 'സേവ് ചെയ്യുക',
    tr_saved: 'സേവ് ചെയ്തു',
    tr_date: 'ദിവസം',
    tr_time: 'സമയം',
    tr_place_l: 'പിക്കപ്പ് സ്ഥലം',
    tr_pl_store: 'AITEK സ്റ്റോർ',
    tr_pl_accom: 'താമസസ്ഥലം',
    tr_pl_other: 'മറ്റ് സ്ഥലം',
    tr_project: 'പ്രോജക്റ്റ്',
    tr_driver_l: 'ഡ്രൈവർ',
    tr_people_l: 'ആരെ കയറ്റണം',
    tr_bring_l: 'കൊണ്ടുവരേണ്ടത് (കുറിപ്പ്)',
    tr_car_l: 'കാർ',
    tr_inbox: 'നിങ്ങളുടെ തീരുമാനം കാത്തിരിക്കുന്നു',
    tr_changes: 'സമയം മാറ്റാനുള്ള അപേക്ഷകൾ',
    tr_lates: 'പരിശോധിക്കേണ്ട വൈകൽ കാരണങ്ങൾ',
    tr_approve: 'അംഗീകരിക്കുക',
    tr_reject: 'നിരസിക്കുക',
    tr_next7: 'അടുത്ത 7 ദിവസം',
    tr_status_Planned: 'പ്ലാൻ ചെയ്തു',
    tr_status_PickedUp: 'പിക്കപ്പ് ചെയ്തു',
    tr_status_Dropped: 'ഇറക്കി',
    tr_status_Cancelled: 'റദ്ദാക്കി',
    tr_none_adm: 'ഈ ദിവസങ്ങളിൽ പിക്കപ്പ് ഇല്ല',
    tr_late_min: '{n} മിനിറ്റ് വൈകി',
    tr_cal_title: 'കലണ്ടർ ലിങ്കുകൾ',
    tr_linked: 'ബന്ധിപ്പിച്ചു',
    tr_not_linked: 'ബന്ധിപ്പിച്ചിട്ടില്ല',
    tr_test_invite: 'ടെസ്റ്റ് ക്ഷണം അയക്കുക',
    tr_test_sent: 'ടെസ്റ്റ് ക്ഷണം {a}-ലേക്ക് അയച്ചു',
    tr_guests_off: 'ക്രൂവിനുള്ള കലണ്ടർ ക്ഷണങ്ങൾ ഓഫ് ആണ് (ഗോ-ലൈവിൽ ഓൺ ആക്കും)',
    tr_guests_on: 'ക്രൂവിനുള്ള കലണ്ടർ ക്ഷണങ്ങൾ ഓൺ ആണ്',
    tr_cal_name: 'കലണ്ടർ: {n}',
    tr_reminder_note: 'ടിപ്പ്: ഓരോരുത്തരുടെയും കലണ്ടർ റിമൈൻഡർ 30 മിനിറ്റ് ആക്കുക.',
    tr_try_again: 'വീണ്ടും ശ്രമിക്കുക',
    tr_loading: 'ലോഡ് ചെയ്യുന്നു…',
    tr_back: 'പിന്നോട്ട്'
  },

  bn: {
    app_title: 'AITEK InstallPro',
    who: 'আপনি কে?',
    pin: 'আপনার ৪ সংখ্যার PIN দিন',
    wrong_pin: 'PIN ভুল',
    locked: 'অনেকবার চেষ্টা হয়েছে। অপেক্ষা করুন',
    tries_left: 'বাকি চেষ্টা',
    no_pin: 'এখনো PIN নেই। অফিসে জিজ্ঞাসা করুন।',
    need_internet_login: 'লগইন করতে ইন্টারনেট লাগবে',
    today: 'আজ',
    no_jobs: 'আজ কোনো কাজ দেওয়া হয়নি',
    start: 'শুরু',
    finish: 'শেষ',
    started: 'শুরু {t}',
    finished: 'শেষ {t}',
    done: 'হয়েছে',
    problem: 'সমস্যা',
    voice: 'ভয়েস',
    photo: 'ছবি',
    change: 'সাইটে পরিবর্তন',
    absent: 'আজ ছুটি',
    absent_q: 'আজ কাজে আসছেন না?',
    absent_done: 'আজ ছুটি – লেখা হয়েছে',
    finish_q: 'এখানে কাজ শেষ?',
    start_first: 'আগে ▶️ শুরু চাপুন',
    undo: 'ভুল হয়েছে',
    team: 'টিম',
    // Petty Cash page
    petty_what: 'কিসের জন্য?',
    cat_food: 'সাইটে খাবার',
    cat_tools: 'টুলস',
    cat_materials: 'মালামাল',
    cat_parking: 'পার্কিং',
    cat_taxi: 'ট্যাক্সি / যাতায়াত',
    cat_printing: 'প্রিন্টিং',
    cat_car: 'গাড়ি',
    cat_other: 'অন্যান্য',
    car_fuel: 'তেল', car_maint: 'গাড়ির কাজ', ins_kmpl: 'কিমি / লিটার', ins_km_month: 'এই মাসে কিমি', ins_service: 'সার্ভিসের পর', service_due: 'সার্ভিসের সময় হয়েছে', odometer_km: 'ওডোমিটার (কিমি)', odo_last: 'শেষ: {km} কিমি', maint_type: 'কি কাজ হয়েছে?', mt_service: 'সার্ভিস', mt_tyres: 'টায়ার', tab_goods: "📦 মালামাল", g_grn: "গ্রহণ", g_transfer: "সরান", g_return: "ফেরত", g_stock: "স্টক", g_supplier: "কোন সাপ্লায়ার?", g_choose: "বাছুন", g_other: "অন্য", g_supplier_name: "সাপ্লায়ারের নাম", g_bill: "বিল / ডেলিভারি নোটের ছবি", g_photo_opt: "ছবি (থাকলে)", g_photo_ok: "ছবি তোলা হয়েছে", g_project: "কোন প্রজেক্টের জন্য? (ঐচ্ছিক)", g_store_stock: "প্রজেক্ট নেই (স্টক)", g_to: "কোথায় যাবে?", g_from: "কোথা থেকে?", g_to2: "কোথায়?", g_items: "মালামাল", g_pick_item: "মাল বাছুন", g_add_item: "আরেকটি মাল যোগ করুন", g_serials: "সিরিয়াল নম্বর", g_save: "সেভ করুন", g_store: "স্টোর", g_me: "আমি", g_there: "সেখানে {n}", g_nothing: "কিছু নেই", g_items_n: "মাল", g_search: "খুঁজুন", g_not_listed: "তালিকায় নেই – যা লিখেছি তা নিন", ip_start: "শুরু", ip_all: "সব মাল", ip_every: "সব মালে খুঁজুন (সময় লাগবে)", ip_q_div: "কোন গ্রুপ?", ip_q_sub: "কোন ধরন?", ip_q_brand: "কোন ব্র্যান্ড?", ip_nobrand: "ব্র্যান্ড নেই", ip_project: "এই প্রজেক্ট", ip_more: "আরও {n} টি – লিখে খুঁজুন", ip_type: "খুঁজতে একটি শব্দ লিখুন", ip_first: "আগে গ্রুপ বাছুন", ip_loading: "লোড হচ্ছে…", ip_offline: "মালের তালিকা নেই। ইন্টারনেট চালু করুন।", ip_div_CTV: "সিসিটিভি", ip_div_DAC: "দরজা অ্যাক্সেস", ip_div_NET: "নেটওয়ার্ক", ip_div_EMS: "কন্টেইনমেন্ট", ip_div_CAB: "কেবল", ip_div_COM: "কম্পিউটার", ip_div_AV: "অডিও / ভিডিও", ip_div_INC: "ইন্টারকম", ip_div_PWR: "পাওয়ার", ip_div_RACK: "র‍্যাক", ip_div_SMART: "স্মার্ট হোম", ip_div_FA: "ফায়ার অ্যালার্ম", ip_div_FF: "ফায়ার ফাইটিং", ip_div_MIS: "ছোট মাল", ip_div_TOOL: "যন্ত্রপাতি", ip_div_SVC: "সার্ভিস", ip_div_INS: "ইনস্টলেশন কাজ", ip_div_OTHER: "অন্যান্য", g_scope_only: "শুধু এই প্রজেক্টের মালামাল", g_need_supplier: "সাপ্লায়ার বাছুন", g_need_bill: "বিলের ছবি তুলুন 📷", g_need_from: "কোথা থেকে বাছুন", g_need_to: "কোথায় যাবে বাছুন", g_need_items: "অন্তত একটি মাল বাছুন", g_need_qty: "পরিমাণ 0-এর বেশি হতে হবে", gw_NOT_ENOUGH: "যা ছিল তার চেয়ে বেশি", gw_OFF_SCOPE: "প্রজেক্ট তালিকায় নেই", gw_SERIAL_COUNT: "সিরিয়ালের সংখ্যা পরিমাণের সমান নয়", g_dn: "ডেলিভারি নোট", dn_project: "কোন প্রজেক্ট?", dn_needs_ok: "অ্যাডমিনের অনুমোদন লাগবে", dn_customer: "যে কাস্টমার গ্রহণ করছেন", dn_name: "নাম", dn_designation: "পদবি", dn_mobile: "মোবাইল", dn_sign: "কাস্টমার এখানে সই করুন", dn_clear: "মুছুন", dn_need_project: "প্রজেক্ট বাছুন", dn_need_customer: "কাস্টমারের নাম ও পদবি লাগবে", dn_need_mobile: "কাস্টমারের মোবাইল নম্বর লাগবে", dn_need_sign: "কাস্টমারকে সই করতে হবে", dn_my: "আমার ডেলিভারি নোট", dn_share: "PDF শেয়ার করুন", dn_ready: "প্রস্তুত", dn_waiting: "অ্যাডমিনের অপেক্ষায়", dn_no_pdf: "অ্যাডমিন অনুমোদনের পরে PDF", gw_NEEDS_APPROVAL: "কিছু লাইনে অ্যাডমিনের অনুমোদন লাগবে", wk_btn: "বাইরের শ্রমিক", wk_title: "আজকের বাইরের শ্রমিক", wk_in: "এসেছে", wk_out: "গেছে", wk_now: "এখন", wk_all_out: "সবাই এখন গেছে", wk_new: "নতুন শ্রমিক", wk_name: "নাম", wk_company: "কোম্পানি", wk_role: "কাজ (ঐচ্ছিক)", wk_cpr_no: "CPR নম্বর (পড়তে পারলে)", wk_cpr_front: "CPR ছবি – সামনে", wk_cpr_back: "CPR ছবি – পিছনে", wk_face: "মুখের ছবি", wk_pass: "সাইট পাস (CPR)", wk_pass_q: "সাইট পাসের জন্য এই শ্রমিকের CPR দেখাবেন? এটি রেকর্ড হবে।", wk_find_ph: "CPR বা মোবাইল নম্বর", wk_find: "শ্রমিক খুঁজুন", wk_find_none: "পাওয়া যায়নি – নতুন শ্রমিক হিসেবে যোগ করুন", wk_find_inactive: "{name} বন্ধ আছে – অ্যাডমিনকে জিজ্ঞাসা করুন", wk_find_short: "পুরো CPR বা মোবাইল নম্বর লিখুন", wk_found: "{name} তালিকায় যোগ হয়েছে ✅", wk_none: "বাইরের শ্রমিক নেই – একজন যোগ করুন", wk_need_in: "আসার সময় দিন", wk_need_tick: "অন্তত একজনকে টিক দিন", wk_need_name: "নাম লিখুন", wk_need_company: "কোম্পানি বাছুন", wk_need_cpr: "CPR (সামনে) ছবি তুলুন", close: "বন্ধ", my_month: 'আমার মাস', our_scope: 'আমাদের কাজের মালামাল', sc_tools: 'সাথে নেওয়ার যন্ত্রপাতি', pk_hint: "⬜ চাপুন = ✅ স্টোর থেকে নিয়েছি। আরও জন্য চেপে ধরুন: ♻️ পুরনো প্রজেক্ট, 🔑 ভাড়া, ❌ ব্যবহার করব না, 🛒 নেই।", pk_ready: "প্রস্তুত {r} / {t}", pk_green: "সব প্রস্তুত – সাইটে যান ✅", pk_PICKED: "স্টোর থেকে নিয়েছি", pk_LEFTOVER: "পুরনো প্রজেক্ট থেকে (কিনতে হবে না)", pk_RENT: "ভাড়া নিতে হবে", pk_NOTUSED: "ব্যবহার করব না", pk_MISSING: "নেই – কিনতে হবে", pk_CLEAR: "দেখা হয়নি", pk_delivered: "আগেই দেওয়া হয়েছে", pk_how_many: "কতগুলো নিয়েছেন?", pk_why: "কেন ব্যবহার করবেন না? বলুন", pk_from: "কোন পুরনো প্রজেক্ট থেকে?", pk_from_stock: "এই সাইটগুলোতে এখনও আছে:", pk_other: "অন্য প্রজেক্ট:", pk_start_warn: "{n}টি জিনিস প্রস্তুত নয়। তবুও শুরু করবেন? অ্যাডমিনকে জানানো হবে।", pk_crew_ready: "দল সাইটের জন্য প্রস্তুত কি (আজ / আগামীকাল)", pk_today: "আজ", up_title: 'সামনের কাজ – প্রস্তুত হন', up_hint: 'আপনার পরের কাজগুলো। আগের দিন কাজ, মালামাল আর যন্ত্রপাতি দেখে নিন।', up_tomorrow: 'আগামীকাল', up_subtasks: 'কাজের তালিকা', sc_open: '{n} বাকি', sc_quoted: 'কোটেশন', sc_delivered: 'দেওয়া হয়েছে', sc_left: 'বাকি', all_customers: 'সব কাস্টমার', scope_only: 'শুধু এই প্রজেক্টের মালামাল ({n})', scope_show_all: 'সব মালামাল দেখান', scope_all: 'সব মালামাল', scope_back: 'শুধু এই প্রজেক্টের', scope_none: 'এই প্রজেক্টের মালামালের তালিকা নেই – সব দেখানো হচ্ছে', days_worked: 'কাজের দিন', total_hours: 'মোট ঘণ্টা', avg_day: 'দিনে গড়', over_8: '৮ ঘণ্টার বেশি', early_days: 'সকাল ৭টার আগে', late_days: 'সন্ধ্যা ৬টার পরে', friday_days: 'শুক্রবার', holiday_days: 'ছুটির দিন', vs_last: 'গত মাসের তুলনায়', lv_light: 'হালকা', lv_normal: 'স্বাভাবিক', lv_heavy: 'ভারী', paid_hours: 'বেতনের ঘণ্টা', thanks: 'আপনার কঠোর পরিশ্রমের জন্য ধন্যবাদ, {name}! 🙏', thanks_none: 'মাসটি ভালো কাটুক, {name}! 👋', planned: 'শুরুর সময় {t}', hours_today: 'আজকের ঘণ্টা', late_q: 'কি হয়েছিল? (একবার চাপুন)', r_traffic: 'ট্র্যাফিক', r_client: 'ক্লায়েন্ট প্রস্তুত ছিল না', r_overrun: 'আগের কাজে সময় বেশি লেগেছে', r_car: 'গাড়ি / তেল', r_other: 'অন্যান্য – বলুন', mt_battery: 'ব্যাটারি', garage_ph: 'গ্যারেজ / কে কাজ করেছে (বা 🎤 বলুন)', need_receipt: 'রসিদের ছবি তুলুন 📷', mt_repair: 'মেরামত', mt_wash: 'ধোয়া', mt_registration: 'রেজিস্ট্রেশন / ইন্স্যুরেন্স', car_recent: 'সাম্প্রতিক কাজ', need_car: 'গাড়ি বাছুন', need_odo: 'ওডোমিটার লিখুন', need_type: 'কি কাজ হয়েছে বাছুন', saved_pending: 'ফোনে সেভ হয়েছে – পাঠানো হচ্ছে…',
    cat_communication: 'ফোন / ইন্টারনেট', bill_month: 'কোন মাস?', this_month: 'এই মাস', last_month: 'গত মাস', proj_optional: '(দরকার হলে)', proj_optional_tool: '(দরকার হলে – কোম্পানির টুল)', no_project: 'প্রজেক্ট নেই', note_ph: 'ছোট নোট', need_voice_or_note: 'কি ছিল 🎤 বলুন বা লিখুন',
    petty_project: 'কোন প্রজেক্ট?',
    petty_amount: 'পরিমাণ (রসিদের মোট)',
    vat_10: 'VAT 10%',
    vat_on: 'VAT {p}%',
    no_vat: 'VAT নেই',
    excl_vat: 'VAT ছাড়া',
    paid_with: 'কিভাবে দিলেন',
    pay_cash: 'নগদ',
    pay_card: 'কার্ড',
    pay_transfer: 'ট্রান্সফার',
    receipt: 'রসিদ',
    voice_what: 'কি কিনলেন বলুন',
    petty_save: 'সেভ',
    need_cat: 'কিসের জন্য চাপুন',
    need_project: 'প্রজেক্ট বাছুন',
    need_amount: 'পরিমাণ লিখুন',
    ins_today: 'আজ',
    ins_week: '৭ দিন',
    ins_month: 'এই মাস',
    ins_cash: 'হাতে নগদ',
    ins_cash_na: 'সেট করা নেই',
    recent: 'সাম্প্রতিক',
    w_NO_RECEIPT: 'রসিদ নেই',
    w_DUPLICATE: 'দুবার হতে পারে',
    w_HIGH: 'অস্বাভাবিক বেশি',
    reading_receipt: 'রসিদ পড়া হচ্ছে…',
    read_ok: 'রসিদ থেকে পরিমাণ নেওয়া হয়েছে – দেখে নিন',
    undo_q: 'এই কাজ হয়নি বলে ফেরত নেবেন?',
    yes: 'হ্যাঁ',
    no: 'না',
    cancel: 'বাতিল',
    send: 'পাঠান',
    record: 'রেকর্ড করতে চাপুন',
    recording: 'রেকর্ড হচ্ছে… থামাতে চাপুন',
    redo: 'আবার',
    skip: 'বাদ দিন',
    voice_title: 'ভয়েস মেসেজ',
    problem_voice: 'সমস্যাটা কী বলুন',
    change_photo: '১. ছবি তুলুন',
    change_voice: '২. কী বদলেছে বলুন',
    need_one: 'ছবি বা ভয়েস দিন',
    mic_denied: 'মাইক্রোফোনের অনুমতি নেই',
    saved: 'সেভ হয়েছে',
    waiting: 'পাঠানোর অপেক্ষায়',
    failed: 'সেভ হয়নি',
    all_saved: 'সব সেভ হয়েছে',
    n_waiting: '{n}টি অপেক্ষায়',
    n_failed: '{n}টি সেভ হয়নি',
    offline: 'ইন্টারনেট নেই – ফোনে রাখা আছে',
    sending: 'পাঠানো হচ্ছে…',
    retry: 'আবার চেষ্টা',
    delete: 'মুছুন',
    delete_q: 'এটা মুছবেন? এটা পাঠানো হবে না।',
    other_project: 'অন্য প্রজেক্ট',
    choose_project: 'প্রজেক্ট বাছুন',
    switch_user: 'ব্যবহারকারী বদলান',
    more: 'আরও', refresh: 'রিফ্রেশ',
    queue_title: 'পাঠানোর তালিকা',
    nothing_waiting: 'কিছু অপেক্ষায় নেই',
    tab_today: '🏠 আজ',
    tab_petrol: '🚗 গাড়ি',
    tab_petty: '💰 খরচ',
    sr_btn: 'রিপোর্ট / কাজ শেষ', sr_title: 'কাজের রিপোর্ট', sr_loading: 'যা রেকর্ড হয়েছে তা আনছি…', sr_offline: 'ইন্টারনেট নেই – পাঠানোর সময় সেভ করা তথ্য থেকে রিপোর্ট হবে।', sr_days: 'দিন',
    sr_k_service: 'সার্ভিস রিপোর্ট', sr_k_progress: 'অগ্রগতি', sr_k_final: 'চূড়ান্ত সমাপ্তি', sr_k_timesheet: 'দিনের টাইমশিট',
    sr_status_q: 'কাজ কেমন?', sr_s_completed: 'শেষ হয়েছে', sr_s_ready_handover: 'হস্তান্তরের জন্য তৈরি', sr_s_pending_items: 'শেষ – কিছু বাকি', sr_s_on_hold: 'বন্ধ আছে', sr_s_revisit: 'আবার আসতে হবে', sr_s_in_progress: 'চলছে',
    sr_hold_ph: 'কেন বন্ধ?', sr_pending: 'কী বাকি?', sr_pending_ph: 'কী বাকি (অথবা 🎤)', sr_expected: 'আশা করা দিন', sr_add_item: 'বাকি কাজ যোগ করুন',
    sr_w_main_contractor: 'মেইন কন্ট্রাক্টর', sr_w_customer: 'কাস্টমার', sr_w_supplier: 'মাল', sr_w_other_trade: 'অন্য কাজের লোক', sr_w_aitek: 'AITEK',
    sr_open_items: '{n}টি এখনও বাকি', sr_customer: 'কাস্টমার সই করবেন', sr_no_customer: 'কাস্টমার এখন সই করতে পারবেন না', sr_no_customer_ph: 'কেন? (যেমন ইঞ্জিনিয়ার সাইটে নেই)',
    sr_aitek_sign: 'AITEK-এর পক্ষে আপনি সই করুন ({name})', sr_need_status: 'কাজ কেমন তা চাপুন', sr_need_hold: 'কেন বন্ধ তা লিখুন', sr_need_waiting: 'বাকি কাজ: কার জন্য অপেক্ষা তা চাপুন',
    sr_need_pending_text: 'বাকি কাজ: কী তা লিখুন বা বলুন', sr_need_pending: 'বাকি কাজ যোগ করুন', sr_need_no_customer: 'কাস্টমার কেন সই করতে পারবেন না তা লিখুন', sr_need_aitek_sign: 'AITEK-এর পক্ষে সই করুন',
    sr_sent: 'রিপোর্ট পাঠানো হয়েছে', sr_mine: 'আমার রিপোর্ট',
    note_opt: '📝 নোট (ঐচ্ছিক)', note_hint: 'চাইলে লিখুন – অথবা 🎤', note_btn: 'নোট', note_task: 'কাজ {n} – নোট', note_saved: 'নোট সেভ হয়েছে',
    dn_pick_serials: 'সিরিয়াল বাছুন', dn_need_serials: 'প্রতিটি ইউনিটের জন্য একটি সিরিয়াল বাছুন', dn_serials_at: '{where}-এ স্টকে: {n}', dn_scan_select: 'স্ক্যান করে বাছুন', dn_no_serials: 'এই মালের কোনো সিরিয়াল এখানে স্টকে নেই', dn_not_here: 'এখানে স্টকে নেই: {list}', dn_not_enough: 'এখানে যথেষ্ট নেই – অ্যাডমিনের অনুমতি লাগবে',
    g_site: 'সাইট থেকে ফেরত', rt_dn: 'কোন ডেলিভারি নোটে এসেছিল?', rt_scan_find: 'সিরিয়াল স্ক্যান করে DN খুঁজুন', rt_none: 'ফেরত নেওয়ার মতো কোনো ডেলিভারি নোট নেই', rt_items: 'কী ফেরত আসছে?', rt_left: '{n} {unit} ফেরত নেওয়া যায়', rt_good: 'ভালো', rt_faulty: 'নষ্ট', rt_missing: 'পাওয়া যায়নি', rt_pick_serials: 'সিরিয়াল বাছুন', rt_fault_q: 'কী সমস্যা? (ঐচ্ছিক)', rt_missing_q: 'নোট (ঐচ্ছিক)', rt_to: 'মাল এখন কোথায় যাবে?', rt_sign_opt: 'কাস্টমারের সই (ঐচ্ছিক)', rt_save: 'ফেরত সেভ করুন', rt_my: 'আমার সাইট ফেরত', rt_serials_on: '{dn}-এ ডেলিভারি হয়েছে: {n}', rt_not_on_dn: 'এই DN-এ ডেলিভারি হয়নি: {list}', rt_sn_unknown: 'সিরিয়াল {sn} আপনার কোনো DN-এ নেই', rt_need_dn: 'ডেলিভারি নোট বাছুন', rt_need_serials: 'সিরিয়াল বাছুন', rt_need_to: 'মাল কোথায় যাবে বাছুন', rt_too_many: '{name}: শুধু {n} ফেরত নেওয়া যায়', rt_offline: 'ডেলিভারি নোট দেখতে ইন্টারনেট লাগবে',
    pc_title: 'আপনার দাবি করার বিল', pc_how: 'মাল কিনেছেন? 📦 মালামাল → গ্রহণ-এ বিল লিখে "আমি দিয়েছি" বেছে নিন। তারপর এখানে দাবি করুন।', pc_admin: 'অ্যাডমিন AITEK-এর হয়ে টাকা দেন – দাবি নেই।', pc_claim: 'এই বিল দাবি করুন', pc_none: 'দাবি করার মতো বিল নেই', pc_waiting: 'অ্যাডমিনের অপেক্ষায়', pc_settled: 'ফেরত পেয়েছেন', pc_photo: 'বিলের ছবি', pc_days: '{n} দিন', pc_balance_title: 'আমার পেটি ব্যালান্স – {m}', pc_opening: 'মাসের শুরু', pc_given: 'আমাকে দেওয়া টাকা', pc_settled_amt: 'ফেরত দেওয়া বিল', pc_other: 'অন্য খরচ', pc_owed_you: 'AITEK আপনাকে দেবে', pc_you_hold: 'আপনার কাছে AITEK-এর টাকা', pc_pending: '{a} BHD দাবি করা, অ্যাডমিনের অপেক্ষায়', pc_amount: 'দাবির পরিমাণ (BHD)', pc_reason: 'বিলের চেয়ে কম কেন?', pc_bad_amount: 'পরিমাণ 0-এর বেশি এবং বিলের বেশি নয় হতে হবে', pc_need_reason: 'কম দাবি করার কারণ লিখুন', pc_queued: 'দাবি সেভ হয়েছে – ইন্টারনেট এলে পাঠাবে', pc_done: 'দাবি পাঠানো হয়েছে {id}',
    g_pay: 'বিল কে পরিশোধ করেছে?', g_pay_me: 'আমি দিয়েছি', g_pay_aitek: 'AITEK দিয়েছে (কার্ড / ট্রান্সফার)', g_pay_credit: 'সাপ্লায়ার ক্রেডিট', g_billno: 'বিল / ইনভয়েস নম্বর', g_billtotal: 'বিলের মোট (BHD)', g_need_pay: 'কে টাকা দিয়েছে বেছে নিন', g_need_billno: 'বিল নম্বর লিখুন', g_need_total: 'বিলের মোট লিখুন', g_dup_bill: 'আগেই {doc}-এ লেখা আছে', sc_scan_serials: 'সিরিয়াল স্ক্যান করুন', sc_barcode_opt: 'বারকোড (ঐচ্ছিক)', sc_starting: 'ক্যামেরা চালু হচ্ছে…', sc_point: 'বারকোড / QR / সিরিয়াল লেবেলের দিকে ধরুন', sc_scanned: 'স্ক্যান হয়েছে', sc_already: 'আগেই স্ক্যান হয়েছে', sc_known: 'আগেই লেখা আছে ({where})', sc_full: 'সব ইউনিট স্ক্যান হয়েছে', sc_type: 'সিরিয়াল লিখুন (লেবেল স্ক্যান না হলে)', sc_done: 'শেষ', sc_no_camera: 'ক্যামেরা পাওয়া যাচ্ছে না – নিচে সিরিয়াল লিখুন', sc_need_serials: 'প্রতিটি ইউনিটের জন্য একটি সিরিয়াল স্ক্যান করুন', sc_reason_title: 'সিরিয়াল হাতে লেখা হলো কেন?', sc_reason_ph: 'যেমন: লেবেল ছেঁড়া, বারকোড নেই', sc_need_reason: 'হাতে লেখা সিরিয়ালের জন্য কারণ দরকার',
    lb_title: 'লেবেল স্ক্যান', lb_scan: 'লেবেল স্ক্যান', lb_hint: '১–৩টি পরিষ্কার ছবি তুলুন: মালের গায়ের লেবেল, বাক্সের লেবেল।', lb_take: 'ছবি তুলুন', lb_more: 'আরেকটি ছবি (বাক্সের লেবেল)', lb_read: 'লেবেল পড়ুন', lb_reading: 'লেবেল পড়া হচ্ছে…', lb_which: 'কোনটা সিরিয়াল নম্বর? সেটায় চাপুন', lb_type: 'সিরিয়াল লিখুন', lb_save: 'এই ইউনিট সেভ করুন', lb_use: 'এটা নিন', lb_next: 'পরের ইউনিট', lb_count: '{n}টি হয়েছে', lb_known: 'আগেই লেখা আছে ({where})', lb_taken: 'এই তালিকায় আগেই আছে', lb_mac_known: 'MAC আগেই লেখা আছে: {where}', lb_item: 'কোন মাল? একটায় চাপুন', lb_none: 'তালিকায় নেই – নতুন মালের জন্য অ্যাডমিনকে বলুন', lb_req_sent: 'অনুরোধ {id} অ্যাডমিনকে পাঠানো হয়েছে', lb_no_serial: 'সিরিয়াল নম্বর পাওয়া যায়নি – পরিষ্কার ছবি তুলুন বা লিখুন', lb_not_here: 'এই তালিকায় নেই: {list}', lb_no_label: 'ছবিতে কোনো লেবেল নেই', lb_offline: 'ইন্টারনেট নেই – শুধু বারকোড পড়া হয়েছে। ছবি রাখা আছে।', lb_by_photo: 'ছবি দিয়ে খুঁজুন', lb_find_dn: 'ছবি দিয়ে DN খুঁজুন',
    rc_read: 'বিল পড়ুন', rc_reading: 'বিল পড়া হচ্ছে…', rc_check: 'বিল যাচাই করুন', rc_supplier: 'দোকান', rc_billno: 'বিল নম্বর', rc_date: 'তারিখ', rc_total: 'বিলের মোট', rc_vat: 'VAT', rc_lines_sum: 'জিনিসের মোট', rc_total_ok: 'মোট বিলের সাথে মিলেছে', rc_total_diff: 'মোট বিলের সাথে মিলছে না', rc_in_list: 'প্রজেক্ট তালিকায় আছে', rc_wait: 'অ্যাডমিন যাচাই করবে', rc_choose: 'এটা কোন জিনিস?', rc_none: 'এগুলোর কোনোটা না – নতুন জিনিস', rc_other: 'অন্য জিনিস খুঁজুন', rc_new_name: 'জিনিসের নাম', rc_unit: 'একক (pcs, m, box…)', rc_qty: 'সংখ্যা', rc_price: 'দাম', rc_confirm: 'ঠিক আছে', rc_ready: 'বিল যাচাইয়ের জন্য তৈরি', rc_failed: 'বিল পড়া যায়নি – আবার চেষ্টা করবেন?', rc_later: 'ইন্টারনেট নেই – বিল পরে পড়া হবে (আজ দেখুন)', rc_not_receipt: 'এটা বিলের মতো দেখাচ্ছে না', rc_add_line: 'একটি লাইন যোগ করুন', rc_need_choice: 'প্রতিটি লাইনের জিনিস বেছে নিন', rc_same_photo: 'এই ছবি আগে পাঠানো হয়েছে ({id})', rc_open_photo: 'বিলের ছবি', rc_done: 'জিনিস নিচে যোগ হয়েছে',
    req_title: 'প্রজেক্ট চাই', req_hint: 'আপনার তালিকায় নেই? অ্যাডমিনকে জিজ্ঞাসা করুন। অ্যাডমিন হ্যাঁ বললে ব্যবহার করতে পারবেন।', req_what: 'কাস্টমার, সাইট বা প্রজেক্ট নম্বর', req_why_voice: 'কেন? বলুন', req_why_type: 'অথবা কারণ লিখুন (ঐচ্ছিক)', req_voice_ok: 'ভয়েস রেকর্ড হয়েছে', req_need_text: 'কাস্টমার, সাইট বা প্রজেক্ট নম্বর লিখুন', req_need_why: 'কারণ বলুন 🎤', req_pending: 'অ্যাডমিনের উত্তরের অপেক্ষা', req_ok: 'অনুমোদিত', req_no: 'অনুমোদিত হয়নি', req_none: 'আজ আপনার কোনো প্রজেক্ট নেই।', pk_no_site: 'আপনার অন্য কোনো সাইটে এই জিনিস নেই।',
    rc_dont_wait: 'অপেক্ষা করবেন না', rc_goes_on: 'পড়া চলছে। তৈরি হলে একটি বোতাম দেখা যাবে।', // check (native speaker)
    leave_btn: 'ছুটি চাই', leave_from: 'প্রথম দিন', leave_to: 'শেষ দিন', leave_reason: 'কারণ',
    lr_sick: 'অসুস্থ', lr_personal: 'ব্যক্তিগত', lr_emergency: 'জরুরি', lr_other: 'অন্যান্য',
    leave_need_date: 'দিন বেছে নিন', leave_bad_range: 'শেষ দিন প্রথম দিনের আগে', leave_need_reason: 'কারণ বেছে নিন',
    leave_sent: 'ছুটির আবেদন পাঠানো হয়েছে', leave_pending: 'অপেক্ষায়', leave_approved: 'অনুমোদিত', leave_rejected: 'অনুমোদিত হয়নি', leave_days: 'ছুটির দিন',
    pg_items_opt: 'কেনা মালামাল (ঐচ্ছিক)', pg_qty: 'পরিমাণ', pg_unit: 'একক', pg_price: 'প্রতিটির দাম', pg_sum: 'মালামাল', pg_receipt: 'রসিদ',
    pg_need_unit: 'নতুন মালের একক লিখুন (pcs, m, box…)', w_LINES_DIFF: 'মালামালের মোট রসিদের সাথে মিলছে না',
    // check (native speaker): Phase 2 submit sheet
    f2_sent: 'পাঠানো হয়েছে', f2_done: 'ঠিক আছে', f2_ref: '{id} হিসেবে সেভ হয়েছে', f2_photos: 'ছবি: {n}', f2_voices: 'ভয়েস নোট: {n}', f2_lines: 'জিনিস: {n}', f2_loc: 'লোকেশন সেভ হয়েছে', f2_saved_plain: 'সেভ হয়েছে', f2_next_admin: 'অ্যাডমিন এখন দেখতে পারবে', f2_next_approval: 'অ্যাডমিনের অনুমোদনের অপেক্ষায়', f2_bad_one: 'পাঠানো হয়নি · ১টি সমস্যা', f2_bad_n: 'পাঠানো হয়নি · {n}টি সমস্যা', f2_kept: 'আপনার কাজ এই ফোনে নিরাপদ আছে', f2_again: 'আবার পাঠান', f2_close: 'বন্ধ করুন', f2_fix_photo: 'ছবি তুলুন', f2_fix_taken: 'ছবি তোলা হয়েছে', f2_fix_login: 'লগইন করুন', f2_wait: 'সিগন্যালের অপেক্ষায়', f2_n_waiting: '{n}টি অপেক্ষায়', f2_wait_body: 'ফোনে সেভ আছে। সিগন্যাল পেলে নিজে থেকে পাঠানো হবে।', f2_try: 'এখন চেষ্টা করুন', f2_keep: 'কাজ চালিয়ে যান',
    f2_fix_start: 'এখন Start চাপুন', f2_fix_started: 'কাজ শুরু হয়েছে', f2_fix_scan: 'লেবেল আবার স্ক্যান করুন', f2_fix_scanned: 'স্ক্যান হয়েছে', f2_fix_pick: 'আবার বেছে নিন', f2_fix_picked: 'বেছে নেওয়া হয়েছে', f2_fix_open: 'স্ক্রিন খুলুন', f2_fix_line: 'কোন জিনিস?',
    // check (native speaker): Phase 2 loading screen
    // check (native speaker): Phase 4 points
    tab_points: '⭐ পয়েন্ট',
    pt_day_title: 'আজ টিম',
    pt_day_of: '{n} / {t}',
    pt_streak: 'টিমের ধারা: {n} দিন',
    pt_streak0: 'আজ ধারা শুরু করুন',
    pt_thanks: 'অফিসের পক্ষ থেকে ধন্যবাদ',
    pt_play: 'ভয়েস শুনুন',
    pt_goal_title: 'এই মাসের টিম লক্ষ্য',
    pt_goal_left: '{n} দিন বাকি',
    pt_goal_reward: 'পুরস্কার',
    pt_my_month: 'আমার মাস',
    pt_plus: 'পেয়েছি',
    pt_minus: 'হারিয়েছি',
    pt_total: 'মোট',
    pt_good_days: 'ভালো দিন',
    pt_badges: 'ব্যাজ',
    pt_b_photo_pro: 'ফটো প্রো',
    pt_b_on_time: 'সময়মতো',
    pt_b_clean_bills: 'সঠিক বিল',
    pt_b_voice_star: 'ভয়েস স্টার',
    pt_b_stock_keeper: 'স্টক কিপার',
    pt_b_customer_signed: 'কাস্টমার সই করেছেন',
    pt_b_got: 'অর্জিত',
    pt_lines: 'আমার পয়েন্ট',
    pt_none: 'এই মাসে এখনো পয়েন্ট নেই',
    pt_team_line: 'টিম',
    pt_how: 'কীভাবে এড়াবেন',
    pt_ask: 'অ্যাডমিনকে দেখতে বলুন',
    pt_asked: 'জিজ্ঞাসা করা হয়েছে: অফিসের অপেক্ষায়',
    pt_waived: 'মাফ',
    pt_nyf: 'আপনার দোষ নয়',
    pt_ask_why: 'কী হয়েছিল?',
    pt_ask_sent: 'অফিসে পাঠানো হয়েছে',
    pt_job_done: 'কাজ শেষ',
    pt_job_team: '+{n} টিম পয়েন্ট',
    pt_job_total: 'এই কাজের পয়েন্ট: {n}',
    pt_ok: 'ঠিক আছে',
    pt_r_pickup_on_time: 'সময়মতো পিকআপ',
    pt_r_start_on_arrival: 'পৌঁছেই শুরু',
    pt_r_photos_all: 'প্রতিটি কাজের ছবি',
    pt_r_no_problems: 'জমার সময় কোনো সমস্যা নেই',
    pt_r_slip_no_photo: 'ছবি ছাড়া কাজ টিক দিয়েছেন',
    pt_r_slip_finish_no_start: 'স্টার্ট ছাড়া ফিনিশ চেপেছেন',
    pt_r_slip_after_finish: 'ফিনিশের পরে কাজ টিক দিয়েছেন',
    pt_r_missed_report: 'রাত ৯টার মধ্যে রিপোর্ট বা ভয়েস নোট নেই',
    pt_r_driver_late: 'পিকআপ ১৫ মিনিটের বেশি দেরি',
    pt_r_crew_late: 'পিকআপ স্থানে দেরি',
    pt_r_start_nyf: 'দেরি পিকআপের পর দেরিতে শুরু',
    pt_t_pickup_on_time: 'পিকআপের সময় তৈরি থাকুন।',
    pt_t_start_on_arrival: 'সাইটে পৌঁছেই স্টার্ট চাপুন।',
    pt_t_photos_all: 'প্রতিটি কাজ টিক দেওয়ার আগে ছবি তুলুন।',
    pt_t_no_problems: 'শেষ করার আগে লাল সমস্যা ঠিক করুন বা জানান।',
    pt_t_slip_no_photo: 'আগে ছবি তুলুন, তারপর কাজ টিক দিন।',
    pt_t_slip_finish_no_start: 'কাজ শুরুর সময় স্টার্ট চাপুন।',
    pt_t_slip_after_finish: 'ফিনিশ চাপার আগে সব কাজ টিক দিন।',
    pt_t_missed_report: 'রাত ৯টার আগে ভয়েস নোট বা রিপোর্ট পাঠান।',
    pt_t_driver_late: 'দেরি হলে অফিসকে জানান এবং কারণ দিন।',
    pt_t_crew_late: 'পিকআপ স্থানে ৫ মিনিট আগে পৌঁছান।',
    pt_t_start_nyf: 'কিছু করতে হবে না: এটি আপনার বিরুদ্ধে গণনা হয় না।',
    pt_adm_title: 'পয়েন্ট (অফিস)',
    pt_thank_title: 'ধন্যবাদ পাঠান',
    pt_thank_ph: 'ধন্যবাদ লিখুন',
    pt_thank_voice: 'ভয়েস রেকর্ড করুন',
    pt_thank_sent: 'ধন্যবাদ পাঠানো হয়েছে',
    pt_settings: 'সেটিংস',
    pt_set_badge_photo_pro: 'ফটো প্রো: প্রয়োজনীয় কাজ',
    pt_set_badge_on_time: 'সময়মতো: প্রয়োজনীয় শুরু',
    pt_set_badge_clean_bills: 'সঠিক বিল: প্রয়োজনীয়',
    pt_set_badge_voice_star: 'ভয়েস স্টার: প্রয়োজনীয় নোট',
    pt_set_badge_stock_keeper: 'স্টক কিপার: প্রয়োজনীয় রেকর্ড',
    pt_set_badge_customer_signed: 'কাস্টমার সই: প্রয়োজনীয়',
    pt_set_day_target: 'দিনের টিম পয়েন্ট লক্ষ্য',
    pt_set_team_month_target: 'মাসের টিম লক্ষ্য (খালি = লুকানো)',
    pt_set_team_reward_text: 'পুরস্কারের লেখা',
    pt_save: 'সংরক্ষণ করুন',
    pt_saved: 'সংরক্ষিত',
    pt_reviews: 'টিমের চাওয়া যাচাই',
    pt_no_reviews: 'যাচাই করার কিছু নেই',
    pt_approve: 'গ্রহণ: মাইনাস বাদ',
    pt_reject: 'মাইনাস রাখুন',
    pt_people: 'এই মাস (A থেকে Z)',
    pt_photo_req: 'ছবি আবশ্যক', // check (native speaker)
    pt_photo_list: 'যে কাজে ছবি লাগবে', // check (native speaker)
    pt_photo_none: 'এই দিনে কোনো কাজ নেই', // check (native speaker)
    pt_old_rule: 'পুরনো ছবির মাইনাস মাফ করুন', // check (native speaker)
    pt_old_rule_done: '{n} পুরনো লাইন মাফ', // check (native speaker)
    push_card_title: 'পিকআপ অ্যালার্ট চালু করুন', // check (native speaker)
    push_card_sub: 'পিকআপ কখনো মিস হবে না', // check (native speaker)
    push_why_title: 'পিকআপ অ্যালার্ট', // check (native speaker)
    push_why_1: 'পিকআপের আগে অ্যাপ বন্ধ থাকলেও আমরা অ্যালার্ট পাঠাব।', // check (native speaker)
    push_why_2: 'অ্যালার্টে শুধু পিকআপের সময় ও ড্রাইভারের নাম থাকবে।', // check (native speaker)
    push_allow: 'অ্যালার্ট অনুমতি দিন', // check (native speaker)
    push_later: 'এখন না', // check (native speaker)
    push_on: 'পিকআপ অ্যালার্ট চালু আছে', // check (native speaker)
    push_off_btn: 'বন্ধ করুন', // check (native speaker)
    push_done: 'অ্যালার্ট চালু হয়েছে', // check (native speaker)
    push_err: 'অ্যালার্ট চালু করা যায়নি। পরে আবার চেষ্টা করুন।', // check (native speaker)
    push_blocked_title: 'অ্যালার্ট বন্ধ করা আছে', // check (native speaker)
    push_blocked: 'ফোনের সেটিংস খুলে এই অ্যাপ খুঁজে নোটিফিকেশন অনুমতি দিন।', // check (native speaker)
    push_ios_title: 'আগে অ্যাপটি হোম স্ক্রিনে যোগ করুন', // check (native speaker)
    push_ios_1: 'Safari-র নিচে Share বোতাম চাপুন।', // check (native speaker)
    push_ios_2: 'Add to Home Screen চাপুন।', // check (native speaker)
    push_ios_3: 'হোম স্ক্রিনের নতুন আইকন থেকে অ্যাপ খুলুন।', // check (native speaker)
    push_ios_4: 'এই স্ক্রিনে ফিরে এসে অ্যালার্ট অনুমতি দিন চাপুন।', // check (native speaker)
    push_adm_title: 'ফোন অ্যালার্ট', // check (native speaker)
    push_adm_off: 'ফোন অ্যালার্ট এখনো চালু হয়নি। অ্যাপ আগের মতোই কাজ করবে।', // check (native speaker)
    push_adm_test: 'টেস্ট নোটিফিকেশন পাঠান', // check (native speaker)
    push_adm_sent: 'টেস্ট এই ফোনে পাঠানো হয়েছে', // check (native speaker)
    push_adm_who: 'কার অ্যালার্ট চালু আছে', // check (native speaker)
    company_login: 'কোম্পানির লগইন', // check (native speaker)
    dsp_title: 'ডিসপ্যাচ', // check (native speaker)
    dsp_empty: 'কোনো ডিসপ্যাচ অনুরোধ নেই। একটি সারিতে রাখতে Claude-কে বলুন।', // check (native speaker)
    dsp_load_fail: 'ডিসপ্যাচ অনুরোধ লোড করা যায়নি। আবার চেষ্টা করুন।', // check (native speaker)
    dsp_recent: 'সম্প্রতি সিদ্ধান্ত হয়েছে', // check (native speaker)
    dsp_s_PENDING: 'অপেক্ষায়', // check (native speaker)
    dsp_s_APPROVED: 'অনুমোদিত', // check (native speaker)
    dsp_s_REJECTED: 'প্রত্যাখ্যাত', // check (native speaker)
    dsp_s_FAILED: 'ব্যর্থ', // check (native speaker)
    dsp_problems: '{n}টি সমস্যা', // check (native speaker)
    dsp_site: 'সাইটে পৌঁছানো', // check (native speaker)
    dsp_pickup: 'পিকআপ', // check (native speaker)
    dsp_lead: 'আগাম সময়', // check (native speaker)
    dsp_min: '{n} মিনিট', // check (native speaker)
    dsp_driver: 'ড্রাইভার', // check (native speaker)
    dsp_car: 'গাড়ি', // check (native speaker)
    dsp_passengers: 'যাদের তোলা হবে', // check (native speaker)
    dsp_crew: 'ক্রু', // check (native speaker)
    dsp_for: 'কাস্টমার ভিজিট', // check (native speaker)
    dsp_tasks: 'কাজ', // check (native speaker)
    dsp_photo: 'ছবি দরকার', // check (native speaker)
    dsp_bring: 'নিয়ে যেতে হবে', // check (native speaker)
    dsp_admin_only: 'শুধু অ্যাডমিন', // check (native speaker)
    dsp_contact: 'কাস্টমারের যোগাযোগ', // check (native speaker)
    dsp_access: 'সাইটে প্রবেশ', // check (native speaker)
    dsp_checks: 'পাওয়া সমস্যা', // check (native speaker)
    dsp_no_checks: 'কোনো সমস্যা পাওয়া যায়নি', // check (native speaker)
    dsp_why: 'তবুও এগোনোর কারণ', // check (native speaker)
    dsp_why_hint: 'কমপক্ষে ৫টি অক্ষর', // check (native speaker)
    dsp_blocked: 'এটি অনুমোদন করা যাবে না। আগে শিটের সমস্যাটি ঠিক করুন।', // check (native speaker)
    dsp_approve: 'অনুমোদন করুন', // check (native speaker)
    dsp_edit: 'সম্পাদনা', dsp_save: 'পরিবর্তন সেভ করুন', dsp_e_project: 'প্রজেক্ট', dsp_e_country: 'দেশ', // check (native speaker)
    dsp_reject: 'প্রত্যাখ্যান করুন', // check (native speaker)
    dsp_rej_why: 'প্রত্যাখ্যানের কারণ', // check (native speaker)
    dsp_rej_go: 'এই অনুরোধ প্রত্যাখ্যান করুন', // check (native speaker)
    dsp_rej_note: 'কিছু তৈরি হয়নি এবং কাউকে জানানো হয়নি।', // check (native speaker)
    dsp_sending: 'পাঠানো হচ্ছে', // check (native speaker)
    dsp_sent: 'অনুমোদিত হয়েছে', // check (native speaker)
    dsp_made_jobs: 'তৈরি কাজ: {n}', // check (native speaker)
    dsp_made_pickup: 'পিকআপ {id}', // check (native speaker)
    dsp_sent_pickup: 'পিকআপ {t}-এ। ড্রাইভারকে এটি গ্রহণ করতে হবে।', // check (native speaker)
    dsp_sent_nopickup: 'পিকআপের দরকার ছিল না।', // check (native speaker)
    dsp_not_sent: 'অনুমোদন হয়নি', // check (native speaker)
    dsp_part: 'শুধু একটি অংশ তৈরি হয়েছে', // check (native speaker)
    dsp_pickup_not: 'তৈরি হয়নি: পিকআপ', // check (native speaker)
    dsp_part_next: 'কিছু মুছে ফেলা হয়নি। ট্রান্সপোর্টে নিজে পিকআপ তৈরি করুন।', // check (native speaker)
    dsp_wait_body: 'কিছু অনুমোদন হয়নি। সিগন্যাল পেলে আবার চেষ্টা করুন।', // check (native speaker)
    dsp_by: '{name} দ্বারা', // check (native speaker)
    dsp_c_ON_LEAVE: '{who} {date} তারিখে অনুমোদিত ছুটিতে', // check (native speaker)
    dsp_c_FRIDAY: '{date} শুক্রবার, সাপ্তাহিক ছুটি', // check (native speaker)
    dsp_c_HOLIDAY: '{date} ছুটির দিন: {name}', // check (native speaker)
    dsp_c_CLASH: '{who}-এর ওই সময়ে আগে থেকেই কাজ বা পিকআপ আছে', // check (native speaker)
    dsp_c_BAD_PERSON: '{who} সক্রিয় টেকনিশিয়ান নন', // check (native speaker)
    dsp_c_BAD_PROJECT: 'প্রজেক্ট {project} নেই বা বন্ধ', // check (native speaker)
    dsp_c_BAD_ROW: 'অনুরোধ অসম্পূর্ণ বা ভুল মান আছে: {what}', // check (native speaker)
    dsp_c_LEAD_RANGE: 'আগাম সময় {lead} মিনিট। এটি {min} থেকে {max} মিনিট হওয়া উচিত', // check (native speaker)
    dsp_place: 'পিকআপের জায়গা', // check (native speaker)
    dsp_w_JobDate: 'দিন (JobDate)', // check (native speaker)
    dsp_w_TaskText: 'কাজ (TaskText)', // check (native speaker)
    dsp_w_Crew: 'ক্রু (Crew)', // check (native speaker)
    dsp_w_PhotoTasks: 'ছবির কাজের নম্বর (PhotoTasks)', // check (native speaker)
    dsp_w_SiteArrival: 'সাইটে পৌঁছানোর সময় (SiteArrival)', // check (native speaker)
    dsp_w_PickupTime: 'পিকআপের সময় (PickupTime)', // check (native speaker)
    dsp_w_Driver: 'ড্রাইভার (Driver)', // check (native speaker)
    dsp_w_Passengers: 'কাদের তোলা হবে (Passengers)', // check (native speaker)
    dsp_w_PickupPlace: 'পিকআপের জায়গা (PickupPlace)', // check (native speaker)
    dsp_w_LeadMinutes: 'আগাম সময় (LeadMinutes)', // check (native speaker)
    ed_edit: 'সম্পাদনা', // check (native speaker)
    ed_cancel_job: 'কাজ বাতিল', // check (native speaker)
    ed_history: 'ইতিহাস', // check (native speaker)
    ed_jobs: 'কাজ', // check (native speaker)
    ed_chip_cancelled: 'বাতিল', // check (native speaker)
    ed_chip_edited: 'সম্পাদিত', // check (native speaker)
    ed_chip_check: 'যাচাই', // check (native speaker)
    ed_job_title: 'কাজ সম্পাদনা', // check (native speaker)
    ed_pickup_title: 'পিকআপ সম্পাদনা', // check (native speaker)
    ed_record_title: 'রেকর্ড সম্পাদনা', // check (native speaker)
    ed_person: 'ব্যক্তি', // check (native speaker)
    ed_date: 'দিন', // check (native speaker)
    ed_start: 'শুরুর সময়', // check (native speaker)
    ed_end: 'শেষের সময়', // check (native speaker)
    ed_tasks: 'কাজসমূহ', // check (native speaker)
    ed_task_n: 'কাজ {n}', // check (native speaker)
    ed_lang_en: 'ইংরেজি', // check (native speaker)
    ed_lang_ml: 'মালায়ালাম', // check (native speaker)
    ed_lang_bn: 'বাংলা', // check (native speaker)
    ed_photo: 'ছবি লাগবে', // check (native speaker)
    ed_add_person: 'একজনকে যোগ করুন', // check (native speaker)
    ed_none: 'কেউ না', // check (native speaker)
    ed_was: 'আগে: {v}', // check (native speaker)
    ed_empty: 'খালি', // check (native speaker)
    ed_why: 'এই পরিবর্তনের কারণ', // check (native speaker)
    ed_why_over: 'তবুও এগোনোর কারণ', // check (native speaker)
    ed_why_hint: 'কমপক্ষে ৫ অক্ষর', // check (native speaker)
    ed_told: 'জানানো হবে: {names}', // check (native speaker)
    ed_told_none: 'কাউকে জানানো হবে না', // check (native speaker)
    ed_repend: 'ড্রাইভারকে পিকআপ আবার গ্রহণ করতে হবে', // check (native speaker)
    ed_save: 'পরিবর্তন সেভ করুন', // check (native speaker)
    ed_checks: 'সমস্যা পাওয়া গেছে', // check (native speaker)
    ed_blocked: 'এটি সেভ করা যাবে না। আগে সমস্যা ঠিক করুন।', // check (native speaker)
    ed_nothing: 'এখনও কিছু বদলায়নি', // check (native speaker)
    ed_locked: 'এই রেকর্ড ইনভয়েস বা সই করা। তবু সম্পাদনা করা যায়। "যাচাই" চিহ্ন পড়বে।', // check (native speaker)
    ed_saving: 'সেভ হচ্ছে', // check (native speaker)
    ed_saved: 'সেভ হয়েছে', // check (native speaker)
    ed_not_saved: 'সেভ হয়নি', // check (native speaker)
    ed_wait_body: 'ইন্টারনেট নেই। কিছুই বদলায়নি। অনলাইন হলে আবার চেষ্টা করুন।', // check (native speaker)
    ed_cal_failed: 'পরিবর্তন সেভ হয়েছে, কিন্তু ক্যালেন্ডার আপডেট হয়নি। ক্যালেন্ডার দেখুন।', // check (native speaker)
    ed_told_done: 'জানানো হয়েছে: {names}', // check (native speaker)
    ed_cancel_q: 'এই কাজ বাতিল করবেন?', // check (native speaker)
    ed_cancel_go: 'কাজ বাতিল করুন', // check (native speaker)
    ed_cancel_keep: 'কাজ রাখুন', // check (native speaker)
    ed_cancel_note: 'কাজটি তালিকায় ধূসর হয়ে থাকবে। কিছু মোছা হবে না।', // check (native speaker)
    ed_cancel_done: 'কাজ বাতিল হয়েছে', // check (native speaker)
    ed_hist_title: 'ইতিহাস', // check (native speaker)
    ed_hist_none: 'এখনও কোনো পরিবর্তন নেই', // check (native speaker)
    ed_hist_by: '{name} কর্তৃক, {at}', // check (native speaker)
    ed_hist_old: 'আগে', // check (native speaker)
    ed_hist_new: 'এখন', // check (native speaker)
    ed_hist_reason: 'কারণ', // check (native speaker)
    ed_hist_readonly: 'শুধু দেখার জন্য। এখানে কিছু বদলানো যায় না।', // check (native speaker)
    ed_f_AssignedTo: 'ব্যক্তি', // check (native speaker)
    ed_f_Date: 'দিন', // check (native speaker)
    ed_f_ScheduledStart: 'শুরুর সময়', // check (native speaker)
    ed_f_ScheduledEnd: 'শেষের সময়', // check (native speaker)
    ed_f_Task_EN: 'কাজ (ইংরেজি)', // check (native speaker)
    ed_f_Task_ML: 'কাজ (মালায়ালাম)', // check (native speaker)
    ed_f_Task_BN: 'কাজ (বাংলা)', // check (native speaker)
    ed_f_PhotoRequired: 'ছবি লাগবে', // check (native speaker)
    ed_f_Status: 'অবস্থা', // check (native speaker)
    ed_f_CrewAdded: 'যোগ করা ব্যক্তি', // check (native speaker)
    ed_f_EDIT_NOT_APPLIED: 'সেভ হয়নি', // check (native speaker)
    ed_f_PickupTime: 'পিকআপের সময়', // check (native speaker)
    ed_f_PickupPlace: 'পিকআপের জায়গা', // check (native speaker)
    ed_f_Driver: 'ড্রাইভার', // check (native speaker)
    ed_f_Passengers: 'যাত্রী', // check (native speaker)
    ed_f_Car: 'গাড়ি', // check (native speaker)
    ed_f_BringNote: 'আনার তালিকা', // check (native speaker)
    ed_f_Description: 'বিবরণ', // check (native speaker)
    ed_f_ProjectID: 'প্রকল্প', // check (native speaker)
    ed_f_Notes: 'নোট', // check (native speaker)
    ed_f_Supplier: 'সরবরাহকারী', // check (native speaker)
    ed_f_Summary: 'সারসংক্ষেপ', // check (native speaker)
    ed_f_HoldReason: 'আটকে রাখার কারণ', // check (native speaker)
    ed_f_StatusNote: 'অবস্থার নোট', // check (native speaker)
    ed_f_CustomerRef: 'গ্রাহকের রেফারেন্স', // check (native speaker)
    ed_f_Note: 'নোট', // check (native speaker)
    ed_f_AdminNote: 'অ্যাডমিন নোট', // check (native speaker)
    ed_rec_petty: 'পেটি ক্যাশ এন্ট্রি', // check (native speaker)
    push_on_lbl: 'চালু', // check (native speaker)
    push_off_lbl: 'বন্ধ', // check (native speaker)
    tr_accept: 'গ্রহণ করুন', // check (native speaker)
    tr_acc_pending: 'ড্রাইভারের গ্রহণের অপেক্ষায়', // check (native speaker)
    tr_acc_ok: 'গ্রহণ করা হয়েছে', // check (native speaker)
    tr_acc_need: '{t}-এর পিকআপ গ্রহণ করুন', // check (native speaker)
    tr_drv_card: 'আপনার চালানো পিকআপ', // check (native speaker)
    slow_server: 'সার্ভার উত্তর দিতে দেরি করছে। সংরক্ষিত স্ক্রিন দেখানো হচ্ছে। একটু পরে আবার চেষ্টা করুন।', // check (native speaker)
    l3_title: 'আপনার কাজ তৈরি হচ্ছে', l3_in: 'লগইন হয়েছে', l3_jobs: 'কাজ', l3_scope: 'টাস্ক ও মালামাল', l3_bills: 'বিল', l3_offline: 'সিগন্যাল নেই – ফোনে সেভ করা তথ্য ব্যবহার হচ্ছে',
    db_saved_updating: '{t}-এ সেভ করা – নতুন হিসাব আনা হচ্ছে…', db_saved_old: '{t}-এ সেভ করা – আপডেট করা যায়নি। Refresh চাপুন।', // check (native speaker)
    tab_serial: '🔢 সিরিয়াল',
    // check (native speaker): Phase 3 transport
    tab_transport: '🚐 যাতায়াত',
    tr_card_title: 'আপনার যাতায়াত',
    tr_pickup_time: 'পিকআপের সময়',
    tr_driver: 'ড্রাইভার',
    tr_today: 'আজ',
    tr_tomorrow: 'আগামীকাল',
    tr_bring: 'সঙ্গে আনুন',
    tr_in_car: 'আমি গাড়িতে আছি',
    tr_in_car_at: 'গাড়িতে {t}',
    cl_banner: '{name} প্রজেক্ট বন্ধ করেছেন। {t} এর আগে Finish চাপুন',   // check (native speaker)
    cl_warn: '{names}: Finish চাপেননি। {h} ঘণ্টা সময় আছে।',   // check (native speaker)
    cl_need_title: 'Finish সময় দরকার',   // check (native speaker)
    cl_row: 'শুরু {s}। বন্ধ করেছেন {name} {t}',   // check (native speaker)
    cl_enter: 'Finish সময় দিন',   // check (native speaker)
    cl_date: 'তারিখ',   // check (native speaker)
    cl_time: 'Finish সময়',   // check (native speaker)
    pt_r_close_no_finish: 'বন্ধ হওয়ার ৫ ঘণ্টার মধ্যে Finish নেই',   // check (native speaker)
    pt_t_close_no_finish: 'কাজ শেষ হলে Finish চাপুন।',   // check (native speaker)
    tr_start: 'শুরু করুন',   // check (native speaker)
    tr_start_q: 'এখন শুরু করবেন? এই ট্রিপের সবাইকে জানানো হবে।',   // check (native speaker)
    tr_started: 'শুরু হয়েছে {t}',   // check (native speaker)
    tr_onway: 'গাড়ি আসছে',   // check (native speaker)
    tr_im_dropped: 'আমি নেমেছি',   // check (native speaker)
    tr_drop_title: 'নামানো',   // check (native speaker)
    tr_drop_need: 'নামিয়ে দিতে হবে: {name}, {site}',   // check (native speaker)
    tr_waiting: 'অপেক্ষায়',   // check (native speaker)
    tr_dropped: 'নেমেছে',   // check (native speaker)
    tr_dropped_at: 'নেমেছে {t}',   // check (native speaker)
    tr_status_OnWay: 'আসছে',   // check (native speaker)
    tr_fix_incar: 'গাড়িতে আছে চিহ্নিত করুন',   // check (native speaker)
    tr_fix_dropped: 'নেমেছে চিহ্নিত করুন',   // check (native speaker)
    tr_fix_nodrop: 'নামানো বাতিল করুন',   // check (native speaker)
    tr_fix_why: 'কেন? (কমপক্ষে ৫ অক্ষর)',   // check (native speaker)
    tr_picked: 'তোলা হয়েছে {t}',
    tr_in_min: '{n} মিনিটে পিকআপ',
    tr_in_hm: '{h} ঘণ্টা {n} মিনিটে পিকআপ',
    tr_now: 'এখন পিকআপের সময়',
    tr_late_n: 'ড্রাইভার {n} মিনিট দেরি করেছেন',
    tr_cancelled: 'পিকআপ বাতিল',
    tr_not_fault: 'পিকআপ দেরি – আপনার দোষ নয়',
    tr_hist: 'ড্রাইভারের ব্যাখ্যা করা দেরির পিকআপ',
    tr_selfok: 'নিজে অনুমোদিত',
    tr_r_traffic: 'ট্রাফিক',
    tr_r_car: 'গাড়ির সমস্যা',
    tr_r_waiting: 'কারও জন্য অপেক্ষা',
    tr_r_other: 'অন্যান্য',
    tr_drv_title: 'আমার পিকআপ',
    tr_none: 'কোনো পিকআপ নেই',
    tr_picked_up: 'তোলা হয়েছে',
    tr_req_change: 'পরিবর্তন চান',
    tr_new_time: 'নতুন সময়',
    tr_why: 'কেন?',
    tr_pending_change: 'অফিসের অপেক্ষায়: {t}',
    tr_late_q: 'আপনি {n} মিনিট দেরি করেছেন। কারণ বলুন',
    tr_late_sent: 'কারণ অফিসে পাঠানো হয়েছে',
    tr_add_photo: 'ছবি যোগ করুন (ইচ্ছা হলে)',
    tr_photo_added: 'ছবি যোগ হয়েছে',
    tr_place: 'জায়গা',
    tr_people: 'মানুষ',
    tr_car: 'গাড়ি',
    tr_adm_title: 'যাতায়াত',
    tr_new: 'নতুন পিকআপ',
    tr_edit: 'সম্পাদনা',
    tr_cancel_pick: 'পিকআপ বাতিল',
    tr_cancel_q: 'এই পিকআপ বাতিল করবেন?',
    tr_save: 'সংরক্ষণ',
    tr_saved: 'সংরক্ষিত',
    tr_date: 'দিন',
    tr_time: 'সময়',
    tr_place_l: 'পিকআপের জায়গা',
    tr_pl_store: 'AITEK স্টোর',
    tr_pl_accom: 'থাকার জায়গা',
    tr_pl_other: 'অন্য জায়গা',
    tr_project: 'প্রজেক্ট',
    tr_driver_l: 'ড্রাইভার',
    tr_people_l: 'কাকে তোলা হবে',
    tr_bring_l: 'আনার জিনিস (নোট)',
    tr_car_l: 'গাড়ি',
    tr_inbox: 'আপনার সিদ্ধান্তের অপেক্ষায়',
    tr_changes: 'সময় বদলের অনুরোধ',
    tr_lates: 'দেখার মতো দেরির কারণ',
    tr_approve: 'অনুমোদন',
    tr_reject: 'প্রত্যাখ্যান',
    tr_next7: 'পরের ৭ দিন',
    tr_status_Planned: 'পরিকল্পিত',
    tr_status_PickedUp: 'তোলা হয়েছে',
    tr_status_Dropped: 'নামানো হয়েছে',
    tr_status_Cancelled: 'বাতিল',
    tr_none_adm: 'এই দিনগুলোতে পিকআপ নেই',
    tr_late_min: '{n} মিনিট দেরি',
    tr_cal_title: 'ক্যালেন্ডার লিংক',
    tr_linked: 'যুক্ত',
    tr_not_linked: 'যুক্ত নয়',
    tr_test_invite: 'টেস্ট আমন্ত্রণ পাঠান',
    tr_test_sent: 'টেস্ট আমন্ত্রণ {a}-এ পাঠানো হয়েছে',
    tr_guests_off: 'ক্রুদের ক্যালেন্ডার আমন্ত্রণ বন্ধ (গো-লাইভে চালু হবে)',
    tr_guests_on: 'ক্রুদের ক্যালেন্ডার আমন্ত্রণ চালু',
    tr_cal_name: 'ক্যালেন্ডার: {n}',
    tr_reminder_note: 'টিপ: প্রত্যেকের ক্যালেন্ডার রিমাইন্ডার ৩০ মিনিট করুন।',
    tr_try_again: 'আবার চেষ্টা করুন',
    tr_loading: 'লোড হচ্ছে…',
    tr_back: 'পিছনে'
  }
};
