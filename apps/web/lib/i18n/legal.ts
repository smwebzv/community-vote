import type { Locale } from "./config";

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  lead?: string;
  list?: string[];
  after?: string[];
};

export type LegalDoc = {
  metaTitle: string;
  metaDesc: string;
  title: string;
  intro: string;
  sections: LegalSection[];
};

export const privacyEn: LegalDoc = {
  metaTitle: "Privacy Policy",
  metaDesc:
    "What Community Vote collects, why, who it is shared with, and how to ask us to delete it.",
  title: "Privacy Policy",
  intro:
    "Community Vote runs private votes for buildings, clubs and teams. This page explains what we collect, why, and the choices you have. We keep it short and we only collect what the service needs.",
  sections: [
    {
      title: "What we collect",
      list: [
        "**Account:** your name, email address and password. The password is handled by our authentication provider and is stored hashed; we never see it. If you continue with Google, we get your name and email address from Google and there is no password.",
        "**Communities:** the communities you create or join, your role (admin or member) and whether an admin approved you.",
        "**Votes:** that you voted in an election and when. Your chosen option is stored so your vote can be counted once, but the app never shows it to anyone: not to other members, not to community admins, and not in any export.",
        "**Billing (admins who pay):** for a subscription, the plan, billing interval and subscription status; for a single vote paid once, the Paddle payment reference, how many voters it covers and which vote it was used for. Payments are handled by Paddle; we never receive or store your card details.",
        "**Emails we send:** confirmation, invitations, voting links, and notices about approvals. We keep what is needed to send and troubleshoot them.",
        "**Messages to support:** what you write in the Help box and the email address you leave there. They are emailed to us so we can look into it and reply.",
      ],
    },
    {
      title: "Why we use it",
      list: [
        "To run the service: sign you in, approve members, open and close elections, count votes.",
        "To email you things you asked for or need, such as a voting link or a membership decision.",
        "To take payment, manage subscriptions and apply the single votes you paid for.",
        "To keep the service secure and prevent abuse (for example one vote per member).",
        "To understand which pages are useful, only if you accept analytics cookies.",
      ],
      after: ["We do not sell your data and we do not show ads."],
    },
    {
      title: "Who sees what",
      paragraphs: [
        "Members of a community can see its name and elections. Community admins can see who is a member, who is waiting for approval, and whether each member has voted. Nobody can see how an individual member voted.",
      ],
    },
    {
      title: "Who we share data with",
      lead: "Only with providers that help us run the service:",
      list: [
        "Supabase: database and authentication.",
        "Our hosting provider: the servers the app runs on.",
        "Resend: delivering emails.",
        "Paddle: payments, invoicing and tax, acting as merchant of record.",
        "Google Analytics and Google Ads conversion tracking: only if you accept analytics cookies.",
        "Anthropic (Claude): only if you set up a vote by chatting with AI or connect Claude yourself; see below.",
      ],
      after: [
        "We may also disclose data when the law requires it. Some providers process data outside your country; where that happens we rely on their standard contractual safeguards.",
      ],
    },
    {
      title: "Setting up a vote with AI (optional)",
      lead: "Admins can create a vote by chatting with CommunityVoteAI, our AI helper. It runs on Claude, made by Anthropic. Nothing is sent until you send a message, and you can always use the form instead.",
      list: [
        "**What is sent:** only that conversation: what you write or tap, and the ballot written so far. Not your name or email address, and nothing about your community, its members or its votes. Please leave other people's private details out of it.",
        "**What happens to it:** Anthropic processes it to write the answer. We don't store the conversation; we only record that you sent a message to AI and when, to keep a daily limit. Nothing is created until you press the button that creates the vote.",
      ],
    },
    {
      title: "Claude connector (optional)",
      lead: "You can connect Community Vote to Claude, Anthropic's AI assistant. The connector shares nothing with Anthropic unless you connect Claude yourself and click Allow.",
      list: [
        "**What Claude can see:** your name and email address, the communities you are an approved member of and whether you are an admin there, their votes (titles, options and dates) and whether you have voted. It can never look up how anyone voted.",
        "**What Claude can do when you ask:** cast your vote in an open vote, and create a vote in a community you run. A vote created this way starts in the future, so you can still check and change it on the site.",
        "**Your choice in the chat:** if you vote through Claude, the option you pick is part of your conversation with Claude and is handled under Anthropic's privacy policy. On our side it is stored like any other vote, with no link to you.",
        "**Disconnecting:** you can remove the connector in Claude's settings at any time. Claude then no longer has access.",
      ],
    },
    {
      title: "Cookies and storage",
      list: [
        "**Strictly necessary:** sign-in cookies that keep you logged in. The service cannot work without them.",
        "**Your choice:** we remember whether you accepted or declined analytics in your browser's local storage.",
        '**Analytics (optional):** if you accept, Google Analytics and Google Ads set cookies to report page visits (with a shortened IP) and to measure purchases. Personal voting links are never tracked. You can change your mind any time with "Cookie settings" in the footer.',
      ],
    },
    {
      title: "How long we keep it",
      paragraphs: [
        "We keep your account while it exists. If you ask us to delete it, we remove your personal data, except what we must keep by law (for example invoices) or what is needed to keep a community's past results intact, which we detach from your identity where possible.",
        "A single vote you paid for once stays recorded after your account is deleted, without your name: only the payment reference and the vote it covered, so that vote stays paid for the other members and the payment can still be matched to its invoice.",
      ],
    },
    {
      title: "Your rights",
      paragraphs: [
        "You can ask to see, correct, export or delete your data, and to object to or limit how we use it. If you are in the EU/EEA or UK you also have the right to complain to your data protection authority. Email us and we will answer within 30 days.",
      ],
    },
    {
      title: "Children",
      paragraphs: [
        "Community Vote is not meant for people under 16, and we do not knowingly collect their data.",
      ],
    },
    {
      title: "Changes",
      paragraphs: [
        "If we change this policy in a way that matters, we will update the date above and, where it affects you, tell you by email.",
      ],
    },
  ],
};

