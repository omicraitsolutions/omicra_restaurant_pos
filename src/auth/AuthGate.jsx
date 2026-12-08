import React, { useEffect, useState } from 'react';
import { LogIn, Loader2 } from 'lucide-react';
import { supabase } from '../config/supabase';
import { OmicraMark, PoweredByOmicra } from '../brand/Omicra';
import InstallButton from '../pwa/InstallButton';

// Asks the database whether this signed-in user may use the app
// (shared database: membership of "restaurant_pos"; own database: any signed-in user).
async function checkAccess() {
    const { data, error } = await supabase.rpc('app_has_access');
    if (error) return { ok: false, problem: error.message };
    return { ok: data === true, problem: null };
}

export async function signOut() {
    await supabase.auth.signOut();
}

/** Renders children only for a signed-in user who has access to Omicra Restaurant. */
export default function AuthGate({ children }) {
    const [session, setSession] = useState(undefined); // undefined = still loading
    const [access, setAccess] = useState(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
        const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s ?? null));
        return () => sub.subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (!session) { setAccess(null); return; }
        let alive = true;
        checkAccess().then((ok) => { if (alive) setAccess(ok); });
        return () => { alive = false; };
    }, [session?.user?.id]);

    if (session === undefined || (session && access === null)) {
        return (
            <div className="flex h-screen items-center justify-center bg-orange-50">
                <Loader2 className="animate-spin text-orange-500" size={32} />
            </div>
        );
    }
    if (!session) return <LoginScreen />;
    if (!access.ok) return <NoAccess email={session.user.email} problem={access.problem} />;
    return children;
}

function Shell({ children }) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-orange-500 to-orange-600 flex flex-col items-center justify-center px-4 py-10">
            <div className="mb-6 flex flex-col items-center text-white">
                <div className="mb-3 flex size-16 items-center justify-center rounded-2xl bg-white/15">
                    <OmicraMark size={40} ring="#FFFFFF" title="Omicra Restaurant" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight"><span className="font-extrabold">Omicra</span> Restaurant</h1>
                <p className="text-sm text-orange-100">Billing · Menu · Inventory · Staff</p>
            </div>
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">{children}</div>
            <div className="mt-6 flex flex-col items-center gap-3 text-white">
                <InstallButton className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25" />
                <PoweredByOmicra className="text-orange-50" />
            </div>
        </div>
    );
}

function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true); setError('');
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        setBusy(false);
        if (err) setError(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message);
    };

    return (
        <Shell>
            <form onSubmit={submit} className="space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Sign in</h2>
                <label className="block">
                    <span className="text-sm font-medium text-gray-700">Email</span>
                    <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200" />
                </label>
                <label className="block">
                    <span className="text-sm font-medium text-gray-700">Password</span>
                    <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200" />
                </label>
                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                <button type="submit" disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 font-bold text-white hover:bg-orange-600 disabled:opacity-60">
                    {busy ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />} Sign in
                </button>
                <p className="text-center text-xs text-gray-500">Accounts are created by the owner in Supabase (Authentication → Users).</p>
            </form>
        </Shell>
    );
}

function NoAccess({ email, problem }) {
    return (
        <Shell>
            <h2 className="text-lg font-bold text-gray-900">No access</h2>
            <p className="mt-2 text-sm text-gray-600">
                <b>{email}</b> is signed in but has not been given access to Omicra Restaurant. Ask the owner to add you.
            </p>
            {problem && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    Database said: {problem}. If this is a new setup, check that supabase/schema.sql was run and (shared
                    database) that the schema is listed under Project Settings → Data API → Exposed schemas.
                </p>
            )}
            <button onClick={signOut} className="mt-5 w-full rounded-xl border border-gray-300 py-2.5 font-semibold text-gray-700 hover:bg-gray-50">
                Sign out
            </button>
        </Shell>
    );
}
