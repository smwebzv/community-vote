import type { Locale } from "./config";

/**
 * Copy for the home page (the Figma design), the public header and footer.
 * Only what messages.ts and ui.ts don't already say: plan features, the
 * pay-per-vote lines, the questions and the footer links come from there, so
 * the home page and the pricing page always state the same facts.
 */
export type LandingCopy = {
  nav: {
    /** Name of the header's link list, for screen readers. */
    main: string;
    about: string;
    contact: string;
    menu: string;
    close: string;
  };
  hero: { title: string; lead: string; cta: string };
  why: { title: string; lead: string; cards: { title: string; body: string }[] };
  how: { title: string; steps: { title: string; body: string }[] };
  pricing: {
    perMonth: string;
    startFree: string;
    /** "Choose {plan}". */
    choose: string;
    contactKicker: string;
    contactTitle: string;
    contactBody: string;
  };
  about: { title: string; lead: string; items: { title: string; body: string }[] };
  faq: { title: string; lead: string };
  closing: { title: string; body: string; cta: string };
  footer: { tagline: string; getInTouch: string; communities: string; legal: string; rights: string };
};

const en: LandingCopy = {
  nav: {
    main: "Main",
    about: "About",
    contact: "Contact",
    menu: "Open menu",
    close: "Close menu",
  },
  hero: {
    title: "A Community Begins with a Single Voice",
    lead: "Important decisions deserve more than messages in a WhatsApp group. Organize official votes for your community simply, securely, and without confusion.",
    cta: "Start Your First Vote",
  },
  why: {
    title: "Voting with Integrity",
    lead: "Every community member has an equal right to vote, a right to privacy, and the assurance that the final results reflect the true will of the community.",
    cards: [
      {
        title: "One member, one vote",
        body: "Only approved members are eligible to vote, with one vote per person.",
      },
      {
        title: "Fully Secret Ballots",
        body: "The system records that someone voted, never what they chose.",
      },
      {
        title: "Transparent Results",
        body: "Results stay hidden until voting closes, then become visible to all members.",
      },
    ],
  },
  how: {
    title: "Your First Vote in Three Steps",
    steps: [
      {
        title: "Create your community",
        body: "Set up a private space for your building, association, club or group. Keep each community separate and organized.",
      },
      {
        title: "Invite and approve members",
        body: "Share an invite link or send invitations by email, then approve each person before they can participate.",
      },
      {
        title: "Launch the vote",
        body: "Set your question, add options, and define the voting period. Results remain sealed until everyone can view the final outcome.",
      },
    ],
  },
  pricing: {
    perMonth: "/ per month",
    startFree: "Start for Free",
    choose: "Choose {plan}",
    contactKicker: "Custom",
    contactTitle: "More than 250 voters, or something else in mind?",
    contactBody: "Tell us what you run. We'll set limits and extras that fit, with dedicated support.",
  },
  about: {
    title: "Built for Communities Where Trust Matters",
    lead: "Organize private, one-person-one-vote elections with secret ballots, results sealed until voting ends, and a printable record for official minutes.",
    items: [
      { title: "Buildings and HOAs", body: "Vote on repairs, budgets, contractors and building rules." },
      { title: "Clubs and Societies", body: "Elect board members, plan trips and choose new equipment." },
      { title: "Teams at Work", body: "Make shared decisions on tools, schedules and activities." },
      { title: "Associations and Unions", body: "Hold formal votes with verified members and a recorded result." },
    ],
  },
  faq: {
    title: "Before You Cast Your First Vote",
    lead: "From ballot privacy to official results, find answers to the most common questions about community voting.",
  },
  closing: {
    title: "Your Community’s Next Decision Starts Here",
    body: "Create a space where every member has an equal voice and every decision is made with confidence. Start your first vote for free.",
    cta: "Create Your Community",
  },
  footer: {
    tagline: "Private voting for communities. Every member. Every voice.",
    getInTouch: "Get in touch",
    communities: "Communities",
    legal: "Legal & Security",
    rights: "All rights reserved.",
  },
};

