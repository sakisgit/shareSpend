import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import Footer from "../homepage/Footer/Footer";
import Header from "../homepage/Header/Header";

const CONTACT_EMAIL = "thanbogiann@gmail.com";

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const MailIcon = () => (
  <Icon>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </Icon>
);

const topics = ["General question", "Account / log in", "Bug report", "Feedback & ideas"];

const inputClass =
  "w-full px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

const ContactPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  // No backend for messages: open the visitor's email app with everything filled in
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `[ShareSpend] ${topic}`;
    const body = `${message}\n\n—\n${name}\n${email}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available – the address is visible anyway */
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1">
        <section className="bg-gradient-to-b from-blue-50/70 to-gray-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-16">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Contact</p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">Get in touch</h1>
              <p className="mt-4 text-lg text-gray-600">
                A question, a bug or an idea? Send a message and we'll get back to you.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.6fr] items-start">
              {/* Info */}
              <aside className="space-y-4 order-2 lg:order-1">
                <div className="p-6 rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm">
                  <span className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                    <MailIcon />
                  </span>
                  <h2 className="mt-4 font-semibold text-gray-900">Email us directly</h2>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 block text-blue-600 hover:underline break-all">
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="mt-4 text-sm font-medium text-gray-600 px-3 py-1.5 rounded-lg ring-1 ring-gray-200 hover:bg-gray-50 transition"
                  >
                    {copied ? "Copied ✓" : "Copy address"}
                  </button>
                </div>

                <div className="p-6 rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm">
                  <span className="w-10 h-10 rounded-lg bg-yellow-100 text-yellow-700 flex items-center justify-center">
                    <Icon>
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </Icon>
                  </span>
                  <h2 className="mt-4 font-semibold text-gray-900">Looking for quick answers?</h2>
                  <p className="mt-1 text-sm text-gray-600">Step-by-step guides and FAQs are in the help center.</p>
                  <Link to="/help" className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline">
                    Visit help center →
                  </Link>
                </div>
              </aside>

              {/* Form */}
              <div className="order-1 lg:order-2 p-6 sm:p-8 rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm">
                {sent ? (
                  <div className="py-10 text-center">
                    <span className="mx-auto w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">
                      ✓
                    </span>
                    <h2 className="mt-4 text-xl font-bold text-gray-900">Almost done!</h2>
                    <p className="mt-2 text-gray-600 max-w-sm mx-auto">
                      Your email app should have opened with the message ready – just press send. If nothing opened,
                      write to{" "}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-600 hover:underline">
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-6 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      ← Back to the form
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                          Your name
                        </label>
                        <input
                          id="name"
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="John Doe"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                          Your email
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1.5">
                        Topic
                      </label>
                      <select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={inputClass}>
                        {topics.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1.5">
                        Message
                      </label>
                      <textarea
                        id="message"
                        required
                        rows={6}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can we help?"
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
                      >
                        <MailIcon />
                        Send message
                      </button>
                      <p className="text-xs text-gray-500">Opens your email app with the message ready to send.</p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
