import type { Locale } from "./config";
import type { LegalSection } from "./legal";

export type GuideDoc = {
  metaTitle: string;
  metaDesc: string;
  eyebrow: string;
  title: string;
  intro: string;
  sections: LegalSection[];
};

const compareEn: GuideDoc = {
  metaTitle: "Community Vote vs WhatsApp vs Google Forms",
  metaDesc:
    "Compare Community Vote with WhatsApp and Google Forms for private member voting, secret ballots, approved voters, and trusted final results.",
  eyebrow: "Compare",
  title: "Community Vote vs WhatsApp and Google Forms",
  intro:
    "If the decision actually matters, a chat thread or generic form usually isn’t enough. Here’s how Community Vote compares when you need private, structured, one-person-one-vote decision-making.",
  sections: [
    {
      title: "The short version",
      paragraphs: [
        "WhatsApp is fast, but messy. Google Forms is flexible, but informal. Community Vote is built specifically for private member voting where voter approval, ballot privacy, and a trusted final result matter.",
      ],
      list: [
        "**WhatsApp** — best for casual chat and quick discussion. Weakness: poor structure for real decisions.",
        "**Google Forms** — best for simple surveys and open responses. Weakness: weak control over who participates.",
        "**Community Vote** — best for official private voting for communities and member groups. More structured by design.",
      ],
    },
    {
      title: "Community Vote vs WhatsApp",
      paragraphs: [
        "WhatsApp is great for conversation. It is not great for formal decisions. If your group is voting on repairs, budgets, rules, leadership, or shared expenses, chat replies quickly become hard to trust.",
      ],
      lead: "WhatsApp",
      list: [
        "Questions get buried in long threads",
        "Not everyone sees the message",
        "People can reply multiple times",
        "Voting is mixed with side conversations",
        "Someone has to count replies manually",
        "No clear audit trail",
        "Easy to argue about what was actually decided",
      ],
      after: [
        "Community Vote gives you one dedicated ballot per decision, only approved members, one vote per person, ballots separate from discussion noise, no manual counting, results sealed while voting is live, and a final result published clearly for everyone.",
        "Use WhatsApp for discussion. Use Community Vote for the decision.",
      ],
    },
    {
      title: "Community Vote vs Google Forms",
      paragraphs: [
        "Google Forms is useful for collecting responses. Official member voting needs more than a survey tool. If you’re collecting opinions, Forms works. If you need a private decision process with approved participants and a trusted final result, Community Vote is a better fit.",
      ],
      lead: "Google Forms",
      list: [
        "Built for surveys, not formal community votes",
        "Links can be shared beyond the intended group",
        "Weak membership approval workflow",
        "Ballot privacy depends on setup choices",
        "Often feels too informal for governance decisions",
        "Limited sense of a permanent community voting record",
      ],
      after: [
        "Community Vote is built specifically for member voting: access starts with approved participants, one vote per member, secret ballots as a core workflow, sealed results until voting closes, and a final result that lives inside community history.",
        "Google Forms collects responses. Community Vote helps communities decide.",
      ],
    },
    {
      title: "Which tool should you use?",
      list: [
        "**Use WhatsApp** if you just want a quick informal discussion and don’t care about vote structure.",
        "**Use Google Forms** if you want a basic survey or feedback form and strict voter control doesn’t matter.",
        "**Use Community Vote** if the decision affects your group, the voter list matters, and the final result needs to be accepted and remembered.",
      ],
    },
    {
      title: "Best for groups that need trusted outcomes",
      paragraphs: [
        "Community Vote works best when the decision is private, the participant list matters, and the final result may be questioned later: buildings and HOAs, resident associations, clubs and societies, member organizations, associations and unions.",
      ],
    },
  ],
};

