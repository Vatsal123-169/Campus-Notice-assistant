// Sample & fictional data ONLY — no real personal details, student names, or real institution data.
window.CAMPUS_DATA = {
  collegeName: "Crestview Institute of Technology (Sample Campus)",
  offices: {
    academic: {
      name: "Office of Academic Affairs",
      email: "academics-desk@crestview.edu.example",
      phone: "Ext. 2104 (Mon–Fri, 9:30 AM – 4:30 PM)",
      location: "Admin Block, Room 104"
    },
    accounts: {
      name: "Student Accounts & Fee Cell",
      email: "accounts-help@crestview.edu.example",
      phone: "Ext. 2208 (Mon–Fri, 10:00 AM – 4:00 PM)",
      location: "Admin Block, Counter 3"
    },
    exams: {
      name: "Controller of Examinations Office",
      email: "examcell@crestview.edu.example",
      phone: "Ext. 2310 (Mon–Fri, 9:30 AM – 5:00 PM)",
      location: "Academic Wing B, Room 202"
    },
    hostel: {
      name: "Hostel & Residential Life Office",
      email: "hostel-office@crestview.edu.example",
      phone: "Ext. 2405 (Mon–Sat, 9:00 AM – 5:30 PM)",
      location: "North Residence Hall, Ground Floor"
    },
    general: {
      name: "Central Student Helpdesk",
      email: "helpdesk@crestview.edu.example",
      phone: "Ext. 2000 (Mon–Fri, 9:00 AM – 5:00 PM)",
      location: "Student Center, Desk 1"
    }
  },

  academicCalendar: [
    {
      id: "CAL-2026-S2-01",
      title: "Spring 2026 Semester Classes Commence",
      dateRange: "2026-01-12",
      sourceNotice: "Approved Academic Calendar 2026 (Ref: AC-2026-01)",
      publishedDate: "2025-12-10",
      category: "Academic Calendar"
    },
    {
      id: "CAL-2026-S2-02",
      title: "Course Add / Drop Deadline",
      dateRange: "2026-01-23",
      sourceNotice: "Approved Academic Calendar 2026 (Ref: AC-2026-01)",
      publishedDate: "2025-12-10",
      category: "Academic Calendar"
    },
    {
      id: "CAL-2026-S2-03",
      title: "Mid-Semester Break",
      dateRange: "2026-03-09 to 2026-03-13",
      sourceNotice: "Approved Academic Calendar 2026 (Ref: AC-2026-01)",
      publishedDate: "2025-12-10",
      category: "Academic Calendar"
    },
    {
      id: "CAL-2026-S2-04",
      title: "Spring 2026 End-Semester Examination Window",
      dateRange: "2026-05-11 to 2026-05-24",
      sourceNotice: "Approved Academic Calendar 2026 (Ref: AC-2026-01)",
      publishedDate: "2025-12-10",
      category: "Academic Calendar"
    },
    {
      id: "CAL-2026-S2-05",
      title: "Summer Term Registration Opens",
      dateRange: "2026-06-01",
      sourceNotice: "Approved Academic Calendar 2026 (Ref: AC-2026-01)",
      publishedDate: "2025-12-10",
      category: "Academic Calendar"
    }
  ],

  notices: [
    {
      id: "NOT-2026-101",
      title: "Spring 2026 Tuition & Semester Fee Payment Schedule",
      date: "2026-01-05",
      category: "Fees",
      officeKey: "accounts",
      status: "approved",
      conflictGroup: null,
      keywords: ["fee", "fees", "tuition", "payment", "deadline", "late fine", "semester fee", "portal", "installment"],
      summary: "Semester tuition fee of $1,850 is due by January 30, 2026 via the Student Fee Portal. Late payments between January 31 and February 10 incur a $25 late fee.",
      body: "All enrolled undergraduate and postgraduate students must pay the Spring 2026 semester tuition fee of $1,850 on or before January 30, 2026 through the online Student Fee Portal. Payments received between January 31, 2026 and February 10, 2026 will attract a standard late fine of $25. No personal card details are collected at the helpdesk; use the official portal receipt number for any verification at Counter 3."
    },
    {
      id: "NOT-2026-102",
      title: "Approved Academic Calendar 2026 (Ref: AC-2026-01)",
      date: "2025-12-10",
      category: "Academic Calendar",
      officeKey: "academic",
      status: "approved",
      conflictGroup: null,
      keywords: ["calendar", "add", "drop", "break", "semester", "classes", "summer", "registration", "academic"],
      summary: "Classes start Jan 12, 2026; Add/Drop closes Jan 23, 2026; Mid-Semester Break is Mar 9–13, 2026; End-Semester window is May 11–24, 2026.",
      body: "The Academic Senate has approved the 2026 calendar: Spring classes begin on January 12, 2026. The course Add/Drop window closes on January 23, 2026 at 5:00 PM. Mid-semester break runs from March 9 to March 13, 2026. End-semester examinations are scheduled within the May 11–24, 2026 window. Summer term registration opens June 1, 2026."
    },
    {
      id: "NOT-2026-103",
      title: "End-Semester Exam Timetable — CS & Engineering Core",
      date: "2026-04-02",
      category: "Exams",
      officeKey: "exams",
      status: "approved",
      conflictGroup: "cs301-exam-date",
      conflictFact: "CS301 Algorithms exam date listed as May 12, 2026",
      keywords: ["exam", "exams", "timetable", "cs301", "algorithms", "end-semester", "date", "engineering", "schedule"],
      summary: "CS301 (Algorithms) End-Semester Examination is scheduled for May 12, 2026 at 9:30 AM in Hall A.",
      body: "The preliminary approved timetable for Computer Science & Engineering core courses lists CS301 (Algorithms) on May 12, 2026 from 9:30 AM to 12:30 PM in Examination Hall A. Students must carry their standard campus ID card."
    },
    {
      id: "NOT-2026-104",
      title: "Revised Exam Circular — CS & Engineering Wing",
      date: "2026-04-08",
      category: "Exams",
      officeKey: "exams",
      status: "approved",
      conflictGroup: "cs301-exam-date",
      conflictFact: "CS301 Algorithms exam date listed as May 18, 2026",
      keywords: ["exam", "exams", "revised", "cs301", "algorithms", "end-semester", "date", "schedule", "circular"],
      summary: "Updated circular lists CS301 (Algorithms) End-Semester Examination on May 18, 2026 at 2:00 PM in Hall C.",
      body: "Due to room allocation updates in Academic Wing B, CS301 (Algorithms) is listed for May 18, 2026 from 2:00 PM to 5:00 PM in Examination Hall C. Note: Previous April 2 circular has not yet been formally archived in the notice board index."
    },
    {
      id: "NOT-2026-105",
      title: "Library Extended Hours During Exam Weeks",
      date: "2026-04-15",
      category: "Campus Services",
      officeKey: "academic",
      status: "approved",
      conflictGroup: null,
      keywords: ["library", "hours", "timing", "open", "study", "reading room", "night", "weekend"],
      summary: "Central Library reading halls stay open from 7:00 AM to 11:30 PM daily from May 4 to May 24, 2026.",
      body: "To support student exam preparation, the Central Library reading rooms will remain open from 7:00 AM to 11:30 PM on all days (including weekends) from May 4 through May 24, 2026. Book borrowing desks close at 8:00 PM."
    },
    {
      id: "NOT-2026-106",
      title: "Bonafide Certificate & Transcript Request Procedure",
      date: "2026-02-11",
      category: "Procedures",
      officeKey: "academic",
      status: "approved",
      conflictGroup: null,
      keywords: ["bonafide", "certificate", "transcript", "procedure", "apply", "processing", "days"],
      summary: "Submit bonafide or transcript requests online via the Academic Portal; standard processing takes 3 working days.",
      body: "Students needing a bonafide enrollment certificate or official transcript may submit a request through the Academic Portal under 'Document Services'. Standard processing time is 3 working days. Collection is available at Admin Block, Room 104."
    },
    {
      id: "NOT-2026-107",
      title: "Hostel Curfew & Visitor Policy (Standard Terms)",
      date: "2026-01-18",
      category: "Hostel",
      officeKey: "hostel",
      status: "approved",
      conflictGroup: null,
      keywords: ["hostel", "curfew", "visitor", "gate", "timing", "residence", "entry"],
      summary: "Standard hostel entry closes at 10:30 PM daily; day visitors are permitted in common lounges from 9:00 AM to 6:00 PM.",
      body: "Residents must return to campus hostels by 10:30 PM daily. Registered day visitors are allowed in ground-floor common lounges between 9:00 AM and 6:00 PM. This notice covers standard terms only and does not govern individual medical, internship, or late-night exception requests."
    },
    {
      id: "NOT-2026-108",
      title: "Merit-Cum-Means Fee Waiver Notice (2026 Cycle)",
      date: "2026-02-01",
      category: "Financial Aid",
      officeKey: "accounts",
      status: "approved",
      conflictGroup: null,
      keywords: ["fee waiver", "waiver", "financial aid", "merit", "grant", "discount", "eligibility"],
      summary: "Applications for the 2026 Merit-Cum-Means Fee Waiver (up to 40% tuition reduction) closed on February 28, 2026.",
      body: "The Crestview Merit-Cum-Means Fee Waiver provides up to 40% tuition reduction for eligible returning students. Applications for the Spring 2026 cycle were accepted until February 28, 2026 at the Student Accounts & Fee Cell. No new scholarship schemes are active in this cycle."
    }
  ],

  staffFaqs: [
    {
      id: "FAQ-01",
      question: "When is the last date to pay the Spring 2026 semester fee and what is the late fee?",
      answer: "The Spring 2026 semester fee ($1,850) is due by January 30, 2026. Payments made between January 31 and February 10, 2026 incur a $25 late fee.",
      noticeId: "NOT-2026-101",
      verifiedBy: "Accounts Staff Reviewer"
    },
    {
      id: "FAQ-02",
      question: "How long does it take to get a bonafide certificate?",
      answer: "Bonafide certificate requests are submitted via the Academic Portal under 'Document Services' and take 3 working days to process.",
      noticeId: "NOT-2026-106",
      verifiedBy: "Academic Office Staff"
    },
    {
      id: "FAQ-03",
      question: "What are the library hours during May exams?",
      answer: "From May 4 to May 24, 2026, Central Library reading halls are open 7:00 AM to 11:30 PM daily (borrowing desks close at 8:00 PM).",
      noticeId: "NOT-2026-105",
      verifiedBy: "Academic Office Staff"
    }
  ],

  // Initial staff review queue (sample escalated/disputed items)
  initialReviewQueue: [
    {
      id: "REV-901",
      createdAt: "2026-04-09 10:15",
      question: "What is the exact exam date for CS301 Algorithms?",
      reason: "Conflicting approved notices detected (May 12, 2026 vs May 18, 2026)",
      outcome: "HUMAN_CHECK",
      relatedNoticeIds: ["NOT-2026-103", "NOT-2026-104"],
      officeKey: "exams",
      status: "pending",
      staffNote: ""
    }
  ]
};
