export type Audience = {
  slug: string;
  /** Short label used in links. */
  label: string;
  /** Browser title, before "· Community Vote". */
  title: string;
  description: string;
  eyebrow: string;
  headline: string;
  /** The end of the headline, kept as its own string for translations. */
  accent: string;
  intro: string;
  questionsTitle: string;
  questions: string[];
  steps: ReadonlyArray<readonly [string, string]>;
  faq: ReadonlyArray<readonly [string, string]>;
  ogTitle: string;
  ogSubtitle: string;
};

export const AUDIENCES: readonly Audience[] = [
  {
    slug: "buildings",
    label: "Buildings and HOAs",
    title: "Voting Software for Buildings & HOAs",
    description:
      "Run private one-person-one-vote decisions for buildings, HOAs, and resident associations. Ideal for repairs, budgets, contractors, rules, and resident voting.",
    eyebrow: "For buildings and HOAs",
    headline: "Run building votes without confusion,",
    accent: "pressure, or dispute",
    intro:
      "Community Vote helps buildings, HOAs, and resident associations run private, one-person-one-vote decisions on repairs, budgets, contractors, rules, and shared community issues.",
    questionsTitle: "Questions a building actually votes on",
    questions: [
      "Should we install entrance security cameras?",
      "Which contractor should handle the hallway renovation?",
      "How should reserve funds be used?",
      "Should we update common-area rules?",
    ],
    steps: [
      ["Create your building community", "Set up a private space for your residents or members."],
      ["Approve participants", "Invite residents by email or link, then approve the people who should have access."],
      ["Publish the result", "Residents vote privately, one ballot each. When voting closes, everyone sees the same final result."],
    ],
    faq: [
      [
        "Can only approved residents vote?",
        "Yes. Admin approval controls who can access the community and participate in votes.",
      ],
      [
        "Can someone vote more than once?",
        "No. Each approved member receives one vote per election.",
      ],
      [
        "Can residents see who voted for what?",
        "No. Ballots are secret. Admins can see who voted, not what they chose.",
      ],
      [
        "Do residents need to attend a meeting in person?",
        "No. They can vote from phone, tablet, or desktop.",
      ],
    ],
    ogTitle: "Voting software for buildings and HOAs.",
    ogSubtitle: "Private ballots. One resident, one vote. A result the building can keep.",
  },
  {
    slug: "clubs",
    label: "Clubs and societies",
    title: "Online voting for clubs",
    description:
      "Elect a board, pick a trip, or choose new kit without dragging everyone to a meeting. Private club voting with one vote per member.",
    eyebrow: "Clubs and societies",
    headline: "Club decisions",
    accent: "without the monthly meeting",
    intro:
      "A club does not need a room and a show of hands to elect a board or pick the next trip. Members vote from their phone, once, and the result is the same for everyone when the deadline hits.",
    questionsTitle: "Questions a club actually votes on",
    questions: [
      "Who sits on the board this year?",
      "Where does the club go next season?",
      "Which kit do we buy?",
      "Does the new membership fee pass?",
    ],
    steps: [
      ["Create the club", "Give it a name. You approve who counts as a member."],
      ["Ask one clear question", "Add the options and a deadline. Members get a single ballot."],
      ["Close it in the open", "Nobody sees a running tally. The result publishes itself when voting ends."],
    ],
    faq: [
      [
        "Can members vote twice if they refresh?",
        "No. Each approved member gets one ballot per election, and a cast vote stays cast.",
      ],
      [
        "What if someone is not really a member?",
        "They cannot vote until an admin approves them. A shared link is not enough on its own.",
      ],
      [
        "Is the ballot secret from the committee?",
        "Yes. The committee can see turnout, not how any one member voted.",
      ],
    ],
    ogTitle: "Online voting for clubs and societies.",
    ogSubtitle: "Elect a board or pick a trip. One member, one vote.",
  },
  {
    slug: "teams",
    label: "Teams at work",
    title: "Private polls for teams",
    description:
      "Ask a team a real question without the loudest voice deciding it. Private workplace polls for tools, offsites and schedules.",
    eyebrow: "Teams at work",
    headline: "Ask the team",
    accent: "and get an honest answer",
    intro:
      "Tools, offsites and schedules get decided by whoever speaks first. A private poll lets the whole team answer once, without a running tally and without their name on the choice.",
    questionsTitle: "Questions a team actually votes on",
    questions: [
      "Which tool do we standardise on?",
      "When is the offsite, and where?",
      "Which schedule works for the next quarter?",
      "Do we keep the weekly meeting?",
    ],
    steps: [
      ["Create the team", "The team is its own community. It does not mix with a club or a building."],
      ["Approve who is on it", "Only people you let in can see the question."],
      ["Read the result, not the room", "Votes stay sealed until the end, then everyone sees the same counts."],
    ],
    faq: [
      [
        "Will my manager see how I voted?",
        "No. The poll records that you voted, not what you picked. That includes admins.",
      ],
      [
        "Can we run more than one question?",
        "Yes. Each question is its own election, with its own deadline and its own one-vote rule.",
      ],
      [
        "Does the team need a paid plan to try it?",
        "No. A small team can start on the Free plan and upgrade when it outgrows the limits.",
      ],
    ],
    ogTitle: "Private polls for teams.",
    ogSubtitle: "One vote each. The loudest voice does not decide.",
  },
  {
    slug: "associations",
    label: "Associations and unions",
    title: "Voting for associations and unions",
    description:
      "Formal votes for an association or union: a clear member list, secret ballots, and results you can attach to the minutes.",
    eyebrow: "Associations and unions",
    headline: "A formal vote",
    accent: "with a record for the minutes",
    intro:
      "An association needs a member list, one ballot each, and a result that still makes sense when someone asks next year. Community Vote keeps the vote private while it is open and leaves the counts on the timeline when it closes.",
    questionsTitle: "Questions an association actually votes on",
    questions: [
      "Adopt the motion, or reject it?",
      "Elect the officers for the next term.",
      "Approve the dues for the coming year.",
      "Accept the proposed change to the rules.",
    ],
    steps: [
      ["Fix the member list", "Invite people, then approve them. Only approved members receive a ballot."],
      ["Open the vote for a set time", "It starts and ends when you say. Nobody sees the tally while it is live."],
      ["Keep the result", "Counts stay on the community timeline, ready to attach to the minutes."],
    ],
    faq: [
      [
        "Can officers see individual ballots?",
        "No. Officers see who was approved and who turned out, not how anyone voted.",
      ],
      [
        "Can a member vote after the deadline?",
        "No. When the end time passes, the election closes and the result is published.",
      ],
      [
        "Is this a government election system?",
        "No. It is for private groups: associations, unions, clubs and similar member organisations.",
      ],
    ],
    ogTitle: "Formal votes for associations and unions.",
    ogSubtitle: "A clear member list. Secret ballots. Minutes you can keep.",
  },
];

