import type { Locale } from "./config";
import { type UiMessages, uiEl, uiEn } from "./ui";

export type Messages = {
  nav: {
    pricing: string;
    register: string;
    login: string;
    communities: string;
    signOut: string;
    billing: string;
    account: string;
    language: string;
  };
  cookie: {
    title: string;
    body: string;
    accept: string;
    decline: string;
    settings: string;
  };
  auth: {
    loginEyebrow: string;
    loginTitle: string;
    loginLead: string;
    loginLeadInvite: string;
    email: string;
    password: string;
    submit: string;
    submitting: string;
    newVoter: string;
    register: string;
    pendingNote: string;
    created: string;
    invalid: string;
    registerEyebrow: string;
    registerTitle: string;
    joinTitle: string;
    registerLead: string;
    joinLead: string;
    joining: string;
    fullName: string;
    yourName: string;
    createPassword: string;
    alreadyHave: string;
    logInInstead: string;
    createCommunity: string;
    joinCommunity: string;
    communityName: string;
    findCommunity: string;
    findCommunityHint: string;
    findCommunityNone: string;
    findCommunityError: string;
    searching: string;
    changeCommunity: string;
    submitRegister: string;
    registering: string;
    agree: string;
    terms: string;
    privacy: string;
    alreadyAccount: string;
    joinAfterLogin: string;
    googleContinue: string;
    googleOr: string;
    googleFailed: string;
    emailTypo: string;
    emailTypoFix: string;
    emailTypoKeep: string;
    emailTypoWhy: string;
    shellStation: string;
    shellGroup: string;
    shellDecided: string;
    shellPoint1: string;
    shellPoint2: string;
    shellPoint3: string;
    /** "Allow Claude?" (/oauth/consent). The lead must match what the MCP tools can read. */
    consentEyebrow: string;
    consentTitle: string;
    consentLead: string;
    consentWho: string;
    consentAllow: string;
    consentDeny: string;
    consentFailed: string;
    consentInvalidTitle: string;
    consentInvalid: string;
  };
  ballot: {
    official: string;
    demo: string;
    community: string;
    ends: string;
    closed: string;
    question: string;
    mark: string;
    optNow: string;
    optNowCap: string;
    optLater: string;
    optLaterCap: string;
    optNo: string;
    optNoCap: string;
    pick: string;
    cast: string;
    liveDemo: string;
    sealed: string;
    sealedBody: string;
    receipt: string;
    counted: string;
    tallyOpens: string;
    fastForward: string;
    result: string;
    yourVote: string;
    carried: string;
    tryAgain: string;
  };
  landing: {
    createCommunity: string;
    openCommunities: string;
    freeStart: string;
    sampleRecord: string;
    anonymity: string;
    security: string;
    claude: string;
    compare: string;
    howBody: string;
    pricingTitle: string;
    pricingAccent: string;
    pricingBody: string;
    popular: string;
    faq: [string, string][];
    product: string;
    buildings: string;
    clubs: string;
    teams: string;
    associations: string;
    terms: string;
    privacy: string;
    refunds: string;
  };
  my: {
    title: string;
    lead: string;
    leadEmpty: string;
    newCommunity: string;
    dismiss: string;
    emptyTitle: string;
    emptyBody: string;
    createTitle: string;
    createHint: string;
    joinTitle: string;
    joinHint: string;
    createNew: string;
    joinExisting: string;
    nameLabel: string;
    namePlaceholder: string;
    createHelp: string;
    cancel: string;
    create: string;
    creating: string;
    joinHelp: string;
    requestJoin: string;
    joining: string;
    adminGroup: string;
    adminHint: string;
    memberGroup: string;
    memberHint: string;
    pendingGroup: string;
    pendingHint: string;
    youRun: string;
    youVote: string;
    admin: string;
    member: string;
    pending: string;
    pendingBody: string;
    memberOne: string;
    memberMany: string;
    electionOne: string;
    electionMany: string;
    created: string;
    joinRequested: string;
    nameRequired: string;
    createFailed: string;
    joinFailed: string;
    selectRequired: string;
  };
  billing: {
    title: string;
    crumb: string;
    lead: string;
    portalUnavailable: string;
    invoices: string;
    noInvoices: string;
    noInvoicesBody: string;
    download: string;
    opening: string;
    tryAgain: string;
    currentPlan: string;
    customPricing: string;
    billedYearly: string;
    perMonth: string;
    paymentFailed: string;
    endsOn: string;
    keepUntil: string;
    renewsOn: string;
    activating: string;
    keepPlan: string;
    managePayment: string;
    planVoters: string;
    customVoters: string;
    membersCount: string;
    /** membersCount for exactly one member. */
    membersCountOne: string;
    passesReady: string;
    passLine: string;
    plans: string;
    currentBadge: string;
    pricedForYou: string;
    contactUs: string;
    scheduled: string;
    switchTo: string;
    upgradeTo: string;
    confirmTitle: string;
    confirmSubtitle: string;
    switchFree: string;
    switchFreeNoDate: string;
    switchPaid: string;
    upgradePaid: string;
    cancel: string;
    oneMoment: string;
    confirmSwitch: string;
    continuePayment: string;
    toastOnPlan: string;
    toastPaymentSoon: string;
    toastToFree: string;
    toastSwitched: string;
    toastBillingUnavailable: string;
    toastError: string;
    toastResume: string;
    contactSubject: string;
    contactBody: string;
    genericError: string;
    serverUnreachable: string;
    statusPaid: string;
    statusOpen: string;
    statusDraft: string;
    freeFeatures: string[];
    proFeatures: string[];
    businessFeatures: string[];
    customFeatures: string[];
  };
  ui: UiMessages;
};

