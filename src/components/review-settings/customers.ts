import type { PictureName } from "./pictures";

/** What a customer wrote about Mesh: the original picture of it, and its words for those who can't see that. */
export type Review = { picture: PictureName; title: string; stars: number; who: string; says: string };

export const BEFORE: Review[] = [
  {
    picture: "review-before-1",
    title: "Usability",
    stars: 2.5,
    who: "Manager, enterprise",
    says: "In my experience, almost 90% of the people struggled for many days to understand your product.",
  },
  {
    picture: "review-before-2",
    title: "The Version which we use for tracking the performance is not user friendly",
    stars: 2,
    who: "Computer software, enterprise",
    says: "User Friendliness is missing in the application",
  },
  {
    picture: "review-before-3",
    title: "Decent tool, UI can be better",
    stars: 3,
    who: "IT services, enterprise",
    says: "It is difficult for a manager to view all the peer reviews.",
  },
  {
    picture: "review-before-4",
    title: "Mesh - User Experience",
    stars: 2.5,
    who: "Marketing, enterprise",
    says: "For us Employees, Mesh has just increased the complexities. The platform is super difficult to understand and get things going.",
  },
  {
    picture: "review-before-5",
    title: "Increases visibility of Employee performance",
    stars: 3,
    who: "Marketing, mid-market",
    says: "When we are switching from excel/google sheets then they should give an option to import data from these sheets.",
  },
  {
    picture: "review-before-6",
    title: "A lot of room to improve to be a “super” employee performance management & engagement web",
    stars: 3,
    who: "IT services, mid-market",
    says: "Too much manual settings that we should request to the backend team.",
  },
];

/** The newest ones first. */
export const AFTER: Review[] = [
  {
    picture: "review-after-12",
    title: "Great for Giving Detailed reviews to peers!",
    stars: 5,
    who: "Consulting",
    says: "This makes the review process convenient, and you can fairly assess your peers.",
  },
  {
    picture: "review-after-11",
    title: "Mesh is good platform for review of the employees",
    stars: 5,
    who: "Consulting",
    says: "Mesh is very simple to use and take relevant information for review",
  },
  { picture: "review-after-10", title: "Great user Interface", stars: 5, who: "Accounting", says: "Its easy to understand and great to work with." },
  {
    picture: "review-after-1",
    title: "Great tool for OKRs, Goals, Performance Evaluation and Overall Feedback Cycles",
    stars: 4,
    who: "Product design manager, mid-market",
    says: "Ease of the form and systematic understanding of stakeholder, upward, peer and manager reviews.",
  },
  {
    picture: "review-after-8",
    title: "A nice platform for feedback & review mechanism !",
    stars: 5,
    who: "Financial services, mid-market",
    says: "It provides an opportunity to understand the views of personnnel.",
  },
  {
    picture: "review-after-7",
    title: "Very much user friendly, with no ambiguity.",
    stars: 5,
    who: "Accounting, enterprise",
    says: "Mesh is very much detailed about the reviews needed to be given",
  },
  {
    picture: "review-after-9",
    title: "The Mesh provide seamless experience to provide reviews and also help us to track our work process.",
    stars: 5,
    who: "Accounting, enterprise",
    says: "UI is easy and clear for use, also we can track our process in it.",
  },
  { picture: "review-after-2", title: "Biztalk team lead", stars: 5, who: "Computer software, mid-market", says: "Mesh product is viabe tool sharing peer review." },
  {
    picture: "review-after-5",
    title: "Mesh is an innovative and best techniques of modern management to improve effectiveness of appraisal",
    stars: 4.5,
    who: "Accounting, enterprise",
    says: "Review of performances on multiple aspects.",
  },
  {
    picture: "review-after-6",
    title: "This is reliable, trustworthy, and efficient in streamlining our performance management process.",
    stars: 5,
    who: "Consulting, enterprise",
    says: "The user interface is intuitive, making it easy for me to navigate and manage appraisals and reviews.",
  },
  {
    picture: "review-after-3",
    title: "I have an expertise in Report Writing relating to MSME Sector and Socio-Economic conditions",
    stars: 5,
    who: "Writing and editing, enterprise",
    says: "Mesh is the most helpful tool for assessing the performance of the employees of the firm.",
  },
  {
    picture: "review-after-4",
    title: "Mesh is a good platform for peer interaction, feedbacks and review",
    stars: 3.5,
    who: "Customer success manager, mid-market",
    says: "The simplicity and robustness of the platform are impressive. The UI is great and serves its purpose well.",
  },
];