export const privacyEl: LegalDoc = {
  metaTitle: "Πολιτική απορρήτου",
  metaDesc:
    "Τι συλλέγει το Community Vote, γιατί, με ποιον το μοιράζεται, και πώς ζητάτε διαγραφή.",
  title: "Πολιτική απορρήτου",
  intro:
    "Το Community Vote τρέχει ιδιωτικές ψηφοφορίες για κτίρια, συλλόγους και ομάδες. Αυτή η σελίδα εξηγεί τι συλλέγουμε, γιατί, και τις επιλογές σας. Είναι σύντομη και συλλέγουμε μόνο ό,τι χρειάζεται η υπηρεσία.",
  sections: [
    {
      title: "Τι συλλέγουμε",
      list: [
        "**Λογαριασμός:** το όνομα, το email και τον κωδικό σας. Ο κωδικός περνά από τον πάροχο ταυτοποίησης και αποθηκεύεται hashed· δεν τον βλέπουμε ποτέ. Αν συνεχίσετε με Google, παίρνουμε το όνομα και το email σας από την Google και δεν υπάρχει κωδικός.",
        "**Κοινότητες:** τις κοινότητες που δημιουργείτε ή στις οποίες εντάσσεστε, τον ρόλο σας (διαχειριστής ή μέλος) και αν σας ενέκρινε διαχειριστής.",
        "**Ψήφοι:** ότι ψηφίσατε σε μια ψηφοφορία και πότε. Η επιλογή σας αποθηκεύεται ώστε η ψήφος να μετρήσει μία φορά, αλλά η εφαρμογή δεν την δείχνει σε κανέναν: ούτε σε άλλα μέλη, ούτε σε διαχειριστές, ούτε σε εξαγωγή.",
        "**Χρέωση (διαχειριστές που πληρώνουν):** για συνδρομή, το πλάνο, η περίοδος χρέωσης και η κατάσταση συνδρομής· για μεμονωμένη ψηφοφορία που πληρώθηκε μία φορά, ο κωδικός πληρωμής του Paddle, πόσους ψηφοφόρους καλύπτει και για ποια ψηφοφορία χρησιμοποιήθηκε. Οι πληρωμές γίνονται μέσω Paddle· δεν λαμβάνουμε ούτε αποθηκεύουμε στοιχεία κάρτας.",
        "**Email που στέλνουμε:** επιβεβαίωση, προσκλήσεις, σύνδεσμοι ψηφοφορίας και ειδοποιήσεις έγκρισης. Κρατάμε ό,τι χρειάζεται για αποστολή και επίλυση προβλημάτων.",
        "**Μηνύματα προς την υποστήριξη:** ό,τι γράφετε στο πλαίσιο «Βοήθεια» και το email που αφήνετε εκεί. Μας έρχονται με email, για να δούμε το πρόβλημα και να σας απαντήσουμε.",
      ],
    },
    {
      title: "Γιατί το χρησιμοποιούμε",
      list: [
        "Για να τρέχει η υπηρεσία: σύνδεση, έγκριση μελών, άνοιγμα και κλείσιμο ψηφοφοριών, καταμέτρηση.",
        "Για να σας στείλουμε ό,τι ζητήσατε ή χρειάζεστε, όπως σύνδεσμο ψηφοφορίας ή απόφαση ένταξης.",
        "Για πληρωμές, διαχείριση συνδρομών και εφαρμογή των μεμονωμένων ψηφοφοριών που πληρώσατε.",
        "Για ασφάλεια και αποτροπή κατάχρησης (π.χ. μία ψήφος ανά μέλος).",
        "Για να καταλάβουμε ποιες σελίδες είναι χρήσιμες, μόνο αν αποδεχτείτε cookies ανάλυσης.",
      ],
      after: ["Δεν πουλάμε τα δεδομένα σας και δεν εμφανίζουμε διαφημίσεις."],
    },
    {
      title: "Ποιος βλέπει τι",
      paragraphs: [
        "Τα μέλη μιας κοινότητας βλέπουν το όνομά της και τις ψηφοφορίες. Οι διαχειριστές βλέπουν ποιος είναι μέλος, ποιος περιμένει έγκριση, και αν κάθε μέλος έχει ψηφίσει. Κανείς δεν βλέπει πώς ψήφισε ένα συγκεκριμένο μέλος.",
      ],
    },
    {
      title: "Με ποιον μοιραζόμαστε δεδομένα",
      lead: "Μόνο με παρόχους που βοηθούν να τρέχει η υπηρεσία:",
      list: [
        "Supabase: βάση δεδομένων και ταυτοποίηση.",
        "Ο πάροχος φιλοξενίας: οι διακομιστές της εφαρμογής.",
        "Resend: αποστολή email.",
        "Paddle: πληρωμές, τιμολόγηση και φόροι, ως έμπορος καταγραφής.",
        "Google Analytics και Google Ads conversion tracking: μόνο αν αποδεχτείτε cookies ανάλυσης.",
        "Anthropic (Claude): μόνο αν στήσετε ψηφοφορία μιλώντας με την τεχνητή νοημοσύνη ή αν συνδέσετε εσείς το Claude· δείτε παρακάτω.",
      ],
      after: [
        "Μπορούμε επίσης να αποκαλύψουμε δεδομένα όταν το απαιτεί ο νόμος. Ορισμένοι πάροχοι επεξεργάζονται δεδομένα εκτός της χώρας σας· τότε βασιζόμαστε στις τυπικές συμβατικές τους εγγυήσεις.",
      ],
    },
    {
      title: "Δημιουργία ψηφοφορίας με τεχνητή νοημοσύνη (προαιρετικά)",
      lead: "Οι διαχειριστές μπορούν να δημιουργήσουν ψηφοφορία μιλώντας με το CommunityVoteAI, τον βοηθό μας με τεχνητή νοημοσύνη (AI). Λειτουργεί με το Claude της Anthropic. Τίποτα δεν στέλνεται πριν στείλετε μήνυμα, και μπορείτε πάντα να χρησιμοποιήσετε τη φόρμα.",
      list: [
        "**Τι στέλνεται:** μόνο αυτή η συνομιλία: ό,τι γράφετε ή επιλέγετε και το ψηφοδέλτιο που έχει γραφτεί ως τώρα. Όχι το όνομα ή το email σας, και τίποτα για την κοινότητά σας, τα μέλη ή τις ψηφοφορίες της. Μη γράφετε σε αυτήν προσωπικά στοιχεία άλλων.",
        "**Τι γίνεται με αυτήν:** η Anthropic την επεξεργάζεται για να γράψει την απάντηση. Εμείς δεν αποθηκεύουμε τη συνομιλία· καταγράφουμε μόνο ότι στείλατε μήνυμα στην τεχνητή νοημοσύνη και πότε, για το ημερήσιο όριο. Τίποτα δεν δημιουργείται μέχρι να πατήσετε το κουμπί που δημιουργεί την ψηφοφορία.",
      ],
    },
    {
      title: "Σύνδεση με το Claude (προαιρετικά)",
      lead: "Μπορείτε να συνδέσετε το Community Vote με το Claude, τον βοηθό τεχνητής νοημοσύνης της Anthropic. Η σύνδεση δεν μοιράζεται τίποτα με την Anthropic αν δεν συνδέσετε εσείς το Claude και πατήσετε «Αποδοχή».",
      list: [
        "**Τι βλέπει το Claude:** το όνομα και το email σας, τις κοινότητες στις οποίες είστε εγκεκριμένο μέλος και αν είστε διαχειριστής εκεί, τις ψηφοφορίες τους (τίτλους, επιλογές και ημερομηνίες) και αν έχετε ψηφίσει. Δεν μπορεί ποτέ να αναζητήσει τι ψήφισε κάποιος.",
        "**Τι κάνει το Claude όταν του το ζητήσετε:** ψηφίζει για εσάς σε ανοιχτή ψηφοφορία και δημιουργεί ψηφοφορία σε κοινότητα που διαχειρίζεστε. Μια ψηφοφορία που δημιουργείται έτσι ξεκινά στο μέλλον, ώστε να μπορείτε ακόμη να την ελέγξετε και να την αλλάξετε στον ιστότοπο.",
        "**Η επιλογή σας στη συνομιλία:** αν ψηφίσετε μέσω του Claude, η επιλογή σας είναι μέρος της συνομιλίας σας με το Claude και διέπεται από την πολιτική απορρήτου της Anthropic. Σε εμάς αποθηκεύεται όπως κάθε άλλη ψήφος, χωρίς σύνδεση με εσάς.",
        "**Αποσύνδεση:** μπορείτε να αφαιρέσετε τη σύνδεση από τις ρυθμίσεις του Claude οποιαδήποτε στιγμή. Τότε το Claude δεν έχει πλέον πρόσβαση.",
      ],
    },
    {
      title: "Cookies και αποθήκευση",
      list: [
        "**Απολύτως απαραίτητα:** cookies σύνδεσης που σας κρατούν συνδεδεμένους. Χωρίς αυτά η υπηρεσία δεν λειτουργεί.",
        "**Η επιλογή σας:** θυμόμαστε αν αποδεχτήκατε ή απορρίψατε την ανάλυση στο local storage του προγράμματος περιήγησης.",
        "**Ανάλυση (προαιρετικά):** αν αποδεχτείτε, τα Google Analytics και Google Ads ορίζουν cookies για επισκέψεις σελίδων (με συντομευμένη IP) και για μέτρηση αγορών. Οι προσωπικοί σύνδεσμοι ψηφοφορίας δεν παρακολουθούνται. Μπορείτε να αλλάξετε γνώμη οποιαδήποτε στιγμή από τις «Ρυθμίσεις cookies» στο υποσέλιδο.",
      ],
    },
    {
      title: "Πόσο τα κρατάμε",
      paragraphs: [
        "Κρατάμε τον λογαριασμό όσο υπάρχει. Αν ζητήσετε διαγραφή, αφαιρούμε τα προσωπικά δεδομένα, εκτός όσων πρέπει να κρατήσουμε από τον νόμο (π.χ. τιμολόγια) ή όσων χρειάζονται για να μείνουν ακέραια τα παλιά αποτελέσματα μιας κοινότητας, τα οποία αποσυνδέουμε από την ταυτότητά σας όπου είναι δυνατό.",
        "Μια μεμονωμένη ψηφοφορία που πληρώσατε μία φορά παραμένει καταγεγραμμένη μετά τη διαγραφή του λογαριασμού, χωρίς το όνομά σας: μόνο ο κωδικός πληρωμής και η ψηφοφορία που κάλυψε, ώστε η ψηφοφορία να μένει πληρωμένη για τα άλλα μέλη και η πληρωμή να αντιστοιχίζεται στο τιμολόγιό της.",
      ],
    },
    {
      title: "Τα δικαιώματά σας",
      paragraphs: [
        "Μπορείτε να ζητήσετε να δείτε, διορθώσετε, εξάγετε ή διαγράψετε τα δεδομένα σας, και να αντιταχθείτε ή να περιορίσετε τη χρήση τους. Αν είστε στην ΕΕ/ΕΟΧ ή στο Ηνωμένο Βασίλειο έχετε επίσης δικαίωμα καταγγελίας στην αρχή προστασίας δεδομένων. Στείλτε μας email και απαντάμε εντός 30 ημερών.",
      ],
    },
    {
      title: "Παιδιά",
      paragraphs: [
        "Το Community Vote δεν απευθύνεται σε άτομα κάτω των 16 ετών και δεν συλλέγουμε εν γνώσει μας τα δεδομένα τους.",
      ],
    },
    {
      title: "Αλλαγές",
      paragraphs: [
        "Αν αλλάξουμε αυτή την πολιτική με τρόπο που έχει σημασία, ενημερώνουμε την ημερομηνία παραπάνω και, όπου σας αφορά, σας ειδοποιούμε με email.",
      ],
    },
  ],
};

