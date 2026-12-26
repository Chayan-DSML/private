import { useState, useEffect, useRef } from "react";
import logoLight from "../imports/logo-light.png";
import logoDark from "../imports/logo-dark.png";
import {
  Menu,
  Moon,
  Sparkles,
  Zap,
  MessageSquare,
  Shield,
  Mail,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  CheckCircle,
  MapPin,
  Calendar,
  Bell,
  Star,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Clock,
  Users,
  ArrowRight,
  Upload,
  Sun,
  Building2,
  Copy,
  Check,
  Rocket,
  Newspaper,
  Film,
  ExternalLink,
  Gift,
  Coins,
} from "lucide-react";
import { createCheckoutSession } from "../../shared/checkoutSession.js";
import { postForm, postJson } from "./api";
import { SeedGrowth } from "./components/SeedGrowth";
import { PulseEditorial, RoundedVideoBox } from "./components/PulseEditorial";
import { UdaanBhook } from "./components/UdaanBhook";
type Page =
  | "home"
  | "about"
  | "crewbhook"
  | "careers"
  | "partner"
  | "job-detail"
  | "roadmap"
  | "press"
  | "ceo"
  | "faqs"
  | "pulse"
  | "seed"
  | "miles"
  | "udaan";

const OFFICE_MAILTO = "mailto:info@tourbhook.com";

function EmailOfficeButton({
  label,
  className,
  subject,
}: {
  label: string;
  className: string;
  subject?: string;
}) {
  const href = subject
    ? `${OFFICE_MAILTO}?subject=${encodeURIComponent(subject)}`
    : OFFICE_MAILTO;
  return (
    <a href={href} className={className}>
      <Mail className="h-4 w-4" />
      {label}
    </a>
  );
}

type Job = {
  id: string;
  title: string;
  type: string;
  duration: string;
  location: string;
  department: string;
  tagColor: "teal" | "orange";
  badge: string;
  openings?: string;
  deadline?: string;
  pay: string;
  office?: string;
  officeMapUrl?: string;
  officeAboveAbout?: boolean;
  workingDays?: string;
  applyEmail?: string;
  applySubject?: string;
  applyColor: "teal" | "orange";
  about: string;
  eligibility: string[];
  workingModel: string[];
  workingModelGroups?: { title: string; items: string[] }[];
  responsibilities: string[];
  responsibilityGroups: { title: string; items: string[] }[];
  hiringSteps?: { title: string; body: string }[];
  skills: string[];
  niceToHave: string[];
  niceToHaveHeading?: string;
  benefits: { icon: string; title: string; desc: string }[];
  levels?: {
    id: string;
    title: string;
    stipend: string;
    experience: string;
    openings: string;
    about: string;
    responsibilities: string[];
    eligibility: string[];
    dailyDeliverables: string[];
    weeklyDeliverables?: string[];
    evaluation: string;
  }[];
  levelComparison?: { parameter: string; values: [string, string, string] }[];
};

const JOBS: Job[] = [
  {
    id: "operations-intern-web-series",
    title: "Operations Intern – Web Series Production",
    type: "Paid Internship",
    duration: "1 January – 28 February 2027",
    location: "Bengaluru, Karnataka · Hybrid",
    department: "Operations & Media Production",
    tagColor: "teal",
    badge: "Paid Internship",
    openings: "5 openings",
    deadline: "25 December 2026",
    pay: "Monthly stipend",
    office: "91Springboard - Dollars Colony, Bengaluru",
    officeMapUrl: "https://www.google.com/maps/search/?api=1&query=91Springboard%2C+Bannerghatta+Road%2C+Dollars+Colony%2C+J.P.+Nagar%2C+Bengaluru",
    applyColor: "teal",
    about: `TourBhook is developing an original travel-based web series centred on authentic experiences, storytelling and human connections. We are seeking proactive students to coordinate the production from concept to final delivery, working closely with management. There are 5 paid internship openings. Working hours are 6 hours a day and 30 hours a week. Compensation is up to ₹9,000 per month, including optional non-cash benefits.`,
    eligibility: [
      "Currently residing in Bengaluru and pursuing a degree at a college or university in Bengaluru",
      "Completed at least four semesters of the ongoing degree programme; all academic disciplines are welcome",
      "Available for mandatory in-office work every Saturday and Sunday",
      "Strong communication, organisation and ownership",
    ],
    workingModel: [
      "For Jan 2027 to Feb 2027 (Location: Bengaluru, Karnataka, hybrid)",
      "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
      "Two regular weekly offs must fall between Monday and Friday",
      "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
      "Monday to Friday: 1 PM to 7 PM",
      "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
    ],
    responsibilities: [
      "Connect with colleges and student communities to identify actors, camera operators, cinematographers, video editors and other production talent",
      "Organise auditions, interviews, shortlisting, onboarding and crew scheduling, and maintain candidate records",
      "Coordinate engagement terms subject to management approval",
      "Develop concepts, storylines, scripts, dialogues and episode structures with the creative team",
      "Research destinations and cultural experiences, and coordinate readings and rehearsals",
      "Keep creative output aligned with TourBhook’s brand and storytelling objectives",
      "Prepare production schedules, shortlist filming locations, and coordinate permissions, bookings, transport, accommodation, meals, equipment, costumes and props",
      "Coordinate cast and crew on location, manage schedules, and resolve operational issues",
      "Support safety arrangements and professional conduct throughout production",
      "Prepare budgets, compare vendor quotations, negotiate arrangements, and track invoices, payments and expenses",
      "Obtain management approval before committing company funds",
      "Coordinate editing, footage organisation, internal reviews, and final episode and promotional deliverables",
      "Maintain task trackers, production calendars and progress reports, and flag risks, delays and budget deviations to management",
    ],
    responsibilityGroups: [
      {
        title: "Talent acquisition and campus outreach",
        items: [
          "Connect with colleges and student communities to identify actors, camera operators, cinematographers, video editors and other production talent",
          "Organise auditions, interviews, shortlisting, onboarding and crew scheduling",
          "Maintain candidate records and coordinate engagement terms subject to management approval",
        ],
      },
      {
        title: "Creative planning and scripting",
        items: [
          "Develop concepts, storylines, scripts, dialogues and episode structures with the creative team",
          "Research destinations and cultural experiences, and coordinate readings and rehearsals",
          "Ensure creative output aligns with TourBhook’s brand and storytelling objectives",
        ],
      },
      {
        title: "Pre-production and logistics",
        items: [
          "Prepare production schedules, shortlist filming locations, and coordinate permissions, bookings, transport, accommodation, meals, equipment, costumes and props",
        ],
      },
      {
        title: "Shoot operations",
        items: [
          "Coordinate cast and crew on location, manage schedules and resolve operational issues",
          "Support safety arrangements and professional conduct throughout production",
        ],
      },
      {
        title: "Budgeting and expense management",
        items: [
          "Prepare budgets, compare vendor quotations, negotiate arrangements, and track invoices, payments and expenses",
          "Obtain management approval before committing company funds",
        ],
      },
      {
        title: "Post-production and reporting",
        items: [
          "Coordinate editing, footage organisation, internal reviews, and final episode and promotional deliverables",
          "Maintain task trackers, production calendars and progress reports, and flag risks, delays and budget deviations to management",
        ],
      },
    ],
    skills: [
      "Currently residing in Bengaluru",
      "Pursuing a degree at a college or university in Bengaluru",
      "Completed at least four semesters of the ongoing degree",
      "Available in the office every Saturday and Sunday",
      "Strong communication, organisation and ownership",
      "Leadership, networking and negotiation",
      "Creative thinking, research and documentation",
      "Budget planning, time management and accountability",
    ],
    niceToHave: [
      "You need to have a laptop (which is mandatory).",
      "Experience in student communities, college events or filmmaking",
    ],
    benefits: [
      {
        icon: "💰",
        title: "Up to ₹9,000 per month",
        desc: "Including optional non-cash benefits. Detailed terms are shared during selection.",
      },
      {
        icon: "🎬",
        title: "Media production experience",
        desc: "Hands-on work in recruitment, budgeting, vendor coordination and project management.",
      },
      {
        icon: "🤝",
        title: "Creative collaboration",
        desc: "Work with the creative team on an original travel-based web series.",
      },
      {
        icon: "✈️",
        title: "Company off-sites",
        desc: "All-expenses-paid domestic and international offsite trips with the team.",
      },
      {
        icon: "🎉",
        title: "Special celebrations",
        desc: "Amazon birthday gift vouchers.",
      },
      {
        icon: "💗",
        title: "Menstrual leave",
        desc: "2 days of paid menstrual leave per month for female team members, no questions asked.",
      },
      {
        icon: "🎁",
        title: "Health and personal care",
        desc: "Annual wellness kit, ₹3K equivalent value, and a curated welcome kit.",
      },
    ],
  },
  {
    id: "talent-acquisition-intern",
    title: "Talent Acquisition Intern",
    type: "Internship",
    duration: "12-month internship",
    location: "Bengaluru, Karnataka · Hybrid",
    department: "Human Resources",
    tagColor: "orange",
    badge: "Internship",
    openings: "2 openings",
    deadline: "25 December 2026",
    pay: "Monthly stipend",
    office: "91SpringBoard - Dollars Colony",
    officeMapUrl: "https://www.google.com/maps/search/?api=1&query=91Springboard%2C+Bannerghatta+Road%2C+Dollars+Colony%2C+J.P.+Nagar%2C+Bengaluru",
    applyEmail: "hr.pramahartech@gmail.com",
    applySubject: "Talent Acquisition Intern",
    applyColor: "orange",
    about: `We are looking for a deeply empathetic, highly organised HR Intern for a 12-month tenure to become the core champion of our people and culture. In this role, you will hold end-to-end ownership of the complete employee and candidate lifecycle - from first touchpoint to smooth off-boarding.

You will not just be handling administrative paperwork; you will be the guardian of team wellbeing, candidate experience, and operational HR excellence.`,
    eligibility: [
      "Must have BBA/MBA in Human Resource Management",
      "Have your own laptop (company isn't providing you)",
    ],
    workingModel: [
      "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
      "Two regular weekly offs must fall between Monday and Friday",
      "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
      "Monday to Friday: 1 PM to 7 PM",
      "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
      "Location: fully remote",
      "Role type: remote / 100% async",
      "No set hours and zero unnecessary meetings",
      "No exclusivity; other gigs are allowed while building with the crew",
    ],
    workingModelGroups: [
      {
        title: "For Jan 2027 to Feb 2027 (Location: Bengaluru, Karnataka, hybrid)",
        items: [
          "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
          "Two regular weekly offs must fall between Monday and Friday",
          "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
          "Monday to Friday: 1 PM to 7 PM",
          "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
        ],
      },
      {
        title: "March 2027 to December 2027",
        items: [
          "Location: fully remote",
          "Role type: remote / 100% async",
          "No set hours and zero unnecessary meetings",
          "No exclusivity; other gigs are allowed while building with the crew",
        ],
      },
    ],
    responsibilities: [
      "Coordinate, schedule, and lead interviews across open technical and business roles",
      "Ensure every single candidate receives constructive, thoughtful interview feedback—no ghosting",
      "Partner with universities and institutions to pipeline fresh talent for internship and full-time requirements",
      "Draft, verify, and issue official offer letters and onboarding packs",
      "Drive smooth, seamless onboarding journeys to integrate new hires into our async workflow",
      "Manage professional, empathetic exit processes for transitioning team members",
      "Manage monthly payroll payouts and verify compensation structures in a timely manner",
      "Oversee leave applications, verify balances, and manage approvals",
      "Manage incoming HR emails, build standardized email communication templates, and share relevant system updates with the development team",
      "Act as the direct voice for team members—actively listen to concerns, ensure no employee feels ignored, and champion mental and workplace wellness",
      "Continuously refine, iterate, and strengthen Pramahar's HR policies to elevate our work standards",
    ],
    responsibilityGroups: [
      {
        title: "Talent acquisition and interview management",
        items: [
          "Coordinate, schedule, and lead interviews across open technical and business roles",
          "Ensure every single candidate receives constructive, thoughtful interview feedback—no ghosting",
          "Partner with universities and institutions to pipeline fresh talent for internship and full-time requirements",
        ],
      },
      {
        title: "Onboarding, exits and documentation",
        items: [
          "Draft, verify, and issue official offer letters and onboarding packs",
          "Drive smooth, seamless onboarding journeys to integrate new hires into our async workflow",
          "Manage professional, empathetic exit processes for transitioning team members",
        ],
      },
      {
        title: "Operations, leaves and payroll",
        items: [
          "Manage monthly payroll payouts and verify compensation structures in a timely manner",
          "Oversee leave applications, verify balances, and manage approvals",
          "Manage incoming HR emails, build standardized email communication templates, and share relevant system updates with the development team",
        ],
      },
      {
        title: "People wellbeing and cultural governance",
        items: [
          "Act as the direct voice for team members—actively listen to concerns, ensure no employee feels ignored, and champion mental and workplace wellness",
          "Continuously refine, iterate, and strengthen Pramahar's HR policies to elevate our work standards",
        ],
      },
    ],
    skills: [
      "BBA/MBA in Human Resource Management",
      "Deeply empathetic and highly organised",
    ],
    niceToHave: [],
    benefits: [
      {
        icon: "💰",
        title: "Up to ₹10,000 per month",
        desc: "Including optional non-cash benefits. Detailed terms are shared during selection.",
      },
      {
        icon: "✈️",
        title: "Company off-sites",
        desc: "All-expenses-paid domestic and international offsite trips with the team.",
      },
      {
        icon: "🎉",
        title: "Special celebrations",
        desc: "Amazon birthday gift vouchers.",
      },
      {
        icon: "💗",
        title: "Menstrual leave",
        desc: "2 days of paid menstrual leave per month for female team members, no questions asked.",
      },
      {
        icon: "🎁",
        title: "Health and personal care",
        desc: "Annual wellness kit, ₹3K equivalent value, and a curated welcome kit.",
      },
    ],
  },
  {
    id: "viral-copywriter-hook-specialist-intern",
    title: "Viral Copywriter & Hook Specialist Intern",
    type: "Internship",
    duration: "6 months internship",
    location: "Bengaluru · Hybrid",
    department: "Brand & Marketing",
    tagColor: "orange",
    badge: "Internship",
    openings: "1 opening",
    deadline: "25 December 2026",
    pay: "Monthly stipend",
    office: "91Springboard - Dollars Colony",
    officeMapUrl: "https://www.google.com/maps/search/?api=1&query=91Springboard%2C+Bannerghatta+Road%2C+Dollars+Colony%2C+J.P.+Nagar%2C+Bengaluru",
    applyEmail: "hr.pramahartech@gmail.com",
    applySubject: "Viral Copywriter & Hook Specialist Intern",
    applyColor: "orange",
    about: `We are looking for a Copywriter & Hook Specialist Intern who understands human psychology and scroll-stopping mechanics. You will focus on crafting angles, headlines, and opening hooks that demand attention in the first 3 seconds across short-form video and written content.`,
    eligibility: [
      "Already in Bengaluru",
      "Exceptional short-form copywriting skills",
      "Deep understanding of human psychology, attention metrics, and storytelling",
      "Ability to write concisely without fluff",
    ],
    workingModel: [
      "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
      "Two regular weekly offs must fall between Monday and Friday",
      "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
      "Monday to Friday: 1 PM to 7 PM",
      "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
      "Location: fully remote",
      "Role type: remote / 100% async",
      "No set hours and zero unnecessary meetings",
      "No exclusivity; other gigs are allowed while building with the crew",
    ],
    workingModelGroups: [
      {
        title: "For Jan 2027 to Feb 2027 (Location: Bengaluru, Karnataka, hybrid)",
        items: [
          "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
          "Two regular weekly offs must fall between Monday and Friday",
          "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
          "Monday to Friday: 1 PM to 7 PM",
          "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
        ],
      },
      {
        title: "March 2027 to June 2027",
        items: [
          "Location: fully remote",
          "Role type: remote / 100% async",
          "No set hours and zero unnecessary meetings",
          "No exclusivity; other gigs are allowed while building with the crew",
        ],
      },
    ],
    responsibilities: [
      "Turn raw business research into compelling, high-curiosity content angles",
      "Write 10+ distinct hook variations for every core concept",
      "Engineer psychological triggers that stop users from scrolling past",
    ],
    responsibilityGroups: [
      {
        title: "Angle generation",
        items: [
          "Turn raw business research into compelling, high-curiosity content angles",
        ],
      },
      {
        title: "Hook matrix creation",
        items: [
          "Write 10+ distinct hook variations (visual, audio, and text overlays) for every core concept",
        ],
      },
      {
        title: "Pattern interruption",
        items: [
          "Engineer psychological triggers (curiosity gaps, counter-intuitive statements) that stop users from scrolling past",
        ],
      },
    ],
    skills: [
      "Exceptional short-form copywriting skills",
      "Human psychology, attention metrics, and storytelling",
      "Ability to write concisely without fluff",
    ],
    niceToHave: [],
    benefits: [
      {
        icon: "💰",
        title: "Up to ₹6,000 per month",
        desc: "Including optional non-cash benefits. Detailed terms are shared during selection.",
      },
      {
        icon: "✈️",
        title: "Company off-sites",
        desc: "All-expenses-paid domestic and international offsite trips with the team.",
      },
      {
        icon: "🎉",
        title: "Special celebrations",
        desc: "Amazon birthday gift vouchers.",
      },
      {
        icon: "💗",
        title: "Menstrual leave",
        desc: "2 days of paid menstrual leave per month for female team members, no questions asked.",
      },
      {
        icon: "🎁",
        title: "Health and personal care",
        desc: "Annual wellness kit, ₹3K equivalent value, and a curated welcome kit.",
      },
    ],
  },
  {
    id: "content-researcher-intern",
    title: "Content Researcher Intern",
    type: "Internship",
    duration: "6 months internship",
    location: "Bengaluru · Hybrid",
    department: "Brand & Marketing",
    tagColor: "teal",
    badge: "Internship",
    openings: "3 openings",
    deadline: "25 December 2026",
    pay: "Monthly stipend",
    office: "91Springboard - Dollars Colony",
    officeMapUrl: "https://www.google.com/maps/search/?api=1&query=91Springboard%2C+Bannerghatta+Road%2C+Dollars+Colony%2C+J.P.+Nagar%2C+Bengaluru",
    applyEmail: "hr.pramahartech@gmail.com",
    applySubject: "Content Researcher Intern",
    applyColor: "teal",
    about: `We are looking for a sharp, curious Content Researcher Intern to find every growth opportunity for Pramahar across digital platforms. Your job is to spot trends before they go viral, track top creators and brands, and deliver actionable insights for our media team.`,
    eligibility: [
      "Already in Bengaluru",
      "Strong pattern recognition and analytical thinking",
      "Deep curiosity about business growth, digital media, and internet culture",
      "Organized, documentation-first mindset",
    ],
    workingModel: [
      "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
      "Two regular weekly offs must fall between Monday and Friday",
      "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
      "Monday to Friday: 1 PM to 7 PM",
      "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
      "Location: fully remote",
      "Role type: remote / 100% async",
      "No set hours and zero unnecessary meetings",
      "No exclusivity; other gigs are allowed while building with the crew",
    ],
    workingModelGroups: [
      {
        title: "For Jan 2027 to Feb 2027 (Location: Bengaluru, Karnataka, hybrid)",
        items: [
          "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
          "Two regular weekly offs must fall between Monday and Friday",
          "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
          "Monday to Friday: 1 PM to 7 PM",
          "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
        ],
      },
      {
        title: "March 2027 to June 2027",
        items: [
          "Location: fully remote",
          "Role type: remote / 100% async",
          "No set hours and zero unnecessary meetings",
          "No exclusivity; other gigs are allowed while building with the crew",
        ],
      },
    ],
    responsibilities: [
      "Monitor top business creators, brands, and emerging accounts across LinkedIn, YouTube, X, and Instagram",
      "Identify rising patterns, frameworks, and content formats before they hit the mainstream",
      "Collect, analyze, and organize high-performing business posts into a structured research library",
      "Discover untapped business niches, audience pain points, and viral opportunities",
    ],
    responsibilityGroups: [
      {
        title: "Track competitors",
        items: [
          "Monitor top business creators, brands, and emerging accounts across LinkedIn, YouTube, X, and Instagram",
        ],
      },
      {
        title: "Spot trends",
        items: [
          "Identify rising patterns, frameworks, and content formats before they hit the mainstream",
        ],
      },
      {
        title: "Build swipe files",
        items: [
          "Collect, analyze, and organize high-performing business posts into a structured research library",
        ],
      },
      {
        title: "Identify opportunities",
        items: [
          "Discover untapped business niches, audience pain points, and viral opportunities",
        ],
      },
    ],
    skills: [
      "Strong pattern recognition and analytical thinking",
      "Deep curiosity about business growth, digital media, and internet culture",
      "Organized, documentation-first mindset",
    ],
    niceToHave: [],
    benefits: [
      {
        icon: "💰",
        title: "Up to ₹5,000 per month",
        desc: "Including optional non-cash benefits. Detailed terms are shared during selection.",
      },
      {
        icon: "✈️",
        title: "Company off-sites",
        desc: "All-expenses-paid domestic and international offsite trips with the team.",
      },
      {
        icon: "🎉",
        title: "Special celebrations",
        desc: "Amazon birthday gift vouchers.",
      },
      {
        icon: "💗",
        title: "Menstrual leave",
        desc: "2 days of paid menstrual leave per month for female team members, no questions asked.",
      },
      {
        icon: "🎁",
        title: "Health and personal care",
        desc: "Annual wellness kit, ₹3K equivalent value, and a curated welcome kit.",
      },
    ],
  },
  {
    id: "ai-video-ads-intern",
    title: "AI Video & Ads Intern",
    type: "Internship",
    duration: "January 2027 – June 2027",
    location: "Bengaluru, Karnataka · Hybrid",
    department: "Brand & Marketing",
    tagColor: "orange",
    badge: "Internship",
    openings: "2 openings",
    deadline: "25 December 2026",
    pay: "Monthly stipend",
    office: "91Springboard - Dollars Colony",
    officeMapUrl: "https://www.google.com/maps/search/?api=1&query=91Springboard%2C+Bannerghatta+Road%2C+Dollars+Colony%2C+J.P.+Nagar%2C+Bengaluru",
    applyEmail: "hr.pramahartech@gmail.com",
    applySubject: "AI Video & Ads Intern",
    applyColor: "orange",
    about: `Pramahar Technologies Private Limited is hiring a AI Video & Ads Intern for a 6-month internship from January 2027 to June 2027. Interns are free to hold multiple gigs while collaborating with us.

You will sit at the intersection of performance marketing, creative copywriting, generative AI, and professional post-production. Your mission is to write high-converting ad scripts, engineer precise prompts to generate AI video assets, and assemble them into polished, broadcast-ready ad creatives.

Research and ideation is 100% Human Brain. You are strictly forbidden from using AI for research, angle discovery, strategy, hooks, human psychology insights, and campaign angle must come from your own brain, deep observation, and real consumer research.

Asset Generation is Masterful AI Prompting. You must be a prompt whisperer. You will be given access to premium AI video generation platforms, but there is a zero-tolerance policy for wasted generation credits. Every single prompt must be engineered intentionally before pressing generate. Trial-and-error credit burning is not allowed.`,
    eligibility: [
      "Already in Bengaluru",
      "Must use their own laptop; no company laptop will be provided",
      "Available for compulsory work from office every Saturday and Sunday",
      "Prompt Engineering Precision: Proven ability to control AI video generation models using detailed, structured prompts to get exact visual outputs on the first try",
      "Human Strategic Thinking: A sharp mind for performance ad angles, copywriting, and consumer psychology without depending on AI to think for you",
      "Professional NLE Proficiency: Hands-on experience editing on desktop NLEs (Premiere Pro / Final Cut Pro / DaVinci Resolve)",
      "Audio Sensitivity: Strong understanding of sound design, ducking, EQ, and audio polishing",
      "Resource Discipline: Extreme mindfulness regarding software limits, credit budgets, and rendering pipelines",
    ],
    workingModel: [
      "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
      "Two regular weekly offs must fall between Monday and Friday",
      "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
      "Monday to Friday: 1 PM to 7 PM",
      "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
      "Location: fully remote",
      "Role type: remote / 100% async",
      "No set hours and zero unnecessary meetings",
      "No exclusivity; other gigs are allowed while building with the crew",
    ],
    workingModelGroups: [
      {
        title: "For Jan 2027 to Feb 2027 (Location: Bengaluru, Karnataka, hybrid)",
        items: [
          "Any three weekdays, Monday to Friday, remotely, and Saturday and Sunday in the office",
          "Two regular weekly offs must fall between Monday and Friday",
          "Routine weekend leave is not permitted; emergency leaves are handled under applicable company policy.",
          "Monday to Friday: 1 PM to 7 PM",
          "Saturday and Sunday: 10 AM to 4 PM, with a lunch break and high tea provided by the company",
        ],
      },
      {
        title: "March 2027 to June 2027",
        items: [
          "Location: fully remote",
          "Role type: remote / 100% async",
          "No set hours and zero unnecessary meetings",
          "No exclusivity; other gigs are allowed while building with the crew",
        ],
      },
    ],
    responsibilities: [
      "Independently research target audience pain points, travel psychology, and performance ad trends without leaning on AI models for ideas",
      "Write tight, punchy, high-converting ad scripts with clear visual cues and hooks designed for high retention",
      "Engineer highly detailed, precise prompts to generate video assets using AI tools—maximizing output while strictly preserving platform generation credits",
      "Edit raw AI video outputs into high-performing ads using professional desktop software (Premiere Pro, Final Cut Pro, or DaVinci Resolve). Mobile editing apps (like CapCut mobile) are not permitted for this role",
      "Clean up voiceovers, layer sound effects (SFX), balance background score levels, and ensure professional audio mixing across all ads",
    ],
    responsibilityGroups: [
      {
        title: "Human-driven research and concepting",
        items: [
          "Independently research target audience pain points, travel psychology, and performance ad trends without leaning on AI models for ideas",
        ],
      },
      {
        title: "Scriptwriting and storyboarding",
        items: [
          "Write tight, punchy, high-converting ad scripts with clear visual cues and hooks designed for high retention",
        ],
      },
      {
        title: "Credit-conscious AI video generation",
        items: [
          "Engineer highly detailed, precise prompts to generate video assets using AI tools—maximizing output while strictly preserving platform generation credits",
        ],
      },
      {
        title: "Desktop post-production",
        items: [
          "Edit raw AI video outputs into high-performing ads using professional desktop software (Premiere Pro, Final Cut Pro, or DaVinci Resolve)",
          "Mobile editing apps (like CapCut mobile) are not permitted for this role",
        ],
      },
      {
        title: "Audio engineering and mixing",
        items: [
          "Clean up voiceovers, layer sound effects (SFX), balance background score levels, and ensure professional audio mixing across all ads",
        ],
      },
    ],
    skills: [
      "Prompt engineering precision",
      "Human strategic thinking",
      "Premiere Pro, Final Cut Pro, or DaVinci Resolve",
      "Sound design, ducking, EQ, and audio polishing",
      "Credit budget and rendering discipline",
    ],
    niceToHave: [],
    benefits: [
      {
        icon: "💰",
        title: "Up to ₹5,000 per month",
        desc: "Including optional non-cash benefits. Detailed terms are shared during selection.",
      },
      {
        icon: "✈️",
        title: "Company off-sites",
        desc: "All-expenses-paid domestic and international offsite trips with the team.",
      },
      {
        icon: "🎉",
        title: "Special celebrations",
        desc: "Amazon birthday gift vouchers.",
      },
      {
        icon: "💗",
        title: "Menstrual leave",
        desc: "2 days of paid menstrual leave per month for female team members, no questions asked.",
      },
      {
        icon: "🎁",
        title: "Health and personal care",
        desc: "Annual wellness kit, ₹3K equivalent value, and a curated welcome kit.",
      },
    ],
  },
  {
    id: "doomscrolling-social-media-intelligence",
    title: "Doomscrolling & Social Media Intelligence",
    type: "Internship",
    duration: "1 year",
    location: "",
    department: "Business Enablement",
    tagColor: "teal",
    badge: "Internship",
    openings: "3 openings",
    pay: "Monthly stipend",
    applyColor: "teal",
    about: `What if scrolling through social media could actually become your job?

This 1-year internship sits in Business Enablement for TourBhook. There are 3 openings, one each for Level 1, Level 2, and Level 3. Proposed working hours are 6 hours per day. Choose the level you are applying for in the application form.

Level 1 is Doomscroller Intern, for discovery. Level 2 is Social Media Intelligence Intern, for analysis. Level 3 is Advanced Social Media Intelligence Intern, for strategy.`,
    eligibility: [
      "Apply for one level: Level 1, Level 2, or Level 3",
      "Each level has 1 opening",
    ],
    workingModel: [
      "Duration: 1 year",
      "Proposed working hours: 6 hours per day",
      "Division: Business Enablement",
      "Brand: TourBhook",
    ],
    responsibilities: [],
    responsibilityGroups: [],
    skills: [],
    niceToHave: [],
    benefits: [
      {
        icon: "💰",
        title: "Monthly stipend",
        desc: "A monthly stipend is included.",
      },
      {
        icon: "🎁",
        title: "Non-cash benefits",
        desc: "Included and optional at every level.",
      },
    ],
    levels: [
      {
        id: "level-1",
        title: "Level 1 - Doomscroller Intern",
        stipend: "Monthly stipend",
        experience: "Freshers welcome",
        openings: "1 opening",
        about:
          "We are looking for curious, internet-savvy individuals who understand social media culture, recognize emerging trends and can transform everyday scrolling into useful marketing insights.",
        responsibilities: [
          "Discover trending reels, memes, sounds and hashtags",
          "Monitor Instagram, YouTube Shorts, Reddit, X and Facebook",
          "Identify engaging content formats and viral hooks",
          "Track travel influencers and content creators",
          "Discover relevant user-generated content",
          "Maintain an organized daily content repository",
          "Monitor competitor social media activities",
          "Identify potential moment-marketing opportunities",
          "Submit daily trend discovery reports",
        ],
        eligibility: [
          "Strong familiarity with social media platforms",
          "Understanding of internet culture and memes",
          "Good observation and communication skills",
          "Ability to distinguish meaningful trends from irrelevant content",
          "No prior professional experience required",
        ],
        dailyDeliverables: [
          "10 relevant content discoveries",
          "3 emerging trends",
          "1 potential content opportunity",
        ],
        evaluation: "Relevance, consistency, discovery speed and quality of reporting.",
      },
      {
        id: "level-2",
        title: "Level 2 - Social Media Intelligence Intern",
        stipend: "Monthly stipend",
        experience: "Demonstrable social media research skills preferred",
        openings: "1 opening",
        about:
          "We are looking for individuals who can go beyond discovering viral content and understand why it performs. The selected candidate will transform social media activity, audience behaviour and competitor intelligence into actionable marketing recommendations for TourBhook.",
        responsibilities: [
          "Perform cross-platform trend monitoring",
          "Identify emerging trends before they become mainstream",
          "Conduct viral content breakdowns",
          "Analyze hooks, storytelling, editing and emotional triggers",
          "Conduct comment section intelligence and audience research",
          "Monitor competitor campaigns and advertisements",
          "Identify influencer collaboration opportunities",
          "Analyze consumer sentiment towards travel platforms",
          "Discover underserved content categories",
          "Identify real-time marketing opportunities",
          "Maintain a structured social media intelligence database",
          "Recommend actionable content and campaign opportunities",
        ],
        eligibility: [
          "Strong understanding of social media algorithms and content behaviour",
          "Analytical and research-oriented mindset",
          "Ability to interpret audience engagement patterns",
          "Strong written communication skills",
          "Familiarity with social media analytics tools",
          "Ability to independently produce structured research reports",
        ],
        dailyDeliverables: [
          "10 noteworthy content discoveries",
          "3 actionable marketing opportunities",
          "1 experimental campaign idea",
          "2 detailed viral content breakdowns",
        ],
        weeklyDeliverables: [
          "Competitor intelligence report",
          "Emerging trend forecast",
          "Influencer opportunity shortlist",
        ],
        evaluation:
          "Research accuracy, actionable insights, early trend identification and quality of recommendations.",
      },
      {
        id: "level-3",
        title: "Level 3 - Advanced Social Media Intelligence Intern",
        stipend: "Monthly stipend",
        experience: "Demonstrable advanced research and analytical capabilities",
        openings: "1 opening",
        about:
          "We are looking for an exceptional digital researcher who understands how internet culture, consumer psychology, audience behaviour and emerging trends influence business growth. The selected candidate will contribute to building TourBhook's social media intelligence and trend forecasting capabilities.",
        responsibilities: [
          "Conduct advanced cross-platform social media intelligence research",
          "Forecast emerging trends and assess their growth potential",
          "Identify early signals of viral content",
          "Conduct detailed consumer psychology and sentiment analysis",
          "Develop competitor intelligence frameworks",
          "Analyze competitor advertising strategies and positioning",
          "Identify gaps in the travel content ecosystem",
          "Develop data-backed campaign recommendations",
          "Evaluate influencer suitability and audience alignment",
          "Identify emerging communities and consumer segments",
          "Build trend scoring and prioritization frameworks",
          "Monitor brand-related conversations and potential reputational risks",
          "Identify opportunities for moment marketing and organic growth",
          "Evaluate the performance of campaigns inspired by research recommendations",
          "Present strategic findings to the marketing team and management",
        ],
        eligibility: [
          "Advanced understanding of social media ecosystems",
          "Strong analytical and strategic thinking capabilities",
          "Understanding of consumer psychology and digital marketing",
          "Ability to interpret engagement metrics and audience behaviour",
          "Proficiency in research, documentation and data visualization",
          "Ability to convert unstructured information into business intelligence",
          "Portfolio or practical demonstration of research capabilities",
        ],
        dailyDeliverables: [
          "10 high-value intelligence discoveries",
          "3 prioritized strategic recommendations",
          "1 data-backed campaign hypothesis",
          "1 emerging trend or market opportunity assessment",
        ],
        weeklyDeliverables: [
          "Strategic social media intelligence report",
          "Competitor and consumer sentiment analysis",
          "Trend forecasting report",
          "Campaign opportunity roadmap",
          "Presentation of key findings to management",
        ],
        evaluation:
          "Predictive accuracy, strategic relevance, quality of intelligence, business impact and measurable contribution to marketing decisions.",
      },
    ],
    levelComparison: [
      { parameter: "Monthly stipend", values: ["Yes", "Yes", "Yes"] },
      { parameter: "Non-cash Benefits", values: ["Yes - Included, Optional", "Yes - Included, Optional", "Yes - Included, Optional"] },
      { parameter: "Trend discovery", values: ["Yes", "Yes", "Yes"] },
      { parameter: "Competitor monitoring", values: ["Basic", "Detailed", "Strategic"] },
      { parameter: "Consumer psychology", values: ["", "Intermediate", "Advanced"] },
      { parameter: "Trend forecasting", values: ["Basic", "Intermediate", "Advanced"] },
      { parameter: "Campaign recommendations", values: ["Basic", "Actionable", "Data-backed"] },
      { parameter: "Business Intelligence", values: ["", "Intermediate", "Advanced"] },
      { parameter: "Management Presentations", values: ["", "", "Yes"] },
      { parameter: "Primary Function", values: ["Discovery", "Analysis", "Strategy"] },
    ],
  },
  {
    id: "professional-doomscroller-contract",
    title: "Professional Doomscroller (Contract)",
    type: "Contract",
    duration: "3 years",
    location: "Remote",
    department: "Business Enablement",
    tagColor: "orange",
    badge: "Contract",
    openings: "500 openings",
    pay: "Performance and output-based",
    applyColor: "orange",
    about: `Imagine getting paid for doing what you already do every day - scrolling through social media.

TourBhook is looking for digitally active, curious and research-oriented individuals who can transform their everyday social media consumption into meaningful contributions to a growing travel-tech ecosystem.

As a Professional Doomscroller, you will be responsible for discovering, curating, researching and verifying travel-related short-form video content across social media platforms to enhance the content discovery experience on the TourBhook mobile application.

This is not a conventional social media management, influencer marketing or content creation role. This is a 3-year contract with 500 openings. Freshers and experienced candidates are welcome.`,
    eligibility: [
      "Familiarity with Instagram and YouTube",
      "Strong internet browsing and online research skills",
      "Basic understanding of geography and travel destinations",
      "Basic English reading and writing proficiency",
      "Ability to identify authentic and reliable information",
      "Strong attention to detail",
      "Access to a smartphone or computer with a stable internet connection",
      "Ability to work independently",
      "No specific educational qualification or prior professional experience is mandatory",
    ],
    workingModel: [
      "Employment type: contractual",
      "Work mode: remote",
      "Working hours: flexible",
      "Duration: 3 years",
      "Functional area: Digital Content Discovery and Research",
      "Compensation: performance and output-based, not a fixed monthly salary",
      "Eligible video link submission: per approved submission",
      "Destination identification, geographical verification, creator identification, description and categorization, and additional verified data fields: additional earnings",
      "Contractors can choose basic video submissions or detailed, information-rich contributions",
      "Duplicate video URLs are not eligible for additional compensation",
      "Different eligible videos featuring the same destination may qualify",
      "Rejected or inaccurate submissions do not qualify for payment",
      "Submission status and accumulated earnings can be tracked through the designated portal",
      "Payout rates and the payment schedule are shared during contractual onboarding",
    ],
    responsibilities: [],
    responsibilityGroups: [
      {
        title: "Content discovery",
        items: [
          "Discover relevant Instagram Reels and YouTube Shorts",
          "Identify emerging travel destinations, hidden gems and unique experiences",
          "Discover local festivals, cultural events, food destinations and tourist attractions",
          "Identify informative and engaging travel-related content",
          "Submit original video URLs through the company's designated content submission portal",
        ],
      },
      {
        title: "Research and data enrichment",
        items: [
          "Identify the exact destination featured in each video",
          "Verify geographical locations, addresses and venue details",
          "Identify the original content creator or publishing account",
          "Provide relevant descriptions and supporting information",
          "Categorize content under appropriate travel categories",
          "Research additional destination-specific information wherever applicable",
        ],
      },
      {
        title: "Content quality and verification",
        items: [
          "Verify information using reliable sources",
          "Identify misleading, inaccurate or manipulated content",
          "Avoid duplicate video submissions",
          "Ensure content meets TourBhook's quality standards",
          "Adhere to intellectual property, copyright and content usage guidelines",
          "Maintain accuracy and authenticity across all submissions",
        ],
      },
    ],
    skills: [
      "Social media trend awareness",
      "Advanced online research skills",
      "Familiarity with Google Maps and location verification",
      "Interest in travel, tourism and cultural experiences",
      "Content categorization and data entry skills",
      "Ability to identify original content sources",
    ],
    niceToHaveHeading: "Who should apply",
    niceToHave: [
      "Students and fresh graduates",
      "Freelancers",
      "Travel enthusiasts",
      "Social media enthusiasts",
      "Individuals seeking additional income",
      "Individuals looking for flexible, remote earning opportunities",
      "People who enjoy discovering interesting content online",
    ],
    benefits: [
      {
        icon: "💰",
        title: "Output-based earnings",
        desc: "Earnings are calculated from approved contributions. Payout rates and the payment schedule are shared during contractual onboarding.",
      },
      {
        icon: "🎁",
        title: "Welcome kit",
        desc: "A curated welcome kit.",
      },
      {
        icon: "📱",
        title: "Flexible remote work",
        desc: "Work from anywhere, choose your own hours, and earn through content discovery rather than content creation.",
      },
    ],
  }
];