const compareEl: GuideDoc = {
  metaTitle: "Community Vote vs WhatsApp vs Google Forms",
  metaDesc:
    "Συγκρίνετε το Community Vote με WhatsApp και Google Forms για ιδιωτική ψηφοφορία μελών, μυστικά ψηφοδέλτια, εγκεκριμένους ψηφοφόρους και αξιόπιστο τελικό αποτέλεσμα.",
  eyebrow: "Σύγκριση",
  title: "Community Vote vs WhatsApp και Google Forms",
  intro:
    "Αν η απόφαση μετράει πραγματικά, ένα νήμα στο chat ή μια γενική φόρμα συνήθως δεν αρκεί. Δείτε πώς συγκρίνεται το Community Vote όταν χρειάζεστε ιδιωτική, δομημένη ψηφοφορία ένα-μέλος-μία-ψήφος.",
  sections: [
    {
      title: "Με λίγα λόγια",
      paragraphs: [
        "Το WhatsApp είναι γρήγορο, αλλά χαοτικό. Τα Google Forms είναι ευέλικτα, αλλά άτυπα. Το Community Vote είναι φτιαγμένο για ιδιωτική ψηφοφορία μελών, όπου μετράει η έγκριση ψηφοφόρων, η ιδιωτικότητα του ψηφοδελτίου και ένα αποτέλεσμα που όλοι εμπιστεύονται.",
      ],
      list: [
        "**WhatsApp** — για χαλαρή συζήτηση. Αδυναμία: κακή δομή για πραγματικές αποφάσεις.",
        "**Google Forms** — για απλά ερωτηματολόγια. Αδυναμία: αδύναμος έλεγχος του ποιος συμμετέχει.",
        "**Community Vote** — για επίσημη ιδιωτική ψηφοφορία κοινοτήτων. Πιο δομημένο by design.",
      ],
    },
    {
      title: "Community Vote vs WhatsApp",
      paragraphs: [
        "Το WhatsApp είναι καλό για συζήτηση. Δεν είναι καλό για επίσημες αποφάσεις. Αν η ομάδα ψηφίζει επισκευές, προϋπολογισμούς, κανονισμούς ή έξοδα, οι απαντήσεις στο chat γρήγορα δεν εμπιστεύονται.",
      ],
      lead: "WhatsApp",
      list: [
        "Οι ερωτήσεις χάνονται σε μακριά νήματα",
        "Δεν βλέπουν όλοι το μήνυμα",
        "Μπορούν να απαντήσουν πολλές φορές",
        "Η ψηφοφορία ανακατεύεται με παράπλευρες συζητήσεις",
        "Κάποιος μετράει απαντήσεις στο χέρι",
        "Δεν υπάρχει καθαρό αρχείο",
        "Εύκολο να αμφισβητηθεί τι αποφασίστηκε",
      ],
      after: [
        "Το Community Vote δίνει ένα ψηφοδέλτιο ανά απόφαση, μόνο εγκεκριμένα μέλη, μία ψήφο ανά άτομο, χωρίς χειροκίνητη καταμέτρηση, σφραγισμένα αποτελέσματα όσο διαρκεί η ψηφοφορία, και ένα τελικό αποτέλεσμα που βλέπουν όλοι.",
        "Χρησιμοποιήστε WhatsApp για συζήτηση. Χρησιμοποιήστε Community Vote για την απόφαση.",
      ],
    },
    {
      title: "Community Vote vs Google Forms",
      paragraphs: [
        "Τα Google Forms μαζεύουν απαντήσεις. Η επίσημη ψηφοφορία μελών χρειάζεται κάτι παραπάνω από εργαλείο έρευνας.",
      ],
      lead: "Google Forms",
      list: [
        "Φτιαγμένο για surveys, όχι για επίσημες ψηφοφορίες κοινότητας",
        "Ο σύνδεσμος μοιράζεται εύκολα εκτός ομάδας",
        "Αδύναμη ροή έγκρισης μελών",
        "Η ιδιωτικότητα εξαρτάται από τις ρυθμίσεις",
        "Συχνά φαίνεται άτυπο για αποφάσεις διακυβέρνησης",
        "Δεν υπάρχει μόνιμο ιστορικό ψηφοφοριών της κοινότητας",
      ],
      after: [
        "Το Community Vote είναι φτιαγμένο για ψηφοφορία μελών: πρόσβαση μετά από έγκριση, μία ψήφος ανά μέλος, μυστικά ψηφοδέλτια, σφραγισμένα αποτελέσματα μέχρι το κλείσιμο, και τελικό αποτέλεσμα στο ιστορικό της κοινότητας.",
        "Τα Google Forms μαζεύουν απαντήσεις. Το Community Vote βοηθά την κοινότητα να αποφασίσει.",
      ],
    },
    {
      title: "Ποιο εργαλείο να χρησιμοποιήσετε;",
      list: [
        "**WhatsApp** αν θέλετε γρήγορη άτυπη συζήτηση και δεν σας νοιάζει η δομή της ψηφοφορίας.",
        "**Google Forms** αν θέλετε απλό ερωτηματολόγιο και ο αυστηρός έλεγχος ψηφοφόρων δεν μετράει.",
        "**Community Vote** αν η απόφαση αφορά την ομάδα, μετράει η λίστα ψηφοφόρων και το αποτέλεσμα πρέπει να μείνει αποδεκτό.",
      ],
    },
    {
      title: "Για ομάδες που χρειάζονται αξιόπιστο αποτέλεσμα",
      paragraphs: [
        "Το Community Vote δουλεύει καλύτερα όταν η απόφαση είναι ιδιωτική, μετράει ποιος συμμετέχει και το αποτέλεσμα μπορεί να αμφισβητηθεί αργότερα: κτίρια και πολυκατοικίες, ενώσεις κατοίκων, σύλλογοι, οργανισμοί μελών, σωματεία και ενώσεις.",
      ],
    },
  ],
};