export const termsEn: LegalDoc = {
  metaTitle: "Terms of Service",
  metaDesc:
    "The rules for using Community Vote: accounts, communities, plans, single votes, billing and acceptable use.",
  title: "Terms of Service",
  intro:
    "By creating an account or using Community Vote you agree to these terms. If you do not agree, please do not use the service.",
  sections: [
    {
      title: "The service",
      paragraphs: [
        "Community Vote lets a group run private votes: an admin creates a community, invites members, approves them, and opens elections. Each approved member can vote once per election.",
      ],
    },
    {
      title: "Accounts",
      list: [
        "You must give accurate details and keep your password safe. You are responsible for what happens under your account.",
        "One person, one account. Do not share your account or your personal voting links.",
        "You must be at least 16 years old.",
      ],
    },
    {
      title: "Communities and admins",
      paragraphs: [
        "An admin decides who joins a community and what is voted on. Admins are responsible for having the right to run their vote and to invite the people they invite. Community Vote is a tool: we do not decide elections, verify identities beyond the approval an admin gives, or check that a result is legally binding for your organisation. If your rules require a particular voting procedure, it is up to you to follow it.",
      ],
    },
    {
      title: "Acceptable use",
      lead: "You agree not to:",
      list: [
        "break the law, or use the service for harassment, fraud or spam;",
        "try to learn how someone voted, vote more than once, or vote for someone else;",
        "attack, probe or overload the service, or try to access data that is not yours;",
        "upload content you do not have the right to share.",
      ],
      after: [
        "We may suspend or remove accounts or communities that break these rules.",
      ],
    },
    {
      title: "Plans and billing",
      list: [
        "The Free plan has the limits shown on the pricing page. Paid plans raise those limits and renew automatically each month or year until cancelled.",
        "Instead of a plan, you can pay once for a single vote. It covers one vote with up to the number of voters you chose, is used up by the next vote you save that your plan does not cover, and does not renew.",
        "Payments are processed by Paddle, who acts as the merchant of record and sells the subscription or single vote to you. Paddle's terms apply to the purchase, and prices may include taxes it collects.",
        "You can cancel any time from the billing page. Access continues until the end of the period you paid for.",
        "If a payment fails or a plan lapses, your community returns to the Free plan limits. We never delete your data just because a payment failed.",
        "Refunds are covered by our Refund Policy.",
      ],
    },
    {
      title: "Your content",
      paragraphs: [
        "You keep ownership of what you put into the service (community names, election questions, options). You give us permission to store and display it as needed to run Community Vote for you.",
      ],
    },
    {
      title: "Availability",
      paragraphs: [
        "We work to keep the service running, but we cannot promise it will always be available or error free. Plan important votes with some margin before a deadline.",
      ],
    },
    {
      title: "Liability",
      paragraphs: [
        'The service is provided "as is". To the extent the law allows, we are not liable for indirect or consequential loss, for the outcome of any vote, or for disputes inside a community. Our total liability for any claim is limited to what you paid us in the 12 months before it. Nothing here limits liability that cannot be limited by law, including your statutory consumer rights.',
      ],
    },
    {
      title: "Ending your account",
      paragraphs: [
        "You can stop using Community Vote at any time and ask us to delete your account. We may end the service for you if you seriously or repeatedly break these terms.",
      ],
    },
    {
      title: "Changes",
      paragraphs: [
        "We may update these terms. If a change matters, we will tell you before it applies. Continuing to use the service after that means you accept the new terms.",
      ],
    },
  ],
};