const en: Messages = {
  nav: {
    pricing: "Pricing",
    register: "Register",
    login: "Login",
    communities: "Communities",
    signOut: "Sign out",
    billing: "Billing",
    account: "Account",
    language: "Language",
  },
  cookie: {
    title: "Cookies",
    body: "We use analytics cookies to see which pages are useful, and conversion cookies to measure sign-ups and purchases. Voting links are never tracked.",
    accept: "Accept",
    decline: "Decline",
    settings: "Cookie settings",
  },
  auth: {
    loginEyebrow: "Voter check-in",
    loginTitle: "Welcome back",
    loginLead: "Only approved voters can continue to the private community area.",
    loginLeadInvite:
      "Log in to request joining this community. An admin still has to approve you.",
    email: "Email",
    password: "Password",
    submit: "Log in",
    submitting: "Logging in…",
    newVoter: "New voter?",
    register: "Register",
    pendingNote:
      "Registration still pending? You'll see a “waiting for approval” screen until an admin lets you in.",
    created: "Account created.",
    invalid: "Invalid email or password",
    registerEyebrow: "Voter registration",
    registerTitle: "Register to vote",
    joinTitle: "Join the vote",
    registerLead:
      "Registration does not unlock voting immediately. An admin must approve your account first.",
    joinLead:
      "You're joining via an invite link. An admin must approve your account before you can vote.",
    joining: "Joining community",
    fullName: "Full name",
    yourName: "Your name",
    createPassword: "Create password",
    alreadyHave: "You already have an account.",
    logInInstead: "Log in instead",
    createCommunity: "Create Community",
    joinCommunity: "Join Community",
    communityName: "Community name",
    findCommunity: "Find your community",
    findCommunityHint: "Type at least 3 letters of its name.",
    findCommunityNone: "No community matches “{q}”. Check the exact name with whoever invited you.",
    findCommunityError: "Search isn't working right now. Try again in a moment.",
    searching: "Searching…",
    changeCommunity: "Change",
    submitRegister: "Submit registration",
    registering: "Registering…",
    agree: "By registering you agree to our",
    terms: "Terms",
    privacy: "Privacy Policy",
    alreadyAccount: "Already have an account?",
    joinAfterLogin: "and we'll send your join request.",
    googleContinue: "Continue with Google",
    googleOr: "or",
    googleFailed: "Google sign-in did not go through. Try again, or use your email.",
    emailTypo: "Did you mean {email}?",
    emailTypoFix: "Yes, fix it",
    emailTypoKeep: "No, my address is correct",
    emailTypoWhy: "We send the confirmation link to this address, so it has to be right.",
    shellStation: "Polling station",
    shellGroup: "Your group,",
    shellDecided: "decided",
    shellPoint1: "One member, one vote — enforced by the system",
    shellPoint2: "Ballots are secret; turnout is public",
    shellPoint3: "Every member is approved by an admin first",
    consentEyebrow: "Connect an app",
    consentTitle: "Allow {client} to use your account?",
    consentLead:
      "{client} will be able to see your name and email address, your communities, their votes and whether you have voted. When you ask, it can also cast your vote and create votes in communities you run. It can never look up how anyone voted.",
    consentWho: "Signed in as {email}. Afterwards you go back to {host}.",
    consentAllow: "Allow",
    consentDeny: "Deny",
    consentFailed: "That didn't work. Try again, or start again from the app.",
    consentInvalidTitle: "This link no longer works",
    consentInvalid:
      "The request has expired or was already used. Start again from the app that sent you here.",
  },
  ballot: {
    official: "Official ballot",
    demo: "Demo · Nº 0417",
    community: "Building A Residents",
    ends: "Ends Aug 22",
    closed: "Closed",
    question: "Should we install new cameras at the entrance?",
    mark: "Mark one option",
    optNow: "Yes, right away",
    optNowCap: "Funded from the reserve this month",
    optLater: "Yes, but next year",
    optLaterCap: "Put it in the next budget round",
    optNo: "No, not needed",
    optNoCap: "Keep things as they are",
    pick: "Pick an option to try it",
    cast: "Cast ballot",
    liveDemo: "Live demo — nothing is recorded · 12 approved voters",
    sealed: "Vote sealed",
    sealedBody:
      "Your ballot is in. Results stay sealed until the deadline — nobody, not even the admin, can see the tally while voting is live.",
    receipt: "Receipt",
    counted: "Counted",
    tallyOpens: "Tally opens",
    fastForward: "Fast-forward to the deadline",
    result: "Result · final",
    yourVote: "your vote",
    carried: "Carried",
    tryAgain: "Try again",
  },
  landing: {
    createCommunity: "Start your first vote",
    openCommunities: "Open your communities",
    freeStart: "Free to start, no card needed. Setup takes a few minutes.",
    sampleRecord: "See a sample election record",
    anonymity: "How the secret ballot works",
    security: "Security",
    claude: "Use it in Claude",
    compare: "Compare",
    howBody: "No spreadsheets. No paper ballots. No recount drama.",
    pricingTitle: "One plan for",
    pricingAccent: "everything you run",
    pricingBody: "Start free. Upgrade the account when your communities outgrow it.",
    popular: "Popular",
    faq: [
      [
        "Can members see who voted for what?",
        "No. Ballots are secret. The community can see turnout, never how any one person voted.",
      ],
      [
        "Can someone vote twice?",
        "No. Each approved member gets exactly one ballot per election, and once it's cast it can't be changed.",
      ],
      [
        "Do voters need an account?",
        "Yes. Members register and then an admin approves them before they can access community votes.",
      ],
      [
        "Can people outside the group see the election?",
        "No. Elections stay private to approved members of the community.",
      ],
      [
        "Do results stay hidden while voting is open?",
        "Yes. Live results remain sealed until the election closes.",
      ],
      [
        "Does it work on a phone?",
        "Yes. Members can vote from phone, tablet or desktop.",
      ],
      [
        "What do we keep when a vote closes?",
        "A record you can print or save as PDF: the question, the vote count for each option, turnout against the members who could vote, the voting dates, and who created and closed the vote. It never shows how anyone voted.",
      ],
      [
        "Does the result count as an official decision?",
        "Community Vote runs the vote and keeps the record. Whether an online vote counts as a formal decision depends on your bylaws and local law, and some rules require members to agree to electronic voting first. Check yours before a formal vote.",
      ],
    ],
    product: "Product",
    buildings: "Buildings and HOAs",
    clubs: "Clubs",
    teams: "Teams",
    associations: "Associations",
    terms: "Terms",
    privacy: "Privacy",
    refunds: "Refunds",
  },
  my: {
    title: "My communities",
    lead: "Tap a community to open it.",
    leadEmpty:
      "You're not in a community yet. Create one, or ask to join an existing group.",
    newCommunity: "New community",
    dismiss: "Dismiss",
    emptyTitle: "No communities yet",
    emptyBody:
      "A community is your building, club, or team. Admins run elections. Members vote.",
    createTitle: "Create a community",
    createHint: "You're the admin. Invite people after.",
    joinTitle: "Join a community",
    joinHint: "Request access. An admin approves you.",
    createNew: "Create new",
    joinExisting: "Join existing",
    nameLabel: "Community name",
    namePlaceholder: "e.g. Building B Residents",
    createHelp: "You'll be the admin. You can invite people after it's created.",
    cancel: "Cancel",
    create: "Create",
    creating: "Creating…",
    joinHelp:
      "You'll appear as pending until an admin of that community approves you.",
    requestJoin: "Request to join",
    joining: "Joining…",
    adminGroup: "Admin",
    adminHint: "You can create elections and approve members.",
    memberGroup: "Member",
    memberHint: "Open a community to vote and see results.",
    pendingGroup: "Waiting for approval",
    pendingHint:
      "You asked to join these communities. You'll get in after an admin approves you.",
    youRun: "You run this community",
    youVote: "You vote here",
    admin: "Admin",
    member: "Member",
    pending: "Pending",
    pendingBody: "An admin still has to approve you.",
    memberOne: "member",
    memberMany: "members",
    electionOne: "election",
    electionMany: "elections",
    created: "Community created successfully",
    joinRequested: "Join request submitted. An admin must approve you.",
    nameRequired: "Community name is required",
    createFailed: "Failed to create community",
    joinFailed: "Failed to join community",
    selectRequired: "Please select a community",
  },
  billing: {
    title: "Billing",
    crumb: "Billing",
    lead: "One plan for your account. It covers every community you run.",
    portalUnavailable:
      "We couldn't open the billing portal right now. Please try again in a moment.",
    invoices: "Invoices",
    noInvoices: "No invoices yet",
    noInvoicesBody:
      "Invoices appear here after a paid plan is billed to your account.",
    download: "Download",
    opening: "Opening…",
    tryAgain: "Try again",
    currentPlan: "Current plan",
    customPricing: "Custom pricing",
    billedYearly: "billed yearly",
    perMonth: "per month",
    paymentFailed:
      "Your last payment failed. Please update your payment method.",
    endsOn: "Ends on {date}. You keep {plan} until then.",
    keepUntil: "the end of the billing period",
    renewsOn: "Renews on {date}",
    activating: "Payment received. Activating your plan…",
    keepPlan: "Keep my plan",
    managePayment: "Manage payment method",
    planVoters: "Votes with up to {voters} voters",
    customVoters: "Votes of any size, set up with us",
    membersCount: "{used} members in your communities, no limit",
    membersCountOne: "{used} member in your communities, no limit",
    passesReady: "Paid once, ready for your next vote: {list}",
    passLine: "up to {voters} voters",
    plans: "Plans",
    currentBadge: "Current plan",
    pricedForYou: "priced for you",
    contactUs: "Contact us",
    scheduled: "Scheduled",
    switchTo: "Switch to {name}",
    upgradeTo: "Upgrade to {name}",
    confirmTitle: "Confirm plan change",
    confirmSubtitle: "Your account",
    switchFree:
      "Switch to Free? Your {plan} plan stays active until {date}, then the Free limits apply to every community you run.",
    switchFreeNoDate:
      "Switch to Free? Your {plan} plan stays active until the end of the billing period, then the Free limits apply to every community you run.",
    switchPaid:
      "Switch to {name} (${price}/month)? The change applies right away and the price difference is charged or credited pro rata.",
    upgradePaid:
      "Upgrade to {name} (${price}/month)? You'll enter your payment details securely in the next step. The new limits apply to every community you run.",
    cancel: "Cancel",
    oneMoment: "One moment…",
    confirmSwitch: "Confirm switch",
    continuePayment: "Continue to payment",
    toastOnPlan: "You're on the {plan} plan. Thank you!",
    toastPaymentSoon: "Payment received. Your plan will update in a moment.",
    toastToFree:
      "Your plan will switch to Free at the end of the billing period.",
    toastSwitched: "Switched to the {name} plan.",
    toastBillingUnavailable: "Billing is not available yet.",
    toastError: "Something went wrong. Please try again.",
    toastResume: "Your plan will continue as normal.",
    contactSubject: "Custom plan — votes over 250 voters",
    contactBody:
      "Hi, our votes have more than 250 voters and we need a custom plan.",
    genericError: "Something went wrong. Please try again.",
    serverUnreachable: "Can't reach the server. Please try again.",
    statusPaid: "Paid",
    statusOpen: "Open",
    statusDraft: "Draft",
    freeFeatures: [
      "Unlimited members",
      "Votes with up to 15 voters",
      "1 active election at a time",
      "Email invites",
      "Basic results",
      "Election record to print or save as PDF",
    ],
    proFeatures: [
      "Everything in Free",
      "Votes with up to 50 voters",
      "Unlimited elections",
    ],
    businessFeatures: [
      "Everything in Pro",
      "Votes with up to 250 voters",
      "Unlimited elections",
      "Priority support",
    ],
    customFeatures: [
      "Votes with more than 250 voters",
      "Unlimited elections",
      "Dedicated support",
      "Limits and extras set with us",
    ],
  },
  ui: uiEn,
};