const anonymityEn: GuideDoc = {
  metaTitle: "How the Secret Ballot Works",
  metaDesc:
    "Learn how Community Vote protects ballot privacy while enforcing one vote per approved member and publishing a clear final result for your community.",
  eyebrow: "Trust",
  title: "How the secret ballot works in Community Vote",
  intro:
    "Community Vote is designed so your community can verify who participated without exposing how any individual voted.",
  sections: [
    {
      title: "Short answer: admins can see who voted, but not what they voted for",
      paragraphs: [
        "Community Vote separates participation from ballot choice. Your community can verify turnout and confirm that each approved member voted only once, while still protecting the privacy of each person’s selection.",
      ],
      lead: "What members can trust",
      list: [
        "The system records whether a member voted",
        "The system enforces one vote per approved member",
        "The system does not reveal which option a specific member selected",
      ],
    },
    {
      title: "Why a secret ballot matters in community voting",
      paragraphs: [
        "People hesitate to vote honestly if they think their choice might be exposed later. That becomes especially important for building repairs, spending, rule changes, board elections, contractor selection, and other sensitive group issues.",
        "When people trust the privacy of the ballot, participation tends to be more honest and the result is easier to accept.",
      ],
    },
    {
      title: "What admins can see",
      paragraphs: [
        "Admins need enough visibility to manage the process, but not enough to compromise ballot privacy.",
      ],
      list: [
        "Who has joined the community",
        "Which members have been approved",
        "Whether a member has voted",
        "Total turnout",
        "The final result after the vote closes",
      ],
      after: [
        "Admins cannot see which option a specific person chose, a member-by-member list of ballot selections, or a live running tally while voting is still open. Admins manage access and participation, not private ballot choices.",
      ],
    },
    {
      title: "What members can see",
      list: [
        "The vote question and available options",
        "Whether the election is live or closed",
        "The final result after closing",
        "Turnout for the community vote",
      ],
      after: [
        "Members cannot see how any individual voted, or live results while the election is still open.",
      ],
    },
    {
      title: "How private voting works step by step",
      list: [
        "Members register and are approved. Only approved members can enter the community and access elections.",
        "The admin launches the vote with the question, options and schedule.",
        "Each approved member votes once. The system enforces one ballot per member.",
        "Choices stay private while voting is open. There is no public running tally.",
        "The final result is published after closing, as a completed vote — not as individual ballots.",
      ],
    },
    {
      title: "What a secret ballot does not mean",
      paragraphs: [
        "A secret ballot does not mean “anything goes” or “nobody knows who participated.” Community Vote still preserves accountability where it matters.",
      ],
      list: [
        "Outsiders cannot vote",
        "Members cannot vote multiple times",
        "Admins keep control over membership approval",
        "The community can still see turnout",
        "The process stays verifiable",
      ],
      after: ["The goal is private choice, not an unstructured process."],
    },
    {
      title: "Common questions about the secret ballot",
      list: [
        "**Can the admin see who I voted for?** No. Admins can see whether you voted, but not which option you selected.",
        "**Can other members see who I voted for?** No. Individual ballot choices are not shown to other members.",
        "**Can people see live results before the vote ends?** No. Results stay sealed until the election closes.",
        "**Why track who voted at all?** Tracking participation lets the system enforce one vote per approved member and show turnout without exposing ballot choices.",
        "**Is turnout visible?** Yes. The community can see overall participation, but not individual voting choices.",
      ],
    },
  ],
};