const PATH_PAGES: Partial<Record<Page, string>> = {
  about: "/about",
  faqs: "/faqs",
  pulse: "/pulsebhook",
  seed: "/seedbhook",
  miles: "/milesbhook",
  udaan: "/udaanbhook",
  crewbhook: "/crewbhook",
  careers: "/crewbhook/careers",
  partner: "/partner",
};

const QUERY_PAGES: Page[] = [
  "about",
  "crewbhook",
  "careers",
  "partner",
  "job-detail",
  "roadmap",
  "press",
  "ceo",
];

function pageFromLocation(): Page {
  return locationState().page;
}

function decodePathSegment(raw: string) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return "";
  }
}

function locationState(): { page: Page; pulseSlug: string | null; role: string } {
  if (typeof window === "undefined") return { page: "home", pulseSlug: null, role: "" };
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  if (path === "/pulsebhook" || path.startsWith("/pulsebhook/")) {
    const raw = path === "/pulsebhook" ? "" : path.slice("/pulsebhook/".length);
    return { page: "pulse", pulseSlug: raw ? decodeURIComponent(raw) : null, role: "" };
  }
  if (path === "/crewbhook") return { page: "crewbhook", pulseSlug: null, role: "" };
  if (path === "/crewbhook/careers") return { page: "careers", pulseSlug: null, role: "" };
  if (path.startsWith("/crewbhook/roles/")) {
    const raw = path.slice("/crewbhook/roles/".length);
    return {
      page: "job-detail",
      pulseSlug: null,
      role: raw ? decodePathSegment(raw) : "",
    };
  }
  const fromPath = (Object.entries(PATH_PAGES) as [Page, string][]).find(
    ([, pathname]) => pathname === path,
  );
  if (fromPath) return { page: fromPath[0], pulseSlug: null, role: "" };
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("page");
  const page = QUERY_PAGES.includes(requested as Page) ? (requested as Page) : "home";
  return { page, pulseSlug: null, role: (params.get("role") || "").trim() };
}

function pathForPage(page: Page, section?: string) {
  const pathname = PATH_PAGES[page];
  if (pathname) return pathname;
  if (page === "home") return section ? `/#${section}` : "/";
  if (page === "job-detail") return "/crewbhook/careers";
  return section ? `/?page=${page}#${section}` : `/?page=${page}`;
}

function cleanCrewUrl() {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const page = params.get("page");
  const hash = window.location.hash;
  if (page === "about") {
    window.history.replaceState({}, "", `/about${hash}`);
  } else if (page === "partner") {
    window.history.replaceState({}, "", `/partner${hash}`);
  } else if (page === "crewbhook") {
    window.history.replaceState({}, "", `/crewbhook${hash}`);
  } else if (page === "careers") {
    window.history.replaceState({}, "", `/crewbhook/careers${hash}`);
  } else if (page === "job-detail") {
    const role = (params.get("role") || "").trim();
    window.history.replaceState(
      {},
      "",
      role ? `/crewbhook/roles/${encodeURIComponent(role)}${hash}` : `/crewbhook/careers${hash}`,
    );
  }
}

type PulseSection = {
  heading: string;
  paragraphs: string[];
  website?: { label: string; href: string };
};

type PulseVideo = {
  title: string;
  src?: string;
  poster?: string;
  captions?: string;
  youtubeId?: string;
};

type PulseArticle = {
  slug: string;
  date: string;
  title: string;
  dek?: string;
  image?: string;
  imageAlt?: string;
  video?: PulseVideo;
  summary?: string;
  pointers?: { text: string; href?: string }[];
  sections?: PulseSection[];
  layout?: "editorial";
};

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.tourbhookmobile";

const PULSE_ARTICLES: PulseArticle[] = [
  {
    slug: "pramahar-editorial",
    date: "6 December 2026",
    title:
      "Redefining Travel Through Technology, Human Connections and a Purpose-Driven Vision",
    dek: "The story behind PRAMAHAR, the entrepreneurial vision of TourBhook, and the roadmap towards building a globally recognised travel-tech ecosystem.",
    layout: "editorial",
    video: {
      title: "TourBhook and PRAMAHAR — Press release",
    },
  },
  {
    slug: "android-live",
    date: "6 December 2026",
    title: "TourBhook is live on Android",
    dek: "The app opened for everyone on 6 December 2026 at 12:00 PM IST. The film carries the launch. These are the points worth passing on.",
    video: {
      title: "TourBhook is live on Android",
      src: "/pulse/android-live.mp4",
      poster: "/pulse/android-live.jpg",
      captions: "/pulse/android-live.vtt",
    },
    summary:
      "The TourBhook app is live for everyone on Android. It launched on 6 December 2026 at 12:00 PM IST. The iOS app will be updated shortly, and the waitlist continues for iOS.",
    pointers: [
      { text: "Android is open to everyone on Google Play." },
      { text: "Get it on Google Play", href: PLAY_STORE_URL },
      { text: "The launch time is 6 December 2026 at 12:00 PM IST." },
      { text: "The iOS app will be updated shortly. The waitlist on tourbhook.com continues for iOS." },
      { text: "Join that waitlist with the Gmail, Google Workspace, or iCloud address you sign in with on Google Play or the App Store." },
      { text: "TourBhook plans the day after a trip is booked. Booking checkout, a receipt inbox, offline map downloads, and group expense splitting stay with the tools built for those jobs." },
    ],
  },
  {
    slug: "beyond-bookings",
    date: "27 November 2026",
    title:
      "How TourBhook Is Building A Budget-First TravelTech Ecosystem For Indian Travellers",
    dek: "The emerging travel-tech startup aims to integrate personalised itineraries, budget-oriented planning, genuine reviews and community-led travel discovery.",
    image: "/pulse/budget-first-ecosystem.jpg",
    imageAlt:
      "TourBhook graphic of a traveller above a hill town, with the app and budget-first planning, reviews, and traveller communities",
    sections: [
      {
        heading: "",
        paragraphs: [
          "India's travel-tech industry has transformed how consumers book flights, accommodation and holiday packages. However, the process of deciding where to travel, understanding the actual cost of a journey and identifying reliable recommendations continues to present challenges.",
          "For many travellers, planning a single trip involves switching between booking platforms, mapping services, social media, travel blogs and online communities.",
          "TourBhook, an emerging Indian travel-tech startup founded by Chayan Agarwal, is looking to address this fragmentation by developing a travel ecosystem centred around individual preferences, affordability and trustworthy information.",
        ],
      },
      {
        heading: "Solving The Decision-Making Gap In Travel",
        paragraphs: [
          "While online travel platforms have simplified transactions, travellers still need to make several decisions before reaching the booking stage.",
          "Which destination fits their budget? How much should they allocate towards accommodation and transportation? Which attractions are worth visiting? Are online recommendations based on genuine experiences or paid promotions?",
          "These questions become particularly important for students, solo travellers, young professionals and budget-conscious families.",
          "TourBhook's approach is to bring these considerations into a more connected travel-planning experience, reducing the dependence on scattered information.",
        ],
      },
      {
        heading: "Building A Budget-First Planning Experience",
        paragraphs: [
          "One of TourBhook's central product propositions is budget-oriented personalisation.",
          "Instead of beginning exclusively with destinations, accommodation options or travel packages, the platform aims to incorporate a traveller's available budget into the planning process itself.",
          "The intended experience considers several components of a journey, including transportation, accommodation, food, attractions and local experiences.",
          "By connecting these considerations with individual preferences, TourBhook aims to help users develop more practical itineraries and make informed decisions before committing to travel expenses.",
          "The objective is not simply to recommend cheaper alternatives, but to help travellers understand how different choices affect their overall journey.",
        ],
      },
      {
        heading: "Connecting Travel Planning With Social Discovery",
        paragraphs: [
          "Another component of TourBhook's product strategy is SocialBhook, a travel-focused discovery and community experience.",
          "SocialBhook is designed around travel content, destination discovery and opportunities for travellers to connect through travel groups.",
          "The concept is particularly relevant to solo travellers who may be interested in discovering new destinations, learning from other people's experiences or connecting with like-minded individuals.",
          "By bringing social discovery closer to the planning experience, TourBhook intends to reduce the disconnect between travel inspiration and practical execution.",
          "Rather than treating travel content solely as entertainment, the startup sees it as a potential starting point for informed travel decisions.",
        ],
      },
      {
        heading: "Addressing The Trust Deficit In Travel Reviews",
        paragraphs: [
          "The increasing volume of promotional travel content has made it more difficult for consumers to distinguish genuine recommendations from commercial endorsements.",
          "TourBhook aims to build a review ecosystem that encourages travellers to share authentic experiences and practical information about the places they visit.",
          "The longer-term challenge will involve developing effective moderation, transparent review policies and mechanisms that discourage misleading content.",
          "For the startup, trust is intended to become a core product principle rather than an isolated feature.",
        ],
      },
      {
        heading: "From A Personal Experience To A TravelTech Product",
        paragraphs: [
          "The idea behind TourBhook originated in February 2025, when Agarwal travelled to Jaipur for a week with a budget of ₹5,000.",
          "By using public transportation and affordable dormitory accommodation, he reportedly spent approximately ₹300–₹400 on local transportation and around ₹1,500 on accommodation.",
          "The experience highlighted the possibility of affordable travel, but also revealed how difficult it could be to access reliable information about expenses, transportation and local experiences.",
          "This became the starting point for developing a product focused on practical travel planning.",
        ],
      },
      {
        heading: "Product Development And The Road Ahead",
        paragraphs: [
          "Developed under Pramahar, TourBhook is currently in the early stages of its product journey.",
          "The startup's roadmap focuses on bringing together multiple aspects of travel through a connected digital experience, including personalised planning, destination discovery, community interaction and trustworthy recommendations.",
          "As the platform evolves, its ability to deliver accurate travel information, demonstrate measurable user value and maintain the credibility of community-generated content will be important factors in establishing its competitive position.",
          "The broader opportunity for TourBhook lies in transforming fragmented travel research into a more accessible and structured planning experience.",
          "In an increasingly competitive travel-tech market, the startup's success will ultimately depend on whether its budget-first approach translates into better decisions and tangible outcomes for travellers.",
        ],
      },
      {
        heading: "About TourBhook",
        paragraphs: [
          "TourBhook is an emerging Indian travel-tech platform focused on personalised travel planning, budget accessibility, destination discovery and community-driven travel information.",
        ],
        website: { label: "www.tourbhook.com", href: "https://www.tourbhook.com" },
      },
    ],
  },
  {
    slug: "jaipur-vision",
    date: "28 October 2026",
    title: "A Founder’s Vision for Simpler Budget Travel",
    image: "/pulse/chayan-agarwal.jpg",
    imageAlt: "Chayan Agarwal standing in front of the TourBhook sign",
    sections: [
    {
      heading: "A trip that sparked an idea",
      paragraphs: [
        "In February 2025, a Jaipur trip planned around a ₹5,000 budget became the starting point for a bigger question: why does planning an affordable journey often require travellers to piece together information from so many different places?",
        "For Chayan Agarwal, the experience highlighted the friction between finding a destination and making practical decisions about what a trip might actually cost. That gap inspired the idea for TourBhook, a travel-tech platform being developed to help people explore travel options with greater attention to their budgets and preferences.",
        "The ambition is straightforward: make travel discovery and planning feel less fragmented, especially for people who want to travel thoughtfully without losing control of their spending.",
      ],
    },
    {
      heading: "Building the idea from the ground up",
      paragraphs: [
        "Chayan began working independently on the TourBhook concept in November 2025. Like many early-stage founders, he had to translate a personal experience into a product direction, consider which problems to tackle first, and balance a broader vision with the realities of launching an initial version.",
        "TourBhook is a product developed under PRAMAHAR, its parent company. The consumer-facing identity, however, is TourBhook: the name through which the team hopes travellers will discover and engage with the platform.",
        "The first release is intended to establish a practical foundation. Rather than claiming to solve every aspect of travel planning immediately, the team plans to develop more advanced capabilities over time, guided by user needs and feedback.",
      ],
    },
    {
      heading: "The people behind the journey",
      paragraphs: [
        "While Chayan Agarwal began building TourBhook independently in November 2025, he credits his partner, Harshita Jhunjhunwala, for playing an important role in shaping the journey.",
        "Beyond providing emotional encouragement, Harshita actively contributed to refining the original concept, brainstorming product features, and exploring ways to make the platform more useful for travellers. Her consistent belief in Chayan's vision helped him navigate the uncertainties of building a startup from the ground up.",
        "Chayan also acknowledges the encouragement and support of his parents, who stood by him throughout his entrepreneurial journey. Together, these contributions form an important part of the story behind the product, without changing the distinction between its founder and those who supported its development.",
      ],
    },
    {
      heading: "A budget-conscious approach to travel",
      paragraphs: [
        "Travel inspiration is easy to find online; turning inspiration into an actionable plan can be harder. Travellers may have to compare destinations, activities, local information, and costs across multiple sources before they can decide what suits them.",
        "TourBhook aims to address that experience by putting budget awareness and personal preferences closer to the centre of travel planning. Its positioning is not that it already offers every advanced feature, but that it is being built around a clear user problem and a roadmap for improving the experience.",
        "That distinction matters for an early-stage product: a credible launch story is as much about the problem being tackled as it is about the features available on day one.",
      ],
    },
    {
      heading: "Investment and growth plans",
      paragraphs: [
        "The TourBhook initiative began with ₹10 lakh in founder capital and has outlined a separate, additional ₹30 lakh planned investment for its next phase. Of that proposed allocation, ₹12 lakh is earmarked for product development, application improvements, and future features; the remaining ₹18 lakh is intended for brand building, growth marketing, and user acquisition.",
        "These figures describe the stated investment plan, has already been received. The allocation reflects the team’s intention to develop the product while introducing the TourBhook brand to prospective users.",
      ],
    },
    {
      heading: "Looking ahead to launch",
      paragraphs: [
        "TourBhook is targeting an official launch on November 30, 2026. The initial version is expected to be relatively basic, with further enhancements planned as the team learns from how travellers use the platform.",
        "For Chayan, the journey from a ₹5,000 Jaipur trip to a travel-tech product is rooted in a familiar challenge: making travel decisions that fit real budgets. Whether TourBhook can turn that insight into a useful everyday planning experience will be shaped by its execution, the feedback it receives, and the trust it builds with travellers.",
      ],
    },
  ],
  },
];

