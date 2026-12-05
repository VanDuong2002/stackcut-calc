import type { Metadata } from "next";
import { StackQuiz } from "@/components/StackQuiz";

export const metadata: Metadata = {
  title: "30-Second 2027 Creator Stack Quiz — Find Your Cheapest SaaS Setup",
  description:
    "Answer 3 quick questions (no email required) to find the lowest-cost 2027 funnel, email, course, or automation tool for your exact subscriber count.",
  alternates: { canonical: "/quiz" },
};

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Find Your Cheapest 2027 Creator Stack in 30 Seconds
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Skip hours of pricing-page math. Answer 3 quick questions — no signup, no email gate —
          and get one clear recommendation with exact annual savings.
        </p>
      </div>

      <div className="mt-8">
        <StackQuiz />
      </div>
    </div>
  );
}