const AUDIENCES_EL: readonly Audience[] = [
  {
    slug: "buildings",
    label: "Κτίρια και πολυκατοικίες",
    title: "Ψηφοφορία για κτίρια και πολυκατοικίες",
    description:
      "Ιδιωτικές αποφάσεις ένα-άτομο-μία-ψήφος για κτίρια, πολυκατοικίες και ενώσεις κατοίκων. Επισκευές, προϋπολογισμοί, εργολάβοι, κανονισμοί.",
    eyebrow: "Για κτίρια και πολυκατοικίες",
    headline: "Ψηφοφορίες κτιρίου χωρίς σύγχυση,",
    accent: "πίεση ή αμφισβήτηση",
    intro:
      "Το Community Vote βοηθά κτίρια, πολυκατοικίες και ενώσεις κατοίκων να παίρνουν ιδιωτικές αποφάσεις ένα-άτομο-μία-ψήφος για επισκευές, προϋπολογισμούς, εργολάβους, κανονισμούς και κοινά θέματα.",
    questionsTitle: "Ερωτήσεις που ψηφίζει πραγματικά ένα κτίριο",
    questions: [
      "Να βάλουμε κάμερες ασφαλείας στην είσοδο;",
      "Ποιος εργολάβος αναλαμβάνει την ανακαίνιση του διαδρόμου;",
      "Πώς να χρησιμοποιηθούν τα αποθεματικά;",
      "Να ενημερώσουμε τους κανονισμούς κοινόχρηστων χώρων;",
    ],
    steps: [
      ["Δημιουργήστε την κοινότητα του κτιρίου", "Ιδιωτικός χώρος για τους κατοίκους ή τα μέλη."],
      ["Εγκρίνετε συμμετέχοντες", "Πρόσκληση με email ή σύνδεσμο, μετά έγκριση όσων πρέπει να έχουν πρόσβαση."],
      ["Δημοσιεύστε το αποτέλεσμα", "Οι κάτοικοι ψηφίζουν ιδιωτικά, ένα ψηφοδέλτιο ο καθένας. Όταν κλείσει, όλοι βλέπουν το ίδιο τελικό αποτέλεσμα."],
    ],
    faq: [
      [
        "Ψηφίζουν μόνο εγκεκριμένοι κάτοικοι;",
        "Ναι. Η έγκριση του διαχειριστή ορίζει ποιος μπαίνει στην κοινότητα και ψηφίζει.",
      ],
      [
        "Μπορεί κάποιος να ψηφίσει πάνω από μία φορά;",
        "Όχι. Κάθε εγκεκριμένο μέλος έχει μία ψήφο ανά ψηφοφορία.",
      ],
      [
        "Βλέπουν οι κάτοικοι ποιος ψήφισε τι;",
        "Όχι. Τα ψηφοδέλτια είναι μυστικά. Οι διαχειριστές βλέπουν ποιος ψήφισε, όχι τι διάλεξε.",
      ],
      [
        "Πρέπει να έρθουν σε συνέλευση;",
        "Όχι. Ψηφίζουν από κινητό, τάμπλετ ή υπολογιστή.",
      ],
    ],
    ogTitle: "Ψηφοφορία για κτίρια και πολυκατοικίες.",
    ogSubtitle: "Ιδιωτικά ψηφοδέλτια. Ένας κάτοικος, μία ψήφος. Αποτέλεσμα που μένει.",
  },
  {
    slug: "clubs",
    label: "Σύλλογοι",
    title: "Διαδικτυακή ψηφοφορία για συλλόγους",
    description:
      "Εκλέξτε διοικητικό συμβούλιο, διαλέξτε εκδρομή ή εξοπλισμό χωρίς να μαζέψετε όλους σε αίθουσα. Ιδιωτική ψηφοφορία συλλόγου, μία ψήφος ανά μέλος.",
    eyebrow: "Σύλλογοι",
    headline: "Αποφάσεις συλλόγου",
    accent: "χωρίς την μηνιαία συνέλευση",
    intro:
      "Ένας σύλλογος δεν χρειάζεται αίθουσα και ανάταση χεριού για να εκλέξει συμβούλιο ή να διαλέξει την επόμενη εκδρομή. Τα μέλη ψηφίζουν από το τηλέφωνο, μία φορά, και το αποτέλεσμα είναι το ίδιο για όλους όταν λήξει η προθεσμία.",
    questionsTitle: "Ερωτήσεις που ψηφίζει πραγματικά ένας σύλλογος",
    questions: [
      "Ποιοι κάθονται στο συμβούλιο φέτος;",
      "Πού πάει ο σύλλογος την επόμενη σεζόν;",
      "Ποιον εξοπλισμό αγοράζουμε;",
      "Περνάει η νέα συνδρομή;",
    ],
    steps: [
      ["Δημιουργήστε τον σύλλογο", "Δώστε όνομα. Εσείς εγκρίνετε ποιος μετράει ως μέλος."],
      ["Κάντε μία καθαρή ερώτηση", "Προσθέστε επιλογές και προθεσμία. Τα μέλη παίρνουν ένα ψηφοδέλτιο."],
      ["Κλείστε την ανοιχτά", "Κανείς δεν βλέπει ενδιάμεση καταμέτρηση. Το αποτέλεσμα δημοσιεύεται όταν τελειώσει η ψηφοφορία."],
    ],
    faq: [
      [
        "Μπορούν τα μέλη να ψηφίσουν δύο φορές αν ανανεώσουν τη σελίδα;",
        "Όχι. Κάθε εγκεκριμένο μέλος παίρνει ένα ψηφοδέλτιο ανά ψηφοφορία, και η καταχωρημένη ψήφος μένει καταχωρημένη.",
      ],
      [
        "Τι γίνεται αν κάποιος δεν είναι πραγματικά μέλος;",
        "Δεν ψηφίζει μέχρι να τον εγκρίνει διαχειριστής. Ένας κοινός σύνδεσμος από μόνος του δεν αρκεί.",
      ],
      [
        "Είναι το ψηφοδέλτιο μυστικό από την επιτροπή;",
        "Ναι. Η επιτροπή βλέπει τη συμμετοχή, όχι πώς ψήφισε κάθε μέλος.",
      ],
    ],
    ogTitle: "Διαδικτυακή ψηφοφορία για συλλόγους.",
    ogSubtitle: "Εκλέξτε συμβούλιο ή διαλέξτε εκδρομή. Ένα μέλος, μία ψήφος.",
  },
  {
    slug: "teams",
    label: "Ομάδες στη δουλειά",
    title: "Ιδιωτικές δημοσκοπήσεις για ομάδες",
    description:
      "Ρωτήστε την ομάδα ένα πραγματικό ερώτημα χωρίς να αποφασίζει η πιο δυνατή φωνή. Ιδιωτικές δημοσκοπήσεις για εργαλεία, offsite και προγράμματα.",
    eyebrow: "Ομάδες στη δουλειά",
    headline: "Ρωτήστε την ομάδα",
    accent: "και πάρτε ειλικρινή απάντηση",
    intro:
      "Εργαλεία, offsite και προγράμματα αποφασίζονται από όποιον μιλήσει πρώτος. Μια ιδιωτική δημοσκόπηση αφήνει όλη την ομάδα να απαντήσει μία φορά, χωρίς ενδιάμεση καταμέτρηση και χωρίς το όνομά τους στην επιλογή.",
    questionsTitle: "Ερωτήσεις που ψηφίζει πραγματικά μια ομάδα",
    questions: [
      "Ποιο εργαλείο καθιερώνουμε;",
      "Πότε είναι το offsite, και πού;",
      "Ποιο πρόγραμμα δουλεύει για το επόμενο τρίμηνο;",
      "Κρατάμε την εβδομαδιαία συνάντηση;",
    ],
    steps: [
      ["Δημιουργήστε την ομάδα", "Η ομάδα είναι δική της κοινότητα. Δεν ανακατεύεται με σύλλογο ή κτίριο."],
      ["Εγκρίνετε ποιος ανήκει", "Μόνο όσοι αφήσετε μέσα βλέπουν την ερώτηση."],
      ["Διαβάστε το αποτέλεσμα, όχι την αίθουσα", "Οι ψήφοι μένουν σφραγισμένες μέχρι το τέλος, μετά όλοι βλέπουν τους ίδιους αριθμούς."],
    ],
    faq: [
      [
        "Θα δει ο προϊστάμενος πώς ψήφισα;",
        "Όχι. Η δημοσκόπηση καταγράφει ότι ψηφίσατε, όχι τι διαλέξατε. Αυτό ισχύει και για διαχειριστές.",
      ],
      [
        "Μπορούμε να τρέξουμε περισσότερες από μία ερωτήσεις;",
        "Ναι. Κάθε ερώτηση είναι δική της ψηφοφορία, με δική της προθεσμία και κανόνα μίας ψήφου.",
      ],
      [
        "Χρειάζεται επί πληρωμή πλάνο για να το δοκιμάσει η ομάδα;",
        "Όχι. Μια μικρή ομάδα ξεκινά στο Free και αναβαθμίζει όταν ξεπεράσει τα όρια.",
      ],
    ],
    ogTitle: "Ιδιωτικές δημοσκοπήσεις για ομάδες.",
    ogSubtitle: "Μία ψήφος ο καθένας. Δεν αποφασίζει η πιο δυνατή φωνή.",
  },
  {
    slug: "associations",
    label: "Σωματεία και ενώσεις",
    title: "Ψηφοφορία για σωματεία και ενώσεις",
    description:
      "Επίσημες ψηφοφορίες για σωματείο ή ένωση: καθαρός κατάλογος μελών, μυστικά ψηφοδέλτια, και αποτελέσματα για τα πρακτικά.",
    eyebrow: "Σωματεία και ενώσεις",
    headline: "Επίσημη ψηφοφορία",
    accent: "με αρχείο για τα πρακτικά",
    intro:
      "Ένα σωματείο χρειάζεται κατάλογο μελών, ένα ψηφοδέλτιο για τον καθένα, και αποτέλεσμα που βγάζει νόημα όταν το ρωτήσουν του χρόνου. Το Community Vote κρατά την ψηφοφορία ιδιωτική όσο είναι ανοιχτή και αφήνει τους αριθμούς στο ιστορικό όταν κλείσει.",
    questionsTitle: "Ερωτήσεις που ψηφίζει πραγματικά ένα σωματείο",
    questions: [
      "Υιοθέτηση της πρότασης, ή απόρριψη;",
      "Εκλογή αξιωματούχων για την επόμενη θητεία.",
      "Έγκριση των εισφορών για τον επόμενο χρόνο.",
      "Αποδοχή της προτεινόμενης αλλαγής στους κανόνες.",
    ],
    steps: [
      ["Κλειδώστε τον κατάλογο μελών", "Προσκαλέστε ανθρώπους, μετά εγκρίνετέ τους. Μόνο εγκεκριμένα μέλη παίρνουν ψηφοδέλτιο."],
      ["Ανοίξτε την ψηφοφορία για καθορισμένο χρόνο", "Ξεκινά και τελειώνει όταν πείτε εσείς. Κανείς δεν βλέπει την καταμέτρηση όσο είναι ζωντανή."],
      ["Κρατήστε το αποτέλεσμα", "Οι αριθμοί μένουν στο ιστορικό της κοινότητας, έτοιμοι για τα πρακτικά."],
    ],
    faq: [
      [
        "Μπορούν οι αξιωματούχοι να δουν μεμονωμένα ψηφοδέλτια;",
        "Όχι. Βλέπουν ποιος εγκρίθηκε και ποιος ψήφισε, όχι πώς ψήφισε κανείς.",
      ],
      [
        "Μπορεί μέλος να ψηφίσει μετά την προθεσμία;",
        "Όχι. Όταν περάσει η ώρα λήξης, η ψηφοφορία κλείνει και το αποτέλεσμα δημοσιεύεται.",
      ],
      [
        "Είναι αυτό σύστημα κρατικών εκλογών;",
        "Όχι. Είναι για ιδιωτικές ομάδες: σωματεία, ενώσεις, συλλόγους και παρόμοιους οργανισμούς μελών.",
      ],
    ],
    ogTitle: "Επίσημες ψηφοφορίες για σωματεία και ενώσεις.",
    ogSubtitle: "Καθαρός κατάλογος μελών. Μυστικά ψηφοδέλτια. Πρακτικά που κρατάτε.",
  },
];

export function getAudiences(locale: "en" | "el" = "en") {
  return locale === "el" ? AUDIENCES_EL : AUDIENCES;
}

export function audienceBySlug(slug: string, locale: "en" | "el" = "en") {
  return getAudiences(locale).find((audience) => audience.slug === slug);
}