const SEED_MIN = 100;
const SEED_MAX = 1_000_000;
const SEED_GOAL = 1_00_00_000;
const SEED_EXAMPLES = [100, 1_200, 12_000, 1_00_000, 10_00_000];

function loadRazorpay() {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: () => void) => void;
    };
  }
}

function formatInr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function clampSeedAmount(value: number) {
  if (!Number.isFinite(value)) return SEED_MIN;
  const rupees = Math.round(value);
  return Math.min(SEED_MAX, Math.max(SEED_MIN, rupees));
}

function sliderFromAmount(amount: number) {
  const min = Math.log(SEED_MIN);
  const max = Math.log(SEED_MAX);
  const clamped = Math.min(SEED_MAX, Math.max(SEED_MIN, amount));
  return Math.round(((Math.log(clamped) - min) / (max - min)) * 1000);
}

function amountFromSlider(position: number) {
  const min = Math.log(SEED_MIN);
  const max = Math.log(SEED_MAX);
  const value = Math.exp(min + (position / 1000) * (max - min));
  return clampSeedAmount(value);
}

const STORE_EMAIL_ERROR =
  "Use a Gmail, Google Workspace, or iCloud address. It has to be one you can sign in with on Google Play or the App Store.";

const STORE_ALLOWED = new Set([
  "gmail.com",
  "googlemail.com",
  "google.com",
  "icloud.com",
  "me.com",
  "mac.com",
]);

const STORE_BLOCKED = [
  "yahoo.com", "yahoo.co.in", "yahoo.in", "yahoo.co.uk", "yahoo.ca", "yahoo.com.au", "yahoo.co.jp", "yahoo.fr", "yahoo.de", "yahoo.es", "yahoo.it", "yahoo.com.br", "yahoo.com.mx", "yahoo.com.sg", "yahoo.com.hk",
  "ymail.com", "rocketmail.com", "rediffmail.com", "rediff.com",
  "hotmail.com", "hotmail.co.uk", "hotmail.co.in", "hotmail.fr",
  "outlook.com", "outlook.in", "outlook.co.in", "live.com", "live.in", "live.co.uk", "msn.com",
  "aol.com", "aim.com", "proton.me", "protonmail.com", "pm.me",
  "gmx.com", "gmx.net", "gmx.de", "mail.com", "email.com", "inbox.com",
  "yandex.com", "yandex.ru", "zoho.com", "fastmail.com", "fastmail.fm",
  "tutanota.com", "tuta.com", "mail.ru", "bk.ru", "list.ru", "inbox.ru",
  "qq.com", "163.com", "126.com", "yeah.net", "naver.com", "daum.net", "hanmail.net",
  "gawab.com", "indiatimes.com", "sify.com",
];

function waitlistStoreEmailError(email: string) {
  const domain = email.trim().toLowerCase().split("@").pop()?.replace(/\.$/, "") || "";
  if (STORE_ALLOWED.has(domain) || domain === "appleid.com" || domain.endsWith(".appleid.com")) return "";
  const blocked = STORE_BLOCKED.some((suffix) => domain === suffix || domain.endsWith(`.${suffix}`));
  return blocked ? STORE_EMAIL_ERROR : "";
}

function requestDeviceLocation() {
  return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Location access is required, and this browser cannot share it."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      () => reject(new Error("Location access is required. Allow location to continue.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    );
  });
}

const HOME_DESCRIPTION =
  "The TourBhook app went live for everyone on Android on 6 December 2026 at 12:00 PM IST. The iOS waitlist stays open.";

function pageDescription(page: Page, article?: PulseArticle) {
  if (article?.slug === "pramahar-editorial") {
    return "The story behind PRAMAHAR, the entrepreneurial vision of TourBhook, and the roadmap towards a travel-tech ecosystem.";
  }
  if (article?.slug === "android-live") return HOME_DESCRIPTION;
  if (article?.dek) return article.dek;
  if (article?.summary) return article.summary;
  if (article?.slug === "jaipur-vision") {
    return "A Jaipur trip planned around a ₹5,000 budget became the starting point for TourBhook.";
  }
  const descriptions: Partial<Record<Page, string>> = {
    about: "How TourBhook started at Pramahar Technologies, and what the team believes about travel planning.",
    partner: "Partner with TourBhook as a Relationship Manager and apply on this page.",
    faqs: "How TourBhook differs from booking sites, inbox organizers, and do-it-yourself map planners.",
    pulse: "Official notes from TourBhook: news, launches, and stories.",
    seed: "The TourBhook seed: a non-refundable contribution from 100 rupees to 10,00,000 rupees toward a 1 crore rupee goal.",
    miles: "Referral coins for TourBhook: 10 coins for a monthly app subscription and 100 coins for a yearly one.",
    udaan: "Show your audience how you use TourBhook to plan a trip. Share your referral code and compete for your tier’s reward.",
    crewbhook: "crewBhook is the careers page for Pramahar Technologies, the team behind TourBhook.",
    careers: "Open roles at Pramahar Technologies, including crewBhook internships.",
    "job-detail": "Read an open role at Pramahar Technologies and apply on crewBhook.",
  };
  return descriptions[page] ?? HOME_DESCRIPTION;
}

