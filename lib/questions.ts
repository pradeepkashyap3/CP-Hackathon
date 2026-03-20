export interface SalesQuestion {
  id: string;
  question: string;
}

export const SALES_QUESTIONS: SalesQuestion[] = [
  { id: "Q1", question: "Are you remodeling the entire kitchen or just replacing cabinets?" },
  { id: "Q2", question: "Is this kitchen for your primary home or a rental property?" },
  { id: "Q3", question: "What is the approximate size or layout of your kitchen?" },
  { id: "Q4", question: "Are you planning to keep the same layout or redesign the kitchen?" },
  { id: "Q5", question: "Do you have a preferred cabinet style (Shaker, flat panel, traditional)?" },
  { id: "Q6", question: "Do you have a preferred cabinet color or finish?" },
  { id: "Q7", question: "What budget range are you targeting for your kitchen cabinets?" },
  { id: "Q8", question: "Would you like to schedule a design consultation or review designs?" },
  { id: "Q9", question: "What are your thoughts about the design proposal we shared?" },
  { id: "Q10", question: "Are you comparing quotes from other companies?" },
  { id: "Q11", question: "What materials are the other companies offering?" },
  { id: "Q12", question: "Would you like help reviewing the competitor quote?" },
  { id: "Q13", question: "Are there any concerns about pricing or materials?" },
  { id: "Q14", question: "Are you interested in additional features like soft-close drawers or organizers?" },
  { id: "Q15", question: "Do you have any concerns about delivery timelines or installation?" },
];
