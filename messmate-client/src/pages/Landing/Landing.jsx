// pages/Landing/Landing.jsx
// Public home page: hero, features, how it works and FAQ.

import { useEffect } from "react";
import {
  FiArrowRight, FiBarChart2, FiCoffee, FiCreditCard, FiFileText, FiPlus, FiShoppingBag, FiUsers,
} from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";

// ---------- Texts ----------
const FEATURES = [
  [FiUsers, "Members", "Invite by code. The manager approves each request."],
  [FiCoffee, "Meal Management", "Record full, half and guest meals every day."],
  [FiShoppingBag, "Meal Cost", "Every meal cost is visible to all members."],
  [FiCreditCard, "Deposits", "Cash, bKash, Nagad or Bank deposits per member."],
  [FiFileText, "Meal Rate & Balance", "Meal rate, each member's cost and balance are calculated automatically."],
  [FiBarChart2, "Weekend Poll", "Vote for the weekend special meal."],
];
const STEPS = [
  ["Create your account", "Register with your name, email and a password."],
  ["Create or join a mess", "Start a new mess, or join one with an invitation code."],
  ["Record the daily numbers", "The manager adds meals, meal costs and deposits as they happen."],
  ["See your balance", "MessMate works out the meal rate, each member's cost and balance."],
];
const QUESTIONS = [
  ["Is MessMate free to use?", "Yes. It is a student project with no paid features."],
  ["Which dates does a month cover?", "A month runs from the 1st to its last day. Older months stay available in the month selector."],
  ["Can a wrong entry be fixed?", "Yes. The manager can edit any meal, meal cost or deposit record. The meal rate updates automatically."],
  ["What if someone leaves mid-month?", "The manager removes them. Their meals and deposits for that month still count in the meal cost."],
  ["Who can add meals, meal costs and deposits?", "Only the mess manager. Members can view records, see their balance and vote in polls."],
  ["How is the meal rate calculated?", "Total meal cost for the month ÷ total meal units. Guest meals are added to the host member."],
];

const SectionHead = ({ label, title, text }) => (
  <div className="mb-12 text-center">
    <p className="font-semibold uppercase tracking-[0.14em] text-primary">{label}</p>
    <h2 className="mt-3 text-[28px] leading-tight tracking-tight text-base-content md:text-4xl">{title}</h2>
    {text && <p className="mt-4 text-base text-muted">{text}</p>}
  </div>
);

const Landing = () => {
  // Links like /#features scroll to that section
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-[38px] leading-[1.1] md:text-[58px]">
          Mess life, a little more <br className="max-sm:hidden" />
          <span className="text-logo">organized.</span>
        </h1>
        <p className="mb-6 mt-4 max-w-xl text-[17px]">
          Keep your mess accounts in one place: daily meals, meal costs, deposits and the monthly meal rate.
        </p>
        <Link to="/register" className="btn btn-primary h-11 px-6">Get started <FiArrowRight size={16} /></Link>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="border-y border-line bg-white/60 px-4 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <SectionHead label="Features" title="The everyday details, made easier." text="Everything in one place" />
          {/* One rounded box: the 1px gaps show the grey background as thin lines */}
          <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([Icon, title, text]) => (
              <div key={title} className="bg-page p-6 md:p-8">
                <span className="mb-5 grid h-11 w-11 place-items-center rounded-2xl bg-mint text-primary"><Icon size={21} /></span>
                <h3 className="mb-2 text-[17px]">{title}</h3>
                <p className="text-[15px] text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="mx-auto max-w-5xl px-4 py-16 md:py-20">
        <SectionHead label="How it works" title="Get your mess running in four steps" text="Everything is ready from the first day." />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], index) => (
            <li key={title}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-logo text-lg font-semibold text-white">{index + 1}</span>
              <h3 className="mb-2 mt-5 text-lg">{title}</h3>
              <p className="text-[15px] text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- FAQ (opens and closes without JavaScript) ---------- */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-20">
        <SectionHead label="FAQ" title="Common questions" />
        <div className="divide-y divide-line border-y border-line">
          {QUESTIONS.map(([question, answer], index) => (
            <details key={question} className="group" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
                {question}
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line group-open:rotate-45"><FiPlus size={14} /></span>
              </summary>
              <p className="pb-6 pr-10 text-[15px] text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
};

export default Landing;
