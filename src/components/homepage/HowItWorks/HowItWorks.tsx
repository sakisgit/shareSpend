import { Link } from "react-router-dom";

const steps = [
  {
    title: "Create a group",
    description: "Name it, set how many people are in it, and ShareSpend gives you a unique group code.",
    imageUrl: "/assets/unDrawImages/undraw_filter_v54h.png",
  },
  {
    title: "Invite your people",
    description: "Send the code to friends, flatmates or family. They join the group with a single step.",
    imageUrl: "/assets/unDrawImages/undraw_selecting-team_zehd.png",
  },
  {
    title: "Add expenses & settle",
    description: "Log what you spend and instantly see each person's fair share and who owes what.",
    imageUrl: "/assets/unDrawImages/undraw_personal-finance_xpqg.png",
  },
];

const HowItWorks = () => {
  return (
    <>
      <section id="how-it-works" className="bg-gray-50 py-20 md:py-28 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">How it works</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
              Up and running in three steps
            </h2>
          </div>

          <ol className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="relative flex flex-col bg-white rounded-2xl ring-1 ring-gray-100 shadow-sm p-6 hover:shadow-lg transition"
              >
                <span className="absolute top-5 left-5 w-9 h-9 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center shadow-md shadow-blue-600/20">
                  {i + 1}
                </span>
                <img src={step.imageUrl} alt="" className="h-40 w-full object-contain mt-6 mb-6" />
                <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-gray-600 leading-relaxed">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing call-to-action */}
      <section className="bg-gray-50 pb-20 md:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 px-8 py-12 md:px-14 md:py-14 flex flex-col md:flex-row items-center gap-8 shadow-xl">
            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10" />
            <div className="absolute -left-10 -bottom-20 w-48 h-48 rounded-full bg-yellow-400/20" />

            <div className="relative flex-1 text-center md:text-left">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Ready to split your next bill?
              </h2>
              <p className="mt-3 text-lg text-blue-100">Create your first group in under a minute – it's free.</p>
              <Link
                to="/sharespend"
                className="mt-8 palette-light inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-yellow-400 text-gray-900 font-semibold hover:bg-yellow-300 transition shadow-lg"
              >
                Get started <span aria-hidden="true">→</span>
              </Link>
            </div>
            <img src="/assets/hands.png" alt="" className="relative w-40 h-40 md:w-48 md:h-48 object-contain drop-shadow-xl" />
          </div>
        </div>
      </section>
    </>
  );
};

export default HowItWorks;
