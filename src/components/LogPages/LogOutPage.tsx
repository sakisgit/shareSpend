
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient/supabaseClient";
import Footer from "../homepage/Footer/Footer";

const LogOutPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkSession = async () => {
            // Αν είμαστε στο /logoutpage, κάνε logout
            if (location.pathname === '/logoutpage') {
                try {
                    // Κάνε logout από Supabase
                    await supabase.auth.signOut();
                    
                    // Καθάρισε το localStorage
                    localStorage.removeItem('rememberMe');
                    
                    // Redirect στο homepage
                    navigate('/', { replace: true });
                } catch (error) {
                    console.error('Error during logout:', error);
                    // Ακόμα και αν υπάρχει error, πήγαινε στο homepage
                    navigate('/', { replace: true });
                } finally {
                    setLoading(false);
                }
            } else {
                // Αν είμαστε στο /sharespend, ελέγξε session
                const { data: { session } } = await supabase.auth.getSession();
                
                if (session) {
                    // Αν υπάρχει session, redirect στο mainpage
                    navigate('/mainpage', { replace: true });
                } else {
                    setLoading(false);
                }
            }
        };

        checkSession();

        // Listen για auth changes (μόνο για /sharespend)
        if (location.pathname === '/sharespend') {
            const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
                if (session) {
                    navigate('/mainpage', { replace: true });
                } else {
                    setLoading(false);
                }
            });

            return () => subscription.unsubscribe();
        }
    }, [navigate, location.pathname]);

    if (loading) {
        return (
            <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-gray-50 text-gray-600">
                <span className="w-8 h-8 rounded-full border-[3px] border-blue-200 border-t-blue-600 animate-spin" aria-hidden="true" />
                <p className="text-sm font-medium">
                    {location.pathname === '/logoutpage' ? 'Logging out…' : 'Loading…'}
                </p>
            </div>
        );
    }

    const steps = [
        { title: "Create an account", text: "Sign up with your email, or log in if you have one." },
        { title: "Create or join a group", text: "Start a group or join one with its password." },
        { title: "Add expenses", text: "Log what you pay and see who owes whom." },
    ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
        <main className="flex-1 overflow-x-hidden bg-gradient-to-b from-blue-50/70 to-gray-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
                {/* Welcome */}
                <div className="text-center md:text-left">
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Get started</p>
                    <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
                        Welcome to <span className="text-blue-600">ShareSpend</span>
                    </h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-md mx-auto md:mx-0">
                        Create a free account or log in to see your groups, add expenses and settle up with your friends.
                    </p>

                    <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                        <Link
                            to="/signup"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
                        >
                            Create account
                            <span aria-hidden="true">→</span>
                        </Link>
                        <Link
                            to="/loginpage"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-gray-800 font-semibold ring-1 ring-inset ring-gray-300 shadow-sm hover:bg-gray-50 hover:ring-gray-400 transition"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                <polyline points="10 17 15 12 10 7" />
                                <line x1="15" y1="12" x2="3" y2="12" />
                            </svg>
                            Log in
                        </Link>
                    </div>

                    <p className="mt-6 text-sm text-gray-500">
                        New here?{" "}
                        <Link to="/help" className="font-semibold text-blue-600 hover:underline">
                            See how it works
                        </Link>
                    </p>
                </div>

                {/* What happens next */}
                <div className="relative">
                    <div className="absolute -inset-6 bg-gradient-to-tr from-blue-200 via-indigo-100 to-yellow-100 rounded-[2.5rem] blur-2xl opacity-60" />
                    <div className="relative bg-white rounded-2xl shadow-xl ring-1 ring-gray-200/70 p-6 sm:p-8">
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="text-lg font-semibold text-gray-900">What happens next</h2>
                            <img src="/assets/hands.png" alt="" className="w-16 h-16 object-contain" />
                        </div>
                        <ol className="mt-4 space-y-5">
                            {steps.map((step, i) => (
                                <li key={step.title} className="flex gap-4">
                                    <span className="shrink-0 w-9 h-9 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center shadow-md shadow-blue-600/20">
                                        {i + 1}
                                    </span>
                                    <div>
                                        <p className="font-semibold text-gray-900">{step.title}</p>
                                        <p className="text-sm text-gray-600">{step.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </main>

        <Footer/>
    </div>
  )
}

export default LogOutPage;