const anonymityEl: GuideDoc = {
  metaTitle: "Πώς δουλεύει η μυστική ψηφοφορία",
  metaDesc:
    "Πώς το Community Vote προστατεύει την ιδιωτικότητα του ψηφοδελτίου, επιβάλλει μία ψήφο ανά εγκεκριμένο μέλος και δημοσιεύει καθαρό τελικό αποτέλεσμα.",
  eyebrow: "Εμπιστοσύνη",
  title: "Πώς δουλεύει η μυστική ψηφοφορία στο Community Vote",
  intro:
    "Το Community Vote είναι σχεδιασμένο ώστε η κοινότητα να επιβεβαιώνει ποιος συμμετείχε, χωρίς να φαίνεται πώς ψήφισε ο καθένας.",
  sections: [
    {
      title: "Σύντομη απάντηση: ο διαχειριστής βλέπει ποιος ψήφισε, όχι τι ψήφισε",
      paragraphs: [
        "Το Community Vote χωρίζει τη συμμετοχή από την επιλογή στο ψηφοδέλτιο. Η κοινότητα επιβεβαιώνει τη συμμετοχή και ότι κάθε εγκεκριμένο μέλος ψήφισε μία φορά, ενώ η επιλογή του καθενός μένει ιδιωτική.",
      ],
      lead: "Τι μπορούν να εμπιστευτούν τα μέλη",
      list: [
        "Το σύστημα καταγράφει αν ένα μέλος ψήφισε",
        "Το σύστημα επιβάλλει μία ψήφο ανά εγκεκριμένο μέλος",
        "Το σύστημα δεν αποκαλύπτει ποια επιλογή διάλεξε συγκεκριμένο μέλος",
      ],
    },
    {
      title: "Γιατί μετράει η μυστική ψηφοφορία",
      paragraphs: [
        "Οι άνθρωποι διστάζουν να ψηφίσουν ειλικρινά αν φοβούνται ότι η επιλογή τους θα φανεί αργότερα. Αυτό μετράει ιδιαίτερα σε επισκευές, δαπάνες, κανονισμούς, εκλογές συμβουλίου και επιλογή εργολάβου.",
        "Όταν εμπιστεύονται την ιδιωτικότητα του ψηφοδελτίου, η συμμετοχή είναι πιο ειλικρινής και το αποτέλεσμα πιο εύκολο να γίνει αποδεκτό.",
      ],
    },
    {
      title: "Τι βλέπουν οι διαχειριστές",
      list: [
        "Ποιος μπήκε στην κοινότητα",
        "Ποια μέλη έχουν εγκριθεί",
        "Αν ένα μέλος έχει ψηφίσει",
        "Συνολική συμμετοχή",
        "Το τελικό αποτέλεσμα όταν κλείσει η ψηφοφορία",
      ],
      after: [
        "Οι διαχειριστές δεν βλέπουν ποια επιλογή διάλεξε κάποιος, ούτε ζωντανή καταμέτρηση όσο η ψηφοφορία είναι ανοιχτή. Διαχειρίζονται την πρόσβαση και τη συμμετοχή, όχι τις ιδιωτικές επιλογές.",
      ],
    },
    {
      title: "Τι βλέπουν τα μέλη",
      list: [
        "Την ερώτηση και τις επιλογές",
        "Αν η ψηφοφορία είναι ανοιχτή ή κλειστή",
        "Το τελικό αποτέλεσμα μετά το κλείσιμο",
        "Τη συμμετοχή της κοινότητας",
      ],
      after: [
        "Τα μέλη δεν βλέπουν πώς ψήφισε κάποιος άλλος, ούτε ζωντανά αποτελέσματα όσο διαρκεί η ψηφοφορία.",
      ],
    },
    {
      title: "Πώς δουλεύει βήμα-βήμα",
      list: [
        "Τα μέλη εγγράφονται και εγκρίνονται. Μόνο εγκεκριμένα μέλη μπαίνουν στην κοινότητα και στις ψηφοφορίες.",
        "Ο διαχειριστής ανοίγει την ψηφοφορία με ερώτηση, επιλογές και πρόγραμμα.",
        "Κάθε εγκεκριμένο μέλος ψηφίζει μία φορά.",
        "Οι επιλογές μένουν ιδιωτικές όσο η ψηφοφορία είναι ανοιχτή.",
        "Το τελικό αποτέλεσμα δημοσιεύεται μετά το κλείσιμο, ως ολοκληρωμένη ψηφοφορία — όχι ως μεμονωμένα ψηφοδέλτια.",
      ],
    },
    {
      title: "Τι δεν σημαίνει μυστική ψηφοφορία",
      paragraphs: [
        "Δεν σημαίνει ότι ψηφίζει όποιος θέλει ή ότι κανείς δεν ξέρει ποιος συμμετείχε. Η λογοδοσία μένει εκεί που μετράει.",
      ],
      list: [
        "Οι εξωτερικοί δεν ψηφίζουν",
        "Τα μέλη δεν ψηφίζουν πολλές φορές",
        "Οι διαχειριστές κρατούν τον έλεγχο έγκρισης",
        "Η κοινότητα βλέπει τη συμμετοχή",
        "Η διαδικασία μένει επαληθεύσιμη",
      ],
    },
    {
      title: "Συχνές ερωτήσεις",
      list: [
        "**Βλέπει ο διαχειριστής τι ψήφισα;** Όχι. Βλέπει αν ψηφίσατε, όχι ποια επιλογή.",
        "**Βλέπουν άλλα μέλη τι ψήφισα;** Όχι.",
        "**Φαίνονται ζωντανά αποτελέσματα πριν τη λήξη;** Όχι. Μένουν σφραγισμένα μέχρι να κλείσει η ψηφοφορία.",
        "**Γιατί να καταγράφεται ποιος ψήφισε;** Για μία ψήφο ανά μέλος και για συμμετοχή χωρίς να φανούν οι επιλογές.",
        "**Φαίνεται η συμμετοχή;** Ναι, συνολικά, όχι οι ατομικές επιλογές.",
      ],
    },
  ],
};