const el: LandingCopy = {
  nav: {
    main: "Κύριο μενού",
    about: "Σχετικά",
    contact: "Επικοινωνία",
    menu: "Άνοιγμα μενού",
    close: "Κλείσιμο μενού",
  },
  hero: {
    title: "Μια κοινότητα ξεκινά με μία φωνή",
    lead: "Οι σημαντικές αποφάσεις αξίζουν κάτι περισσότερο από μηνύματα σε μια ομάδα WhatsApp. Οργανώστε επίσημες ψηφοφορίες για την κοινότητά σας, απλά, με ασφάλεια και χωρίς σύγχυση.",
    cta: "Ξεκινήστε την πρώτη ψηφοφορία",
  },
  why: {
    title: "Ψηφοφορία με ακεραιότητα",
    lead: "Κάθε μέλος της κοινότητας έχει ίσο δικαίωμα ψήφου, δικαίωμα στην ιδιωτικότητα και τη βεβαιότητα ότι το τελικό αποτέλεσμα δείχνει την πραγματική βούληση της κοινότητας.",
    cards: [
      {
        title: "Ένα μέλος, μία ψήφος",
        body: "Ψηφίζουν μόνο εγκεκριμένα μέλη, με μία ψήφο ο καθένας.",
      },
      {
        title: "Απόλυτα μυστική ψήφος",
        body: "Το σύστημα καταγράφει ότι κάποιος ψήφισε, ποτέ τι επέλεξε.",
      },
      {
        title: "Διαφανή αποτελέσματα",
        body: "Τα αποτελέσματα μένουν κρυφά μέχρι τη λήξη και μετά τα βλέπουν όλα τα μέλη.",
      },
    ],
  },
  how: {
    title: "Η πρώτη σας ψηφοφορία σε τρία βήματα",
    steps: [
      {
        title: "Δημιουργήστε την κοινότητα",
        body: "Φτιάξτε ιδιωτικό χώρο για το κτίριο, το σωματείο, τον σύλλογο ή την ομάδα σας. Κάθε κοινότητα μένει χωριστή και οργανωμένη.",
      },
      {
        title: "Προσκαλέστε και εγκρίνετε μέλη",
        body: "Μοιραστείτε έναν σύνδεσμο ή στείλτε προσκλήσεις με email και εγκρίνετε τον καθένα πριν συμμετάσχει.",
      },
      {
        title: "Ξεκινήστε την ψηφοφορία",
        body: "Γράψτε την ερώτηση, προσθέστε επιλογές και ορίστε πότε ανοίγει και κλείνει. Τα αποτελέσματα μένουν σφραγισμένα μέχρι να τα δουν όλοι μαζί.",
      },
    ],
  },
  pricing: {
    perMonth: "/ μήνα",
    startFree: "Ξεκινήστε δωρεάν",
    choose: "Επιλέξτε {plan}",
    contactKicker: "Προσαρμοσμένο",
    contactTitle: "Πάνω από 250 ψηφοφόροι ή κάτι άλλο στο μυαλό σας;",
    contactBody: "Πείτε μας τι οργανώνετε. Ορίζουμε όρια και επιπλέον λειτουργίες που σας ταιριάζουν, με αποκλειστική υποστήριξη.",
  },
  about: {
    title: "Για κοινότητες όπου μετράει η εμπιστοσύνη",
    lead: "Οργανώστε ιδιωτικές ψηφοφορίες ένα-μέλος-μία-ψήφος με μυστικά ψηφοδέλτια, αποτελέσματα σφραγισμένα μέχρι τη λήξη και πρακτικό για εκτύπωση.",
    items: [
      { title: "Κτίρια και πολυκατοικίες", body: "Ψηφίστε επισκευές, προϋπολογισμούς, εργολάβους και κανονισμούς." },
      { title: "Σύλλογοι", body: "Εκλέξτε διοικητικό συμβούλιο, οργανώστε εκδρομές, διαλέξτε νέο εξοπλισμό." },
      { title: "Ομάδες στη δουλειά", body: "Κοινές αποφάσεις για εργαλεία, προγράμματα και δραστηριότητες." },
      { title: "Σωματεία και ενώσεις", body: "Επίσημες ψηφοφορίες με επαληθευμένα μέλη και καταγεγραμμένο αποτέλεσμα." },
    ],
  },
  faq: {
    title: "Πριν ρίξετε την πρώτη σας ψήφο",
    lead: "Από το απόρρητο της ψήφου έως τα επίσημα αποτελέσματα: απαντήσεις στις πιο συχνές ερωτήσεις για τις ψηφοφορίες κοινότητας.",
  },
  closing: {
    title: "Η επόμενη απόφαση της κοινότητάς σας ξεκινά εδώ",
    body: "Δημιουργήστε έναν χώρο όπου κάθε μέλος έχει ίση φωνή και κάθε απόφαση παίρνεται με σιγουριά. Ξεκινήστε την πρώτη σας ψηφοφορία δωρεάν.",
    cta: "Δημιουργήστε την κοινότητά σας",
  },
  footer: {
    tagline: "Ιδιωτική ψηφοφορία για κοινότητες. Κάθε μέλος. Κάθε φωνή.",
    getInTouch: "Επικοινωνία",
    communities: "Κοινότητες",
    legal: "Νομικά & ασφάλεια",
    rights: "Με την επιφύλαξη παντός δικαιώματος.",
  },
};

const copies: Record<Locale, LandingCopy> = { en, el };

export function landingCopy(locale: Locale): LandingCopy {
  return copies[locale] ?? en;
}