export default function App() {
  const initialLocation = locationState();
  const [currentPage, setCurrentPage] = useState<Page>(initialLocation.page);
  const [pulseSlug, setPulseSlug] = useState<string | null>(initialLocation.pulseSlug);
  const [pulseReads, setPulseReads] = useState<Record<string, number>>({});
  const incomingReferral = useRef(
    typeof window === "undefined"
      ? ""
      : (new URLSearchParams(window.location.search).get("ref") || "").trim().toLowerCase(),
  );
  const [referralGateOpen, setReferralGateOpen] = useState(
    () => incomingReferral.current.length > 0,
  );
  const [gateEmail, setGateEmail] = useState("");
  const [gateError, setGateError] = useState("");
  const [gatePending, setGatePending] = useState(false);
  const [gateLocation, setGateLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [referralOffer, setReferralOffer] = useState<{
    code: string;
    url: string;
    count: number;
    referredByCode: string | null;
    alreadyJoined: boolean;
  } | null>(null);
  const [seedAmount, setSeedAmount] = useState(1200);
  const [seedAmountInput, setSeedAmountInput] = useState("1200");
  const [seedSubmitted, setSeedSubmitted] = useState(false);
  const [seedRecordedAmount, setSeedRecordedAmount] = useState(0);
  const [seedError, setSeedError] = useState("");
  const [seedPending, setSeedPending] = useState(false);
  const [seedRaised, setSeedRaised] = useState(0);
  const [seedAccepted, setSeedAccepted] = useState(false);
  const [waitlistSubmitted, setWaitlistSubmitted] =
    useState(false);
  const [contactSubmitted, setContactSubmitted] =
    useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [waitlistCount, setWaitlistCount] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(
    null,
  );
  const [applicationSubmitted, setApplicationSubmitted] =
    useState(false);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [activeJobId, setActiveJobId] = useState<string>(initialLocation.role);
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);
  const [partnerSlider, setPartnerSlider] = useState(20);
  const [referralCopied, setReferralCopied] = useState(false);
  const [featureVotes, setFeatureVotes] = useState<Record<string, number>>({});
  const [wishlistSubmitted, setWishlistSubmitted] = useState(false);
  const [wishlistIdea, setWishlistIdea] = useState("");
  const [cookieDismissed, setCookieDismissed] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("tourbhook-theme") === "dark";
  });
  const [waitlistError, setWaitlistError] = useState("");
  const [waitlistPending, setWaitlistPending] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactPending, setContactPending] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationPending, setApplicationPending] = useState(false);
  const [levelTab, setLevelTab] = useState("level-1");
  const activeJobIdRef = useRef(initialLocation.role);
  const [partnerError, setPartnerError] = useState("");
  const [partnerPending, setPartnerPending] = useState(false);
  const [ideaError, setIdeaError] = useState("");
  const [ideaPending, setIdeaPending] = useState(false);
  const [ceoSubmitted, setCeoSubmitted] = useState(false);
  const [ceoError, setCeoError] = useState("");
  const [ceoPending, setCeoPending] = useState(false);

  const sectionTarget = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("tourbhook-theme", dark ? "dark" : "light");
  }, [dark]);

  const requestGateLocation = () => {
    if (!navigator.geolocation) {
      setGateError("Location access is required, and this browser cannot share it.");
      return;
    }
    setGateError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGateLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGateError("");
      },
      () => {
        setGateError("Location access is required. Allow location to open the site.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  useEffect(() => {
    if (!referralGateOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestGateLocation();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [referralGateOpen]);

  useEffect(() => {
    cleanCrewUrl();
    const hash = window.location.hash.replace("#", "");
    if (hash) sectionTarget.current = hash;
    const page = pageFromLocation();
    if (page !== "home") {
      setCurrentPage(page);
      return;
    }
    if (hash) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  const navigateTo = (page: Page, section?: string) => {
    sectionTarget.current = section ?? null;
    setMobileMenuOpen(false);
    const nextUrl = pathForPage(page, section);
    const here = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (here !== nextUrl) window.history.pushState({}, "", nextUrl);
    setPulseSlug(null);
    if (page === currentPage && !pulseSlug) {
      if (section) {
        document.getElementById(section)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      sectionTarget.current = null;
      return;
    }
    setCurrentPage(page);
  };

  const resetApplicationState = () => {
    setApplicationSubmitted(false);
    setApplicationError("");
    setApplicationPending(false);
  };

  const showJob = (id: string) => {
    activeJobIdRef.current = id;
    setActiveJobId(id);
    setLevelTab("level-1");
    resetApplicationState();
  };

  const openJob = (id: string) => {
    setMobileMenuOpen(false);
    const nextUrl = `/crewbhook/roles/${encodeURIComponent(id)}`;
    const here = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (here !== nextUrl) window.history.pushState({}, "", nextUrl);
    showJob(id);
    setCurrentPage("job-detail");
    window.scrollTo(0, 0);
  };

  const openPulse = (slug?: string) => {
    sectionTarget.current = null;
    setMobileMenuOpen(false);
    const nextUrl = slug ? `/pulsebhook/${encodeURIComponent(slug)}` : "/pulsebhook";
    const here = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (here !== nextUrl) window.history.pushState({}, "", nextUrl);
    setPulseSlug(slug ?? null);
    setCurrentPage("pulse");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const section = sectionTarget.current;
    sectionTarget.current = null;
    if (section) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(section)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo(0, 0);
  }, [currentPage, pulseSlug]);

  useEffect(() => {
    if (currentPage !== "pulse") return;
    let ignore = false;
    const slug = pulseSlug;
    const request = slug
      ? fetch(`/api/pulse-reads/${encodeURIComponent(slug)}`, { method: "POST" })
      : fetch("/api/pulse-reads");
    request
      .then((response) => response.json())
      .then((data) => {
        if (ignore) return;
        if (slug && Number.isFinite(Number(data.reads))) {
          setPulseReads((current) => ({ ...current, [slug]: Number(data.reads) }));
          return;
        }
        if (data.reads && typeof data.reads === "object") setPulseReads(data.reads);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [currentPage, pulseSlug]);

  useEffect(() => {
    if (currentPage !== "seed") return;
    let ignore = false;
    fetch("/api/seed-progress")
      .then((response) => response.json())
      .then((data) => {
        if (!ignore) setSeedRaised(Number(data.raised) || 0);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [currentPage, seedSubmitted]);

  useEffect(() => {
    if (currentPage !== "roadmap") return;
    let ignore = false;
    fetch("/api/feature-votes")
      .then((response) => response.json())
      .then((data) => {
        if (!ignore && data.votes) setFeatureVotes(data.votes);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [currentPage]);

  useEffect(() => {
    const onPop = () => {
      const next = locationState();
      setCurrentPage(next.page);
      setPulseSlug(next.pulseSlug);
      showJob(next.role);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const pulseArticle = PULSE_ARTICLES.find((article) => article.slug === pulseSlug);
    const titles: Partial<Record<Page, string>> = {
      about: "About us | TourBhook by PRAMAHAR",
      partner: "Partner with us | TourBhook by PRAMAHAR",
      faqs: "FAQs | TourBhook by PRAMAHAR",
      pulse: pulseArticle
        ? `${pulseArticle.title} | pulseBhook`
        : "pulseBhook | TourBhook by PRAMAHAR",
      seed: "seedBhook | TourBhook by PRAMAHAR",
      miles: "milesBhook | TourBhook by PRAMAHAR",
      udaan: "udaanBhook | TourBhook by PRAMAHAR",
      crewbhook: "crewBhook | TourBhook by PRAMAHAR",
      careers: "Open roles | crewBhook",
      "job-detail": "Open role | crewBhook",
    };
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute("content", pageDescription(currentPage, pulseArticle));
    }
    document.title = titles[currentPage] ?? "TourBhook by PRAMAHAR";
    const link = document.querySelector('link[rel="canonical"]');
    if (link) {
      const path = pulseArticle
        ? `/pulsebhook/${pulseArticle.slug}`
        : currentPage === "job-detail"
          ? activeJobId
            ? `/crewbhook/roles/${encodeURIComponent(activeJobId)}`
            : "/crewbhook/careers"
          : (PATH_PAGES[currentPage] ?? "/");
      link.setAttribute("href", `https://www.tourbhook.com${path}`);
    }
  }, [currentPage, pulseSlug, activeJobId]);

  // Animate waitlist counter on mount
  useEffect(() => {
    const target = 8247;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setWaitlistCount(target);
        clearInterval(timer);
      } else {
        setWaitlistCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, []);

  const submitReferralGate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = gateEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setGateError("Enter a valid email address");
      return;
    }
    const storeError = waitlistStoreEmailError(email);
    if (storeError) {
      setGateError(storeError);
      return;
    }
    if (!gateLocation) {
      setGateError("Location access is required. Allow location to open the site.");
      return;
    }
    setGateError("");
    setGatePending(true);
    try {
      const data = await postJson("/api/waitlist", {
        email,
        referralCode: incomingReferral.current,
        latitude: gateLocation.latitude,
        longitude: gateLocation.longitude,
      });
      setReferralOffer({
        code: data.referralCode,
        url: data.referralUrl,
        count: Number(data.referralCount) || 0,
        referredByCode: data.referredByCode || null,
        alreadyJoined: Boolean(data.alreadyJoined),
      });
      setWaitlistSubmitted(true);
      setReferralGateOpen(false);
    } catch (err) {
      setGateError(err instanceof Error ? err.message : "Could not save that email");
    } finally {
      setGatePending(false);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "");
    const storeError = waitlistStoreEmailError(email);
    if (storeError) {
      setWaitlistError(storeError);
      return;
    }
    setWaitlistError("");
    setWaitlistPending(true);
    try {
      const place = gateLocation ?? (await requestDeviceLocation());
      const data = await postJson("/api/waitlist", {
        email,
        referralCode: incomingReferral.current,
        latitude: place.latitude,
        longitude: place.longitude,
      });
      setReferralOffer({
        code: data.referralCode,
        url: data.referralUrl,
        count: Number(data.referralCount) || 0,
        referredByCode: data.referredByCode || null,
        alreadyJoined: Boolean(data.alreadyJoined),
      });
      setWaitlistSubmitted(true);
    } catch (err) {
      setWaitlistError(err instanceof Error ? err.message : "Could not join the waitlist");
    } finally {
      setWaitlistPending(false);
    }
  };

  const applySeedAmount = (value: number) => {
    const next = clampSeedAmount(value);
    setSeedAmount(next);
    setSeedAmountInput(String(next));
    return next;
  };

  const handleSeedSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const amount = applySeedAmount(Number(seedAmountInput));
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    setSeedError("");
    setSeedPending(true);
    try {
      const place = await requestDeviceLocation();
      const order = await postJson("/api/seed-orders", {
        name,
        email,
        amount,
        note: String(data.get("note") || ""),
        nonRefundable: true,
        latitude: place.latitude,
        longitude: place.longitude,
      });
      const ready = await loadRazorpay();
      if (!ready || !window.Razorpay) {
        throw new Error("Could not open the payment window");
      }
      setSeedPending(false);
      await new Promise<void>((resolve, reject) => {
        const session = createCheckoutSession();
        const checkout = new window.Razorpay!({
          key: order.keyId,
          amount: order.amountPaise,
          currency: "INR",
          name: "TourBhook",
          description: "seedBhook",
          order_id: order.orderId,
          prefill: { name, email },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const result = session.paymentSucceeded();
            if (result === "ignored") return;
            try {
              await postJson("/api/seed-payments/verify", {
                pledgeId: order.pledgeId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              setSeedError("");
              setSeedRecordedAmount(amount);
              setSeedSubmitted(true);
              if (result === "paid") resolve();
            } catch (err) {
              const message = err instanceof Error ? err.message : "Could not confirm the payment";
              if (result === "paid") reject(err);
              else setSeedError(message);
            }
          },
          modal: {
            ondismiss: () => {
              const outcome = session.dismissed();
              if (outcome === "failed") {
                reject(new Error("Payment did not go through. You can try again."));
                return;
              }
              if (outcome === "cancelled") resolve();
            },
          },
        });
        checkout.on("payment.failed", () => {
          session.paymentFailed();
        });
        checkout.open();
      });
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : "Could not start the payment");
    } finally {
      setSeedPending(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setContactError("");
    setContactPending(true);
    try {
      const place = await requestDeviceLocation();
      await postJson("/api/contact", {
        name: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        message: String(data.get("message") || ""),
        latitude: place.latitude,
        longitude: place.longitude,
      });
      setContactSubmitted(true);
    } catch (err) {
      setContactError(err instanceof Error ? err.message : "Could not send the message");
    } finally {
      setContactPending(false);
    }
  };

  const handleApplicationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const job = JOBS.find((item) => item.id === activeJobId);
    if (!job) return;
    const submittedFor = job.id;
    const data = new FormData(e.currentTarget);
    const level = String(data.get("level") || "").trim();
    if (job.levels?.length && !job.levels.some((item) => item.title === level)) {
      setApplicationError("Choose the level you are applying for");
      return;
    }
    data.set("roleId", job.id);
    data.set("roleTitle", level ? `${job.title} — ${level}` : job.title);
    if (level) data.set("level", level);
    setApplicationError("");
    setApplicationPending(true);
    try {
      const place = await requestDeviceLocation();
      data.set("latitude", String(place.latitude));
      data.set("longitude", String(place.longitude));
      await postForm("/api/applications", data);
      if (activeJobIdRef.current !== submittedFor) return;
      setApplicationSubmitted(true);
    } catch (err) {
      if (activeJobIdRef.current !== submittedFor) return;
      setApplicationError(err instanceof Error ? err.message : "Could not send the application");
    } finally {
      if (activeJobIdRef.current === submittedFor) setApplicationPending(false);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setPartnerError("");
    setPartnerPending(true);
    try {
      const place = await requestDeviceLocation();
      await postJson("/api/partners", {
        fullName: String(data.get("fullName") || ""),
        phone: String(data.get("phone") || ""),
        experience: String(data.get("experience") || ""),
        location: String(data.get("location") || ""),
        latitude: place.latitude,
        longitude: place.longitude,
      });
      setPartnerSubmitted(true);
    } catch (err) {
      setPartnerError(err instanceof Error ? err.message : "Could not send the application");
    } finally {
      setPartnerPending(false);
    }
  };

  const handleCeoSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setCeoError("");
    setCeoPending(true);
    try {
      const place = await requestDeviceLocation();
      await postJson("/api/ceo-feedback", {
        name: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        topic: String(data.get("topic") || ""),
        message: String(data.get("message") || ""),
        latitude: place.latitude,
        longitude: place.longitude,
      });
      setCeoSubmitted(true);
    } catch (err) {
      setCeoError(err instanceof Error ? err.message : "Could not send that note");
    } finally {
      setCeoPending(false);
    }
  };

  const handleIdeaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishlistIdea.trim()) return;
    setIdeaError("");
    setIdeaPending(true);
    try {
      await postJson("/api/ideas", { body: wishlistIdea.trim() });
      setWishlistSubmitted(true);
    } catch (err) {
      setIdeaError(err instanceof Error ? err.message : "Could not save that idea");
    } finally {
      setIdeaPending(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-gray-50 to-white">
      <>
      {/* Navigation */}
      <nav className="sticky top-0 z-40 w-full border-b border-slate-100/50 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-12">
          <button
            onClick={() => navigateTo("home")}
            className="group flex items-center gap-3 transition-opacity hover:opacity-90"
          >
            <img
              src={dark ? logoDark : logoLight}
              alt="TourBhook"
              className="h-12 w-auto"
            />
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight text-slate-900 text-left">
                Tour<span className="bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">Bhook</span>
              </span>
              <span className="text-[10px] text-slate-500 -mt-1">
                A Pramahar Technologies Product
              </span>
            </div>
          </button>

          <div className="hidden items-center gap-x-5 text-sm font-medium text-slate-500 lg:flex">
            <button
              onClick={() => navigateTo("about")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "about" ? "font-semibold text-slate-900" : ""}`}
            >
              About us
            </button>
            <button
              onClick={() => navigateTo("pulse")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "pulse" ? "font-semibold text-slate-900" : ""}`}
            >
              pulseBhook
            </button>
            <button
              onClick={() => navigateTo("seed")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "seed" ? "font-semibold text-slate-900" : ""}`}
            >
              seedBhook
            </button>
            <button
              onClick={() => navigateTo("miles")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "miles" ? "font-semibold text-slate-900" : ""}`}
            >
              milesBhook
            </button>
            <button
              onClick={() => navigateTo("udaan")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "udaan" ? "font-semibold text-slate-900" : ""}`}
            >
              udaanBhook
            </button>
            <button
              onClick={() => navigateTo("crewbhook")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "crewbhook" || currentPage === "careers" || currentPage === "job-detail" ? "font-semibold text-slate-900" : ""}`}
            >
              crewBhook
            </button>
            <button
              onClick={() => navigateTo("partner")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "partner" ? "font-semibold text-slate-900" : ""}`}
            >
              Partner
            </button>
            <button
              onClick={() => navigateTo("ceo")}
              className={`transition-colors hover:text-slate-900 ${currentPage === "ceo" ? "font-semibold text-slate-900" : ""}`}
            >
              CEO's Office
            </button>
            <button
              type="button"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setDark((on) => !on)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-teal-500 hover:text-teal-600"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-slate-900 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-6 shadow-lg lg:hidden">
            <div className="flex flex-col space-y-4">
              <button
                onClick={() => navigateTo("about")}
                className={`text-left font-medium ${currentPage === "about" ? "text-teal-600" : "text-slate-600"}`}
              >
                About us
              </button>
              <button
                onClick={() => navigateTo("pulse")}
                className={`text-left font-medium ${currentPage === "pulse" ? "text-teal-600" : "text-slate-600"}`}
              >
                pulseBhook
              </button>
              <button
                onClick={() => navigateTo("seed")}
                className={`text-left font-medium ${currentPage === "seed" ? "text-teal-600" : "text-slate-600"}`}
              >
                seedBhook
              </button>
              <button
                onClick={() => navigateTo("miles")}
                className={`text-left font-medium ${currentPage === "miles" ? "text-teal-600" : "text-slate-600"}`}
              >
                milesBhook
              </button>
              <button
                onClick={() => navigateTo("udaan")}
                className={`text-left font-medium ${currentPage === "udaan" ? "text-teal-600" : "text-slate-600"}`}
              >
                udaanBhook
              </button>
              <button
                onClick={() => navigateTo("home", "services")}
                className="text-left font-medium text-slate-600"
              >
                Our services
              </button>
              <button
                onClick={() => navigateTo("crewbhook")}
                className={`text-left font-medium ${currentPage === "crewbhook" || currentPage === "careers" || currentPage === "job-detail" ? "text-teal-600" : "text-slate-600"}`}
              >
                crewBhook
              </button>
              <button
                onClick={() => navigateTo("ceo")}
                className={`text-left font-medium ${currentPage === "ceo" ? "text-teal-600" : "text-slate-600"}`}
              >
                CEO's Office
              </button>
              <button
                onClick={() => navigateTo("partner")}
                className={`text-left font-medium ${currentPage === "partner" ? "text-teal-600" : "text-slate-600"}`}
              >
                Partner
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-grow">
        {/* Home Page */}
        {currentPage === "home" && (
          <div className="animate-in fade-in duration-500">
            {/* Hero Section */}
            <div className="mx-auto mb-12 max-w-7xl px-4 pt-4 md:mb-20 md:px-8 md:pt-6">
              <div className="relative overflow-hidden rounded-3xl shadow-2xl md:min-h-[640px] md:rounded-[2.5rem]">
                <img
                  src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=2838&auto=format&fit=crop"
                  alt="Bali Temple"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/75 md:bg-gradient-to-r md:from-black/70 md:via-black/40 md:to-transparent"></div>
                <div className="relative flex min-h-[520px] flex-col justify-center px-8 py-12 text-white sm:px-12 sm:py-16 md:min-h-[640px] md:max-w-3xl md:px-20 md:py-20">
                  <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
                    <Sparkles className="h-3 w-3 text-teal-300" />{" "}
                    Finally, the wait is over
                  </div>
                  <h1 className="mb-4 text-3xl font-bold leading-tight sm:text-4xl md:mb-6 md:text-6xl">
                    TourBhook: The Smart Way to{" "}
                    <span className="bg-gradient-to-r from-teal-300 to-emerald-300 bg-clip-text text-transparent">
                      Explore the World
                    </span>
                  </h1>
                  <p className="mb-6 max-w-2xl text-base text-gray-100 sm:text-lg md:mb-10 md:text-xl">
                    The TourBhook app is live for everyone on Android. It launched on 6 December 2026 at 12:00 PM IST. The iOS app will be updated shortly, and the waitlist continues for iOS.
                  </p>

                  {/* App Store Buttons */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href="https://play.google.com/store/apps/details?id=com.tourbhookmobile"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex w-full items-center gap-3 rounded-2xl bg-black px-5 py-3 transition-all hover:bg-gray-900 sm:w-auto sm:px-6 sm:py-3.5 sm:hover:scale-105"
                    >
                      <svg
                        className="h-8 w-8"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92z"
                          fill="#32BBFF"
                        />
                        <path
                          d="M14.5 12.707l3.842 3.842-10.55 6.067a.992.992 0 01-.483.127l7.191-7.19v-.846z"
                          fill="#32BBFF"
                        />
                        <path
                          d="M18.342 16.549l3.385-1.947a1 1 0 000-1.747l-3.385-1.948L14.5 14.75l3.842 1.799z"
                          fill="#32BBFF"
                        />
                        <path
                          d="M14.5 9.293L3.309 1.687a.992.992 0 01.483-.127l10.55 6.067 4.191 4.193-4.033-2.527z"
                          fill="#32BBFF"
                        />
                      </svg>
                      <div className="text-left">
                        <div className="text-[10px] font-medium uppercase tracking-wide text-gray-300">
                          Get it on
                        </div>
                        <div className="text-lg font-bold text-white">
                          Google Play
                        </div>
                      </div>
                    </a>

                    <a
                      href="#waitlist"
                      className="group flex w-full items-center gap-3 rounded-2xl bg-black px-5 py-3 transition-all hover:bg-gray-900 sm:w-auto sm:px-6 sm:py-3.5 sm:hover:scale-105"
                    >
                      <svg
                        className="h-8 w-8"
                        viewBox="0 0 24 24"
                        fill="white"
                      >
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                      </svg>
                      <div className="text-left">
                        <div className="text-[10px] font-medium uppercase tracking-wide text-gray-300">
                          iOS waitlist
                        </div>
                        <div className="text-lg font-bold text-white">
                          App Store
                        </div>
                      </div>
                    </a>
                  </div>

                  {/* Waitlist Counter */}
                  <div className="mt-6">
                    <div className="flex w-full items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md sm:w-fit sm:px-5">
                      <div className="flex h-12 min-w-12 items-center justify-center rounded-full bg-teal-500/20 px-2">
                        <span className="text-sm font-bold text-white">
                          {(waitlistCount / 1000).toFixed(1)}k+
                        </span>
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-semibold text-white">
                          Early Adopters
                        </div>
                        <div className="text-xs text-gray-300">
                          On the iOS waitlist
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="mx-auto mb-24 max-w-4xl px-6 text-center">
              <div className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-600">
                The TourBhook Promise
              </div>
              <h2 className="mb-12 text-4xl font-bold text-slate-900 md:text-5xl">
                Travel Smarter, Not Harder
              </h2>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 p-8 shadow-lg">
                  <div className="mb-2 bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-6xl font-bold text-transparent">
                    ~30%
                  </div>
                  <div className="text-slate-600 font-medium">
                    Travel Time Saved
                  </div>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-8 shadow-lg">
                  <div className="mb-2 bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-6xl font-bold text-transparent">
                    Zero
                  </div>
                  <div className="text-slate-600 font-medium">
                    Information Noise
                  </div>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 p-8 shadow-lg">
                  <div className="mb-2 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-6xl font-bold text-transparent">
                    100%
                  </div>
                  <div className="text-slate-600 font-medium">
                    Personalized for You
                  </div>
                </div>
              </div>
            </div>

            {/* How It Works Section */}
            <div className="mx-auto max-w-7xl px-6 py-20">
              <div className="mb-16 text-center">
                <div className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-600">
                  Simple Process
                </div>
                <h2 className="text-4xl font-bold text-slate-900 md:text-5xl">
                  How TourBhook Works
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500">
                  From planning to exploring in just a few taps
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
                {/* Step 1 */}
                <div className="relative flex flex-col items-center text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-600 text-white shadow-xl shadow-teal-500/30">
                    <MapPin className="h-8 w-8" />
                  </div>
                  <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-600">
                    1
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-slate-900">
                    Choose Destination
                  </h3>
                  <p className="text-slate-500">
                    Select where you want to go and your
                    interests
                  </p>
                </div>

                {/* Step 2 */}
                <div className="relative flex flex-col items-center text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-600 text-white shadow-xl shadow-violet-500/30">
                    <Zap className="h-8 w-8" />
                  </div>
                  <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-600">
                    2
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-slate-900">
                    AI Plans Your Route
                  </h3>
                  <p className="text-slate-500">
                    Our AI optimizes the best path to save you
                    time
                  </p>
                </div>

                {/* Step 3 */}
                <div className="relative flex flex-col items-center text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-xl shadow-orange-500/30">
                    <Calendar className="h-8 w-8" />
                  </div>
                  <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-600">
                    3
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-slate-900">
                    Review Itinerary
                  </h3>
                  <p className="text-slate-500">
                    Get curated recommendations with AI
                    summaries
                  </p>
                </div>

                {/* Step 4 */}
                <div className="relative flex flex-col items-center text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/30">
                    <Sparkles className="h-8 w-8" />
                  </div>
                  <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600">
                    4
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-slate-900">
                    Start Exploring
                  </h3>
                  <p className="text-slate-500">
                    Follow your optimized route and enjoy the
                    journey
                  </p>
                </div>
              </div>
            </div>

            {/* Phone Mockups Section */}
            <div className="bg-gradient-to-b from-slate-50 to-white py-20">
              <div className="mx-auto max-w-7xl px-6">
                <div className="mb-12 text-center">
                  <h2 className="mb-4 text-4xl font-bold text-slate-900 md:text-5xl">
                    Experience the Future of Travel Planning
                  </h2>
                  <p className="mx-auto max-w-2xl text-lg text-slate-500">
                    Intuitive design meets powerful AI to create
                    the perfect travel companion
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-8">
                  {/* Phone Mockup 1 */}
                  <div className="group relative">
                    <div className="absolute -inset-1 rounded-[3rem] bg-gradient-to-r from-teal-500 to-emerald-500 opacity-75 blur-xl transition duration-1000 group-hover:opacity-100"></div>
                    <div className="relative h-[520px] w-full max-w-[280px] overflow-hidden rounded-[3rem] border-8 border-slate-900 bg-white shadow-2xl sm:h-[600px]">
                      <div className="flex h-full flex-col bg-gradient-to-b from-teal-50 to-white p-6">
                        <div className="mb-6 text-center">
                          <h3 className="text-2xl font-bold text-slate-900">
                            Discover Bali
                          </h3>
                          <p className="text-sm text-slate-500">
                            AI-Optimized Route
                          </p>
                        </div>
                        <div className="space-y-4">
                          <div className="rounded-2xl bg-white p-4 shadow-lg">
                            <div className="mb-2 flex items-center gap-2">
                              <MapPin className="h-5 w-5 text-teal-600" />
                              <span className="font-semibold text-slate-900">
                                Tanah Lot Temple
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              Ancient sea temple with stunning
                              sunset views
                            </p>
                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className="h-3 w-3 fill-yellow-400 text-yellow-400"
                                />
                              ))}
                              <span className="ml-1 text-xs text-slate-500">
                                4.8
                              </span>
                            </div>
                          </div>
                          <div className="rounded-2xl bg-white p-4 shadow-lg">
                            <div className="mb-2 flex items-center gap-2">
                              <MapPin className="h-5 w-5 text-violet-600" />
                              <span className="font-semibold text-slate-900">
                                Ubud Monkey Forest
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              Sacred sanctuary with playful
                              monkeys
                            </p>
                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className="h-3 w-3 fill-yellow-400 text-yellow-400"
                                />
                              ))}
                              <span className="ml-1 text-xs text-slate-500">
                                4.7
                              </span>
                            </div>
                          </div>
                          <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-teal-500 p-4 text-white shadow-lg">
                            <div className="mb-2 flex items-center gap-2">
                              <Zap className="h-5 w-5" />
                              <span className="font-semibold">
                                Optimized Route
                              </span>
                            </div>
                            <p className="text-xs text-teal-100">
                              Save 2.5 hours with our AI routing
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Phone Mockup 2 */}
                  <div className="group relative">
                    <div className="absolute -inset-1 rounded-[3rem] bg-gradient-to-r from-violet-500 to-purple-500 opacity-75 blur-xl transition duration-1000 group-hover:opacity-100"></div>
                    <div className="relative h-[520px] w-full max-w-[280px] overflow-hidden rounded-[3rem] border-8 border-slate-900 bg-white shadow-2xl sm:h-[600px]">
                      <div className="flex h-full flex-col bg-gradient-to-b from-violet-50 to-white p-6">
                        <div className="mb-6 text-center">
                          <h3 className="text-2xl font-bold text-slate-900">
                            Your Itinerary
                          </h3>
                          <p className="text-sm text-slate-500">
                            Day 1 of 5
                          </p>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-md">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100 text-xs font-bold text-teal-600">
                              9AM
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-slate-900">
                                Breakfast at Cafe Organic
                              </div>
                              <p className="text-xs text-slate-500">
                                30 min
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-md">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-600">
                              11AM
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-slate-900">
                                Tanah Lot Temple
                              </div>
                              <p className="text-xs text-slate-500">
                                2 hours
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-md">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-xs font-bold text-orange-600">
                              2PM
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-slate-900">
                                Lunch at Warung Local
                              </div>
                              <p className="text-xs text-slate-500">
                                1 hour
                              </p>
                            </div>
                          </div>
                          <div className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 p-4 text-center text-white shadow-lg">
                            <Bell className="mx-auto mb-2 h-6 w-6" />
                            <p className="text-xs font-semibold">
                              Reminders Active
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Services */}
            <div
              id="services"
              className="scroll-mt-24 bg-gradient-to-b from-white to-slate-50 py-20"
            >
              <div className="mx-auto max-w-7xl px-6">
                <div className="mb-16 text-center">
                  <h2 className="text-4xl font-bold text-slate-900 md:text-5xl">
                    Intelligent Travel Planning
                  </h2>
                  <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500">
                    We've solved the biggest travel
                    headaches—inefficient routes and unreliable
                    info.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
                  <div className="group flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-2">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-50 to-teal-100 text-teal-600 shadow-xl shadow-teal-500/10 transition-all group-hover:shadow-2xl group-hover:shadow-teal-500/20">
                      <Zap className="h-10 w-10" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold text-slate-900">
                      Smart Route Optimization
                    </h3>
                    <p className="px-4 leading-relaxed text-slate-500">
                      Our engine calculates the most
                      time-efficient path for your trip, saving
                      you hours.
                    </p>
                  </div>
                  <div className="group flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-2">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-50 to-violet-100 text-violet-600 shadow-xl shadow-violet-500/10 transition-all group-hover:shadow-2xl group-hover:shadow-violet-500/20">
                      <MessageSquare className="h-10 w-10" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold text-slate-900">
                      Instant Review Summaries
                    </h3>
                    <p className="px-4 leading-relaxed text-slate-500">
                      We provide a single, concise AI summary of
                      what matters most about every location.
                    </p>
                  </div>
                  <div className="group flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-2">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 shadow-xl shadow-emerald-500/10 transition-all group-hover:shadow-2xl group-hover:shadow-emerald-500/20">
                      <Shield className="h-10 w-10" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold text-slate-900">
                      Trusted Content Only
                    </h3>
                    <p className="px-4 leading-relaxed text-slate-500">
                      Our strict zero-tolerance moderation
                      ensures you only see authentic
                      recommendations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="mx-auto max-w-4xl px-6 py-20">
              <div className="mb-12 text-center">
                <h2 className="mb-4 text-4xl font-bold text-slate-900 md:text-5xl">
                  Frequently Asked Questions
                </h2>
                <p className="text-lg text-slate-500">
                  Everything you need to know about TourBhook
                </p>
                <button
                  onClick={() => navigateTo("faqs")}
                  className="mt-4 inline-flex font-semibold text-teal-700 hover:text-teal-800"
                >
                  Read the full FAQ and comparison
                </button>
              </div>

              <div className="space-y-4">
                {[
                  {
                    question: "Is TourBhook free to use?",
                    answer:
                      "TourBhook will offer both free and premium tiers. The free version includes basic route optimization and destination guides. Premium features include advanced AI planning and priority support. We'll announce pricing details closer to launch.",
                  },
                  {
                    question: "When will TourBhook launch?",
                    answer:
                      "The TourBhook app launched on 6 December 2026 at 12:00 PM IST. It is live for everyone on Android, on Google Play. The iOS app will be updated shortly. The waitlist on this page continues for iOS.",
                  },
                  {
                    question: "What destinations do you cover?",
                    answer:
                      "We're launching with comprehensive coverage of Southeast Asia, including Bali, Thailand, Vietnam, and Singapore. We'll expand to Europe, North America, and other regions based on user demand. Each destination includes curated recommendations and AI-optimized routing.",
                  },
                  {
                    question:
                      "How does the AI route optimization work?",
                    answer:
                      "Our AI analyzes millions of data points including travel times, opening hours, crowd patterns, and user preferences to create the most efficient route. We factor in real-time traffic, weather, and seasonal trends to save you hours of travel time.",
                  },
                  {
                    question: "Can I use TourBhook offline?",
                    answer:
                      "TourBhook uses live spatial feeds and community data so routes stay current. Offline map downloads are not part of the product. The FAQ page explains what the routing engine does instead.",
                  },
                  {
                    question:
                      "How do you ensure review authenticity?",
                    answer:
                      "We use advanced AI moderation combined with community reporting to maintain quality. Only verified travelers can leave reviews, and our zero-tolerance policy removes fake or sponsored content immediately.",
                  },
                ].map((faq, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md"
                  >
                    <button
                      onClick={() =>
                        setExpandedFaq(
                          expandedFaq === index ? null : index,
                        )
                      }
                      className="flex w-full items-center justify-between p-6 text-left"
                    >
                      <h3 className="text-lg font-semibold text-slate-900">
                        {faq.question}
                      </h3>
                      {expandedFaq === index ? (
                        <ChevronUp className="h-5 w-5 text-teal-600" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-slate-400" />
                      )}
                    </button>
                    {expandedFaq === index && (
                      <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                        <p className="text-slate-600">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials */}
            <div className="bg-slate-50 py-20 overflow-hidden">
              <style>{`
                @keyframes marquee-scroll {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(-50%); }
                }
                .marquee-track { animation: marquee-scroll 40s linear infinite; }
                .marquee-track:hover { animation-play-state: paused; }
              `}</style>
              <div className="mx-auto max-w-5xl px-6">
                <div className="mb-12 text-center">
                  <div className="mb-3 text-xs font-bold uppercase tracking-widest text-teal-600">Early Voices</div>
                  <h2 className="text-4xl font-bold text-slate-900">What our waitlist is saying</h2>
                </div>
              </div>
              <div className="overflow-hidden">
                {(() => {
                  const testimonials = [
                    { quote: "I've been waiting for something like this. Planning Bali took me three weeks last time. I genuinely can't wait for this to launch.", name: "Ayesha R.", location: "Mumbai", avatar: "AR", color: "bg-teal-100 text-teal-700" },
                    { quote: "The idea of one app that actually works offline is what sold me. I've been burned too many times by no signal at the wrong moment.", name: "Karan M.", location: "Bangalore", avatar: "KM", color: "bg-violet-100 text-violet-700" },
                    { quote: "Group travel is a nightmare to organise. If TourBhook can fix that, I'm signing up everyone I know.", name: "Priya S.", location: "Delhi", avatar: "PS", color: "bg-amber-100 text-amber-700" },
                    { quote: "Every travel app I've used feels like it was built for someone else. This one actually gets how Indians travel.", name: "Rohan V.", location: "Pune", avatar: "RV", color: "bg-rose-100 text-rose-700" },
                    { quote: "The AI itinerary idea alone is worth it. I spend more time planning than actually travelling. Please launch fast.", name: "Sneha T.", location: "Chennai", avatar: "ST", color: "bg-teal-100 text-teal-700" },
                    { quote: "Went to Vietnam last year and the chaos of figuring out buses and timings was exhausting. TourBhook sounds like the answer.", name: "Arjun N.", location: "Hyderabad", avatar: "AN", color: "bg-indigo-100 text-indigo-700" },
                    { quote: "I travel solo and safety information is always hard to find. If the app covers that too, I'm a lifetime user.", name: "Meera K.", location: "Ahmedabad", avatar: "MK", color: "bg-emerald-100 text-emerald-700" },
                    { quote: "My friends and I can never agree on anything when planning. A voting feature for stops would literally save friendships.", name: "Dev P.", location: "Kolkata", avatar: "DP", color: "bg-orange-100 text-orange-700" },
                    { quote: "The local food discovery feature is what got me. Every travel app just recommends the same tourist traps.", name: "Nisha B.", location: "Jaipur", avatar: "NB", color: "bg-pink-100 text-pink-700" },
                    { quote: "I've referred four people already. Whatever I can do to make this launch faster, I'll do it.", name: "Vikram S.", location: "Surat", avatar: "VS", color: "bg-cyan-100 text-cyan-700" },
                  ];
                  return (
                    <div className="marquee-track flex gap-6 w-max">
                      {[...testimonials, ...testimonials].map((t, i) => (
                        <div key={i} className="w-80 flex-shrink-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                          <div className="mb-4 flex gap-0.5">
                            {[...Array(5)].map((_, si) => <Star key={si} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                          </div>
                          <p className="mb-5 text-sm leading-relaxed text-slate-600">"{t.quote}"</p>
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${t.color}`}>{t.avatar}</div>
                            <div>
                              <div className="text-sm font-semibold text-slate-900">{t.name}</div>
                              <div className="text-xs text-slate-400">{t.location} · Waitlist member</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Waitlist Form */}
            <div
              id="waitlist"
              className="scroll-mt-24 mx-auto flex max-w-7xl justify-center px-4 py-16 sm:px-6 sm:py-20"
            >
              <div className="w-full max-w-4xl rounded-[2rem] border border-slate-100 bg-white p-8 shadow-2xl md:p-12">
                <div className="text-center">
                  <h2 className="mb-4 text-4xl font-bold">
                    The iOS waitlist
                  </h2>
                  <p className="mb-8 text-lg text-slate-500">
                    Android went live on Google Play on 6 December 2026 at 12:00 PM IST. The iOS app will be updated shortly. Join here. The waitlist continues for iOS.
                  </p>

                  {waitlistSubmitted ? (
                    <div className="py-4">
                      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-50">
                        <CheckCircle className="h-8 w-8 text-teal-600" />
                      </div>
                      <p className="mb-1 text-2xl font-bold text-slate-900">
                        {referralOffer?.alreadyJoined ? "You're already on the list" : "You're on the list!"}
                      </p>
                      <p className="mb-8 text-slate-500">
                        {referralOffer?.alreadyJoined
                          ? "This email already has a referral link. Here is the same one created the first time."
                          : "We'll email you when the iOS app is ready. Share the link with friends who use iPhone."}
                      </p>
                      <div className="mx-auto max-w-md rounded-2xl border border-teal-100 bg-teal-50 p-6 text-left">
                        <p className="mb-3 text-sm font-semibold text-teal-800">Your referral link</p>
                        <div className="mb-3 flex items-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-2.5 text-sm text-slate-600">
                          <span className="flex-1 truncate">{referralOffer?.url.replace("https://", "")}</span>
                          <button
                            onClick={() => { navigator.clipboard.writeText(referralOffer?.url || ""); setReferralCopied(true); setTimeout(() => setReferralCopied(false), 2000); }}
                            className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-teal-700"
                          >
                            {referralCopied ? <><Check className="h-3 w-3" /> Copied!</> : <><Copy className="h-3 w-3" /> Copy</>}
                          </button>
                        </div>
                        <p className="mb-3 text-sm text-slate-600">
                          Code <span className="font-semibold text-slate-900">{referralOffer?.code}</span>
                          {" · "}
                          {referralOffer?.count === 1 ? "1 person has" : `${referralOffer?.count ?? 0} people have`} signed up with it.
                          Each signup is stored for rewards in the TourBhook app.
                        </p>
                        {referralOffer?.referredByCode ? (
                          <p className="mb-3 text-xs text-teal-800">You joined with code {referralOffer.referredByCode}.</p>
                        ) : null}
                        <div className="flex gap-2">
                          <a href={`https://wa.me/?text=${encodeURIComponent(`I just joined the TourBhook waitlist. Join with my link: ${referralOffer?.url}`)}`} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-xl bg-green-500 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-green-600">WhatsApp</a>
                          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Just joined the @TourBhook waitlist. Join with my link: ${referralOffer?.url}`)}`} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-xl bg-slate-900 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-slate-700">Twitter / X</a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleWaitlistSubmit}
                      className="mx-auto max-w-lg space-y-4"
                    >
                      <div className="flex flex-col gap-4 md:flex-row">
                        <input
                          type="email"
                          name="email"
                          placeholder="Gmail, Workspace, or iCloud"
                          className="flex-grow rounded-xl border border-slate-200 bg-gray-50 px-6 py-4 focus:outline-none focus:ring-2 focus:ring-teal-500"
                          required
                        />
                        <button
                          type="submit"
                          disabled={waitlistPending}
                          className="whitespace-nowrap rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 px-8 py-4 font-bold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl hover:shadow-teal-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {waitlistPending ? "Joining..." : "Join Now"}
                        </button>
                      </div>
                      <p className="text-sm text-slate-500">
                        Use the Gmail, Google Workspace, or iCloud address you sign in with on Google Play or the App Store.
                      </p>
                      {waitlistError ? (
                        <p className="text-sm text-red-600">{waitlistError}</p>
                      ) : null}
                      {incomingReferral.current ? (
                        <p className="text-sm text-teal-700">Joining with referral code {incomingReferral.current}.</p>
                      ) : null}
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* App Store Pre-registration */}
            <div className="bg-slate-900 px-6 py-20">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 text-xs font-bold uppercase tracking-widest text-teal-400">Finally, the wait is over</div>
                <h2 className="mb-4 text-4xl font-bold text-white">Live on Android</h2>
                <p className="mb-10 text-slate-400">The TourBhook app went live for everyone on Google Play on 6 December 2026 at 12:00 PM IST. The iOS app will be updated shortly. The waitlist continues for iOS.</p>
                <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                  <a href="#waitlist" className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-white backdrop-blur transition hover:bg-white/20 sm:w-auto">
                    <svg className="h-7 w-7 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                    </svg>
                    <div className="text-left">
                      <div className="text-xs text-slate-400">iOS waitlist</div>
                      <div className="font-bold">Join for iOS</div>
                    </div>
                  </a>
                  <a href="https://play.google.com/store/apps/details?id=com.tourbhookmobile" target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-white backdrop-blur transition hover:bg-white/20 sm:w-auto">
                    <svg className="h-7 w-7 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3.18 23.76c.3.17.65.19.98.07l12.06-6.97-2.55-2.55-10.49 9.45zm-1.81-20.5c-.1.27-.15.56-.15.87v19.74c0 .31.05.6.15.87l.09.08 11.05-11.04v-.27L1.46 3.18l-.09.08zM21.37 10.44l-2.62-1.51-2.88 2.88 2.88 2.88 2.64-1.53c.76-.44.76-1.27-.02-1.72zm-18.19 12.5l10.49-9.45-2.55-2.55-7.94 12z"/>
                    </svg>
                    <div className="text-left">
                      <div className="text-xs text-slate-400">Get it on</div>
                      <div className="font-bold">Google Play</div>
                    </div>
                  </a>
                </div>
                <p className="mt-6 text-xs text-slate-500">Google Play is open now. The App Store listing will be added when the iOS app is ready.</p>
              </div>
            </div>

            {/* Contact Section */}
            <section
              id="contact"
              className="scroll-mt-24 border-t border-slate-100 bg-white py-20"
            >
              <div className="mx-auto max-w-7xl px-6">
                <div className="flex flex-col gap-16 md:flex-row">
                  <div className="text-center md:w-5/12 md:text-left">
                    <h2 className="mb-6 text-4xl font-bold text-slate-900">
                      Get in touch
                    </h2>
                    <p className="mb-8 text-lg text-slate-500">
                      Have questions? We'd love to hear from
                      you.
                    </p>
                    <EmailOfficeButton
                      label="Email us"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-teal-500/20 transition hover:bg-teal-700"
                    />
                  </div>
                  <div className="md:w-7/12">
                    <div className="rounded-2xl border border-slate-100 bg-gray-50 p-8">
                      {contactSubmitted ? (
                        <div className="py-12 text-center">
                          <h3 className="mb-2 text-2xl font-bold">
                            Message Sent!
                          </h3>
                          <p className="text-slate-500">
                            We'll get back to you shortly.
                          </p>
                        </div>
                      ) : (
                        <form
                          onSubmit={handleContactSubmit}
                          className="space-y-6"
                        >
                          <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            required
                          />
                          <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            required
                          />
                          <textarea
                            name="message"
                            placeholder="Message"
                            rows={4}
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            required
                          />
                          <button
                            type="submit"
                            disabled={contactPending}
                            className="w-full rounded-lg bg-slate-900 py-3 font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {contactPending ? "Sending..." : "Send Message"}
                          </button>
                          {contactError ? (
                            <p className="text-sm text-red-600">{contactError}</p>
                          ) : null}
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* About Page */}
        {currentPage === "about" && (
          <div className="animate-in fade-in duration-500">
            {/* Hero */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-28 text-white">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  <Building2 className="h-3.5 w-3.5" /> Our Story
                </div>
                <h1 className="mb-6 text-5xl font-bold md:text-6xl">We got lost so you don't have to.</h1>
                <p className="text-lg text-slate-300">TourBhook started from a personal frustration — too many tabs, too many apps, and a holiday that felt like a project plan.</p>
              </div>
            </div>

            <div className="mx-auto max-w-4xl px-6 py-20">
              {/* Founding story */}
              <div className="mb-20 grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
                <div>
                  <div className="mb-3 text-xs font-bold uppercase tracking-widest text-teal-600">The Problem We Lived</div>
                  <h2 className="mb-5 text-3xl font-bold text-slate-900">Planning a trip shouldn't be a full-time job.</h2>
                  <p className="mb-4 leading-relaxed text-slate-600">We were a group of engineers and product designers at Pramahar Technologies who loved to travel. Every trip meant the same routine — hours on Google, WhatsApp groups full of links no one could agree on, screenshots scattered across five different apps, and a 40-tab browser that would crash right before you needed it most.</p>
                  <p className="leading-relaxed text-slate-600">We built TourBhook because we couldn't find the tool we wanted. One app. One itinerary. AI that actually understands how you travel.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { emoji: "🗺️", label: "One app", sub: "No more tab chaos" },
                    { emoji: "🤖", label: "AI-powered", sub: "Built for real trips" },
                    { emoji: "📍", label: "On the ground", sub: "Works offline too" },
                    { emoji: "🌏", label: "Built in India", sub: "For the world" },
                  ].map((item, i) => (
                    <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center">
                      <div className="mb-2 text-3xl">{item.emoji}</div>
                      <div className="font-semibold text-slate-900">{item.label}</div>
                      <div className="text-xs text-slate-500">{item.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pramahar section */}
              <div className="mb-20 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-12">
                <div className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">The Company Behind It</div>
                <h2 className="mb-4 text-2xl font-bold text-slate-900">Pramahar Technologies</h2>
                <p className="mb-6 leading-relaxed text-slate-600">Pramahar Technologies is the product studio that builds TourBhook. We are a small, remote-first team distributed across India, united by a belief that technology should make lived experiences better — not replace them. TourBhook is our first consumer product, and we are building it in public with our community every step of the way.</p>
                <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-6 text-sm text-slate-500">
                  <span><strong className="text-slate-900">Founded</strong> — 2026</span>
                  <span><strong className="text-slate-900">HQ</strong> — India</span>
                  <span><strong className="text-slate-900">Team</strong> — Remote-first</span>
                  <span><strong className="text-slate-900">Focus</strong> — Consumer Travel Tech</span>
                </div>
              </div>

              {/* Values */}
              <div>
                <h2 className="mb-8 text-2xl font-bold text-slate-900">What we believe</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[
                    { title: "Authenticity over algorithm", desc: "We surface places people actually love — not just places that paid to be there." },
                    { title: "Efficiency with soul", desc: "Fast planning doesn't mean generic planning. We save you time without stripping the adventure." },
                    { title: "Trust through transparency", desc: "We tell you where our data comes from, what the AI is doing, and why we made the call we made." },
                  ].map((v, i) => (
                    <div key={i} className="rounded-2xl border border-teal-100 bg-teal-50 p-6">
                      <div className="mb-2 font-bold text-teal-900">{v.title}</div>
                      <p className="text-sm leading-relaxed text-teal-700">{v.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* crewBhook HR Info Page */}
        {currentPage === "crewbhook" && (
          <div className="animate-in fade-in duration-500">
            {/* Hero */}
            <div className="relative overflow-hidden bg-gradient-to-br from-violet-950 via-indigo-900 to-slate-900 px-6 py-28 text-white">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-violet-400 blur-3xl"></div>
                <div className="absolute right-1/4 bottom-1/4 h-64 w-64 rounded-full bg-indigo-400 blur-3xl"></div>
              </div>
              <div className="relative mx-auto max-w-4xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-violet-300">
                  <Users className="h-3.5 w-3.5" /> Pramahar
                  Technologies
                </div>
                <h1 className="mb-6 text-5xl font-bold leading-tight md:text-7xl">
                  crew
                  <span className="bg-gradient-to-r from-violet-300 to-pink-300 bg-clip-text text-transparent">
                    Bhook
                  </span>
                </h1>
                <p className="mx-auto mb-4 max-w-2xl text-xl font-medium text-white/90">
                  We are the crew behind Pramahar Technologies.
                </p>
                <p className="mx-auto max-w-2xl text-lg text-slate-300">
                  Meaningful work. Incredible people. And a
                  ridiculous amount of fun tying it all
                  together.
                </p>
                <button
                  onClick={() => {
                    navigateTo("careers");
                    window.scrollTo(0, 0);
                  }}
                  className="mt-10 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-bold text-slate-900 shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
                >
                  Careers{" "}
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* How We Hire */}
            <div className="bg-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-500">
                  How We Hire
                </div>
                <h2 className="mb-4 text-center text-4xl font-bold text-slate-900 md:text-5xl">
                  Perhaps the most unique
                  <br />
                  hiring process in the world.
                </h2>
                <p className="mx-auto mb-16 max-w-xl text-center text-slate-500">
                  We don't just hire skills. We hire people.
                </p>

                <div className="relative">
                  {/* Connector line */}
                  <div className="absolute left-8 top-0 hidden h-full w-0.5 bg-gradient-to-b from-violet-200 via-indigo-200 to-slate-100 md:block"></div>

                  <div className="space-y-12">
                    {[
                      {
                        step: "01",
                        color: "bg-violet-100 text-violet-700",
                        dot: "bg-violet-500",
                        title: "People, Not Their Resume",
                        body: "Everyone answers 20 questions — that have nothing to do with their work. We want to know you as a person first. Your quirks, your curiosity, your perspective on the world. The resume comes much later.",
                      },
                      {
                        step: "02",
                        color: "bg-indigo-100 text-indigo-700",
                        dot: "bg-indigo-500",
                        title: "EQ > IQ",
                        body: "Everyone then takes 2 EQ assessments — to understand their attachment style and emotional regulation. We've found that how you handle pressure and how you relate to others predicts success far better than any technical test.",
                      },
                      {
                        step: "03",
                        color: "bg-blue-100 text-blue-700",
                        dot: "bg-blue-500",
                        title:
                          "What You Will Do > What You Have Done",
                        body: "Everyone goes through a practical skill test based on what they'll actually do in their role — not generic puzzles or trick questions. We want to see your real thinking, not your exam performance.",
                      },
                      {
                        step: "04",
                        color: "bg-slate-100 text-slate-700",
                        dot: "bg-slate-500",
                        title: "Finally, the Interview",
                        body: "This is when we see your resume for the first time. By now, we already know you as a person, understand how you think, and have seen your work. The interview is just the conversation that ties it all together.",
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="relative flex gap-8 md:pl-24"
                      >
                        <div
                          className={`absolute left-5 top-5 hidden h-6 w-6 -translate-x-1/2 rounded-full border-4 border-white shadow md:flex items-center justify-center ${item.dot}`}
                        ></div>
                        <div className="flex-1 rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:shadow-md">
                          <div className="mb-4 flex items-center gap-3">
                            <span
                              className={`rounded-xl px-3 py-1 text-xs font-bold ${item.color}`}
                            >
                              Step {item.step}
                            </span>
                          </div>
                          <h3 className="mb-3 text-xl font-bold text-slate-900">
                            {item.title}
                          </h3>
                          <p className="leading-relaxed text-slate-500">
                            {item.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* How We Work */}
            <div className="bg-gradient-to-b from-slate-50 to-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-500">
                  How We Work
                </div>
                <h2 className="mb-3 text-center text-4xl font-bold text-slate-900 md:text-5xl">
                  The most inspiring work setup
                  <br />
                  you will ever find.
                </h2>
                <p className="mx-auto mb-16 max-w-xl text-center text-slate-500">
                  No office. No timings. No meetings. Just great
                  work.
                </p>

                <div className="space-y-6">
                  {/* Card 1 */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm md:p-10">
                    <div className="mb-2 flex items-center gap-3">
                      <span className="text-3xl">🌍</span>
                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-600">
                        Fully Remote · Fully Async
                      </span>
                    </div>
                    <h3 className="mb-4 text-2xl font-bold text-slate-900">
                      No office, no work timings.
                    </h3>
                    <p className="mb-4 leading-relaxed text-slate-500">
                      The entire team works from home — or
                      wherever we wish to work from. And we work
                      fully async, which means there are no set
                      working hours. And no meetings.
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        "Want to work in the morning — sure.",
                        "In the evening — sure.",
                        "Don't feel like working today — sure.",
                        "Finish all work and take the rest of the week off — sure.",
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-medium text-violet-800"
                        >
                          <CheckCircle className="h-4 w-4 flex-shrink-0 text-violet-500" />{" "}
                          {item}
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-sm text-slate-400">
                      We are tracked on our output and outcome,
                      not on the hours we put in.
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm md:p-10">
                    <div className="mb-2 flex items-center gap-3">
                      <span className="text-3xl">✈️</span>
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
                        No Meetings · Only Offsites
                      </span>
                    </div>
                    <h3 className="mb-4 text-2xl font-bold text-slate-900">
                      Team bonding &gt; Team meetings.
                    </h3>
                    <p className="leading-relaxed text-slate-500">
                      Since we are fully remote and do not have
                      any meetings, we do a lot of offsites.
                      TourBhook has an offsite every 4 months,
                      for 4–5 days. We travel to amazing places,
                      stay at fancy resorts, eat and drink
                      awesome, and have a lot of conversations.
                      The rest of the team meets as often as we
                      can, mostly during the convocation of
                      Pramahar Technologies programs.
                    </p>
                  </div>

                  {/* Card 3 */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm md:p-10">
                    <div className="mb-2 flex items-center gap-3">
                      <span className="text-3xl">💰</span>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        Bonus Every Quarter
                      </span>
                    </div>
                    <h3 className="mb-4 text-2xl font-bold text-slate-900">
                      Profit sharing = hard cash.
                    </h3>
                    <p className="mb-4 leading-relaxed text-slate-500">
                      There are no ESOPs in the company.
                      Instead, 10% of every quarter's profits
                      are shared within the team. Which means
                      our incentives are aligned to do the best
                      work we can. If we do it, the company
                      makes profits and we make money. A lot of
                      money.
                    </p>
                    <p className="leading-relaxed text-slate-500">
                      The bonus is a function of how timely we
                      do our work and how well we do it. Even
                      our partners have a choice of higher
                      stipend/retainer with little bonus, or
                      lower stipend/retainer with higher bonus.
                      We are in control.
                    </p>
                  </div>

                  {/* Card 4 */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm md:p-10">
                    <div className="mb-2 flex items-center gap-3">
                      <span className="text-3xl">🔓</span>
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
                        No Exclusivity
                      </span>
                    </div>
                    <h3 className="mb-4 text-2xl font-bold text-slate-900">
                      Everyone has multiple gigs.
                    </h3>
                    <p className="mb-4 leading-relaxed text-slate-500">
                      There is no concept of exclusivity in this
                      company. We can work as many jobs as we
                      want and work with anyone we want. Even
                      so-called competitors. In fact, Pramahar
                      forces it.
                    </p>
                    <p className="leading-relaxed text-slate-500">
                      This way we learn from the best, apply
                      what we know, and continue to grow. What
                      we earn at Pramahar is often a small part
                      of our overall learning.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Culture */}
            <div className="bg-gradient-to-br from-violet-950 to-indigo-900 px-6 py-24 text-white">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-300">
                  Our Culture
                </div>
                <h2 className="mb-16 text-center text-4xl font-bold md:text-5xl">
                  What we actually live by.
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {[
                    {
                      icon: "🤝",
                      title: "Trust First",
                      body: "We trust everyone from Day 1. You don't have to earn it. You have it. Which is why we pay salaries in advance!",
                    },
                    {
                      icon: "🏆",
                      title: "We Want You To Win",
                      body: "We give responsibility, give you the tools, and get out of your way. Autonomy here isn't granted — it's assumed.",
                    },
                    {
                      icon: "🌱",
                      title: "Growth Above All",
                      body: "Everyone holds themselves to high standards — not out of pressure, but out of love for growth.",
                    },
                    {
                      icon: "♾️",
                      title: "Think in Decades",
                      body: "Short-term wins don't excite us; long-term impact does. We build patiently, learn constantly, and play the infinite game together.",
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:bg-white/10"
                    >
                      <div className="mb-4 text-3xl">
                        {item.icon}
                      </div>
                      <h3 className="mb-3 text-xl font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="leading-relaxed text-slate-300">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hiring Philosophy + Who We're Looking For */}
            <div className="bg-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                {/* Philosophy */}
                <div className="mb-20">
                  <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-500">
                    Our Hiring Philosophy
                  </div>
                  <h2 className="mb-6 text-center text-4xl font-bold text-slate-900 md:text-5xl">
                    We hire very rarely.
                  </h2>
                  <p className="mx-auto max-w-2xl text-center text-lg leading-relaxed text-slate-500">
                    But when we do, we are looking for curious,
                    driven humans who own their craft, love
                    working remote and async, and want to build
                    meaningful work together.
                  </p>
                </div>

                {/* Who we're looking for */}
                <div>
                  <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-500">
                    Who We're Looking For
                  </div>
                  <h2 className="mb-12 text-center text-4xl font-bold text-slate-900">
                    Three things we can't teach.
                  </h2>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {[
                      {
                        icon: "🔍",
                        title: "Curiosity",
                        body: 'People who ask "why" until it makes sense. Curiosity is where clarity, creativity, and better decisions begin.',
                      },
                      {
                        icon: "🎯",
                        title: "High Bar for Themselves",
                        body: "The ones who expect excellence not because someone asked them to, but because they can't do average.",
                      },
                      {
                        icon: "♾️",
                        title: "Long-Term Thinking",
                        body: "We want builders, not sprinters — those who play the infinite game and grow through compounding effort.",
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="rounded-3xl border border-violet-100 bg-gradient-to-b from-violet-50 to-white p-8 text-center shadow-sm transition-all hover:shadow-md"
                      >
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl">
                          {item.icon}
                        </div>
                        <h3 className="mb-3 text-xl font-bold text-slate-900">
                          {item.title}
                        </h3>
                        <p className="leading-relaxed text-slate-500">
                          {item.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* What We Offer */}
            <div className="bg-slate-50 px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-500">
                  What We Offer
                </div>
                <h2 className="mb-16 text-center text-4xl font-bold text-slate-900 md:text-5xl">
                  Real benefits.
                  <br />
                  No fluff.
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {[
                    {
                      icon: "💵",
                      title: "Market Salary",
                      body: "Everyone in the team is paid as per salary benchmarking we do every year for all roles. We pay the median of what the industry offers, based on the role and level.",
                    },
                    {
                      icon: "🎁",
                      title: "Awesome Perks",
                      body: "₹50K per year wellness pack. We create your Mutual Funds account with a monthly SIP of ₹2K (team) or ₹5K (partners). Partners may also choose premium subscriptions, book allowance, and internet reimbursement.",
                    },
                    {
                      icon: "🌸",
                      title: "Women's Menstrual Policy",
                      body: "We give 2 days of paid menstrual leave per month for the women of the crewBhook team, with no questions asked.",
                    },
                    {
                      icon: "📊",
                      title: "Quarterly Bonus",
                      body: "10% of TourBhook's profits every quarter form the bonus pool for the team, distributed based on quality and timeliness. Partners can opt into a performance bonus structure of their choice.",
                    },
                    {
                      icon: "🔓",
                      title: "100% Trust & Transparency",
                      body: "Work for anyone else. Everyone's salary is known publicly. Salaries get paid in advance. It is crazy, we know! :))",
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className={`rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md ${i === 4 ? "md:col-span-2" : ""}`}
                    >
                      <div className="mb-4 text-3xl">
                        {item.icon}
                      </div>
                      <h3 className="mb-3 text-xl font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="leading-relaxed text-slate-500">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Life at Pramahar */}
            <div className="bg-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-violet-500">Life at Pramahar</div>
                <h2 className="mb-4 text-center text-4xl font-bold text-slate-900 md:text-5xl">Work hard.<br />Travel harder.</h2>
                <p className="mx-auto mb-16 max-w-xl text-center text-slate-500">We're a remote team that actually meets — at beaches, mountains, and cities around the world.</p>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { emoji: "🏖️", label: "Goa Offsite", sub: "March 2026" },
                    { emoji: "🏔️", label: "Manali Retreat", sub: "December 2025" },
                    { emoji: "🌴", label: "Bali Sprint", sub: "August 2025" },
                    { emoji: "🏙️", label: "Bangalore Meetup", sub: "June 2025" },
                  ].map((item, i) => (
                    <div key={i} className={`group relative overflow-hidden rounded-3xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                      <div className={`flex w-full items-center justify-center bg-gradient-to-br ${
                        i === 0 ? "from-violet-100 to-indigo-100 h-64" :
                        i === 1 ? "from-teal-50 to-emerald-100 h-28" :
                        i === 2 ? "from-orange-50 to-amber-100 h-28" :
                        "from-slate-100 to-slate-50 h-28"
                      } transition-all group-hover:brightness-95`}>
                        <span className={i === 0 ? "text-7xl" : "text-4xl"}>{item.emoji}</span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                        <div className="text-sm font-semibold text-white">{item.label}</div>
                        <div className="text-xs text-white/70">{item.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
                  {[
                    { stat: "3×", label: "Offsites per year", desc: "Every 4 months, for 4–5 days" },
                    { stat: "0", label: "Mandatory meetings", desc: "Async-first, always" },
                    { stat: "∞", label: "Where you can work from", desc: "No office, no boundaries" },
                  ].map((item, i) => (
                    <div key={i} className="rounded-2xl border border-violet-100 bg-violet-50 p-6 text-center">
                      <div className="mb-1 bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-4xl font-bold text-transparent">{item.stat}</div>
                      <div className="font-semibold text-slate-900">{item.label}</div>
                      <div className="mt-1 text-sm text-slate-500">{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Join the Crew CTA */}
            <div className="bg-gradient-to-br from-violet-950 via-indigo-900 to-slate-900 px-6 py-24 text-center text-white">
              <div className="mx-auto max-w-3xl">
                <div className="mb-4 text-4xl">✦</div>
                <h2 className="mb-4 text-4xl font-bold md:text-5xl">
                  Join the Crew
                </h2>
                <p className="mb-10 text-lg text-slate-300">
                  Creators, editors, strategists, dreamers — if
                  you've got the spark, we've got the crew.
                </p>
                <button
                  onClick={() => {
                    navigateTo("careers");
                    window.scrollTo(0, 0);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-10 py-4 font-bold text-slate-900 shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
                >
                  Careers{" "}
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Careers / Open Roles Page */}
        {currentPage === "careers" && (
          <div className="animate-in fade-in duration-500">
            {/* Breadcrumb */}
            <div className="border-b border-slate-100 bg-white px-6 py-3">
              <div className="mx-auto flex max-w-5xl items-center gap-2 text-sm text-slate-400">
                <button
                  onClick={() => navigateTo("crewbhook")}
                  className="hover:text-slate-700"
                >
                  crewBhook
                </button>
                <span>/</span>
                <span className="text-slate-700 font-medium">
                  Open Roles
                </span>
              </div>
            </div>

            {/* Hero */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-24 text-center text-white">
              <div className="mx-auto max-w-3xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                  <Building2 className="h-3.5 w-3.5" />{" "}
                  {JOBS.length ? "Now hiring" : "Not hiring right now"}
                </div>
                <h1 className="mb-6 text-5xl font-bold leading-tight md:text-6xl">
                  Build the Future of{" "}
                  <span className="bg-gradient-to-r from-teal-300 to-emerald-300 bg-clip-text text-transparent">
                    Travel with Us
                  </span>
                </h1>
                <p className="mx-auto max-w-2xl text-lg text-slate-300">
                  {JOBS.length
                    ? "Open roles are listed below. Open a role to read the details and apply."
                    : "We are not hiring right now. New roles will appear here when we open them."}
                </p>
              </div>
            </div>

            {/* Open Roles */}
            <div className="mx-auto max-w-5xl px-6 py-20">
              <div className="mb-12 text-center">
                <div className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-600">
                  Open Positions
                </div>
                <h2 className="text-4xl font-bold text-slate-900">
                  {JOBS.length ? "Open roles" : "No open roles"}
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-slate-500">
                  {JOBS.length
                    ? "Choose a role to read the full description and apply."
                    : "We are not hiring right now. Roles will show up here when we start again."}
                </p>
              </div>

              <div className="space-y-6">
                {JOBS.map((job) => (
                  <div
                    key={job.id}
                    onClick={() => openJob(job.id)}
                    className="group cursor-pointer rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-teal-200 hover:shadow-lg"
                  >
                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${job.tagColor === "teal" ? "bg-teal-50 text-teal-700" : "bg-orange-50 text-orange-700"}`}
                          >
                            {job.badge}
                          </span>
                          {job.location ? (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            {job.location}
                          </span>
                          ) : null}
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${job.department === "Engineering" ? "bg-violet-50 text-violet-700" : "bg-emerald-50 text-emerald-700"}`}
                          >
                            {job.department}
                          </span>
                        </div>
                        <h3 className="mb-2 text-2xl font-bold text-slate-900">
                          {job.title}
                        </h3>
                        <p className="mb-4 text-slate-500 leading-relaxed line-clamp-2">
                          {job.about.split("\n\n")[0]}
                        </p>
                        <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <Briefcase
                              className={`h-4 w-4 ${job.tagColor === "teal" ? "text-teal-500" : "text-orange-500"}`}
                            />{" "}
                            {job.badge}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock
                              className={`h-4 w-4 ${job.tagColor === "teal" ? "text-teal-500" : "text-orange-500"}`}
                            />{" "}
                            {job.duration}
                          </span>
                          {job.openings ? (
                            <span className="flex items-center gap-1.5">
                              <Users
                                className={`h-4 w-4 ${job.tagColor === "teal" ? "text-teal-500" : "text-orange-500"}`}
                              />{" "}
                              {job.openings}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div
                        className={`flex shrink-0 items-center gap-2 rounded-2xl px-6 py-3 font-semibold text-white transition-all ${job.tagColor === "teal" ? "bg-slate-900 group-hover:bg-teal-600" : "bg-slate-900 group-hover:bg-orange-500"}`}
                      >
                        View Role{" "}
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="border-t border-slate-100 bg-gradient-to-b from-slate-50 to-white py-16 text-center">
              <p className="text-slate-500">
                {JOBS.length
                  ? "Open a role to read the details and send an application."
                  : "Applications are closed until a role is listed here."}
              </p>
            </div>
          </div>
        )}

        {/* Job Detail Page */}
        {currentPage === "job-detail" &&
          (() => {
            const job = JOBS.find((j) => j.id === activeJobId);
            if (!job) {
              return (
                <div className="mx-auto max-w-3xl px-6 py-20">
                  <h1 className="mb-4 text-3xl font-bold text-slate-900">Role not found</h1>
                  <button type="button" onClick={() => navigateTo("careers")} className="font-semibold text-teal-700">
                    Back to Open Roles
                  </button>
                </div>
              );
            }
            const isTeal = job.tagColor === "teal";
            const accent = isTeal ? "teal" : "orange";
            const accentBg = isTeal
              ? "bg-teal-600"
              : "bg-orange-500";
            const accentText = isTeal
              ? "text-teal-600"
              : "text-orange-500";
            const accentBorder = isTeal
              ? "border-teal-200"
              : "border-orange-200";
            const accentLight = isTeal
              ? "bg-teal-50"
              : "bg-orange-50";
            const accentRing = isTeal
              ? "focus:ring-teal-500"
              : "focus:ring-orange-400";
            const gradientHero = isTeal
              ? "from-slate-900 via-slate-800 to-teal-900"
              : "from-slate-900 via-slate-800 to-orange-900";
            const gradientBtn = isTeal
              ? "from-teal-600 to-teal-500 shadow-teal-500/20"
              : "from-orange-500 to-orange-400 shadow-orange-400/20";

            return (
              <div className="animate-in fade-in duration-500">
                {/* Breadcrumb */}
                <div className="border-b border-slate-100 bg-white px-6 py-3">
                  <div className="mx-auto flex max-w-5xl items-center gap-2 text-sm text-slate-400">
                    <button
                      onClick={() => navigateTo("crewbhook")}
                      className="hover:text-slate-700"
                    >
                      crewBhook
                    </button>
                    <span>/</span>
                    <button
                      onClick={() => navigateTo("careers")}
                      className="hover:text-slate-700"
                    >
                      Open Roles
                    </button>
                    <span>/</span>
                    <span className="text-slate-700 font-medium">
                      {job.title}
                    </span>
                  </div>
                </div>

                {/* Hero */}
                <div
                  className={`bg-gradient-to-br ${gradientHero} px-6 py-20 text-white`}
                >
                  <div className="mx-auto max-w-5xl">
                    <div className="mb-4 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md`}
                      >
                        {job.badge}
                      </span>
                      {job.location ? (
                      <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                        {job.location}
                      </span>
                      ) : null}
                      <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                        {job.department}
                      </span>
                    </div>
                    <h1 className="mb-4 text-4xl font-bold md:text-5xl">
                      {job.title}
                    </h1>
                    <p className="text-lg text-slate-300">
                      {job.location ? `${job.duration} · ${job.location}` : job.duration}
                    </p>
                    <p className="mt-3 text-base text-slate-300">
                      {job.deadline ? `${job.pay} · Apply by ${job.deadline}` : job.pay}
                    </p>
                    <button
                      onClick={() =>
                        document
                          .getElementById("job-apply-form")
                          ?.scrollIntoView({
                            behavior: "smooth",
                          })
                      }
                      className={`mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r ${gradientBtn} px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-105`}
                    >
                      Apply for this Role{" "}
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="mx-auto max-w-5xl px-6 py-16">
                  <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
                    {/* Left — main content */}
                    <div className="lg:col-span-2 space-y-12">
                      {(job.office && job.officeAboveAbout) || job.workingDays ? (
                        <section className="space-y-2">
                          {job.office && job.officeAboveAbout ? (
                            <p className="leading-relaxed text-slate-600">
                              Office location:{" "}
                              {job.officeMapUrl ? (
                                <a
                                  href={job.officeMapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`font-semibold underline ${accentText}`}
                                >
                                  {job.office}
                                </a>
                              ) : (
                                job.office
                              )}
                            </p>
                          ) : null}
                          {job.workingDays ? (
                            <p className="leading-relaxed text-slate-600">{job.workingDays}</p>
                          ) : null}
                        </section>
                      ) : null}

                      {/* About the Role */}
                      <section>
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                          About the Role
                        </h2>
                        <div className="space-y-4">
                          {job.about
                            .split("\n\n")
                            .map((para, i) => (
                              <p
                                key={i}
                                className="leading-relaxed text-slate-600"
                              >
                                {para}
                              </p>
                            ))}
                        </div>
                      </section>

                      {job.levels?.length ? (
                        <section className="space-y-6">
                          <h2 className="text-2xl font-bold text-slate-900">Levels</h2>
                          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Internship levels">
                            {job.levels.map((level, index) => {
                              const selected = levelTab === level.id;
                              return (
                                <button
                                  key={level.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={selected}
                                  onClick={() => setLevelTab(level.id)}
                                  className={`rounded-full px-4 py-2 text-sm font-semibold ${
                                    selected
                                      ? "bg-teal-600 text-white"
                                      : "border border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                                  }`}
                                >
                                  Level {index + 1}
                                </button>
                              );
                            })}
                            {job.levelComparison?.length ? (
                              <button
                                type="button"
                                role="tab"
                                aria-selected={levelTab === "compare"}
                                onClick={() => setLevelTab("compare")}
                                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                                  levelTab === "compare"
                                    ? "bg-teal-600 text-white"
                                    : "border border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                                }`}
                              >
                                Compare all 3 levels
                              </button>
                            ) : null}
                          </div>
                          {levelTab === "compare" && job.levelComparison?.length ? (
                            <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
                              <table className="min-w-full text-left text-sm">
                                <caption className="px-5 py-4 text-left text-lg font-bold text-slate-900">
                                  Role comparison
                                </caption>
                                <thead className="bg-slate-50 text-slate-700">
                                  <tr>
                                    <th className="px-5 py-3 font-semibold">Parameter</th>
                                    <th className="px-5 py-3 font-semibold">Level 1</th>
                                    <th className="px-5 py-3 font-semibold">Level 2</th>
                                    <th className="px-5 py-3 font-semibold">Level 3</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {job.levelComparison.map((row) => (
                                    <tr key={row.parameter} className="border-t border-slate-100">
                                      <th className="px-5 py-3 font-semibold text-slate-900">{row.parameter}</th>
                                      {row.values.map((value, index) => (
                                        <td key={`${row.parameter}-${index}`} className="px-5 py-3 text-slate-600">
                                          {value}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            job.levels
                              .filter((level) => level.id === levelTab)
                              .map((level) => (
                                <div key={level.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                                  <h3 className="text-xl font-bold text-slate-900">{level.title}</h3>
                                  <p className="mt-2 text-sm text-slate-500">
                                    {level.stipend} · {level.experience} · {level.openings}
                                  </p>
                                  <p className="mt-4 leading-relaxed text-slate-600">{level.about}</p>
                                  <h4 className="mt-5 mb-2 font-semibold text-slate-900">Key responsibilities</h4>
                                  <ul className="space-y-2">
                                    {level.responsibilities.map((item) => (
                                      <li key={item} className="text-slate-600">{item}</li>
                                    ))}
                                  </ul>
                                  <h4 className="mt-5 mb-2 font-semibold text-slate-900">Eligibility</h4>
                                  <ul className="space-y-2">
                                    {level.eligibility.map((item) => (
                                      <li key={item} className="text-slate-600">{item}</li>
                                    ))}
                                  </ul>
                                  <h4 className="mt-5 mb-2 font-semibold text-slate-900">Daily deliverables</h4>
                                  <ul className="space-y-2">
                                    {level.dailyDeliverables.map((item) => (
                                      <li key={item} className="text-slate-600">{item}</li>
                                    ))}
                                  </ul>
                                  {level.weeklyDeliverables?.length ? (
                                    <>
                                      <h4 className="mt-5 mb-2 font-semibold text-slate-900">Weekly deliverables</h4>
                                      <ul className="space-y-2">
                                        {level.weeklyDeliverables.map((item) => (
                                          <li key={item} className="text-slate-600">{item}</li>
                                        ))}
                                      </ul>
                                    </>
                                  ) : null}
                                  <p className="mt-5 text-sm text-slate-600">
                                    <strong className="text-slate-900">Performance evaluation: </strong>
                                    {level.evaluation}
                                  </p>
                                </div>
                              ))
                          )}
                        </section>
                      ) : null}

                      {job.eligibility.length ? (
                      <section>
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                          Eligibility
                        </h2>
                        <ul className="space-y-3">
                          {job.eligibility.map((item) => (
                            <li key={item} className="flex items-start gap-3">
                              <div className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${accentLight}`}>
                                <CheckCircle className={`h-3.5 w-3.5 ${accentText}`} />
                              </div>
                              <span className="text-slate-600">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                      ) : null}

                      {job.workingModel.length || job.workingModelGroups?.length ? (
                      <section>
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                          Working model
                        </h2>
                        {job.workingModelGroups?.length ? (
                          <div className="space-y-8">
                            {job.workingModelGroups.map((group) => (
                              <div key={group.title}>
                                <h3 className="mb-3 text-lg font-semibold text-slate-900">{group.title}</h3>
                                <ul className="space-y-3">
                                  {group.items.map((item) => (
                                    <li key={item} className="flex items-start gap-3">
                                      <div className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${accentLight}`}>
                                        <CheckCircle className={`h-3.5 w-3.5 ${accentText}`} />
                                      </div>
                                      <span className="text-slate-600">{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <ul className="space-y-3">
                            {job.workingModel.map((item) => (
                              <li key={item} className="flex items-start gap-3">
                                <div className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${accentLight}`}>
                                  <CheckCircle className={`h-3.5 w-3.5 ${accentText}`} />
                                </div>
                                <span className="text-slate-600">{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                      ) : null}

                      {/* Responsibilities */}
                      {job.responsibilityGroups.length ? (
                      <section>
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                          What You'll Do
                        </h2>
                        <div className="space-y-8">
                          {job.responsibilityGroups.map((group) => (
                            <div key={group.title}>
                              <h3 className="mb-3 text-lg font-semibold text-slate-900">{group.title}</h3>
                              <ul className="space-y-3">
                                {group.items.map((item) => (
                                  <li key={item} className="flex items-start gap-3">
                                    <div className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${accentLight}`}>
                                      <CheckCircle className={`h-3.5 w-3.5 ${accentText}`} />
                                    </div>
                                    <span className="text-slate-600">{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </section>
                      ) : null}

                      {/* Required Skills */}
                      {job.skills.length ? (
                      <section>
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                          Skills We're Looking For
                        </h2>
                        <div className="flex flex-wrap gap-2">
                          {job.skills.map((s, i) => (
                            <span
                              key={i}
                              className={`rounded-xl border ${accentBorder} ${accentLight} px-4 py-2 text-sm font-medium ${accentText}`}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </section>
                      ) : null}

                      {job.niceToHave.length ? (
                      <section>
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                          {job.niceToHaveHeading || "Nice to Have"}
                        </h2>
                        <ul className="space-y-2">
                          {job.niceToHave.map((n, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-2 text-slate-500"
                            >
                              <span
                                className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${accentBg}`}
                              ></span>
                              {n}
                            </li>
                          ))}
                        </ul>
                      </section>
                      ) : null}

                      {job.hiringSteps?.length ? (
                        <section>
                          <h2 className="mb-4 text-2xl font-bold text-slate-900">
                            How we hire
                          </h2>
                          <ol className="space-y-4">
                            {job.hiringSteps.map((step, index) => (
                              <li key={step.title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                <div className="font-semibold text-slate-900">
                                  {index + 1}. {step.title}
                                </div>
                                <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.body}</p>
                              </li>
                            ))}
                          </ol>
                        </section>
                      ) : null}

                      {/* Benefits */}
                      <section>
                        <h2 className="mb-6 text-2xl font-bold text-slate-900">
                          What You Get
                        </h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {job.benefits.map((b, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                            >
                              <span className="text-2xl">
                                {b.icon}
                              </span>
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {b.title}
                                </div>
                                <div className="text-sm text-slate-500">
                                  {b.desc}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    {/* Right — sticky sidebar */}
                    <div className="lg:col-span-1">
                      <div
                        className={`sticky top-24 rounded-3xl border ${accentBorder} ${accentLight} p-6`}
                      >
                        <h3 className="mb-4 font-bold text-slate-900">
                          Quick Overview
                        </h3>
                        <div className="space-y-3 text-sm">
                          {[
                            ["Role", job.badge],
                            ["Department", job.department],
                            ["Location", job.location],
                            ["Office", job.office],
                            ["Duration", job.duration.split(" · ")[0]],
                            ["Openings", job.openings],
                            ["Pay", job.pay],
                            ["Apply by", job.deadline],
                          ].filter(([, value]) => Boolean(value)).map(([label, value]) => (
                            <div key={label} className="flex items-start justify-between gap-4">
                              <span className="shrink-0 text-slate-500">{label}</span>
                              {label === "Office" && job.officeMapUrl ? (
                                <a
                                  href={job.officeMapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`text-right font-medium underline ${accentText}`}
                                >
                                  {value}
                                </a>
                              ) : (
                                <span className="text-right font-medium text-slate-800">{value}</span>
                              )}
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            document
                              .getElementById("job-apply-form")
                              ?.scrollIntoView({
                                behavior: "smooth",
                              })
                          }
                          className={`mt-6 w-full rounded-2xl bg-gradient-to-r ${gradientBtn} py-3 font-bold text-white shadow-lg transition-all hover:scale-105`}
                        >
                          Apply Now
                        </button>
                        <button
                          onClick={() => navigateTo("careers")}
                          className="mt-3 w-full rounded-2xl border border-slate-200 py-3 text-sm font-medium text-slate-600 hover:border-slate-300"
                        >
                          ← Open Roles
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Application Form */}
                  <div
                    id="job-apply-form"
                    className="mt-20 border-t border-slate-100 pt-16"
                  >
                    <div className="mb-10">
                      <div
                        className={`mb-2 text-sm font-semibold uppercase tracking-wide ${accentText}`}
                      >
                        Apply
                      </div>
                      <h2 className="text-4xl font-bold text-slate-900">
                        Send Your Application
                      </h2>
                      <p className="mt-2 text-slate-500">
                        We review every application and get back
                        within 3 business days.
                      </p>
                    </div>

                    {applicationSubmitted ? (
                      <div className="rounded-3xl border border-teal-100 bg-white p-12 text-center shadow-xl">
                        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-50">
                          <CheckCircle className="h-8 w-8 text-teal-600" />
                        </div>
                        <h3 className="mb-2 text-2xl font-bold text-slate-900">
                          Application Received!
                        </h3>
                        <p className="mb-6 text-slate-500">
                          Thanks for applying for{" "}
                          <strong>{job.title}</strong>. We'll be
                          in touch within 3 business days.
                        </p>
                        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                          <button
                            onClick={() =>
                              setApplicationSubmitted(false)
                            }
                            className="rounded-xl border border-slate-200 px-6 py-2 text-sm font-medium text-slate-600 hover:border-teal-300 hover:text-teal-600"
                          >
                            Apply again
                          </button>
                          <button
                            onClick={() =>
                              navigateTo("careers")
                            }
                            className="rounded-xl border border-slate-200 px-6 py-2 text-sm font-medium text-slate-600 hover:border-teal-300 hover:text-teal-600"
                          >
                            View open roles
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleApplicationSubmit}
                        className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl md:p-10"
                      >
                        <div className="mb-1 rounded-2xl border border-slate-100 bg-slate-50 px-5 py-3 text-sm text-slate-600">
                          Applying for:{" "}
                          <strong className="text-slate-900">
                            {job.title}
                          </strong>
                        </div>
                        {job.applyEmail ? (
                          <p className="mt-4 text-sm leading-relaxed text-slate-600">
                            You can also send your application by emailing{" "}
                            <a className="font-semibold text-slate-900 underline" href={`mailto:${job.applyEmail}?subject=${encodeURIComponent(job.applySubject || job.title)}`}>
                              {job.applyEmail}
                            </a>
                            {job.applySubject ? ` and mention “${job.applySubject}” in the subject line.` : "."}
                          </p>
                        ) : null}

                        {job.levels?.length ? (
                          <div className="mt-6">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Level *
                            </label>
                            <select
                              name="level"
                              required
                              defaultValue=""
                              className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 ${accentRing}`}
                            >
                              <option value="">Choose the level you are applying for</option>
                              {job.levels.map((level) => (
                                <option key={level.id} value={level.title}>
                                  {level.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : null}

                        <div className="mt-6 mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              name="fullName"
                              placeholder="Your full name"
                              required
                              className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 ${accentRing}`}
                            />
                          </div>
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Email *
                            </label>
                            <input
                              type="email"
                              name="email"
                              placeholder="you@email.com"
                              required
                              className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 ${accentRing}`}
                            />
                          </div>
                        </div>

                        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Phone Number
                            </label>
                            <input
                              type="tel"
                              name="phone"
                              placeholder="+91 98765 43210"
                              className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 ${accentRing}`}
                            />
                          </div>
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              LinkedIn / Portfolio URL
                            </label>
                            <input
                              type="url"
                              name="linkedinUrl"
                              placeholder="https://linkedin.com/in/you"
                              className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 ${accentRing}`}
                            />
                          </div>
                        </div>

                        <div className="mb-6">
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Years of Experience
                          </label>
                          <select
                            name="experience"
                            required
                            className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 ${accentRing}`}
                          >
                            <option value="">
                              Select experience level
                            </option>
                            <option>Fresher / Student</option>
                            <option>0–1 years</option>
                            <option>1–3 years</option>
                            <option>3–5 years</option>
                            <option>5+ years</option>
                          </select>
                        </div>

                        <div className="mb-6">
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Resume / CV *
                          </label>
                          <label
                            className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-gray-50 px-4 py-8 text-center transition hover:${accentBorder} hover:${accentLight}`}
                          >
                            <Upload className="h-6 w-6 text-slate-400" />
                            <span className="text-sm font-medium text-slate-600">
                              Click to upload PDF or DOC
                            </span>
                            <span className="text-xs text-slate-400">
                              Max 5MB
                            </span>
                            <input
                              type="file"
                              name="resume"
                              accept=".pdf,.doc,.docx"
                              className="hidden"
                              required
                            />
                          </label>
                        </div>

                        <div className="mb-6">
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            GitHub / Work Samples
                          </label>
                          <input
                            type="url"
                            name="githubUrl"
                            placeholder="https://github.com/you"
                            className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 ${accentRing}`}
                          />
                        </div>

                        <div className="mb-8">
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Why do you want this role?
                            *
                          </label>
                          <textarea
                            name="whyJoin"
                            rows={4}
                            placeholder="Tell us about yourself and why this role excites you..."
                            required
                            className={`w-full rounded-xl border border-slate-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 ${accentRing}`}
                          />
                        </div>

                        {applicationError ? (
                          <p className="mb-4 text-sm text-red-600">{applicationError}</p>
                        ) : null}
                        <button
                          type="submit"
                          disabled={applicationPending}
                          className={`w-full rounded-2xl bg-gradient-to-r ${gradientBtn} py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          {applicationPending ? "Sending..." : "Submit Application"}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        {/* Partner Page */}
        {currentPage === "partner" && (
          <div className="animate-in fade-in duration-500">

            {/* S1: Hero */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 px-6 py-20 text-white">
              <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 lg:grid-cols-2">
                <div>
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300">
                    <span className="h-2 w-2 rounded-full bg-green-400"></span> Hiring open for the upcoming travel season
                  </div>
                  <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
                    Turn Your Passion for Travel Into a{" "}
                    <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">
                      Stable, High-Yield Career.
                    </span>
                  </h1>
                  <p className="mb-8 text-lg leading-relaxed text-slate-300">
                    Join TourBhook as an Elite Relationship Manager. Get a guaranteed monthly base allowance, earn uncapped recurring subscription commissions, and manage your clients effortlessly using our dedicated Partner App.
                  </p>
                  <button
                    onClick={() => document.getElementById("partner-form")?.scrollIntoView({ behavior: "smooth" })}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 font-bold text-white shadow-xl shadow-amber-500/30 transition-all hover:scale-105"
                  >
                    Complete Your Application <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
                {/* Right visual */}
                <div className="relative hidden lg:block">
                  <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 blur-2xl"></div>
                  <div className="relative space-y-4 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/20 text-green-300">✓</div>
                      <div>
                        <div className="text-xs text-slate-400">Status</div>
                        <div className="font-semibold text-white">Earnings: Processed</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">👤</div>
                      <div>
                        <div className="text-xs text-slate-400">Portfolio</div>
                        <div className="font-semibold text-white">New Client Assigned</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">📍</div>
                      <div>
                        <div className="text-xs text-slate-400">Active Trip</div>
                        <div className="font-semibold text-white">Bali — Day 2 of 5 · On Track</div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-center">
                      <div className="text-xs font-medium text-amber-100">This Month</div>
                      <div className="text-2xl font-bold text-white">Commission Credited 🎉</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* S2: Proof & Scale Banner */}
            <div className="border-b border-slate-100 bg-white px-6 py-12">
              <div className="mx-auto max-w-5xl">
                <div className="grid grid-cols-2 divide-x divide-slate-100 md:grid-cols-4">
                  {[
                    { stat: "15,000+", label: "Happy Travelers" },
                    { stat: "1,000+", label: "Certified RMs / Partners" },
                    { stat: "80K+", label: "Travel Community Members" },
                    { stat: "2,000+", label: "Successful Trips Curated" },
                  ].map((item, i) => (
                    <div key={i} className="px-6 py-4 text-center first:pl-0 last:pr-0">
                      <div className="mb-1 bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-4xl font-bold text-transparent">{item.stat}</div>
                      <div className="text-sm text-slate-500">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* S3: Advantage Grid */}
            <div className="bg-gradient-to-b from-slate-50 to-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-amber-600">Why Partner with Us</div>
                <h2 className="mb-16 text-center text-4xl font-bold text-slate-900 md:text-5xl">The TourBhook Advantage</h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {[
                    {
                      icon: "💼",
                      title: "Guaranteed Base Allowance",
                      body: "Get a predictable financial safety net deposited directly into your account every single month — just for maintaining your active traveler portfolio.",
                    },
                    {
                      icon: "📈",
                      title: "Recurring Commissions",
                      body: "Earn a continuous revenue share for up to 12 months. Every single time your referred customer pays their subscription, you get a percentage credited to your wallet.",
                    },
                    {
                      icon: "📱",
                      title: "Dedicated Partner App",
                      body: "No messy paperwork or scattered chats. Track client itineraries, monitor live transit statuses, and resolve issues via your exclusive built-in operational cockpit.",
                    },
                  ].map((item, i) => (
                    <div key={i} className="group rounded-3xl border border-amber-100 bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:border-amber-200 hover:shadow-lg">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-3xl transition-all group-hover:bg-amber-100">{item.icon}</div>
                      <h3 className="mb-3 text-xl font-bold text-slate-900">{item.title}</h3>
                      <p className="leading-relaxed text-slate-500">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* S4: Earning Calculator */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-amber-600">Earning Calculator</div>
                <h2 className="mb-16 text-center text-4xl font-bold text-slate-900 md:text-5xl">How Much Can You Earn?</h2>
                <div className="grid grid-cols-1 items-center gap-12 rounded-3xl border border-amber-200 bg-white p-8 shadow-xl md:grid-cols-2 md:p-12">
                  <div>
                    <label className="mb-3 block font-semibold text-slate-800">
                      How many active premium subscribers can you manage?
                    </label>
                    <div className="mb-2 flex justify-between text-sm text-slate-400">
                      <span>5 users</span><span>50 users</span>
                    </div>
                    <input
                      type="range"
                      min={5} max={50} step={1}
                      value={partnerSlider}
                      onChange={(e) => setPartnerSlider(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                    <div className="mt-4 text-center text-5xl font-bold text-amber-600">{partnerSlider}</div>
                    <div className="text-center text-sm text-slate-400">active subscribers</div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-8 text-white shadow-lg">
                    <div className="mb-6 text-lg font-semibold">Your Estimated Monthly Payout</div>
                    <div className="mb-6 space-y-3 rounded-xl bg-white/10 p-5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-amber-100">Guaranteed Base Pay</span>
                        <span className="font-bold">Fixed Monthly</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-100">{partnerSlider} subscribers × commission</span>
                        <span className="font-bold">+ Variable</span>
                      </div>
                      <div className="border-t border-white/20 pt-3 flex justify-between text-base font-bold">
                        <span>Total Monthly Earnings</span>
                        <span className="text-xl">Base + ₹{(partnerSlider * 200).toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                    <p className="text-center text-xs text-amber-100">Commission grows every month for up to 12 months per subscriber.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* S5: Roles & Responsibilities */}
            <div className="bg-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-amber-600">Your Role</div>
                <h2 className="mb-4 text-center text-4xl font-bold text-slate-900 md:text-5xl">Your Duties Are Easier<br />Than You Think!</h2>
                <p className="mx-auto mb-16 max-w-xl text-center text-slate-500">We'll help you every step of the way.</p>
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                  <ul className="space-y-5">
                    {[
                      {
                        title: "End-to-End Navigation",
                        body: "Guide your assigned travelers from the moment they step out of their house until they return safely.",
                      },
                      {
                        title: "Slick Curation",
                        body: "Build custom, hyper-local itineraries tailored to their unique travel style using TourBhook's curation engine.",
                      },
                      {
                        title: "Live Ground Support",
                        body: "Be their ultimate savior when things go wrong — whether coordinating with a hotel that lost a reservation, tracking delayed buses, or handling emergency check-ins and check-outs.",
                      },
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-4">
                        <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-amber-100">
                          <CheckCircle className="h-4 w-4 text-amber-600" />
                        </div>
                        <div>
                          <div className="mb-1 font-bold text-slate-900">{item.title}</div>
                          <p className="text-slate-500 leading-relaxed">{item.body}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center">
                    <blockquote className="rounded-3xl border-l-4 border-amber-400 bg-amber-50 p-8">
                      <div className="mb-3 text-2xl">📋</div>
                      <div className="mb-3 font-bold text-amber-800">The RM Mandate</div>
                      <p className="text-amber-900 leading-relaxed">
                        You become the dedicated travel custodian for your users. From restaurant reservations and sightseeing tips to handling unexpected flight or train delays, you ensure their journey is entirely seamless.
                      </p>
                    </blockquote>
                  </div>
                </div>
              </div>
            </div>

            {/* S6: Eligibility */}
            <div className="bg-slate-50 px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-amber-600">Eligibility</div>
                <h2 className="mb-16 text-center text-4xl font-bold text-slate-900 md:text-5xl">Who We Are Looking For</h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">🏆</div>
                    <h3 className="mb-5 text-xl font-bold text-slate-900">Experience & Background</h3>
                    <ul className="space-y-3">
                      {[
                        "Minimum 2 years of relevant experience in travel, tourism, or hospitality",
                        "Strong proficiency in client relationship management and local travel geography",
                        "Previous experience managing tours or curating itineraries is a major plus",
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-slate-600">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500"></span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">⚙️</div>
                    <h3 className="mb-5 text-xl font-bold text-slate-900">Operational Assets</h3>
                    <ul className="space-y-3">
                      {[
                        "Must possess a laptop or computer equipped with a functional webcam",
                        "Access to a reliable, high-speed internet connection",
                        "Minimum commitment: available as an active partner for at least 6 months",
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-slate-600">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500"></span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* S7: 3-Step Onboarding */}
            <div className="bg-white px-6 py-24">
              <div className="mx-auto max-w-5xl">
                <div className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-amber-600">How to Join</div>
                <h2 className="mb-16 text-center text-4xl font-bold text-slate-900 md:text-5xl">3 Steps to Get Started</h2>
                <div className="relative">
                  <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-gradient-to-r from-amber-200 via-orange-300 to-amber-200 md:block"></div>
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {[
                      {
                        step: "01",
                        title: "You Apply",
                        body: "Fill out our short, 2-minute application form below or reach out directly to our talent acquisition team if you have any questions.",
                      },
                      {
                        step: "02",
                        title: "Profile Review",
                        body: "If your experience matches our criteria, we'll hop on a call to discuss your travel background, commercial structures, and walk you through the platform.",
                      },
                      {
                        step: "03",
                        title: "You Partner",
                        body: "Once onboarded, log into your personalized TourBhook Partner App dashboard, get your unique download link, and start managing your portfolio!",
                      },
                    ].map((item, i) => (
                      <div key={i} className="relative flex flex-col items-center text-center">
                        <div className="relative z-10 mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-xl font-bold text-white shadow-lg shadow-amber-500/30">
                          {item.step}
                        </div>
                        <h3 className="mb-3 text-xl font-bold text-slate-900">{item.title}</h3>
                        <p className="max-w-xs text-slate-500 leading-relaxed">{item.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* S8: Final CTA + Form */}
            <div id="partner-form" className="bg-slate-900 px-6 py-24 text-white">
              <div className="mx-auto max-w-2xl">
                <div className="mb-10 text-center">
                  <div className="mb-3 text-xs font-bold uppercase tracking-widest text-amber-400">Apply Now</div>
                  <h2 className="mb-3 text-4xl font-bold md:text-5xl">Now You Know How to Join Us.</h2>
                  <p className="text-xl text-slate-300">Why Are You Waiting?</p>
                </div>

                {partnerSubmitted ? (
                  <div className="rounded-3xl border border-amber-500/20 bg-white/5 p-12 text-center backdrop-blur-sm">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20">
                      <CheckCircle className="h-8 w-8 text-amber-400" />
                    </div>
                    <h3 className="mb-2 text-2xl font-bold text-white">Application Received!</h3>
                    <p className="mb-6 text-slate-400">Thanks for applying. Our team will review your profile and reach out shortly.</p>
                    <button onClick={() => setPartnerSubmitted(false)} className="rounded-xl border border-white/20 px-6 py-2 text-sm font-medium text-slate-300 hover:border-amber-400 hover:text-amber-300">
                      Submit another application
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handlePartnerSubmit}
                    className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm md:p-10"
                  >
                    <div className="mb-6">
                      <label className="mb-2 block text-sm font-semibold text-slate-300">Full Name *</label>
                      <input type="text" name="fullName" placeholder="Your full name" required className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div className="mb-6">
                      <label className="mb-2 block text-sm font-semibold text-slate-300">Phone / WhatsApp Number *</label>
                      <input type="tel" name="phone" placeholder="+91 98765 43210" required className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div className="mb-6">
                      <label className="mb-2 block text-sm font-semibold text-slate-300">Years of Experience in Travel *</label>
                      <select name="experience" required className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500">
                        <option value="">Select experience</option>
                        <option>2 Years</option>
                        <option>3–5 Years</option>
                        <option>5+ Years</option>
                      </select>
                    </div>
                    <div className="mb-8">
                      <label className="mb-2 block text-sm font-semibold text-slate-300">Current Location *</label>
                      <input type="text" name="location" placeholder="City, State" required className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                    </div>
                    {partnerError ? (
                      <p className="mb-4 text-sm text-red-300">{partnerError}</p>
                    ) : null}
                    <button type="submit" disabled={partnerPending} className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 py-4 font-bold text-white shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50">
                      {partnerPending ? "Sending..." : "Submit Application & Get Started"}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        )}

        {/* Wishlist / Feature Voting Page */}
        {currentPage === "roadmap" && (
          <div className="animate-in fade-in duration-500">
            {/* Hero */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-24 text-center text-white">
              <div className="mx-auto max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  <Star className="h-3.5 w-3.5" /> Feature Wishlist
                </div>
                <h1 className="mb-4 text-5xl font-bold md:text-6xl">You decide what we build.</h1>
                <p className="text-lg text-slate-300">Vote on what matters most to you. The features with the most votes ship first. No guessing — just building what you actually need.</p>
              </div>
            </div>

            <div className="mx-auto max-w-3xl px-6 py-16">
              {/* Category tabs */}
              {(() => {
                const features = [
                  { id: "f1", emoji: "🗺️", title: "AI Itinerary Builder", desc: "Tell the app your dates, vibe, and budget — get a full trip plan in seconds.", votes: 1243 },
                  { id: "f2", emoji: "📍", title: "Offline Maps", desc: "Download your entire trip to your phone. No signal? No problem.", votes: 987 },
                  { id: "f3", emoji: "👥", title: "Group Trip Planning", desc: "Plan with friends — everyone votes on stops and splits costs.", votes: 876 },
                  { id: "f4", emoji: "🚌", title: "Live Transit Tracking", desc: "Real-time status for buses, trains, and ferries during your trip.", votes: 698 },
                  { id: "f5", emoji: "🍜", title: "Local Food Discovery", desc: "Find authentic local spots that tourists miss.", votes: 445 },
                ];
                return (
                  <div className="space-y-4">
                    <div className="mb-8 flex items-center justify-between">
                      <h2 className="text-xl font-bold text-slate-900">Top requested features</h2>
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        {Object.values(featureVotes).reduce((sum, count) => sum + count, 0).toLocaleString("en-IN")} votes
                      </span>
                    </div>
                    {features.map((f) => {
                      const votes = featureVotes[f.id] ?? f.votes;
                      const top = Math.max(...features.map((item) => featureVotes[item.id] ?? item.votes), 1);
                      return (
                        <div key={f.id} className="rounded-2xl border border-slate-100 bg-white p-5">
                          <div className="flex items-center gap-4">
                            <span className="text-3xl">{f.emoji}</span>
                            <div className="flex-1">
                              <div className="font-semibold text-slate-900">{f.title}</div>
                              <p className="mt-0.5 text-sm text-slate-500">{f.desc}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                fetch(`/api/feature-votes/${f.id}`, { method: "POST" })
                                  .then((response) => response.json())
                                  .then((data) => {
                                    if (Number.isFinite(Number(data.votes))) {
                                      setFeatureVotes((current) => ({ ...current, [f.id]: Number(data.votes) }));
                                    }
                                  })
                                  .catch(() => {});
                              }}
                              className="flex flex-shrink-0 flex-col items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-all hover:border-teal-300 hover:text-teal-600"
                            >
                              <span className="text-base">▲</span>
                              <span>{votes.toLocaleString("en-IN")}</span>
                            </button>
                          </div>
                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#00d2eb] transition-all duration-500"
                              style={{ width: `${Math.max(6, Math.round((votes / top) * 100))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Suggest your own idea */}
              <div className="mt-16 rounded-3xl border border-slate-200 bg-slate-50 p-8">
                <div className="mb-2 text-xl font-bold text-slate-900">Don't see what you need?</div>
                <p className="mb-6 text-sm text-slate-500">Tell us in your own words. Every suggestion is read by the team — the best ones go straight to the build queue.</p>
                {wishlistSubmitted ? (
                  <div className="flex items-center gap-3 rounded-xl bg-teal-50 p-4 text-teal-700">
                    <CheckCircle className="h-5 w-5 flex-shrink-0 text-teal-500" />
                    <span className="font-semibold">Got it! Your idea is in the queue. Thank you.</span>
                  </div>
                ) : (
                  <form onSubmit={handleIdeaSubmit} className="space-y-4">
                    <textarea
                      value={wishlistIdea}
                      onChange={(e) => setWishlistIdea(e.target.value)}
                      placeholder="e.g. I want to be able to share my itinerary as a link with people who don't have the app..."
                      rows={3}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
                    />
                    {ideaError ? (
                      <p className="text-sm text-red-600">{ideaError}</p>
                    ) : null}
                    <button type="submit" disabled={!wishlistIdea.trim() || ideaPending} className="rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-40">
                      {ideaPending ? "Sending..." : "Submit Idea"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Press & Media Page */}
        {currentPage === "press" && (
          <div className="animate-in fade-in duration-500">
            <div className="border-b border-slate-100 bg-white px-6 py-20 text-center">
              <div className="mx-auto max-w-3xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-slate-500">
                  <Newspaper className="h-3.5 w-3.5" /> Press &amp; Media
                </div>
                <h1 className="mb-4 text-5xl font-bold text-slate-900 md:text-6xl">Media Kit</h1>
                <p className="text-lg text-slate-500">Everything you need to cover TourBhook. For press enquiries, email us directly.</p>
                <EmailOfficeButton
                  label="Email us"
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-700 transition hover:border-teal-300 hover:text-teal-600"
                />
              </div>
            </div>

            <div className="mx-auto max-w-5xl px-6 py-20">
              <div className="mb-16 rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white shadow-sm md:p-10">
                <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  <Film className="h-3.5 w-3.5" /> Investor film
                </div>
                <h2 className="mb-3 text-2xl font-bold">Scalability and the product flywheel</h2>
                <p className="mb-6 max-w-3xl leading-relaxed text-slate-300">
                  A cinematic film of the Jaipur budget trip, the planning problem, TourBhook’s budget-first product, India-first scalability, and how itineraries and reviews can make later recommendations smarter.
                </p>
                <a
                  href="/investor"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Watch the film <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              {/* Boilerplate */}
              <div className="mb-16 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-10">
                <h2 className="mb-4 text-2xl font-bold text-slate-900">Company Boilerplate</h2>
                <p className="mb-4 leading-relaxed text-slate-600">
                  TourBhook is an AI-powered travel planning app developed by Pramahar Technologies. The app uses intelligent route optimisation and community-verified recommendations to help travellers spend less time planning and more time exploring. TourBhook is currently in pre-launch with over 8,200 early adopters on its waitlist, and is set to launch in Southeast Asia with full coverage of Bali, Thailand, Vietnam, and Singapore.
                </p>
                <button
                  onClick={() => { navigator.clipboard.writeText("TourBhook is an AI-powered travel planning app developed by Pramahar Technologies. The app uses intelligent route optimisation and community-verified recommendations to help travellers spend less time planning and more time exploring. TourBhook is currently in pre-launch with over 8,200 early adopters on its waitlist, and is set to launch in Southeast Asia with full coverage of Bali, Thailand, Vietnam, and Singapore."); }}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-teal-300 hover:text-teal-600"
                >
                  <Copy className="h-4 w-4" /> Copy boilerplate
                </button>
              </div>

              {/* Key Facts */}
              <div className="mb-16">
                <h2 className="mb-6 text-2xl font-bold text-slate-900">Key Facts</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    { label: "Founded", value: "2026" },
                    { label: "Headquarters", value: "India" },
                    { label: "Stage", value: "Pre-launch / Beta" },
                    { label: "Waitlist", value: "8,200+ early adopters" },
                    { label: "Launch Markets", value: "Southeast Asia" },
                    { label: "Parent Company", value: "Pramahar Technologies" },
                  ].map((fact, i) => (
                    <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{fact.label}</div>
                      <div className="font-bold text-slate-900">{fact.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coverage Guidelines */}
              <div className="mb-16">
                <h2 className="mb-6 text-2xl font-bold text-slate-900">Coverage Guidelines</h2>
                <div className="space-y-4">
                  {[
                    { title: "Verify before you publish", body: "Please reach out to us before going to print. We're happy to confirm facts, provide quotes, or clarify anything that seems ambiguous. This keeps coverage accurate for your readers." },
                    { title: "Keep the brands separate", body: "TourBhook and Pramahar Technologies are distinct brands. TourBhook is the consumer product; Pramahar Technologies is the parent company. Please do not conflate the two in headlines or body copy." },
                    { title: "No unreleased feature screenshots", body: "We share early builds with media under embargo from time to time. Please do not publish screenshots of unreleased features or flows without prior written approval from our team." },
                  ].map((g, i) => (
                    <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50 p-6">
                      <div className="mb-1 font-semibold text-slate-900">{g.title}</div>
                      <p className="text-sm leading-relaxed text-slate-500">{g.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact */}
              <div className="rounded-3xl bg-slate-900 p-8 text-center text-white md:p-10">
                <h2 className="mb-3 text-2xl font-bold">Press Enquiries</h2>
                <p className="mb-6 text-slate-400">For interviews, features, or media requests, reach out directly. We typically respond within 24 hours.</p>
                <EmailOfficeButton
                  label="Email us"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-bold text-slate-900 transition hover:bg-slate-100"
                />
              </div>
            </div>
          </div>
        )}

        {currentPage === "ceo" && (
          <div className="animate-in fade-in duration-500">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  <MessageSquare className="h-3.5 w-3.5" /> CEO's Office
                </div>
                <h1 className="mb-4 text-4xl font-bold md:text-6xl">Write directly to the CEO's Office</h1>
                <p className="text-lg text-slate-300">
                  Product improvements, a feature you want, a note for customer support, or anything else. It goes only to the CEO's Office.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-3xl px-6 py-16">
              <div className="mb-8 rounded-2xl border border-teal-100 bg-teal-50 px-5 py-4 text-sm text-teal-900">
                Other visitors cannot see what you send. There is no public list of these notes.
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
                {ceoSubmitted ? (
                  <div className="py-10 text-center">
                    <CheckCircle className="mx-auto mb-4 h-12 w-12 text-teal-500" />
                    <h2 className="mb-2 text-2xl font-bold text-slate-900">Sent to the CEO's Office</h2>
                    <p className="text-slate-500">
                      Thank you. This note is private and is not shown to anyone else on the site.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleCeoSubmit} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="ceo-name">
                        Name <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="ceo-name"
                        type="text"
                        name="name"
                        maxLength={200}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="ceo-email">
                        Email
                      </label>
                      <input
                        id="ceo-email"
                        type="email"
                        name="email"
                        required
                        maxLength={320}
                        placeholder="So the office can reply"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="ceo-topic">
                        What is this about?
                      </label>
                      <select
                        id="ceo-topic"
                        name="topic"
                        defaultValue="Something else"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        <option>Product improvement</option>
                        <option>New feature</option>
                        <option>Customer support</option>
                        <option>Something else</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="ceo-message">
                        Your note
                      </label>
                      <textarea
                        id="ceo-message"
                        name="message"
                        required
                        rows={6}
                        maxLength={5000}
                        placeholder="Tell the CEO's Office whatever you want them to know."
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                    {ceoError ? <p className="text-sm text-red-600">{ceoError}</p> : null}
                    <button
                      type="submit"
                      disabled={ceoPending}
                      className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {ceoPending ? "Sending..." : "Send to the CEO's Office"}
                    </button>
                  </form>
                )}
              </div>
              <div className="mt-8 text-center">
                <p className="mb-3 text-sm text-slate-500">Prefer the mail app on this device?</p>
                <EmailOfficeButton
                  label="Email us"
                  subject="Note for the CEO's Office"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-600"
                />
              </div>
            </div>
          </div>
        )}

        {currentPage === "faqs" && (
          <div className="animate-in fade-in duration-500">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  FAQ and comparison
                </div>
                <h1 className="mb-4 text-4xl font-bold md:text-6xl">What TourBhook is built to do</h1>
                <p className="text-lg text-slate-300">
                  TourBhook is not another booking engine or a static travel log. It is the operating system for visual, effort-free, route-optimized travel planning: what to do on the ground, in an order that does not waste the day.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-3xl px-6 py-16">
              <h2 className="mb-2 text-3xl font-bold text-slate-900">Frequently asked questions</h2>
              <p className="mb-8 text-slate-500">These answers explain how TourBhook is different from booking sites, inbox organizers, and do-it-yourself map planners.</p>
              <div className="space-y-4">
                {[
                  ["What makes TourBhook different from traditional travel booking sites like MakeMyTrip or Booking.com?", "Booking platforms focus purely on transactions: selling flight tickets, hotel rooms, or bus passes. Once a booking is confirmed, they do not help you figure out what to do hour by hour on the ground. TourBhook is built for post-booking execution. It handles spatial route optimization, laptop-friendly spot discovery, and cafe mapping so you do not waste time figuring out where to go next."],
                  ["How is TourBhook different from inbox organizers like TripIt?", "Organizers like TripIt scan confirmation emails to build a chronological master timeline. That is useful as a digital filing cabinet, and it requires you to already know every place you plan to visit. TourBhook actively builds the itinerary, recommending micro-spots, hidden local gems, and an optimal daily flow based on style, pacing, and budget."],
                  ["Why use TourBhook instead of DIY map planners like Wanderlog?", "Manual planners like Wanderlog place a map beside a document, and you still search, drag, drop, and check whether the day makes geographical sense. TourBhook automates that spatial logic. It groups spots into walking clusters, adjusts for transit time and opening hours, and prevents daily backtracking."],
                  ["How does TourBhook's routing engine differ from standard mapping tools?", "Standard mapping apps and generic itineraries are often linear and ignore the optimal travel path, which leads to long transit times. TourBhook uses a routing engine that factors in geographical distance, traffic models, and sequence logic to generate a more efficient daily route."],
                  ["How does TourBhook handle overwhelming, noisy online reviews?", "Instead of asking you to read hundreds of fragmented comments, TourBhook uses an AI review summarization engine (Phase 1). It distills community feedback into a short summary of the key pros and cons. Places with an average rating of 4.5 stars or higher are weighted and prioritized by the algorithm."],
                  ["What happens when my day changes or I need a break?", "Unlike a static PDF or a rigid spreadsheet, TourBhook’s dynamic itinerary adjustment engine (Phase 2) builds in decision points. After a set number of activities, it suggests a break and routes you to a nearby top-rated cafe or restaurant, using the same 4.5-star priority."],
                  ["Can I copy or clone itineraries built by other travelers?", "Yes. TourBhook has a 1-click clone and customize flow. You can take a verified itinerary from a local curator or a digital nomad and adapt it to your dates, budget, and preferences."],
                ].map(([question, answer]) => (
                  <details key={question} className="rounded-2xl border border-slate-200 bg-white shadow-sm" open={question.startsWith("What makes")}>
                    <summary className="cursor-pointer list-none px-6 py-5 text-lg font-semibold text-slate-900">{question}</summary>
                    <p className="border-t border-slate-100 px-6 py-4 text-slate-600">{answer}</p>
                  </details>
                ))}
              </div>
            </div>
            <div id="comparison" className="bg-slate-50 px-6 py-16">
              <div className="mx-auto max-w-6xl">
                <h2 className="mb-2 text-3xl font-bold text-slate-900">How TourBhook compares</h2>
                <p className="mb-8 max-w-3xl text-slate-500">TourBhook is focused on route-aware itineraries after you have booked. Booking checkout, receipt filing, offline map downloads, and group expense splitting are outside that job.</p>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="min-w-[760px] w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500">
                        <th className="px-4 py-3 font-semibold">Feature</th>
                        <th className="px-4 py-3 font-semibold">OTAs such as MakeMyTrip and Booking</th>
                        <th className="px-4 py-3 font-semibold">Booking organizers such as TripIt</th>
                        <th className="px-4 py-3 font-semibold">DIY map planners such as Wanderlog</th>
                        <th className="bg-teal-50 px-4 py-3 font-semibold text-teal-900">TourBhook</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["Primary focus", "Booking flights and hotels", "Storing confirmation receipts", "Manual map plotting", "Spatial and route-aware itineraries"],
                        ["AI optimal routing", "None", "None", "Manual drag-and-drop", "Distance, traffic, and sequence logic"],
                        ["AI review summarization", "None", "None", "None", "Instant summary of community feedback"],
                        ["Dynamic breaks and pacing", "None", "None", "None", "Rest stops and nearby 4.5-star cafes"],
                        ["Automated email ingestion", "None", "Yes, automatic receipt scraping", "Limited imports", "Omitted. The focus is ground discovery, not receipt filing."],
                        ["Live global booking and payments", "Yes, native checkout", "None", "None", "Omitted. The focus is post-booking route execution."],
                        ["Offline map downloads", "None", "None", "Yes, offline mode", "Omitted. Routes use live spatial feeds and community data."],
                        ["Real-time group expense splitting", "None", "None", "Yes, shared costs", "Omitted. The focus is curated route optimization."],
                        ["Content quality and moderation", "Standard user reviews", "None", "Standard moderation", "Strict zero-tolerance content shield"],
                        ["Smart packing lists", "None", "None", "Static lists", "Climate and activity-aware packing"],
                        ["1-click clone and edit", "Static blogs", "None", "Basic sharing", "Interactive community cloning"],
                      ].map((row) => (
                        <tr key={row[0]} className="border-b border-slate-100 align-top">
                          <th className="px-4 py-3 font-semibold text-slate-900">{row[0]}</th>
                          <td className="px-4 py-3 text-slate-600">{row[1]}</td>
                          <td className="px-4 py-3 text-slate-600">{row[2]}</td>
                          <td className="px-4 py-3 text-slate-600">{row[3]}</td>
                          <td className="bg-teal-50 px-4 py-3 font-medium text-teal-900">{row[4]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 404 Fallback */}
        {currentPage === "pulse" && (
          <div className="animate-in fade-in duration-500">
            {(() => {
              const article = PULSE_ARTICLES.find((item) => item.slug === pulseSlug);
              if (!pulseSlug) {
                return (
                  <div className="bg-white">
                    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
                      <div className="mx-auto max-w-5xl md:px-2">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                          <Newspaper className="h-3.5 w-3.5" /> pulseBhook
                        </div>
                        <h1 className="text-4xl font-bold md:text-5xl">News, launches, and stories</h1>
                        <p className="mt-4 text-lg text-slate-300">Official notes from TourBhook.</p>
                      </div>
                    </div>
                    <div className="mx-auto max-w-5xl px-6 pb-24 md:px-8">
                      <div className="border-t border-slate-200">
                        {PULSE_ARTICLES.map((item) => (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => openPulse(item.slug)}
                            className={`grid w-full gap-8 border-b border-slate-200 py-12 text-left md:items-center ${item.image || item.video?.poster ? "md:grid-cols-[minmax(0,1fr)_18rem]" : ""}`}
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal-600">
                                <span>{item.date}</span>
                                {pulseReads[item.slug] != null ? (
                                  <span>{pulseReads[item.slug].toLocaleString("en-IN")} reads</span>
                                ) : null}
                              </div>
                              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
                                {item.title}
                              </h2>
                              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
                                {item.dek ?? item.summary ?? item.sections?.[0]?.paragraphs[0]}
                              </p>
                              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                                Read story
                                <ArrowRight className="h-4 w-4" />
                              </span>
                            </div>
                            {item.video?.poster || item.image ? (
                              <img
                                src={item.video?.poster ?? item.image}
                                alt={item.video?.title ?? item.imageAlt}
                                className={`w-full rounded-2xl object-cover ${item.video ? "aspect-video" : "aspect-[4/3]"}`}
                              />
                            ) : null}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }
              if (!article) {
                return (
                  <div className="mx-auto max-w-3xl px-6 py-20">
                    <h1 className="mb-4 text-3xl font-bold text-slate-900">Story not found</h1>
                    <button type="button" onClick={() => openPulse()} className="font-semibold text-teal-700">
                      Back to pulseBhook
                    </button>
                  </div>
                );
              }
              if (article.layout === "editorial") {
                return (
                  <PulseEditorial
                    date={article.date}
                    reads={pulseReads[article.slug]}
                    videoSrc={article.video?.youtubeId ? `https://www.youtube.com/watch?v=${article.video.youtubeId}` : article.video?.src}
                    posterSrc={article.video?.poster}
                    captionsSrc={article.video?.captions}
                    videoCaption={article.video?.title ?? article.title}
                    onBack={() => openPulse()}
                  />
                );
              }
              return (
                <article>
                  <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
                    <div className="mx-auto max-w-3xl">
                      <button
                        type="button"
                        onClick={() => openPulse()}
                        className="mb-6 block text-left text-sm font-semibold text-teal-300"
                      >
                        pulseBhook
                      </button>
                      <div className="mb-4 flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                          <Newspaper className="h-3.5 w-3.5" /> {article.date}
                        </div>
                        {pulseReads[article.slug] != null ? (
                          <span className="text-sm text-slate-300">
                            {pulseReads[article.slug].toLocaleString("en-IN")} reads
                          </span>
                        ) : null}
                      </div>
                      <h1 className="text-4xl font-bold md:text-5xl">{article.title}</h1>
                      {article.dek ? <p className="mt-6 text-lg text-slate-300">{article.dek}</p> : null}
                    </div>
                  </div>
                  <div className="mx-auto max-w-3xl px-6 py-12">
                    {article.video ? (
                      <RoundedVideoBox
                        videoSrc={article.video.youtubeId ? `https://www.youtube.com/watch?v=${article.video.youtubeId}` : article.video.src}
                        posterSrc={article.video.poster}
                        captionsSrc={article.video.captions}
                        caption={article.video.title}
                      />
                    ) : article.image ? (
                      <img
                        src={article.image}
                        alt={article.imageAlt}
                        className="mb-10 w-full rounded-3xl object-cover"
                      />
                    ) : null}
                    {article.summary ? (
                      <p className="mb-8 text-lg leading-relaxed text-slate-600">{article.summary}</p>
                    ) : null}
                    {article.pointers?.length ? (
                      <section className="mb-10">
                        <h2 className="mb-4 text-2xl font-bold text-slate-900">Points to share</h2>
                        <ul className="list-disc space-y-3 pl-6">
                          {article.pointers.map((point) => (
                            <li key={point.text} className="text-lg leading-relaxed text-slate-600">
                              {point.href ? (
                                <a href={point.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-700">
                                  {point.text}
                                </a>
                              ) : (
                                point.text
                              )}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                    {(article.sections ?? []).map((section) => (
                      <section key={section.heading || "lede"} className="mb-10">
                        {section.heading ? (
                          <h2 className="mb-4 text-2xl font-bold text-slate-900">{section.heading}</h2>
                        ) : null}
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph} className="mb-4 text-lg leading-relaxed text-slate-600">{paragraph}</p>
                        ))}
                        {section.website ? (
                          <p className="text-lg text-slate-600">
                            Website:{" "}
                            <a href={section.website.href} className="font-semibold text-teal-700">
                              {section.website.label}
                            </a>
                          </p>
                        ) : null}
                      </section>
                    ))}
                  </div>
                </article>
              );
            })()}
          </div>
        )}

        {currentPage === "seed" && (
          <div className="animate-in fade-in duration-500">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  <Gift className="h-3.5 w-3.5" /> seedBhook
                </div>
                <h1 className="mb-4 text-4xl font-bold md:text-6xl">Help us raise ₹1 crore.</h1>
                <p className="text-lg text-slate-300">
                  Fund TourBhook in the portion you choose, from {formatInr(SEED_MIN)} to {formatInr(SEED_MAX)}. Every contribution is non-refundable.
                </p>
                <SeedGrowth raised={seedRaised} goal={SEED_GOAL} light />
                <div className="mx-auto mt-8 max-w-xl text-left">
                  <div className="mb-2 flex justify-between text-sm text-slate-300">
                    <span>{formatInr(seedRaised)} raised</span>
                    <span>Goal {formatInr(SEED_GOAL)}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#00d2eb]"
                      style={{ width: `${Math.min(100, (seedRaised / SEED_GOAL) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <div className="mb-8 grid gap-4 sm:grid-cols-3">
                  {[
                    ["1", "Choose your portion", "From ₹100 up to ₹10,00,000."],
                    ["2", "Pay with Razorpay", "Payments are non-refundable."],
                    ["3", "Watch it grow", "It grows with the total received, until ₹1 crore."],
                  ].map(([step, title, body]) => (
                    <div key={step} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-600">Step {step}</div>
                      <h2 className="mb-2 font-bold text-slate-900">{title}</h2>
                      <p className="text-sm text-slate-500">{body}</p>
                    </div>
                  ))}
                </div>
                <h2 className="mb-4 text-2xl font-bold text-slate-900">Or pick an amount</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {SEED_EXAMPLES.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => {
                          applySeedAmount(amount);
                          if (seedSubmitted) {
                            setSeedSubmitted(false);
                            setSeedAccepted(false);
                            setSeedError("");
                          }
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${seedAmount === amount ? "border-teal-500 bg-teal-50" : "border-slate-200 bg-white hover:border-teal-200"}`}
                      >
                        <div className="text-lg font-bold text-slate-900">{formatInr(amount)}</div>
                      </button>
                  ))}
                </div>
              </div>
              <div className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
                {seedSubmitted ? (
                  <div className="py-8 text-center">
                    <CheckCircle className="mx-auto mb-4 h-12 w-12 text-teal-500" />
                    <h2 className="mb-2 text-2xl font-bold text-slate-900">Payment received</h2>
                    <p className="text-slate-500">
                      {formatInr(seedRecordedAmount)} is recorded. This contribution is non-refundable.
                    </p>
                    <p className="mt-3 text-sm text-slate-500">Pick another amount to contribute again.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSeedSubmit} className="space-y-5">
                    <div>
                      <div className="mb-1 text-sm font-semibold text-slate-500">Your pledge</div>
                      <div className="text-4xl font-bold text-slate-900">{formatInr(seedAmount)}</div>
                    </div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Amount
                      <input
                        type="range"
                        min={0}
                        max={1000}
                        step={1}
                        value={sliderFromAmount(seedAmount)}
                        onChange={(e) => applySeedAmount(amountFromSlider(Number(e.target.value)))}
                        className="mt-3 w-full accent-teal-600"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={seedAmountInput}
                        onChange={(e) => setSeedAmountInput(e.target.value.replace(/[^\d]/g, ""))}
                        onBlur={() => applySeedAmount(Number(seedAmountInput))}
                        className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Name
                      <input name="name" required maxLength={200} placeholder="Your name" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-teal-500" />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Email
                      <input name="email" type="email" required maxLength={320} placeholder="you@email.com" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-teal-500" />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Note <span className="font-normal text-slate-400">(optional)</span>
                      <textarea name="note" rows={3} maxLength={500} placeholder="Anything you want us to know" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-teal-500" />
                    </label>
                    <label className="flex items-start gap-3 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={seedAccepted}
                        onChange={(e) => setSeedAccepted(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#00d2eb]"
                      />
                      <span>I understand this contribution is non-refundable.</span>
                    </label>
                    {seedError ? <p className="text-sm text-red-600">{seedError}</p> : null}
                    <button type="submit" disabled={seedPending || !seedAccepted} className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white transition hover:bg-slate-800 disabled:opacity-50">
                      {seedPending ? "Opening payment..." : `Pay ${formatInr(seedAmount)}`}
                    </button>
                    <p className="text-xs leading-relaxed text-slate-500">
                      seedBhook does not sell shares. Portions add up to a ₹1 crore goal, and they are not returned.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {currentPage === "miles" && (
          <div className="animate-in fade-in duration-500">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-20 text-white">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
                  <Coins className="h-3.5 w-3.5" /> milesBhook
                </div>
                <h1 className="mb-4 text-4xl font-bold md:text-6xl">Invite travellers. Collect coins.</h1>
                <p className="text-lg text-slate-300">
                  Share your referral code. When a new user pays for a TourBhook subscription in the mobile app, coins are added to your collection.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-6xl px-6 py-16">
              <div className="mb-12 grid gap-4 md:grid-cols-3">
                {[
                  ["1", "Share your code", "A new user joins TourBhook with your referral code."],
                  ["2", "They subscribe in the app", "The subscription is purchased only through the TourBhook mobile app."],
                  ["3", "You collect coins", "Monthly adds 10 coins. Yearly adds 100 coins."],
                ].map(([step, title, body]) => (
                  <div key={step} className="rounded-2xl border border-slate-200 bg-white p-6">
                    <div className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-600">Step {step}</div>
                    <h2 className="mb-2 text-lg font-bold text-slate-900">{title}</h2>
                    <p className="text-sm leading-relaxed text-slate-500">{body}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-8">
                  <h2 className="mb-2 text-2xl font-bold text-slate-900">Coins for each paid plan</h2>
                  <p className="mb-6 text-slate-500">
                    Coins go to the person whose referral code the new user used. The new user must complete the payment.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-50 p-5">
                      <div className="text-xs font-bold uppercase tracking-widest text-teal-600">Monthly</div>
                      <div className="mt-2 text-4xl font-bold text-slate-900">10</div>
                      <p className="mt-2 text-sm text-slate-500">coins when they pay for the monthly subscription</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-5">
                      <div className="text-xs font-bold uppercase tracking-widest text-teal-600">Yearly</div>
                      <div className="mt-2 text-4xl font-bold text-slate-900">100</div>
                      <p className="mt-2 text-sm text-slate-500">coins when they pay for the yearly plan</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-8">
                  <h2 className="mb-2 text-2xl font-bold text-slate-900">Trips your collection can win</h2>
                  <p className="mb-6 text-slate-500">
                    The trips are based on the total coins in your collection.
                  </p>
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 p-5">
                      <div className="text-xs font-bold uppercase tracking-widest text-teal-600">5,00,000 coins</div>
                      <p className="mt-2 font-bold text-slate-900">A free trip anywhere in India</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 p-5">
                      <div className="text-xs font-bold uppercase tracking-widest text-teal-600">10,00,000 coins</div>
                      <p className="mt-2 font-bold text-slate-900">An international trip to one South Asian country</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8 rounded-3xl bg-slate-900 px-8 py-10 text-white">
                <h2 className="text-2xl font-bold">Subscriptions are in the app</h2>
                <p className="mt-3 max-w-2xl text-slate-300">
                  A monthly or yearly subscription has to be purchased through the TourBhook mobile app. A referral code on its own does not add coins. Coins are added after that in-app payment.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo("home", "waitlist")}
                  className="mt-6 rounded-full bg-[#00d2eb] px-6 py-3 font-bold text-slate-900 transition hover:bg-[#7ae7f5]"
                >
                  Get your referral code
                </button>
              </div>
            </div>
          </div>
        )}

        {currentPage === "udaan" && <UdaanBhook />}

        {!["home","about","crewbhook","careers","partner","job-detail","roadmap","press","ceo","faqs","pulse","seed","miles","udaan"].includes(currentPage) && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center animate-in fade-in duration-500">
            <div className="mb-6 text-7xl">🗺️</div>
            <h1 className="mb-3 text-4xl font-bold text-slate-900">Page not found</h1>
            <p className="mb-8 text-slate-500">Looks like this destination doesn't exist on our map — yet.</p>
            <button onClick={() => navigateTo("home")} className="rounded-full bg-teal-600 px-8 py-3 font-bold text-white transition hover:bg-teal-700">
              Back to Home
            </button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 pb-8 pt-16">
        <div className="mx-auto max-w-7xl px-6 text-center md:text-left">
          <div className="mb-12 grid grid-cols-1 gap-12 md:grid-cols-3">
            <div>
              <button
                onClick={() => navigateTo("home")}
                className="group mb-4 flex items-center gap-2 transition-opacity hover:opacity-90"
              >
                <img
                  src={dark ? logoDark : logoLight}
                  alt="TourBhook"
                  className="h-10 w-auto"
                />
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  Tour<span className="text-teal-600">Bhook</span>
                </span>
              </button>
              <p className="text-sm text-slate-500">
                Revolutionizing travel with AI-driven
                efficiency.
              </p>
              <p className="mt-6 text-sm font-semibold tracking-wide text-slate-900">
                PRAMAHAR TECHNOLOGIES PRIVATE LIMITED
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Registered office
              </p>
              <address className="mt-2 text-sm not-italic leading-relaxed text-slate-500">
                No. 13-14, 1st Floor,
                <br />
                SV Complex, Navodaya Nagar,
                <br />
                Kothanur Main Road,
                <br />
                J.P. Nagar 7th Phase,
                <br />
                Bangalore - 560078
              </address>
              <p className="mt-3 text-sm text-slate-500">CIN Number: U52291KA2026PTC226806</p>
              <p className="text-sm text-slate-500">GST Number: 29AARCP4534A1ZB</p>
            </div>
            <div>
              <h4 className="mb-4 font-bold text-slate-900">
                Company
              </h4>
              <ul className="grid grid-flow-col grid-rows-5 gap-x-8 gap-y-2 text-left text-sm text-slate-500">
                {(
                  [
                    ["pulse", "pulseBhook"],
                    ["seed", "seedBhook"],
                    ["miles", "milesBhook"],
                    ["udaan", "udaanBhook"],
                    ["crewbhook", "crewBhook"],
                    ["about", "About Us"],
                    ["partner", "Partner with Us"],
                    ["roadmap", "Wishlist"],
                    ["press", "Press & Media"],
                    ["ceo", "CEO's Office"],
                  ] as const
                ).map(([page, label]) => (
                  <li key={page}>
                    <button
                      type="button"
                      onClick={() => navigateTo(page)}
                      className="hover:text-teal-600"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-bold text-slate-900">
                Follow Us
              </h4>
              <div className="flex justify-center space-x-4 md:justify-start">
                <a
                  href="https://www.instagram.com/tourbhook/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 transition-colors hover:bg-teal-600 hover:text-white"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="https://www.youtube.com/channel/UCBzIPyW9ZMjDisnH4DmcaCA"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TourBhook on YouTube"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 transition-colors hover:bg-teal-600 hover:text-white"
                >
                  <Youtube className="h-4 w-4" />
                </a>
                <a
                  href="https://www.linkedin.com/company/pramahar/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pramahar on LinkedIn"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 transition-colors hover:bg-teal-600 hover:text-white"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-sm font-normal leading-none text-slate-500 md:flex-row">
            <p className="m-0">© 2026 TourBhook Inc.</p>
            <div className="flex items-center gap-6">
              <a href="/terms" className="text-sm font-normal leading-none text-slate-500 hover:text-slate-900">
                Terms
              </a>
              <a href="/privacy-policy" className="text-sm font-normal leading-none text-slate-500 hover:text-slate-900">
                Privacy
              </a>
              <a href="/cookie-policy" className="text-sm font-normal leading-none text-slate-500 hover:text-slate-900">
                Cookies
              </a>
              <a href="/disclaimer" className="text-sm font-normal leading-none text-slate-500 hover:text-slate-900">
                Disclaimer
              </a>
              <a href="/delete-account" className="text-sm font-normal leading-none text-slate-500 hover:text-slate-900">
                Delete account
              </a>
            </div>
          </div>
        </div>
      </footer>
      </>

      {/* Referral gate */}
      {referralGateOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitReferralGate}
            className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"
            aria-modal="true"
            role="dialog"
            aria-labelledby="referral-gate-title"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-teal-600">
              Invited with {incomingReferral.current}
            </p>
            <h2 id="referral-gate-title" className="mb-2 text-2xl font-bold text-slate-900">
              Enter your email to view TourBhook
            </h2>
            <p className="mb-6 text-sm text-slate-500">
              This link was shared with you. Allow location, add the Gmail, Google Workspace, or iCloud address you use for Google Play or the App Store, then the site opens.
            </p>
            <p className={`mb-4 text-sm ${gateLocation ? "text-teal-700" : "text-slate-600"}`}>
              {gateLocation
                ? "Location received."
                : "Location access is required before you can continue."}
            </p>
            {!gateLocation ? (
              <button
                type="button"
                onClick={requestGateLocation}
                className="mb-4 w-full rounded-xl border border-slate-300 py-3 font-semibold text-slate-800"
              >
                Allow location
              </button>
            ) : null}
            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="referral-gate-email">
              Email
            </label>
            <input
              id="referral-gate-email"
              type="email"
              required
              autoFocus
              value={gateEmail}
              onChange={(e) => setGateEmail(e.target.value)}
              placeholder="Gmail, Workspace, or iCloud"
              className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-teal-500"
            />
            {gateError ? <p className="mb-4 text-sm text-red-600">{gateError}</p> : null}
            <button
              type="submit"
              disabled={gatePending || !gateLocation}
              className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {gatePending ? "Saving..." : "Submit"}
            </button>
          </form>
        </div>
      )}

      {/* Cookie Consent Banner */}
      {!cookieDismissed && !referralGateOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white px-6 py-4 shadow-lg md:bottom-6 md:left-6 md:right-auto md:max-w-md md:rounded-2xl md:border md:shadow-xl">
          <p className="mb-3 text-sm text-slate-600">We use only strictly necessary cookies to keep the site working. We do not use analytics, advertising or tracking cookies.</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setCookieDismissed(true)} className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white transition hover:bg-slate-700">
              Got it
            </button>
            <a href="/cookie-policy" className="text-sm text-slate-400 underline transition hover:text-slate-600">
              Cookie Policy
            </a>
          </div>
        </div>
      )}
    </div>
  );
}