const securityEn: GuideDoc = {
  metaTitle: "Security & Privacy",
  metaDesc:
    "Learn how Community Vote helps protect private community voting with approved-member access, secret ballots, sealed live results, and clear final outcomes.",
  eyebrow: "Trust & Security",
  title: "Security and privacy for community voting that needs to be taken seriously",
  intro:
    "Community Vote is built to help buildings, associations, and member groups run private votes with controlled access, protected ballot privacy, and clear final results.",
  sections: [
    {
      title: "Built for decisions where trust matters",
      paragraphs: [
        "Community voting often involves sensitive issues: repairs, budgets, building rules, contractor decisions, leadership elections, and other questions that can affect real people and shared money.",
        "The process has to help your group trust who was allowed to participate, that each person voted once, that ballot choices remain private, and that the final result is clear and consistent.",
      ],
    },
    {
      title: "What the platform is designed to protect",
      list: [
        "**Member access** — only approved members should access private community voting.",
        "**Ballot privacy** — individual vote choices should remain private.",
        "**Vote integrity** — each approved member should vote once per election.",
        "**Result clarity** — the final result should be visible after the vote closes.",
        "**Process trust** — the group should trust the structure of the process, not just the outcome.",
      ],
    },
    {
      title: "Private communities with controlled access",
      paragraphs: [
        "Voting happens inside a private community space, not in a public thread or open poll.",
      ],
      list: [
        "Communities are separated from one another",
        "Members register before participating",
        "Admins approve who can join a community",
        "Only approved members can access private votes",
        "Elections stay restricted to the relevant group",
      ],
    },
    {
      title: "Ballot privacy by design",
      paragraphs: [
        "Participation and ballot choice are treated separately: the system can track whether a member voted and enforce one vote per approved member, without exposing which option that member selected.",
        "Admins can see who voted. Admins cannot see what a specific person voted for.",
      ],
    },
    {
      title: "Results stay sealed while voting is still open",
      paragraphs: [
        "Live running tallies can influence voter behavior or create pressure before everyone has had a chance to participate. Results stay hidden while the election is live, then one clear final result is published after the deadline.",
      ],
    },
    {
      title: "One approved member, one vote",
      list: [
        "Members must be approved before participating",
        "Each approved member gets one ballot per election",
        "Voting is tied to member participation status",
        "Final turnout can be shown without revealing individual ballot choices",
      ],
    },
    {
      title: "What admins control — and what they do not",
      paragraphs: [
        "Admins can create and manage communities, approve members, create votes, define options and deadlines, see whether a member participated, and view the final result after closing.",
      ],
      after: [
        "Admins cannot see how a specific member voted, reveal private ballot choices to the community, or view a live public tally while the election is still open. Admins manage the process, not private ballot choices.",
      ],
    },
    {
      title: "Security and privacy questions",
      list: [
        "**Can admins see who I voted for?** No. Admins can see whether a member voted, but not which option they selected.",
        "**Can other members see how I voted?** No.",
        "**Can outsiders access a private community vote?** Only approved members can access private community elections.",
        "**Can someone vote more than once?** No. Each approved member gets one vote per election.",
        "**Are live results visible before the vote ends?** No. Results stay sealed while the election is open.",
        "**Why track who voted at all?** To enforce one vote per approved member and show turnout without exposing ballot choices.",
      ],
    },
  ],
};