const el: Messages = {
  nav: {
    pricing: "Τιμές",
    register: "Εγγραφή",
    login: "Σύνδεση",
    communities: "Κοινότητες",
    signOut: "Έξοδος",
    billing: "Χρέωση",
    account: "Λογαριασμός",
    language: "Γλώσσα",
  },
  cookie: {
    title: "Cookies",
    body: "Χρησιμοποιούμε cookies ανάλυσης για να δούμε ποιες σελίδες βοηθούν, και cookies μετατροπών για εγγραφές και αγορές. Οι σύνδεσμοι ψηφοφορίας δεν καταγράφονται ποτέ.",
    accept: "Αποδοχή",
    decline: "Απόρριψη",
    settings: "Ρυθμίσεις cookies",
  },
  auth: {
    loginEyebrow: "Είσοδος ψηφοφόρου",
    loginTitle: "Καλώς ήρθατε ξανά",
    loginLead:
      "Μόνο εγκεκριμένοι ψηφοφόροι συνεχίζουν στον ιδιωτικό χώρο της κοινότητας.",
    loginLeadInvite:
      "Συνδεθείτε για να ζητήσετε συμμετοχή σε αυτή την κοινότητα. Ένας διαχειριστής πρέπει ακόμα να σας εγκρίνει.",
    email: "Email",
    password: "Κωδικός",
    submit: "Σύνδεση",
    submitting: "Σύνδεση…",
    newVoter: "Νέος ψηφοφόρος;",
    register: "Εγγραφή",
    pendingNote:
      "Η εγγραφή εκκρεμεί; Θα βλέπετε οθόνη αναμονής μέχρι να σας εγκρίνει ένας διαχειριστής.",
    created: "Ο λογαριασμός δημιουργήθηκε.",
    invalid: "Λάθος email ή κωδικός",
    registerEyebrow: "Εγγραφή ψηφοφόρου",
    registerTitle: "Εγγραφή για ψήφο",
    joinTitle: "Μπείτε στην ψηφοφορία",
    registerLead:
      "Η εγγραφή δεν ξεκλειδώνει αμέσως την ψήφο. Πρώτα πρέπει να σας εγκρίνει ένας διαχειριστής.",
    joinLead:
      "Μπαίνετε με σύνδεσμο πρόσκλησης. Ένας διαχειριστής πρέπει να εγκρίνει τον λογαριασμό πριν ψηφίσετε.",
    joining: "Είσοδος στην κοινότητα",
    fullName: "Ονοματεπώνυμο",
    yourName: "Το όνομά σας",
    createPassword: "Δημιουργία κωδικού",
    alreadyHave: "Έχετε ήδη λογαριασμό.",
    logInInstead: "Συνδεθείτε",
    createCommunity: "Νέα κοινότητα",
    joinCommunity: "Ένταξη σε κοινότητα",
    communityName: "Όνομα κοινότητας",
    findCommunity: "Βρείτε την κοινότητά σας",
    findCommunityHint: "Γράψτε τουλάχιστον 3 γράμματα του ονόματος.",
    findCommunityNone: "Καμία κοινότητα δεν ταιριάζει με «{q}». Ελέγξτε το ακριβές όνομα με όποιον σας προσκάλεσε.",
    findCommunityError: "Η αναζήτηση δεν λειτουργεί αυτή τη στιγμή. Δοκιμάστε ξανά σε λίγο.",
    searching: "Αναζήτηση…",
    changeCommunity: "Αλλαγή",
    submitRegister: "Υποβολή εγγραφής",
    registering: "Εγγραφή…",
    agree: "Με την εγγραφή αποδέχεστε τους",
    terms: "Όρους",
    privacy: "Πολιτική απορρήτου",
    alreadyAccount: "Έχετε ήδη λογαριασμό;",
    joinAfterLogin: "και θα στείλουμε το αίτημα συμμετοχής.",
    googleContinue: "Συνέχεια με Google",
    googleOr: "ή",
    googleFailed: "Η σύνδεση με Google δεν ολοκληρώθηκε. Δοκιμάστε ξανά ή χρησιμοποιήστε το email σας.",
    emailTypo: "Μήπως εννοείτε {email};",
    emailTypoFix: "Ναι, διόρθωση",
    emailTypoKeep: "Όχι, η διεύθυνση είναι σωστή",
    emailTypoWhy: "Στέλνουμε τον σύνδεσμο επιβεβαίωσης σε αυτή τη διεύθυνση, γι' αυτό πρέπει να είναι σωστή.",
    shellStation: "Εκλογικό τμήμα",
    shellGroup: "Η ομάδα σας,",
    shellDecided: "αποφάσισε",
    shellPoint1: "Ένα μέλος, μία ψήφος — από το σύστημα",
    shellPoint2: "Μυστικά ψηφοδέλτια· η συμμετοχή είναι δημόσια",
    shellPoint3: "Κάθε μέλος εγκρίνεται πρώτα από διαχειριστή",
    consentEyebrow: "Σύνδεση εφαρμογής",
    consentTitle: "Να επιτραπεί στο {client} να χρησιμοποιεί τον λογαριασμό σας;",
    consentLead:
      "Το {client} θα βλέπει το όνομα και το email σας, τις κοινότητές σας, τις ψηφοφορίες τους και αν έχετε ψηφίσει. Όταν του το ζητήσετε, μπορεί επίσης να ψηφίσει για εσάς και να δημιουργήσει ψηφοφορίες στις κοινότητες που διαχειρίζεστε. Δεν μπορεί ποτέ να αναζητήσει τι ψήφισε κάποιος.",
    consentWho: "Έχετε συνδεθεί ως {email}. Μετά επιστρέφετε στο {host}.",
    consentAllow: "Αποδοχή",
    consentDeny: "Απόρριψη",
    consentFailed:
      "Κάτι πήγε στραβά. Δοκιμάστε ξανά ή ξεκινήστε πάλι από την εφαρμογή.",
    consentInvalidTitle: "Αυτός ο σύνδεσμος δεν ισχύει πια",
    consentInvalid:
      "Το αίτημα έληξε ή έχει ήδη χρησιμοποιηθεί. Ξεκινήστε ξανά από την εφαρμογή που σας έστειλε εδώ.",
  },
  ballot: {
    official: "Επίσημο ψηφοδέλτιο",
    demo: "Δοκιμή · Nº 0417",
    community: "Κάτοικοι Κτιρίου Α",
    ends: "Λήγει 22 Αυγ",
    closed: "Έκλεισε",
    question: "Να τοποθετήσουμε νέες κάμερες στην είσοδο;",
    mark: "Επιλέξτε μία απάντηση",
    optNow: "Ναι, αμέσως",
    optNowCap: "Από το αποθεματικό αυτόν τον μήνα",
    optLater: "Ναι, αλλά του χρόνου",
    optLaterCap: "Στον επόμενο προϋπολογισμό",
    optNo: "Όχι, δεν χρειάζεται",
    optNoCap: "Ας μείνουν όπως είναι",
    pick: "Επιλέξτε για να δοκιμάσετε",
    cast: "Καταχώρηση ψήφου",
    liveDemo: "Ζωντανή δοκιμή — τίποτα δεν καταγράφεται · 12 εγκεκριμένοι",
    sealed: "Η ψήφος σφραγίστηκε",
    sealedBody:
      "Το ψηφοδέλτιό σας καταχωρήθηκε. Τα αποτελέσματα μένουν κλειστά μέχρι τη λήξη — ούτε ο διαχειριστής βλέπει την καταμέτρηση όσο η ψηφοφορία είναι ανοιχτή.",
    receipt: "Απόδειξη",
    counted: "Καταμετρήθηκε",
    tallyOpens: "Άνοιγμα αποτελεσμάτων",
    fastForward: "Μετάβαση στη λήξη",
    result: "Αποτέλεσμα · τελικό",
    yourVote: "η ψήφος σας",
    carried: "Εγκρίθηκε",
    tryAgain: "Ξανά",
  },
  landing: {
    createCommunity: "Ξεκινήστε την πρώτη ψηφοφορία",
    openCommunities: "Οι κοινότητές σας",
    freeStart: "Δωρεάν για να ξεκινήσετε, χωρίς κάρτα. Η ρύθμιση παίρνει λίγα λεπτά.",
    sampleRecord: "Δείτε ένα δείγμα πρακτικού ψηφοφορίας",
    anonymity: "Πώς δουλεύει η μυστική ψηφοφορία",
    security: "Ασφάλεια",
    claude: "Χρήση στο Claude",
    compare: "Σύγκριση",
    howBody: "Χωρίς λογιστικά φύλλα. Χωρίς χαρτί. Χωρίς δράμα καταμέτρησης.",
    pricingTitle: "Ένα πλάνο για",
    pricingAccent: "ό,τι τρέχετε",
    pricingBody:
      "Ξεκινήστε δωρεάν. Αναβαθμίστε τον λογαριασμό όταν οι κοινότητες μεγαλώσουν.",
    popular: "Δημοφιλές",
    faq: [
      [
        "Βλέπουν τα μέλη ποιος ψήφισε τι;",
        "Όχι. Τα ψηφοδέλτια είναι μυστικά. Η κοινότητα βλέπει τη συμμετοχή, ποτέ πώς ψήφισε ο καθένας.",
      ],
      [
        "Μπορεί κάποιος να ψηφίσει δύο φορές;",
        "Όχι. Κάθε εγκεκριμένο μέλος έχει ένα ψηφοδέλτιο ανά ψηφοφορία, και αφού καταχωρηθεί δεν αλλάζει.",
      ],
      [
        "Χρειάζονται λογαριασμό οι ψηφοφόροι;",
        "Ναι. Τα μέλη εγγράφονται και μετά τα εγκρίνει διαχειριστής πριν δουν τις ψηφοφορίες.",
      ],
      [
        "Βλέπουν οι εκτός ομάδας την ψηφοφορία;",
        "Όχι. Οι ψηφοφορίες μένουν ιδιωτικές για τα εγκεκριμένα μέλη της κοινότητας.",
      ],
      [
        "Μένουν κρυφά τα αποτελέσματα όσο η ψηφοφορία είναι ανοιχτή;",
        "Ναι. Τα ζωντανά αποτελέσματα μένουν σφραγισμένα μέχρι να κλείσει η ψηφοφορία.",
      ],
      [
        "Δουλεύει στο κινητό;",
        "Ναι. Τα μέλη ψηφίζουν από κινητό, τάμπλετ ή υπολογιστή.",
      ],
      [
        "Τι κρατάμε όταν κλείνει μια ψηφοφορία;",
        "Ένα πρακτικό για εκτύπωση ή PDF: την ερώτηση, τις ψήφους κάθε επιλογής, τη συμμετοχή σε σχέση με τα μέλη που είχαν δικαίωμα ψήφου, τις ημερομηνίες και ποιος δημιούργησε και έκλεισε την ψηφοφορία. Δεν δείχνει ποτέ πώς ψήφισε κάποιος.",
      ],
      [
        "Μετρά το αποτέλεσμα ως επίσημη απόφαση;",
        "Το Community Vote διεξάγει την ψηφοφορία και κρατά το πρακτικό. Αν μια ηλεκτρονική ψηφοφορία μετρά ως επίσημη απόφαση εξαρτάται από τον κανονισμό σας και την ισχύουσα νομοθεσία, και ορισμένοι κανόνες απαιτούν πρώτα τη συναίνεση των μελών για ηλεκτρονική ψηφοφορία. Ελέγξτε τους πριν από μια επίσημη ψηφοφορία.",
      ],
    ],
    product: "Προϊόν",
    buildings: "Κτίρια",
    clubs: "Σύλλογοι",
    teams: "Ομάδες",
    associations: "Σωματεία",
    terms: "Όροι",
    privacy: "Απόρρητο",
    refunds: "Επιστροφές",
  },
  my: {
    title: "Οι κοινότητές μου",
    lead: "Πατήστε μια κοινότητα για να την ανοίξετε.",
    leadEmpty:
      "Δεν είστε ακόμα σε κοινότητα. Φτιάξτε μία, ή ζητήστε ένταξη σε υπάρχουσα ομάδα.",
    newCommunity: "Νέα κοινότητα",
    dismiss: "Κλείσιμο",
    emptyTitle: "Καμία κοινότητα ακόμα",
    emptyBody:
      "Κοινότητα είναι το κτίριο, ο σύλλογος ή η ομάδα σας. Οι διαχειριστές τρέχουν ψηφοφορίες. Τα μέλη ψηφίζουν.",
    createTitle: "Δημιουργία κοινότητας",
    createHint: "Είστε διαχειριστής. Καλέστε κόσμο μετά.",
    joinTitle: "Ένταξη σε κοινότητα",
    joinHint: "Ζητήστε πρόσβαση. Ένας διαχειριστής σας εγκρίνει.",
    createNew: "Νέα",
    joinExisting: "Υπάρχουσα",
    nameLabel: "Όνομα κοινότητας",
    namePlaceholder: "π.χ. Κάτοικοι Κτιρίου Β",
    createHelp:
      "Θα είστε διαχειριστής. Μπορείτε να καλέσετε κόσμο μετά τη δημιουργία.",
    cancel: "Ακύρωση",
    create: "Δημιουργία",
    creating: "Δημιουργία…",
    joinHelp:
      "Θα είστε σε αναμονή μέχρι να σας εγκρίνει ένας διαχειριστής αυτής της κοινότητας.",
    requestJoin: "Αίτημα ένταξης",
    joining: "Αποστολή…",
    adminGroup: "Διαχειριστής",
    adminHint: "Μπορείτε να δημιουργείτε ψηφοφορίες και να εγκρίνετε μέλη.",
    memberGroup: "Μέλος",
    memberHint: "Ανοίξτε μια κοινότητα για να ψηφίσετε και να δείτε αποτελέσματα.",
    pendingGroup: "Αναμονή έγκρισης",
    pendingHint:
      "Ζητήσατε ένταξη σε αυτές τις κοινότητες. Θα μπείτε όταν σας εγκρίνει ένας διαχειριστής.",
    youRun: "Εσείς διαχειρίζεστε αυτή την κοινότητα",
    youVote: "Ψηφίζετε εδώ",
    admin: "Διαχειριστής",
    member: "Μέλος",
    pending: "Εκκρεμεί",
    pendingBody: "Ένας διαχειριστής πρέπει ακόμα να σας εγκρίνει.",
    memberOne: "μέλος",
    memberMany: "μέλη",
    electionOne: "ψηφοφορία",
    electionMany: "ψηφοφορίες",
    created: "Η κοινότητα δημιουργήθηκε.",
    joinRequested: "Το αίτημα στάλθηκε. Ένας διαχειριστής πρέπει να σας εγκρίνει.",
    nameRequired: "Το όνομα κοινότητας είναι υποχρεωτικό",
    createFailed: "Η δημιουργία κοινότητας απέτυχε",
    joinFailed: "Η ένταξη απέτυχε",
    selectRequired: "Επιλέξτε κοινότητα",
  },
  billing: {
    title: "Χρέωση",
    crumb: "Χρέωση",
    lead: "Ένα πλάνο για τον λογαριασμό σας. Καλύπτει όλες τις κοινότητες που τρέχετε.",
    portalUnavailable:
      "Δεν μπορέσαμε να ανοίξουμε την πύλη χρέωσης αυτή τη στιγμή. Δοκιμάστε ξανά σε λίγο.",
    invoices: "Τιμολόγια",
    noInvoices: "Δεν υπάρχουν τιμολόγια ακόμα",
    noInvoicesBody:
      "Τα τιμολόγια εμφανίζονται εδώ αφού χρεωθεί ένα επί πληρωμή πλάνο.",
    download: "Λήψη",
    opening: "Άνοιγμα…",
    tryAgain: "Δοκιμάστε ξανά",
    currentPlan: "Τρέχον πλάνο",
    customPricing: "Προσαρμοσμένη τιμή",
    billedYearly: "ετήσια χρέωση",
    perMonth: "/μήνα",
    paymentFailed:
      "Η τελευταία πληρωμή απέτυχε. Ενημερώστε τον τρόπο πληρωμής.",
    endsOn: "Λήγει στις {date}. Κρατάτε το {plan} μέχρι τότε.",
    keepUntil: "το τέλος της περιόδου χρέωσης",
    renewsOn: "Ανανεώνεται στις {date}",
    activating: "Η πληρωμή έγινε. Ενεργοποίηση πλάνου…",
    keepPlan: "Κρατήστε το πλάνο",
    managePayment: "Διαχείριση πληρωμής",
    planVoters: "Ψηφοφορίες έως {voters} ψηφοφόρων",
    customVoters: "Ψηφοφορίες κάθε μεγέθους, κατόπιν συνεννόησης",
    membersCount: "{used} μέλη στις κοινότητές σας, χωρίς όριο",
    membersCountOne: "{used} μέλος στις κοινότητές σας, χωρίς όριο",
    passesReady: "Πληρωμένες, έτοιμες για την επόμενη ψηφοφορία: {list}",
    passLine: "έως {voters} ψηφοφόροι",
    plans: "Πλάνα",
    currentBadge: "Τρέχον πλάνο",
    pricedForYou: "τιμή για εσάς",
    contactUs: "Επικοινωνία",
    scheduled: "Προγραμματισμένο",
    switchTo: "Μετάβαση σε {name}",
    upgradeTo: "Αναβάθμιση σε {name}",
    confirmTitle: "Επιβεβαίωση αλλαγής πλάνου",
    confirmSubtitle: "Ο λογαριασμός σας",
    switchFree:
      "Μετάβαση στο Free; Το πλάνο {plan} μένει ενεργό μέχρι {date}, μετά ισχύουν τα όρια Free σε όλες τις κοινότητες.",
    switchFreeNoDate:
      "Μετάβαση στο Free; Το πλάνο {plan} μένει ενεργό μέχρι το τέλος της περιόδου χρέωσης, μετά ισχύουν τα όρια Free σε όλες τις κοινότητες.",
    switchPaid:
      "Μετάβαση στο {name} (${price}/μήνα); Η αλλαγή ισχύει αμέσως και η διαφορά χρεώνεται ή πιστώνεται αναλογικά.",
    upgradePaid:
      "Αναβάθμιση στο {name} (${price}/μήνα); Τα στοιχεία πληρωμής τα βάζετε με ασφάλεια στο επόμενο βήμα. Τα νέα όρια ισχύουν σε όλες τις κοινότητες.",
    cancel: "Ακύρωση",
    oneMoment: "Μια στιγμή…",
    confirmSwitch: "Επιβεβαίωση",
    continuePayment: "Συνέχεια στην πληρωμή",
    toastOnPlan: "Είστε στο πλάνο {plan}. Ευχαριστούμε!",
    toastPaymentSoon: "Η πληρωμή έγινε. Το πλάνο θα ενημερωθεί σε λίγο.",
    toastToFree:
      "Το πλάνο θα γίνει Free στο τέλος της περιόδου χρέωσης.",
    toastSwitched: "Μετάβαση στο πλάνο {name}.",
    toastBillingUnavailable: "Η χρέωση δεν είναι ακόμα διαθέσιμη.",
    toastError: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.",
    toastResume: "Το πλάνο σας συνεχίζεται κανονικά.",
    contactSubject: "Προσαρμοσμένο πλάνο — ψηφοφορίες πάνω από 250 ψηφοφόρων",
    contactBody:
      "Γεια σας, οι ψηφοφορίες μας έχουν πάνω από 250 ψηφοφόρους και χρειαζόμαστε προσαρμοσμένο πλάνο.",
    genericError: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.",
    serverUnreachable: "Δεν φτάνουμε τον διακομιστή. Δοκιμάστε ξανά.",
    statusPaid: "Πληρώθηκε",
    statusOpen: "Ανοιχτό",
    statusDraft: "Πρόχειρο",
    freeFeatures: [
      "Απεριόριστα μέλη",
      "Ψηφοφορίες έως 15 ψηφοφόρων",
      "1 ενεργή ψηφοφορία κάθε φορά",
      "Προσκλήσεις με email",
      "Βασικά αποτελέσματα",
      "Πρακτικό ψηφοφορίας για εκτύπωση ή PDF",
    ],
    proFeatures: [
      "Όλα όσα έχει το Free",
      "Ψηφοφορίες έως 50 ψηφοφόρων",
      "Απεριόριστες ψηφοφορίες",
    ],
    businessFeatures: [
      "Όλα όσα έχει το Pro",
      "Ψηφοφορίες έως 250 ψηφοφόρων",
      "Απεριόριστες ψηφοφορίες",
      "Προτεραιότητα στην υποστήριξη",
    ],
    customFeatures: [
      "Ψηφοφορίες πάνω από 250 ψηφοφόρων",
      "Απεριόριστες ψηφοφορίες",
      "Αποκλειστική υποστήριξη",
      "Όρια και επιπλέον με εμάς",
    ],
  },
  ui: uiEl,
};

export const dictionaries: Record<Locale, Messages> = { en, el };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? en;
}