export const termsEl: LegalDoc = {
  metaTitle: "Όροι χρήσης",
  metaDesc:
    "Οι κανόνες για το Community Vote: λογαριασμοί, κοινότητες, πλάνα, μεμονωμένες ψηφοφορίες, χρέωση και αποδεκτή χρήση.",
  title: "Όροι χρήσης",
  intro:
    "Δημιουργώντας λογαριασμό ή χρησιμοποιώντας το Community Vote αποδέχεστε αυτούς τους όρους. Αν δεν συμφωνείτε, μην χρησιμοποιείτε την υπηρεσία.",
  sections: [
    {
      title: "Η υπηρεσία",
      paragraphs: [
        "Το Community Vote επιτρέπει σε μια ομάδα να τρέχει ιδιωτικές ψηφοφορίες: ένας διαχειριστής δημιουργεί κοινότητα, προσκαλεί μέλη, τα εγκρίνει και ανοίγει ψηφοφορίες. Κάθε εγκεκριμένο μέλος ψηφίζει μία φορά ανά ψηφοφορία.",
      ],
    },
    {
      title: "Λογαριασμοί",
      list: [
        "Δώστε ακριβή στοιχεία και φυλάξτε τον κωδικό. Είστε υπεύθυνοι για ό,τι γίνεται στον λογαριασμό σας.",
        "Ένα άτομο, ένας λογαριασμός. Μην μοιράζεστε τον λογαριασμό ή τους προσωπικούς συνδέσμους ψηφοφορίας.",
        "Πρέπει να είστε τουλάχιστον 16 ετών.",
      ],
    },
    {
      title: "Κοινότητες και διαχειριστές",
      paragraphs: [
        "Ο διαχειριστής αποφασίζει ποιος μπαίνει στην κοινότητα και τι ψηφίζεται. Οι διαχειριστές είναι υπεύθυνοι ότι έχουν δικαίωμα να τρέξουν την ψηφοφορία και να προσκαλέσουν όσους προσκαλούν. Το Community Vote είναι εργαλείο: δεν αποφασίζουμε ψηφοφορίες, δεν επαληθεύουμε ταυτότητες πέρα από την έγκριση του διαχειριστή, και δεν ελέγχουμε αν το αποτέλεσμα είναι νομικά δεσμευτικό για τον οργανισμό σας. Αν οι κανόνες σας απαιτούν συγκεκριμένη διαδικασία, είναι δική σας ευθύνη να την ακολουθήσετε.",
      ],
    },
    {
      title: "Αποδεκτή χρήση",
      lead: "Συμφωνείτε να μην:",
      list: [
        "παραβιάζετε τον νόμο, ούτε να χρησιμοποιείτε την υπηρεσία για παρενόχληση, απάτη ή spam·",
        "προσπαθείτε να μάθετε πώς ψήφισε κάποιος, να ψηφίσετε πάνω από μία φορά ή για λογαριασμό άλλου·",
        "επιτίθεστε, ανιχνεύετε ή υπερφορτώνετε την υπηρεσία, ούτε να αποκτάτε πρόσβαση σε δεδομένα που δεν είναι δικά σας·",
        "ανεβάζετε περιεχόμενο που δεν έχετε δικαίωμα να μοιραστείτε.",
      ],
      after: [
        "Μπορούμε να αναστείλουμε ή να αφαιρέσουμε λογαριασμούς ή κοινότητες που παραβιάζουν αυτούς τους κανόνες.",
      ],
    },
    {
      title: "Πλάνα και χρέωση",
      list: [
        "Το πλάνο Free έχει τα όρια της σελίδας τιμών. Τα επί πληρωμή πλάνα αυξάνουν αυτά τα όρια και ανανεώνονται αυτόματα κάθε μήνα ή έτος μέχρι ακύρωση.",
        "Αντί για πλάνο, μπορείτε να πληρώσετε μία φορά για μία μεμονωμένη ψηφοφορία. Καλύπτει μία ψηφοφορία έως τον αριθμό ψηφοφόρων που επιλέξατε, χρησιμοποιείται από την επόμενη ψηφοφορία που αποθηκεύετε και δεν καλύπτει το πλάνο σας, και δεν ανανεώνεται.",
        "Οι πληρωμές γίνονται μέσω Paddle, που ενεργεί ως έμπορος καταγραφής και σας πουλά τη συνδρομή ή τη μεμονωμένη ψηφοφορία. Ισχύουν οι όροι του Paddle για την αγορά, και οι τιμές μπορεί να περιλαμβάνουν φόρους που εισπράττει.",
        "Μπορείτε να ακυρώσετε οποιαδήποτε στιγμή από τη σελίδα χρέωσης. Η πρόσβαση συνεχίζεται μέχρι το τέλος της περιόδου που πληρώσατε.",
        "Αν αποτύχει πληρωμή ή λήξει το πλάνο, η κοινότητα επιστρέφει στα όρια του Free. Δεν διαγράφουμε δεδομένα μόνο επειδή απέτυχε μια πληρωμή.",
        "Οι επιστροφές καλύπτονται από την Πολιτική επιστροφών.",
      ],
    },
    {
      title: "Το περιεχόμενό σας",
      paragraphs: [
        "Κρατάτε την ιδιοκτησία όσων βάζετε στην υπηρεσία (ονόματα κοινοτήτων, ερωτήσεις, επιλογές). Μας δίνετε άδεια να τα αποθηκεύουμε και να τα εμφανίζουμε όσο χρειάζεται για να τρέχει το Community Vote για εσάς.",
      ],
    },
    {
      title: "Διαθεσιμότητα",
      paragraphs: [
        "Προσπαθούμε να μένει η υπηρεσία σε λειτουργία, αλλά δεν υποσχόμαστε ότι θα είναι πάντα διαθέσιμη ή χωρίς σφάλματα. Προγραμματίστε σημαντικές ψηφοφορίες με κάποιο περιθώριο πριν την προθεσμία.",
      ],
    },
    {
      title: "Ευθύνη",
      paragraphs: [
        "Η υπηρεσία παρέχεται «ως έχει». Στον βαθμό που επιτρέπει ο νόμος, δεν ευθυνόμαστε για έμμεση ή επακόλουθη ζημία, για το αποτέλεσμα οποιασδήποτε ψηφοφορίας, ή για διαφορές μέσα σε μια κοινότητα. Η συνολική μας ευθύνη για οποιαδήποτε αξίωση περιορίζεται σε όσα μας πληρώσατε τους 12 μήνες πριν από αυτή. Τίποτα εδώ δεν περιορίζει ευθύνη που δεν μπορεί να περιοριστεί από τον νόμο, συμπεριλαμβανομένων των νόμιμων δικαιωμάτων καταναλωτή.",
      ],
    },
    {
      title: "Τερματισμός λογαριασμού",
      paragraphs: [
        "Μπορείτε να σταματήσετε να χρησιμοποιείτε το Community Vote οποιαδήποτε στιγμή και να ζητήσετε διαγραφή του λογαριασμού. Μπορούμε να τερματίσουμε την υπηρεσία για εσάς αν παραβιάσετε σοβαρά ή επανειλημμένα αυτούς τους όρους.",
      ],
    },
    {
      title: "Αλλαγές",
      paragraphs: [
        "Μπορούμε να ενημερώσουμε αυτούς τους όρους. Αν μια αλλαγή έχει σημασία, θα σας ενημερώσουμε πριν ισχύσει. Η συνέχεια χρήσης μετά από αυτό σημαίνει ότι αποδέχεστε τους νέους όρους.",
      ],
    },
  ],
};

