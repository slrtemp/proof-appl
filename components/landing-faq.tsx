const questions = [
  ["Do I have to post every day?", "No. Proof is a gentle record, not a score. Rest is part of the work."],
  ["Can I see an example before making an account?", "Yes. Explore the example above to see how a daily entry can work."],
  ["Who can see my ships?", "Profiles are public by default, and anyone can see the ships on a public profile. You can make your profile private in settings."],
  ["Is there a paid plan?", "Pro is coming soon. Proof is free to use today, and you can join the waitlist on the pricing page."],
];

export function LandingFaq() {
  return (
    <section className="landing-faq mt-20 rounded-[28px] px-6 py-7 text-[#25243d] sm:px-9 sm:py-9" aria-labelledby="faq-title">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#555a87]">A little more clarity</p>
        <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em] sm:text-3xl" id="faq-title">FAQ</h2>
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {questions.map(([question, answer]) => (
          <article className="rounded-[20px] border border-white/60 bg-white/45 p-5" key={question}>
            <h3 className="text-sm font-semibold leading-5">{question}</h3>
            <p className="mt-3 text-xs leading-5 text-[#50536d]">{answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