const securityEl: GuideDoc = {
  metaTitle: "Ασφάλεια και απόρρητο",
  metaDesc:
    "Πώς το Community Vote προστατεύει την ιδιωτική ψηφοφορία κοινότητας: πρόσβαση εγκεκριμένων μελών, μυστικά ψηφοδέλτια, σφραγισμένα αποτελέσματα και καθαρό τελικό αποτέλεσμα.",
  eyebrow: "Εμπιστοσύνη και ασφάλεια",
  title: "Ασφάλεια και απόρρητο για ψηφοφορίες που πρέπει να λαμβάνονται σοβαρά",
  intro:
    "Το Community Vote βοηθά κτίρια, σωματεία και ομάδες μελών να τρέχουν ιδιωτικές ψηφοφορίες με ελεγχόμενη πρόσβαση, προστατευμένη ιδιωτικότητα ψηφοδελτίου και καθαρά τελικά αποτελέσματα.",
  sections: [
    {
      title: "Για αποφάσεις όπου μετράει η εμπιστοσύνη",
      paragraphs: [
        "Οι ψηφοφορίες κοινότητας συχνά αφορούν ευαίσθητα θέματα: επισκευές, προϋπολογισμούς, κανονισμούς, εργολάβους, εκλογές διοίκησης — θέματα που επηρεάζουν ανθρώπους και κοινά χρήματα.",
        "Η διαδικασία πρέπει να βοηθά την ομάδα να εμπιστεύεται ποιος επιτράπηκε να συμμετάσχει, ότι ο καθένας ψήφισε μία φορά, ότι οι επιλογές μένουν ιδιωτικές και ότι το τελικό αποτέλεσμα είναι σαφές.",
      ],
    },
    {
      title: "Τι είναι σχεδιασμένο να προστατεύει",
      list: [
        "**Πρόσβαση μελών** — μόνο εγκεκριμένα μέλη στις ιδιωτικές ψηφοφορίες.",
        "**Ιδιωτικότητα ψηφοδελτίου** — οι ατομικές επιλογές μένουν ιδιωτικές.",
        "**Ακεραιότητα ψήφου** — ένα ψηφοδέλτιο ανά εγκεκριμένο μέλος.",
        "**Σαφήνεια αποτελέσματος** — το τελικό αποτέλεσμα φαίνεται μετά το κλείσιμο.",
        "**Εμπιστοσύνη στη διαδικασία** — η ομάδα εμπιστεύεται τη δομή, όχι μόνο το αποτέλεσμα.",
      ],
    },
    {
      title: "Ιδιωτικές κοινότητες με ελεγχόμενη πρόσβαση",
      list: [
        "Οι κοινότητες είναι χωριστές μεταξύ τους",
        "Τα μέλη εγγράφονται πριν συμμετάσχουν",
        "Οι διαχειριστές εγκρίνουν ποιος μπαίνει",
        "Μόνο εγκεκριμένα μέλη βλέπουν τις ιδιωτικές ψηφοφορίες",
        "Οι ψηφοφορίες μένουν στην αρμόδια ομάδα",
      ],
    },
    {
      title: "Ιδιωτικότητα ψηφοδελτίου by design",
      paragraphs: [
        "Η συμμετοχή και η επιλογή χωρίζονται: το σύστημα καταγράφει αν κάποιος ψήφισε και επιβάλλει μία ψήφο, χωρίς να δείξει ποια επιλογή διάλεξε.",
        "Οι διαχειριστές βλέπουν ποιος ψήφισε. Δεν βλέπουν τι ψήφισε συγκεκριμένο άτομο.",
      ],
    },
    {
      title: "Τα αποτελέσματα μένουν σφραγισμένα όσο η ψηφοφορία είναι ανοιχτή",
      paragraphs: [
        "Η ζωντανή καταμέτρηση μπορεί να επηρεάσει συμπεριφορά ή να δημιουργήσει πίεση πριν ψηφίσουν όλοι. Τα αποτελέσματα μένουν κρυφά όσο διαρκεί η ψηφοφορία και δημοσιεύεται ένα καθαρό τελικό αποτέλεσμα μετά την προθεσμία.",
      ],
    },
    {
      title: "Ένα εγκεκριμένο μέλος, μία ψήφος",
      list: [
        "Τα μέλη πρέπει να εγκριθούν πριν συμμετάσχουν",
        "Κάθε εγκεκριμένο μέλος έχει ένα ψηφοδέλτιο ανά ψηφοφορία",
        "Η ψήφος συνδέεται με την κατάσταση συμμετοχής",
        "Η συμμετοχή φαίνεται χωρίς να αποκαλυφθούν ατομικές επιλογές",
      ],
    },
    {
      title: "Τι ελέγχουν οι διαχειριστές — και τι όχι",
      paragraphs: [
        "Οι διαχειριστές μπορούν να δημιουργούν κοινότητες, να εγκρίνουν μέλη, να ανοίγουν ψηφοφορίες, να ορίζουν επιλογές και προθεσμίες, να βλέπουν αν κάποιος συμμετείχε και το τελικό αποτέλεσμα μετά το κλείσιμο.",
      ],
      after: [
        "Δεν μπορούν να δουν πώς ψήφισε συγκεκριμένο μέλος, ούτε ζωντανή δημόσια καταμέτρηση όσο η ψηφοφορία είναι ανοιχτή. Διαχειρίζονται τη διαδικασία, όχι τις ιδιωτικές επιλογές.",
      ],
    },
    {
      title: "Ερωτήσεις ασφάλειας και απορρήτου",
      list: [
        "**Βλέπει ο διαχειριστής τι ψήφισα;** Όχι. Βλέπει αν ψηφίσατε, όχι ποια επιλογή.",
        "**Βλέπουν άλλα μέλη πώς ψήφισα;** Όχι.",
        "**Μπορούν εξωτερικοί να μπουν σε ιδιωτική ψηφοφορία;** Μόνο εγκεκριμένα μέλη.",
        "**Μπορεί κάποιος να ψηφίσει πάνω από μία φορά;** Όχι.",
        "**Φαίνονται ζωντανά αποτελέσματα πριν τη λήξη;** Όχι.",
        "**Γιατί καταγράφεται ποιος ψήφισε;** Για μία ψήφο ανά μέλος και συμμετοχή χωρίς αποκάλυψη επιλογών.",
      ],
    },
  ],
};

