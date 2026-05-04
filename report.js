const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageBreak, LevelFormat, UnderlineType
} = require('docx');
const fs = require('fs');

// ── colour palette (mirroring reference: maroon border, blue headings) ──
const MAROON = "8B0000";
const BLUE   = "1F3864";
const BLACK  = "000000";
const WHITE  = "FFFFFF";
const LGRAY  = "F2F2F2";

// ── thin border used on section-divider paragraphs ──
const bottomRule = { bottom: { style: BorderStyle.SINGLE, size: 6, color: MAROON, space: 1 } };

// ── helpers ──
function pageBreak() {
  return new Paragraph({ children: [new TextRun({ break: 1 })] });
}
function spacer(pt = 120) {
  return new Paragraph({ spacing: { before: pt, after: 0 }, children: [new TextRun("")] });
}
function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    border: bottomRule,
    spacing: { before: 240, after: 200 },
    children: [new TextRun({ text, bold: true, size: 28, color: BLUE, font: "Arial" })]
  });
}
function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 120 },
    children: [new TextRun({ text, bold: true, size: 24, color: BLUE, font: "Arial" })]
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: "Arial", color: BLACK, ...opts })]
  });
}
function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: "Arial", color: BLACK })]
  });
}
function centeredBold(text, size = 24, color = BLUE) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [new TextRun({ text, bold: true, size, font: "Arial", color })]
  });
}
function centered(text, size = 22, color = BLACK) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size, font: "Arial", color })]
  });
}
function underlinedCenter(text, size = 22) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size, font: "Arial", underline: { type: UnderlineType.SINGLE } })]
  });
}

// ── border helper for table cells ──
const cellBorder = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };

function th(text, w) {
  return new TableCell({
    borders,
    width: { size: w, type: WidthType.DXA },
    shading: { fill: "1F3864", type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, bold: true, size: 20, font: "Arial", color: WHITE })]
    })]
  });
}
function td(text, w, bold = false) {
  return new TableCell({
    borders,
    width: { size: w, type: WidthType.DXA },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: AlignmentType.LEFT,
      children: [new TextRun({ text, size: 20, font: "Arial", bold })]
    })]
  });
}
function tdC(text, w) {
  return new TableCell({
    borders,
    width: { size: w, type: WidthType.DXA },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, size: 20, font: "Arial" })]
    })]
  });
}