export const refundsEn: LegalDoc = {
  metaTitle: "Refund Policy",
  metaDesc:
    "How cancellation and refunds work for Community Vote paid plans and single votes paid once.",
  title: "Refund Policy",
  intro:
    "Paid plans and single votes are optional. The Free plan lets you try Community Vote first, you can cancel a paid plan whenever you like, and a single vote is paid once with nothing to cancel.",
  sections: [
    {
      title: "Cancelling",
      list: [
        "Cancel any time from the billing page. There are no cancellation fees.",
        "Your plan stays active until the end of the period you already paid for, then your community returns to Free plan limits.",
        "Cancelling stops future renewals. It does not refund the current period by itself.",
      ],
    },
    {
      title: "Refunds",
      list: [
        "If you are not happy, ask for a refund within 14 days of your first payment and we will refund it in full.",
        "Renewal charges can be refunded within 14 days of the charge if you did not mean to renew. Contact us as soon as you notice.",
        "After that window we generally do not refund partial periods, but write to us if something went wrong on our side and we will look at it fairly.",
      ],
      after: [
        "Nothing here reduces rights you have under consumer law where you live.",
      ],
    },
    {
      title: "Single votes paid once",
      list: [
        "A single vote is a one-time payment that covers one vote with up to the number of voters you chose. It does not renew and there is nothing to cancel.",
        "If you change your mind, ask within 14 days of paying and before the vote it paid for opens, and we will refund it in full.",
        "Once that vote has opened, the service has been provided and we generally do not refund it. If the vote could not run because of a problem on our side, write to us and we will refund it.",
        "A single vote you have not used yet does not expire. It is lost if you delete your account, so ask for a refund first.",
      ],
    },
    {
      title: "How to ask",
      paragraphs: [
        "Email us from the address on your account and tell us which charge you mean. Payments are handled by Paddle, our merchant of record, so refunds go back to your original payment method through Paddle, usually within a few business days.",
      ],
    },
  ],
};