const claudeEn: GuideDoc = {
  metaTitle: "Use Community Vote in Claude",
  metaDesc:
    "Connect Community Vote to Claude to check your votes, cast your ballot and create votes by asking. How to connect it, what it can do, and how your ballot stays secret.",
  eyebrow: "Claude connector",
  title: "Use Community Vote in Claude",
  intro:
    "Connect your Community Vote account to Claude, Anthropic's AI assistant. Then you can check your votes, cast your ballot and set up new votes just by asking.",
  sections: [
    {
      title: "Connect it",
      lead: "In Claude (claude.ai):",
      list: [
        "Open **Customize → Connectors**, click **+ Add**, then **Add custom connector**.",
        "Paste **https://api.communityvote.app/mcp** and click **Continue**.",
        "Click **Connect**, sign in with your Community Vote account and click **Allow**.",
        "In a chat, turn Community Vote on in the tools menu.",
      ],
      after: [
        "On a Team or Enterprise plan, an owner adds the connector for the organization first. In Claude Code, run **claude mcp add --transport http community-vote https://api.communityvote.app/mcp**.",
      ],
    },
    {
      title: "What you can ask",
      list: [
        "“Which votes are open in my communities, and which ones haven't I voted in yet?”",
        "“Show me the ballot for the roof repair vote and help me cast my vote.”",
        "“Set up a vote in Main Street 5: should we repaint the stairwell? Yes or no, from next Monday for one week.”",
      ],
    },
    {
      title: "What Claude can do",
      list: [
        "**See your communities:** the ones you are an approved member of, and whether you are an admin there.",
        "**List votes:** each vote's status (upcoming, open or closed), dates, questions and options, and whether you have voted.",
        "**Cast your vote:** one option per question in an open vote. A ballot is final, just like on the site.",
        "**Create a vote (admins):** it must start in the future, so it stays upcoming and you can still change it on the site. Members are emailed when it opens, and your plan's limits apply.",
        "**Check the account:** which Community Vote account is connected.",
      ],
      after: [
        "Before it casts a ballot or creates a vote, Claude shows you what it will send and asks you to confirm.",
      ],
    },
    {
      title: "Your ballot stays secret",
      paragraphs: [
        "Community Vote records that you voted separately from what you chose, and nothing links the two. Claude can see whether you have voted, never how anyone voted.",
        "If you vote through Claude, the option you pick is part of your conversation with Claude, which Anthropic's privacy policy covers. On our side it is stored like any other ballot, with no link to you.",
      ],
    },
    {
      title: "Disconnect or get help",
      paragraphs: [
        "Remove Community Vote from Claude's connector settings at any time, and Claude no longer has access. Questions or problems: **support@communityvote.app**.",
      ],
    },
  ],
};