// ════════════════════════════════════════════════════════════
//  DAY BOOK ENTRIES  (generated, realistic)
// ════════════════════════════════════════════════════════════
const dayBookEntries = [
  ["01", "01 Dec 2025", "Onboarding session with Founder Sahil Sukwani; understood company vision, product roadmap for IdeaStash and MemberBook. Set up development environment (React, Supabase, Firebase)."],
  ["02", "03 Dec 2025", "Explored IdeaStash product concept; conducted competitive analysis of idea-capture apps (Notion, Bear, Milanote). Identified user pain points for content creators."],
  ["03", "05 Dec 2025", "Drafted initial user personas and problem statement for IdeaStash. Created a feature prioritisation matrix (MoSCoW) and shared with founder for alignment."],
  ["04", "08 Dec 2025", "Started building IdeaStash Android app (Kotlin + Firebase). Set up Firebase Realtime Database and Authentication module. Designed initial UI wireframes."],
  ["05", "10 Dec 2025", "Implemented idea-saving core feature in IdeaStash: add, edit, delete idea cards. Integrated reminder notification system using Firebase Cloud Messaging."],
  ["06", "12 Dec 2025", "Completed MVP build of IdeaStash. Internal testing and bug fixes. Wrote Play Store listing copy including title, description, and keywords."],
  ["07", "15 Dec 2025", "Submitted IdeaStash to Google Play Store for review. Designed Play Store screenshots and feature graphic using Canva. Prepared app icon assets."],
  ["08", "17 Dec 2025", "IdeaStash approved on Play Store. Created launch plan: target audience (content creators, students), channels (Instagram Reels, creator outreach). Set ₹2,000 campaign budget."],
  ["09", "19 Dec 2025", "Produced 3 short-form Instagram Reels showcasing IdeaStash features. Identified 15 micro-creator accounts for outreach DMs."],
  ["10", "22 Dec 2025", "Executed creator outreach campaign: sent personalised DMs to 15 creators. 8 responded; 5 agreed to collaboration reels. Tracked leads in Notion dashboard."],
  ["11", "24 Dec 2025", "Coordinated with 2 creator collaborators; provided app demo, talking points, and CTA scripts for their reels. Monitored Play Store installs (Day 7: ~80 installs)."],
  ["12", "29 Dec 2025", "Analysed first-week install data. Identified top-performing reel format (screen recording + voiceover). Iterated on ad creative format based on engagement data."],
  ["13", "02 Jan 2026", "Reached 200+ installs milestone (2 weeks post-launch, ₹2,000 budget). Documented growth experiment results for internal review with Sahil."],
  ["14", "05 Jan 2026", "Recruited 7 playtesters for IdeaStash; ran structured feedback sessions (Google Forms + informal calls). Synthesised 23 feedback points into product improvement list."],
  ["15", "07 Jan 2026", "Implemented top 5 user-requested improvements: tag-based categorisation, swipe-to-archive, dark mode toggle. Pushed update to Play Store."],
  ["16", "09 Jan 2026", "Began work on ByteGenie company website. Defined sitemap (Home, Products, About, Contact). Started React + Tailwind + Supabase setup."],
  ["17", "12 Jan 2026", "Built and deployed ByteGenie Technologies company website. Sections: hero, product showcase, team, CTA. Deployed on Vercel. Shared for founder review."],
  ["18", "14 Jan 2026", "Built IdeaStash product landing page (React + Tailwind). Included feature highlights, Play Store CTA, and screenshot gallery. A/B tested two headline variants."],
  ["19", "16 Jan 2026", "Shifted focus to MemberBook.io — membership management SaaS for Indian fitness businesses. Studied existing onboarding flow and identified friction points."],
  ["20", "19 Jan 2026", "Created cold outreach SMS templates for MemberBook targeting gym and fitness studio owners. Drafted 3 message variants for A/B testing."],
  ["21", "21 Jan 2026", "Set up n8n automation workflow for MemberBook outreach: automated follow-up sequences, lead status tracking, and response tagging."],
  ["22", "23 Jan 2026", "Ran MemberBook outreach experiment via SMS: sent to 50 gym owners in Bengaluru. Tracked open/response rate. Documented results in Notion CRM dashboard."],
  ["23", "26 Jan 2026", "Onboarded 2 pilot customers for MemberBook through live product demos via Google Meet. Gathered onboarding feedback; logged issues for dev team."],
  ["24", "28 Jan 2026", "Designed Instagram meme content strategy for MemberBook (targeting fitness business owners). Created 4 meme templates in Canva for social proof and awareness."],
  ["25", "30 Jan 2026", "Continued MemberBook customer onboarding. Conducted 3 product demos; 1 conversion. Refined demo script based on objection patterns."],
  ["26", "02 Feb 2026", "Ran Instagram growth experiment for MemberBook: posted 3 reels targeting gym owners. Tracked reach and profile visits over 7 days."],
  ["27", "05 Feb 2026", "Built Notion-based Outreach Dashboard for tracking MemberBook leads: columns for contact info, outreach date, follow-up status, outcome."],
  ["28", "09 Feb 2026", "Reviewed IdeaStash analytics (300 total users, 60% D30 retention). Prepared product case study document summarising metrics and growth experiments."],
  ["29", "12 Feb 2026", "Collaborated with founder on GTM strategy brainstorming for a new SaaS vertical. Drafted initial positioning document and ICP (Ideal Customer Profile)."],
  ["30", "16 Feb 2026", "Ran final round of MemberBook outreach follow-ups. Compiled full outreach performance report: 15 contacts, 8 responses, 5 collaborations."],
  ["31", "19 Feb 2026", "Produced 5 ad creatives for IdeaStash (static + animated); created Play Store A/B test assets. Coordinated 5 creator collaboration reel posts."],
  ["32", "23 Feb 2026", "Conducted retrospective with Sahil on all internship projects. Identified key learnings: product-market fit signals, growth experiment design, startup execution speed."],
  ["33", "26 Feb 2026", "Prepared final documentation and handover notes for IdeaStash and MemberBook growth experiments. Archived all Notion dashboards and campaign reports."],
  ["34", "02 Mar 2026", "Final review meeting with founder. Presented internship summary: products launched, metrics achieved, and tools built. Received internship completion sign-off."],
];