export const refundsEl: LegalDoc = {
  metaTitle: "Πολιτική επιστροφών",
  metaDesc:
    "Πώς λειτουργούν η ακύρωση και οι επιστροφές για τα επί πληρωμή πλάνα και τις μεμονωμένες ψηφοφορίες του Community Vote.",
  title: "Πολιτική επιστροφών",
  intro:
    "Τα επί πληρωμή πλάνα και οι μεμονωμένες ψηφοφορίες είναι προαιρετικά. Το πλάνο Free σας αφήνει να δοκιμάσετε πρώτα το Community Vote, μπορείτε να ακυρώσετε ένα επί πληρωμή πλάνο όποτε θέλετε, και μια μεμονωμένη ψηφοφορία πληρώνεται μία φορά χωρίς τίποτα να ακυρώσετε.",
  sections: [
    {
      title: "Ακύρωση",
      list: [
        "Ακυρώστε οποιαδήποτε στιγμή από τη σελίδα χρέωσης. Δεν υπάρχουν τέλη ακύρωσης.",
        "Το πλάνο μένει ενεργό μέχρι το τέλος της περιόδου που ήδη πληρώσατε, μετά η κοινότητα επιστρέφει στα όρια του Free.",
        "Η ακύρωση σταματά τις μελλοντικές ανανεώσεις. Από μόνη της δεν επιστρέφει την τρέχουσα περίοδο.",
      ],
    },
    {
      title: "Επιστροφές",
      list: [
        "Αν δεν είστε ικανοποιημένοι, ζητήστε επιστροφή εντός 14 ημερών από την πρώτη πληρωμή και την επιστρέφουμε ολόκληρη.",
        "Χρεώσεις ανανέωσης μπορούν να επιστραφούν εντός 14 ημερών από τη χρέωση αν δεν θέλατε να ανανεωθεί. Επικοινωνήστε μαζί μας μόλις το προσέξετε.",
        "Μετά από αυτό το παράθυρο γενικά δεν επιστρέφουμε μερικές περιόδους, αλλά γράψτε μας αν κάτι πήγε στραβά από τη δική μας πλευρά και θα το εξετάσουμε δίκαια.",
      ],
      after: [
        "Τίποτα εδώ δεν μειώνει δικαιώματα που έχετε από το δίκαιο καταναλωτή όπου ζείτε.",
      ],
    },
    {
      title: "Μεμονωμένες ψηφοφορίες",
      list: [
        "Μια μεμονωμένη ψηφοφορία είναι εφάπαξ πληρωμή που καλύπτει μία ψηφοφορία έως τον αριθμό ψηφοφόρων που επιλέξατε. Δεν ανανεώνεται και δεν υπάρχει τίποτα να ακυρώσετε.",
        "Αν αλλάξετε γνώμη, ζητήστε επιστροφή εντός 14 ημερών από την πληρωμή και πριν ανοίξει η ψηφοφορία που κάλυψε, και την επιστρέφουμε ολόκληρη.",
        "Μόλις ανοίξει η ψηφοφορία, η υπηρεσία έχει παρασχεθεί και γενικά δεν την επιστρέφουμε. Αν η ψηφοφορία δεν μπόρεσε να γίνει λόγω προβλήματος από τη δική μας πλευρά, γράψτε μας και θα την επιστρέψουμε.",
        "Μια μεμονωμένη ψηφοφορία που δεν έχετε χρησιμοποιήσει δεν λήγει. Χάνεται αν διαγράψετε τον λογαριασμό σας, οπότε ζητήστε πρώτα επιστροφή.",
      ],
    },
    {
      title: "Πώς να ζητήσετε",
      paragraphs: [
        "Στείλτε μας email από τη διεύθυνση του λογαριασμού σας και πείτε μας ποια χρέωση εννοείτε. Οι πληρωμές γίνονται μέσω Paddle, του εμπόρου καταγραφής μας, οπότε οι επιστροφές γυρίζουν στην αρχική μέθοδο πληρωμής μέσω Paddle, συνήθως μέσα σε λίγες εργάσιμες ημέρες.",
      ],
    },
  ],
};

export function legalDoc(
  kind: "privacy" | "terms" | "refunds",
  locale: Locale,
): LegalDoc {
  const el = locale === "el";
  if (kind === "privacy") return el ? privacyEl : privacyEn;
  if (kind === "terms") return el ? termsEl : termsEn;
  return el ? refundsEl : refundsEn;
}