const claudeEl: GuideDoc = {
  metaTitle: "Χρησιμοποιήστε το Community Vote στο Claude",
  metaDesc:
    "Συνδέστε το Community Vote με το Claude για να βλέπετε τις ψηφοφορίες σας, να ψηφίζετε και να δημιουργείτε ψηφοφορίες ζητώντας το. Πώς συνδέεται, τι κάνει και πώς η ψήφος σας μένει μυστική.",
  eyebrow: "Σύνδεση με το Claude",
  title: "Χρησιμοποιήστε το Community Vote στο Claude",
  intro:
    "Συνδέστε τον λογαριασμό σας στο Community Vote με το Claude, τον βοηθό τεχνητής νοημοσύνης της Anthropic. Μετά μπορείτε να βλέπετε τις ψηφοφορίες σας, να ψηφίζετε και να δημιουργείτε νέες ψηφοφορίες απλώς ζητώντας το.",
  sections: [
    {
      title: "Σύνδεση",
      lead: "Στο Claude (claude.ai):",
      list: [
        "Ανοίξτε **Customize → Connectors**, πατήστε **+ Add** και μετά **Add custom connector**.",
        "Επικολλήστε **https://api.communityvote.app/mcp** και πατήστε **Continue**.",
        "Πατήστε **Connect**, συνδεθείτε με τον λογαριασμό σας στο Community Vote και πατήστε **Αποδοχή**.",
        "Σε μια συνομιλία, ενεργοποιήστε το Community Vote από το μενού εργαλείων.",
      ],
      after: [
        "Σε πλάνο Team ή Enterprise, ο κάτοχος του οργανισμού προσθέτει πρώτα τη σύνδεση. Στο Claude Code, εκτελέστε **claude mcp add --transport http community-vote https://api.communityvote.app/mcp**.",
      ],
    },
    {
      title: "Τι μπορείτε να ζητήσετε",
      list: [
        "«Ποιες ψηφοφορίες είναι ανοιχτές στις κοινότητές μου και σε ποιες δεν έχω ψηφίσει ακόμη;»",
        "«Δείξε μου το ψηφοδέλτιο για την επισκευή της στέγης και βοήθησέ με να ψηφίσω.»",
        "«Φτιάξε μια ψηφοφορία στην Κύπρου 5: να βάψουμε το κλιμακοστάσιο; Ναι ή όχι, από την επόμενη Δευτέρα για μία εβδομάδα.»",
      ],
    },
    {
      title: "Τι μπορεί να κάνει το Claude",
      list: [
        "**Βλέπει τις κοινότητές σας:** όσες είστε εγκεκριμένο μέλος και αν είστε διαχειριστής εκεί.",
        "**Δείχνει τις ψηφοφορίες:** την κατάσταση κάθε ψηφοφορίας (προσεχής, ανοιχτή ή κλειστή), τις ημερομηνίες, τις ερωτήσεις και τις επιλογές, και αν έχετε ψηφίσει.",
        "**Ψηφίζει για εσάς:** μία επιλογή ανά ερώτηση σε ανοιχτή ψηφοφορία. Η ψήφος είναι οριστική, όπως και στον ιστότοπο.",
        "**Δημιουργεί ψηφοφορία (διαχειριστές):** πρέπει να ξεκινά στο μέλλον, ώστε να μένει προσεχής και να μπορείτε ακόμη να την αλλάξετε στον ιστότοπο. Τα μέλη λαμβάνουν email όταν ανοίξει, και ισχύουν τα όρια του πλάνου σας.",
        "**Ελέγχει τον λογαριασμό:** ποιος λογαριασμός Community Vote είναι συνδεδεμένος.",
      ],
      after: [
        "Πριν ψηφίσει ή δημιουργήσει ψηφοφορία, το Claude σάς δείχνει τι θα στείλει και ζητά την επιβεβαίωσή σας.",
      ],
    },
    {
      title: "Η ψήφος σας μένει μυστική",
      paragraphs: [
        "Το Community Vote καταγράφει ότι ψηφίσατε χωριστά από το τι επιλέξατε, και τίποτα δεν συνδέει τα δύο. Το Claude βλέπει αν έχετε ψηφίσει, ποτέ τι ψήφισε κάποιος.",
        "Αν ψηφίσετε μέσω του Claude, η επιλογή σας είναι μέρος της συνομιλίας σας με το Claude και διέπεται από την πολιτική απορρήτου της Anthropic. Σε εμάς αποθηκεύεται όπως κάθε άλλη ψήφος, χωρίς σύνδεση με εσάς.",
      ],
    },
    {
      title: "Αποσύνδεση και βοήθεια",
      paragraphs: [
        "Αφαιρέστε το Community Vote από τις ρυθμίσεις συνδέσεων του Claude οποιαδήποτε στιγμή, και το Claude δεν έχει πλέον πρόσβαση. Ερωτήσεις ή προβλήματα: **support@communityvote.app**.",
      ],
    },
  ],
};

export function guideDoc(
  kind: "compare" | "anonymity" | "security" | "claude",
  locale: Locale,
): GuideDoc {
  const el = locale === "el";
  if (kind === "compare") return el ? compareEl : compareEn;
  if (kind === "anonymity") return el ? anonymityEl : anonymityEn;
  if (kind === "claude") return el ? claudeEl : claudeEn;
  return el ? securityEl : securityEn;
}