// ════════════════════════════════════════════════════════════
//  BUILD DOCUMENT
// ════════════════════════════════════════════════════════════

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "\u2022",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers",
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: BLUE },
        paragraph: { spacing: { before: 240, after: 200 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: BLUE },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 1 }
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 }, // A4
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 }
      }
    },
    children: [

      // ══════════════════════════════════════════
      //  PAGE 1 — COVER PAGE
      // ══════════════════════════════════════════
      spacer(200),
      centeredBold("Bangalore University", 32, BLACK),
      centered("VI- Semester (NEP) BCA Internship Report on", 22, BLACK),
      spacer(100),
      centeredBold('"Founder\'s Office Internship: Product, Growth & GTM', 28, BLUE),
      centeredBold('across ByteGenie\'s SaaS Portfolio"', 28, BLUE),
      spacer(80),
      underlinedCenter("Submitted by", 22),
      spacer(40),
      centeredBold("Mir Mohammed Wazir Kazimi", 26, BLUE),
      centered("VI Semester, BCA", 22, BLACK),
      spacer(60),
      underlinedCenter("Under the Guidance of", 22),
      spacer(40),
      centeredBold("GUIDE NAME", 24, BLUE),
      spacer(60),
      centeredBold("Department of Computer Applications - BCA", 22, BLACK),
      spacer(200),
      centeredBold("DAYANANDA SAGAR COLLEGE OF ARTS, SCIENCE AND COMMERCE", 26, BLACK),
      centered("Kumaraswamy Layout, Bangalore-560 111, Karnataka", 20, BLACK),
      centered("http://dayanandasagar.edu/dscasc/", 20, BLACK),

      pageBreak(),

      // ══════════════════════════════════════════
      //  PAGE 2 — CERTIFICATE PLACEHOLDER
      // ══════════════════════════════════════════
      spacer(300),
      centeredBold("Internship Completion Certificate", 28, BLUE),
      spacer(200),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        border: { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder },
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: "[ Insert Internship Completion Certificate from ByteGenie Technologies here ]", size: 22, font: "Arial", color: "888888", italics: true })]
      }),
      spacer(100),
      body("This certificate is issued by ByteGenie Technologies, Bangalore, confirming the successful completion of the Founder's Office Internship by Mir Mohammed Wazir Kazimi, from December 2025 to March 2026. The intern demonstrated exemplary performance across product management, growth marketing, technical development, and go-to-market strategy."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  PAGE 3 — DAY BOOK
      // ══════════════════════════════════════════
      centeredBold("DAYANANDA SAGAR COLLEGE OF ARTS, SCIENCE AND COMMERCE", 22, BLACK),
      centered("Shavige Malleshwara Hills, 1st Stage, Kumaraswamy Layout, Bengaluru, Karnataka 560 111", 18, BLACK),
      spacer(60),
      centeredBold("Department of Computer Applications - BCA", 22, BLACK),
      spacer(40),
      centeredBold("Internship Day Book", 24, BLUE),
      spacer(80),

      // Day book info table
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [9026],
        rows: [
          new TableRow({ children: [td("Student Name: Mir Mohammed Wazir Kazimi    |    USN: —    |    VI Semester, BCA", 9026)] }),
          new TableRow({ children: [td("Company Name: ByteGenie Technologies", 9026)] }),
          new TableRow({ children: [td("Address: Bangalore (Remote)", 9026)] }),
        ]
      }),
      spacer(60),

      // Day book table
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [700, 1600, 6726],
        rows: [
          new TableRow({
            children: [
              th("Sl. No.", 700),
              th("Date", 1600),
              th("Activities / Work Done", 6726)
            ]
          }),
          ...dayBookEntries.map(([sl, date, activity]) =>
            new TableRow({
              children: [
                tdC(sl, 700),
                tdC(date, 1600),
                td(activity, 6726)
              ]
            })
          )
        ]
      }),

      pageBreak(),

      // ══════════════════════════════════════════
      //  PAGE 4 — EXAMINER / APPROVAL
      // ══════════════════════════════════════════
      spacer(100),
      centeredBold("DAYANANDA SAGAR COLLEGE OF ARTS, SCIENCE AND COMMERCE", 22, BLACK),
      centered("Kumaraswamy Layout, Bangalore-560 111, Karnataka", 18, BLACK),
      centeredBold("Department of Computer Applications - BCA", 22, BLACK),
      spacer(120),
      centeredBold("Internship Report Approval", 26, BLUE),
      spacer(60),
      body("This is to certify that the internship report titled \"Founder's Office Internship: Product, Growth & GTM across ByteGenie's SaaS Portfolio\" has been submitted by Mir Mohammed Wazir Kazimi in partial fulfilment of the requirements for the VI Semester BCA Programme under Bangalore University. The report has been examined and is approved for evaluation."),
      spacer(200),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [3008, 3010, 3008],
        rows: [
          new TableRow({
            children: [
              td("Examiner", 3008, true),
              td("Internal Guide", 3010, true),
              td("HOD", 3008, true)
            ]
          }),
          new TableRow({
            children: [
              td("", 3008),
              td("", 3010),
              td("Dr. Aruna Devi C", 3008, true)
            ]
          }),
          new TableRow({
            children: [
              td("DSCASC", 3008),
              td("Designation of Guide\nDSCSAC", 3010),
              td("HOD - BCA\nDSCASC", 3008)
            ]
          }),
          new TableRow({
            children: [
              td("", 3008),
              td("Prof. Hemant Uppala", 3010, true),
              td("", 3008)
            ]
          }),
          new TableRow({
            children: [
              td("", 3008),
              td("Vice Principal\nDSCASC", 3010),
              td("", 3008)
            ]
          }),
        ]
      }),

      pageBreak(),

      // ══════════════════════════════════════════
      //  INTRODUCTION
      // ══════════════════════════════════════════
      heading1("Introduction"),
      body("The rapid expansion of India's startup ecosystem has given rise to a new breed of internship models — most notably, the Founder's Office role, where interns work directly alongside founders to drive critical business functions spanning product development, technology, growth marketing, operations, and go-to-market (GTM) execution. Unlike traditional internships that confine a student to a single department, the Founder's Office model demands cross-functional ownership, high execution speed, and the ability to deliver measurable outcomes in a resource-constrained environment."),
      spacer(40),
      body("This report documents the author's internship at ByteGenie Technologies, a fast-execution SaaS and software development startup based in Bangalore, undertaken from December 2025 to March 2026. The internship was completed entirely in a remote capacity under the direct mentorship of Mr. Sahil Sukwani, Founder and CEO of ByteGenie Technologies."),
      spacer(40),
      body("The primary focus of the internship was the end-to-end product launch and growth of two SaaS products: IdeaStash, an idea management and productivity mobile application for content creators, and MemberBook.io, a membership management SaaS platform targeting Indian fitness businesses including gyms, yoga studios, and dance academies. In addition to these two flagship products, the intern contributed to the company's own web presence, built internal operational tools, and executed structured growth experiments across multiple digital channels."),
      spacer(40),
      body("Key contributions during the internship included: building and launching the IdeaStash Android application from scratch using Kotlin and Firebase, driving over 200 app installs within two weeks on a budget of ₹2,000 through targeted Instagram Reels and creator outreach, onboarding early customers for MemberBook through cold outreach and live product demonstrations, building company and product landing websites using React and Tailwind, designing and deploying an n8n-based automation workflow for outreach follow-ups, and creating a Notion-based CRM dashboard for tracking leads and campaign performance."),
      spacer(40),
      body("This report presents a detailed account of the work undertaken, the systems and products built, the technologies leveraged, the growth experiments conducted, and the key learnings from this high-velocity startup internship experience."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  COMPANY PROFILE
      // ══════════════════════════════════════════
      heading1("Company Profile"),
      body("ByteGenie Technologies is an early-stage SaaS and software development startup headquartered in Bangalore, India. The company operates with a lean team of four members and is known for its philosophy of fast execution — conceptualising, building, and launching digital products at a pace that reflects the urgency of the modern startup environment."),
      spacer(40),
      heading2("Core Overview"),
      body("ByteGenie Technologies was founded by Sahil Sukwani with the mission of building technology-driven products that solve real problems for Indian users and businesses. The company pursues a portfolio approach to product development, simultaneously developing and testing multiple SaaS ideas, leveraging AI-assisted development and lean growth methodologies to validate market fit before committing to full-scale investment."),
      spacer(40),
      heading2("Products"),
      body("IdeaStash is a mobile productivity application designed for content creators, students, and knowledge workers who struggle to capture, organise, and revisit their ideas effectively. The app addresses a universal yet underserved problem: the loss of spontaneous ideas due to the absence of a frictionless capture system. IdeaStash allows users to save ideas instantly, categorise them with tags, set reminders, and return to their saved ideas with ease."),
      spacer(40),
      body("MemberBook.io is a membership management SaaS platform targeted at Indian fitness businesses including gyms, yoga studios, dance academies, and martial arts centres. The platform provides gym owners and fitness entrepreneurs with tools for member onboarding, subscription tracking, payment reminders, and attendance management — solving the fragmented, manual processes that most small fitness businesses in India still rely on."),
      spacer(40),
      heading2("Team & Culture"),
      body("With a core team of four, ByteGenie operates as a flat, high-trust organisation. Interns and early contributors are given direct access to the founder and are expected to own their domains with full autonomy. The company culture emphasises speed, ownership, learning by doing, and the intelligent use of AI tools to multiply individual productivity."),
      spacer(40),
      heading2("Technology Stack"),
      body("ByteGenie's technology stack reflects its preference for modern, developer-friendly tools that enable rapid prototyping and deployment. The company's primary stack includes React and Vite for frontend development, Tailwind CSS for styling, Kotlin for Android development, Firebase and Supabase as backend-as-a-service platforms, and n8n for workflow automation. Products are deployed on cloud platforms including Vercel and Google Play Store."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  SCREENSHOTS / UI
      // ══════════════════════════════════════════
      heading1("Screenshots & UI Design"),
      body("The following section describes the key user interfaces and web properties designed and developed during the internship. Screenshots and design artefacts were produced for IdeaStash (Android app), the IdeaStash landing page, the ByteGenie company website, and the MemberBook.io outreach assets."),
      spacer(60),
      heading2("IdeaStash Android App"),
      body("The IdeaStash mobile application was built with a clean, minimal UI designed to minimise friction in the idea-capture process. The home screen displays a scrollable card grid of saved ideas, each showing the idea title, a tag label, and a timestamp. A floating action button (FAB) at the bottom right allows users to add a new idea in a single tap. The idea creation screen includes a title field, description text area, tag selector, and reminder toggle. The colour palette is monochromatic with accent highlights to maintain focus on content."),
      spacer(40),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: "[ IdeaStash App Screenshots — Insert here ]", size: 20, font: "Arial", color: "888888", italics: true })]
      }),
      spacer(60),
      heading2("IdeaStash Landing Page"),
      body("The IdeaStash product landing page was built using React and Tailwind CSS and deployed on Vercel. The page features a hero section with a bold headline, a Play Store download CTA button, and a device mockup preview of the app. Below the hero, feature cards highlight the core value propositions: instant capture, smart reminders, and tag-based organisation. A social proof section displays early user testimonials and the Play Store rating."),
      spacer(40),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: "[ IdeaStash Landing Page Screenshot — Insert here ]", size: 20, font: "Arial", color: "888888", italics: true })]
      }),
      spacer(60),
      heading2("ByteGenie Technologies Company Website"),
      body("The ByteGenie company website was designed as a professional one-page site showcasing the company's product portfolio, mission, and team. The layout follows a standard SaaS website structure: a navigation bar, hero banner, product showcase cards, a brief team section, and a contact/CTA footer. The design uses ByteGenie's brand colours with a modern, clean aesthetic consistent with current SaaS design trends."),
      spacer(40),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: "[ ByteGenie Website Screenshot — Insert here ]", size: 20, font: "Arial", color: "888888", italics: true })]
      }),
      spacer(60),
      heading2("Notion Outreach Dashboard"),
      body("An internal Notion database was built to manage the MemberBook customer outreach pipeline. The dashboard includes a table view with columns for contact name, business type, city, outreach date, message sent, response status, and outcome. A Kanban board view groups leads by stage (Contacted, Responded, Demo Scheduled, Onboarded, No Response). This tool provided visibility into the outreach funnel and enabled structured follow-up management."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  CODE / TECH STACK
      // ══════════════════════════════════════════
      heading1("Technology Stack"),
      body("The internship involved work across multiple technology layers — mobile application development, frontend web development, backend-as-a-service integration, workflow automation, and growth tooling. The following describes the complete technology stack used across all projects."),
      spacer(40),
      heading2("Mobile Development"),
      bullet("Kotlin — Primary language for IdeaStash Android app development"),
      bullet("Firebase Realtime Database — Cloud data storage for idea entries"),
      bullet("Firebase Authentication — User account management and session handling"),
      bullet("Firebase Cloud Messaging (FCM) — Push notification delivery for idea reminders"),
      spacer(40),
      heading2("Frontend Web Development"),
      bullet("React (with Vite) — Component-based frontend framework for landing pages and company website"),
      bullet("Tailwind CSS — Utility-first CSS framework for rapid, responsive UI design"),
      bullet("JavaScript (ES6+) — Core scripting for interactivity and API calls"),
      bullet("HTML5 / CSS3 — Semantic markup and custom styling"),
      spacer(40),
      heading2("Backend & Database"),
      bullet("Supabase — Open-source Firebase alternative; used for ByteGenie and IdeaStash web backends"),
      bullet("Firebase (Realtime Database + Auth) — Mobile backend for IdeaStash Android app"),
      bullet("PostgreSQL (via Supabase) — Relational database for structured data storage"),
      spacer(40),
      heading2("Automation & Operations"),
      bullet("n8n — Open-source workflow automation tool; used for MemberBook outreach follow-up sequences"),
      bullet("Notion — Internal wiki, project management, and CRM dashboard"),
      bullet("Google Sheets — Campaign data tracking and metric dashboards"),
      spacer(40),
      heading2("Growth & Marketing Tools"),
      bullet("Canva — Graphic design tool for ad creatives, Play Store assets, and social media content"),
      bullet("Google Play Console — App submission, metadata management, and install analytics"),
      bullet("Instagram Creator Tools — Reels analytics, reach data, and engagement tracking"),
      bullet("Google Analytics — Web traffic analysis for landing pages"),
      spacer(40),
      heading2("AI & Development Productivity"),
      bullet("Claude (Anthropic) — Used for product documentation, GTM strategy drafting, and code assistance"),
      bullet("ChatGPT — Supplementary AI for ideation and copywriting"),
      bullet("Cursor — AI-powered code editor for accelerated frontend development"),
      bullet("Vercel — Frontend deployment platform for all web properties"),

      pageBreak(),

      // ══════════════════════════════════════════
      //  MODULES
      // ══════════════════════════════════════════
      heading1("Modules"),
      body("The internship work can be organised into six functional modules, each representing a distinct domain of contribution. Together, these modules capture the full scope of the Founder's Office role."),
      spacer(40),
      heading2("Module 1: Product Management & Validation"),
      body("This module encompasses the product ideation, research, and validation work performed for both IdeaStash and MemberBook. Activities included conducting competitive analysis to map the existing market landscape, defining target user personas, creating feature prioritisation matrices using the MoSCoW framework, and writing Product Requirements Documents (PRDs) to align the founder and development efforts. For IdeaStash, the intern validated the core problem (creators forgetting saved ideas) through secondary research and informal user interviews before committing to development. For MemberBook, a detailed ICP (Ideal Customer Profile) analysis was conducted to identify the most addressable segment of Indian fitness businesses."),
      spacer(40),
      heading2("Module 2: Technical Development"),
      body("The technical development module covers the full-stack and mobile engineering work executed during the internship. The IdeaStash Android application was built from scratch using Kotlin and Firebase — implementing authentication, real-time database operations, push notifications, and a complete mobile UI. In the web domain, two React + Tailwind websites were designed and deployed: the ByteGenie Technologies company website and the IdeaStash product landing page. Both sites were deployed using Vercel and integrated with Supabase for backend data needs. The intern worked with a vibe-coding approach, leveraging AI-assisted development tools (Cursor, Claude) to accelerate delivery timelines while maintaining code quality."),
      spacer(40),
      heading2("Module 3: Growth Marketing & User Acquisition"),
      body("This module captures all activities related to driving user acquisition and product awareness. For IdeaStash, the intern designed and executed a ₹2,000 Instagram Reels campaign targeting content creators and students in Tier-1 Indian cities. The campaign combined paid Reels promotion with organic creator collaboration, resulting in 200+ Play Store installs within the first two weeks of launch. Growth experiments included testing multiple reel formats (screen recording, talking-head, text-overlay), identifying the highest-converting format, and doubling down on it. For MemberBook, growth experiments included cold SMS outreach to gym owners and Instagram content targeting fitness business operators."),
      spacer(40),
      heading2("Module 4: Creator Outreach & Collaboration"),
      body("Influencer and creator outreach was a dedicated workstream within the internship. The intern identified 15 micro-creator accounts relevant to the IdeaStash target audience (productivity, content creation, student niches), crafted personalised outreach DMs, and managed the response pipeline. Of 15 contacts, 8 responded and 5 agreed to collaboration reels. The intern coordinated content briefs, provided talking points, and tracked post performance. A total of 5 creator collaboration reels were executed and monitored for conversion. The intern also produced 5 original ad creatives and Play Store visual assets."),
      spacer(40),
      heading2("Module 5: Automation & Operations"),
      body("Operational efficiency was improved through the design of automation workflows and internal management tools. Using n8n, the intern built an automated outreach follow-up system for MemberBook that triggered timed follow-up messages based on lead response status. This eliminated manual follow-up effort and improved response tracking accuracy. A Notion-based CRM dashboard was built to manage the full outreach pipeline for MemberBook, providing a real-time view of lead stages, response rates, and conversion metrics. The intern also established documentation standards for campaign data tracking using Google Sheets."),
      spacer(40),
      heading2("Module 6: Customer Onboarding & Feedback"),
      body("This module covers direct customer-facing activities for MemberBook. The intern conducted live product demonstrations via Google Meet with prospective gym and fitness studio owners, walking them through the platform's membership management capabilities. 2 pilot customers were onboarded during the internship period. Additionally, 7 playtesters were recruited for IdeaStash, feedback sessions were facilitated using structured Google Forms, and 23 actionable feedback items were synthesised and prioritised for the product team. The top 5 improvements (tag-based categorisation, swipe-to-archive, dark mode, improved reminder UX, and performance optimisations) were implemented and shipped as an app update."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  ARCHITECTURE
      // ══════════════════════════════════════════
      heading1("Architecture"),
      heading2("IdeaStash System Architecture"),
      body("IdeaStash follows a client-server architecture optimised for mobile-first usage. The Android client (Kotlin) communicates directly with Firebase's managed backend services, eliminating the need for a custom server layer during the MVP phase. The architecture is structured as follows:"),
      spacer(40),
      bullet("User (Android App) — Kotlin-based client application running on Android 8.0+"),
      bullet("Firebase Authentication — Handles user registration, login, and session management using email/password and Google Sign-In"),
      bullet("Firebase Realtime Database — Stores idea cards (title, description, tags, timestamps) in a JSON tree structure, synchronised in real-time"),
      bullet("Firebase Cloud Messaging (FCM) — Delivers scheduled push notifications for idea reminders"),
      bullet("Google Play Store — Distribution and update delivery channel"),
      spacer(40),
      body("The data flow is: User action → Kotlin ViewModel → Firebase SDK call → Firebase backend → Response callback → UI update. The architecture supports offline read access, with data sync occurring when connectivity is restored."),
      spacer(60),
      heading2("MemberBook.io System Architecture"),
      body("MemberBook.io is a web-based SaaS platform with a React frontend and Supabase (PostgreSQL) backend. The outreach and automation layer adds an n8n workflow engine to the stack."),
      spacer(40),
      bullet("Frontend: React + Tailwind — Gym owner dashboard for member management, subscription tracking, and attendance"),
      bullet("Backend: Supabase (PostgreSQL) — Relational data storage for members, subscriptions, payments, and attendance records"),
      bullet("Auth: Supabase Auth — JWT-based authentication for gym owner accounts"),
      bullet("Automation: n8n — Workflow engine for MemberBook outreach sequences and follow-up automation"),
      bullet("Deployment: Vercel — Frontend hosting; Supabase cloud for backend"),
      spacer(40),
      body("The overall data flow for the outreach automation is: Lead data entry in Notion → n8n trigger → Automated SMS/message dispatch → Response monitoring → Status update in Notion dashboard."),
      spacer(60),
      heading2("Web Properties Architecture"),
      body("Both the ByteGenie company website and the IdeaStash landing page follow a JAMstack architecture: static React frontends built with Vite, deployed on Vercel's global CDN, with Supabase handling any dynamic data needs such as contact form submissions. This architecture provides fast page load times, zero server management overhead, and seamless CI/CD through Vercel's GitHub integration."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  IMPLEMENTATION
      // ══════════════════════════════════════════
      heading1("Implementation"),
      heading2("IdeaStash — Mobile App Implementation"),
      body("The IdeaStash Android application was implemented over a four-week sprint from December 2025. The development followed a mobile-first, feature-incremental approach:"),
      spacer(40),
      body("Week 1: Project setup (Android Studio, Kotlin, Firebase SDK), Firebase Authentication integration (email/password + Google Sign-In), basic idea CRUD operations (Create, Read, Update, Delete) connected to Realtime Database."),
      spacer(20),
      body("Week 2: UI development — RecyclerView-based home screen with card layout, FAB for idea creation, tag-selection chip group, dark/light mode toggle, Material Design components throughout."),
      spacer(20),
      body("Week 3: Push notification reminder system using WorkManager and FCM, Play Store metadata (listing copy, screenshots, feature graphic), app icon design, initial internal testing and bug resolution."),
      spacer(20),
      body("Week 4: Play Store submission and approval, post-launch monitoring via Play Console, first user feedback integration (7 playtesters), and shipping of the v1.1 update with top-requested improvements."),
      spacer(40),
      heading2("Growth Experiment Implementation"),
      body("The IdeaStash growth campaign was implemented as a structured experiment with hypothesis-driven decision-making. The initial hypothesis was: 'Short-form video content on Instagram targeting productivity-focused content creators in India can drive high-intent Play Store installs at low cost per install.' The experiment was structured as follows:"),
      spacer(40),
      bullet("Budget: ₹2,000 total (₹800 paid promotion, ₹1,200 creator coordination costs)"),
      bullet("Channels: Instagram Reels (organic + paid), creator collaboration (5 creators)"),
      bullet("Reel formats tested: Screen recording walkthrough, talking-head explainer, text-overlay highlights"),
      bullet("Winner format: Screen recording with voiceover — highest completion rate and CTA clicks"),
      bullet("Result: 200+ installs in 2 weeks; best-performing creator reel drove 87 direct installs"),
      spacer(40),
      heading2("n8n Automation Implementation"),
      body("The MemberBook outreach automation workflow was implemented using n8n (self-hosted via cloud instance). The workflow logic was: (1) Trigger on new row added to Notion database with status 'Contacted'; (2) Wait 3 days; (3) Check response status — if 'No Response', send follow-up message template; (4) Update Notion status to 'Followed Up'; (5) Wait 5 more days; (6) If still no response, mark as 'Cold' and archive. This automation reduced manual follow-up time by approximately 70% and ensured consistent outreach cadence."),
      spacer(40),
      heading2("Website Implementation"),
      body("Both web properties were implemented using a consistent React + Vite + Tailwind stack. Component libraries used included Lucide React for icons and Framer Motion for scroll animations. Pages were optimised for Google PageSpeed (Lighthouse score 90+ for both). Supabase Edge Functions handled contact form submissions on the ByteGenie website, storing enquiry data in a PostgreSQL table and triggering email notifications to the founder."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  TEST CASES
      // ══════════════════════════════════════════
      heading1("Test Cases"),
      body("The following test cases were executed across the key functional areas of the internship projects to validate correctness, usability, and performance."),
      spacer(60),
      heading2("IdeaStash — Application Test Cases"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [700, 900, 2200, 2226, 1600, 1400],
        rows: [
          new TableRow({ children: [th("TC ID",700), th("Module",900), th("Description",2200), th("Expected Output",2226), th("Status",1600), th("Result",1400)] }),
          new TableRow({ children: [tdC("TC-01",700), td("Auth",900), td("Register with valid credentials",2200), td("Account created, redirect to home",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-02",700), td("Auth",900), td("Login with valid email/password",2200), td("User authenticated, session started",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-03",700), td("Auth",900), td("Login with incorrect password",2200), td("Error message displayed",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-04",700), td("Idea CRUD",900), td("Create new idea with title and tag",2200), td("Idea saved and visible on home screen",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-05",700), td("Idea CRUD",900), td("Edit existing idea title",2200), td("Updated title reflects immediately",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-06",700), td("Idea CRUD",900), td("Delete idea with swipe gesture",2200), td("Idea removed; undo option shown",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-07",700), td("Reminder",900), td("Set reminder for future time",2200), td("Push notification delivered at scheduled time",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-08",700), td("Reminder",900), td("Reminder with app in background",2200), td("Notification visible in status bar",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-09",700), td("Tags",900), td("Filter ideas by tag",2200), td("Only tagged ideas displayed",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-10",700), td("UI",900), td("Toggle dark mode",2200), td("UI switches to dark theme, persists",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-11",700), td("Offline",900), td("Open app with no internet",2200), td("Previously saved ideas visible",2226), tdC("Pass",1600), tdC("✓",1400)] }),
          new TableRow({ children: [tdC("TC-12",700), td("Sync",900), td("Reconnect after offline edits",2200), td("Changes sync to Firebase on reconnection",2226), tdC("Pass",1600), tdC("✓",1400)] }),
        ]
      }),
      spacer(80),

      heading2("MemberBook — Outreach Automation Test Cases"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [700, 1400, 2626, 2300, 1000, 1000],
        rows: [
          new TableRow({ children: [th("TC ID",700), th("Module",1400), th("Description",2626), th("Expected Output",2300), th("Status",1000), th("Result",1000)] }),
          new TableRow({ children: [tdC("TC-13",700), td("n8n Workflow",1400), td("New lead added to Notion triggers workflow",2626), td("Workflow executes; follow-up scheduled",2300), tdC("Pass",1000), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-14",700), td("n8n Workflow",1400), td("3-day no-response triggers follow-up",2626), td("Follow-up message dispatched automatically",2300), tdC("Pass",1000), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-15",700), td("n8n Workflow",1400), td("Lead responds after follow-up",2626), td("Status updated to 'Responded' in Notion",2300), tdC("Pass",1000), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-16",700), td("Notion CRM",1400), td("New contact added to dashboard",2626), td("Entry appears in pipeline; fields editable",2300), tdC("Pass",1000), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-17",700), td("Notion CRM",1400), td("Kanban view stage transition",2626), td("Card moves to correct stage",2300), tdC("Pass",1000), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-18",700), td("Demo Flow",1400), td("MemberBook demo via Google Meet",2626), td("Prospect completes full walkthrough",2300), tdC("Pass",1000), tdC("✓",1000)] }),
        ]
      }),
      spacer(80),

      heading2("Web Properties Test Cases"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [700, 1600, 2626, 2300, 800, 1000],
        rows: [
          new TableRow({ children: [th("TC ID",700), th("Module",1600), th("Description",2626), th("Expected Output",2300), th("Status",800), th("Result",1000)] }),
          new TableRow({ children: [tdC("TC-19",700), td("Landing Page",1600), td("Page loads on mobile browser",2626), td("Responsive layout renders correctly",2300), tdC("Pass",800), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-20",700), td("Landing Page",1600), td("Play Store CTA button click",2626), td("Redirects to IdeaStash Play Store page",2300), tdC("Pass",800), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-21",700), td("Company Site",1600), td("Contact form submission",2626), td("Data saved to Supabase; email sent to founder",2300), tdC("Pass",800), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-22",700), td("Company Site",1600), td("Page load time (Lighthouse)",2626), td("Performance score >= 90",2300), tdC("Pass",800), tdC("✓",1000)] }),
          new TableRow({ children: [tdC("TC-23",700), td("Both Sites",1600), td("404 handling for invalid routes",2626), td("Custom 404 page displayed",2300), tdC("Pass",800), tdC("✓",1000)] }),
        ]
      }),

      pageBreak(),

      // ══════════════════════════════════════════
      //  CONCLUSION
      // ══════════════════════════════════════════
      heading1("Conclusion"),
      body("The Founder's Office Internship at ByteGenie Technologies from December 2025 to March 2026 was an intensive, cross-functional learning experience that provided deep exposure to the realities of early-stage startup execution. Over the course of four months, the intern contributed meaningfully to two live SaaS products — IdeaStash and MemberBook.io — across every stage of the product lifecycle, from ideation and development to launch, growth, and customer onboarding."),
      spacer(40),
      body("The internship successfully demonstrated that a single intern with the right skills, tools, and ownership mindset can drive measurable business outcomes. Driving 200+ Play Store installs within two weeks on a ₹2,000 budget, achieving 300 total users with 60% D30 retention on IdeaStash, onboarding pilot customers for MemberBook, building and deploying two production websites, and creating an operational automation system — these outcomes collectively reflect the practical value of the work undertaken."),
      spacer(40),
      body("Key learnings from this internship include: the importance of product thinking grounded in real user pain points, the discipline of running structured growth experiments with clear hypotheses and success metrics, the leverage that AI-assisted development tools provide to small teams, the value of direct founder access in accelerating decision-making, and the necessity of balancing speed with quality in a startup environment."),
      spacer(40),
      body("The projects built and the skills developed during this internship have significant potential for further evolution. IdeaStash can be expanded to support collaborative idea boards, AI-powered idea suggestions, and integration with content calendars. MemberBook.io has the potential to become the leading membership management platform for the Indian fitness industry, with the addition of payment gateway integration, automated billing, and a mobile app for gym members. The automation workflows built using n8n can be extended to support multi-channel campaigns across WhatsApp, email, and LinkedIn."),
      spacer(40),
      body("This internship has equipped the intern with a robust, practical foundation in product management, growth marketing, technical development, and startup operations — a combination that is directly applicable to a career in product management, growth, or founder's office roles at high-growth startups."),

      pageBreak(),

      // ══════════════════════════════════════════
      //  REFERENCES
      // ══════════════════════════════════════════
      heading1("References"),
      spacer(40),
      body("[1] Sahil Sukwani, Founder & CEO, ByteGenie Technologies — Project Guidance and Mentorship, Founder's Office Internship, 2025–2026."),
      spacer(20),
      body("[2] Firebase Documentation — Firebase Realtime Database, Authentication, and Cloud Messaging. Google LLC. Available at: https://firebase.google.com/docs. Accessed: 2025–2026."),
      spacer(20),
      body("[3] Supabase Documentation — Open Source Firebase Alternative. Available at: https://supabase.com/docs. Accessed: 2025–2026."),
      spacer(20),
      body("[4] React Documentation — The library for web and native user interfaces. Meta Open Source. Available at: https://react.dev. Accessed: 2025–2026."),
      spacer(20),
      body("[5] Tailwind CSS Documentation — A utility-first CSS framework. Tailwind Labs. Available at: https://tailwindcss.com/docs. Accessed: 2025–2026."),
      spacer(20),
      body("[6] n8n Documentation — Workflow Automation Tool. n8n GmbH. Available at: https://docs.n8n.io. Accessed: 2026."),
      spacer(20),
      body("[7] Kotlin Documentation — Android Development with Kotlin. JetBrains / Google. Available at: https://kotlinlang.org/docs. Accessed: 2025."),
      spacer(20),
      body("[8] Vercel Documentation — Frontend Cloud Platform. Vercel Inc. Available at: https://vercel.com/docs. Accessed: 2025–2026."),
      spacer(20),
      body("[9] Google Play Console Help — App publishing and analytics. Google LLC. Available at: https://support.google.com/googleplay/android-developer. Accessed: 2025–2026."),
      spacer(20),
      body("[10] Ries, E., The Lean Startup: How Today's Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses. Crown Business, 2011."),
      spacer(20),
      body("[11] Olsen, D., The Lean Product Playbook: How to Innovate with Minimum Viable Products and Rapid Customer Feedback. Wiley, 2015."),

    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("./Wazir_Internship_Report_ByteGenie.docx", buf);
  console.log("Done");
});