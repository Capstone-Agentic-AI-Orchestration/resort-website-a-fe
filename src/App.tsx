import { useState, type FormEvent } from 'react';

type Mode = 'login' | 'signup';
type Customer = { id: string; email: string };
type AuthResponse = { customer: Customer; token?: string };

const apiBaseUrl = (globalThis as typeof globalThis & { __VITE_API_URL__?: string }).__VITE_API_URL__;

export async function authenticate(
  mode: Mode,
  email: string,
  password: string,
  request: typeof fetch = fetch,
  baseUrl = apiBaseUrl
): Promise<AuthResponse> {
  if (!baseUrl) throw new Error('Sign in is temporarily unavailable. Please try again later.');
  const response = await request(new URL(`/auth/${mode}`, baseUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const result = await response.json() as AuthResponse & { error?: string };
  if (!response.ok) throw new Error(result.error || 'We couldn’t complete your request. Please try again.');
  return result;
}

const styles = `
  * { box-sizing: border-box; }
  body { margin: 0; background: #f4f2ec; color: #19352e; font-family: 'DM Sans', sans-serif; }
  button, input { font: inherit; }
  .auth-shell { min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(420px, .95fr); background: #faf9f5; }
  .auth-aside { position: relative; min-height: 100vh; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; padding: clamp(28px, 5vw, 72px); color: #fff; background: linear-gradient(180deg, rgba(11,39,34,.12), rgba(11,39,34,.78)), radial-gradient(ellipse at 62% 38%, #b0bfa1 0, #687c65 27%, #3c5b50 58%, #183e37 100%); }
  .auth-aside:before { content: ''; position:absolute; inset:0; opacity:.22; background: repeating-linear-gradient(125deg, transparent 0 42px, rgba(255,255,255,.16) 43px, transparent 44px 96px); pointer-events:none; }
  .brand, .aside-copy, .aside-foot { position:relative; z-index:1; }
  .brand { display:flex; gap:12px; align-items:center; letter-spacing:.18em; font-size:12px; font-weight:700; text-transform:uppercase; }
  .brand-mark { width:34px; height:34px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.65); border-radius:50%; font-family: Georgia,serif; font-size:20px; font-weight:400; }
  .aside-copy { max-width:560px; margin: auto 0; padding: 70px 0; }
  .eyebrow { font-size:11px; letter-spacing:.22em; text-transform:uppercase; opacity:.8; }
  .aside-copy h1 { margin:20px 0; font: 500 clamp(42px, 5.5vw, 76px)/1.04 'Playfair Display', Georgia, serif; letter-spacing:-.035em; }
  .aside-copy p { max-width:390px; margin:0; color:rgba(255,255,255,.82); font-size:16px; line-height:1.75; }
  .aside-foot { color:rgba(255,255,255,.65); font-size:12px; letter-spacing:.05em; }
  .auth-main { display:grid; place-items:center; padding:48px clamp(28px, 6vw, 88px); }
  .auth-card { width:min(100%, 430px); animation: arrive .5s ease both; }
  .welcome { margin-bottom:38px; }
  .welcome .eyebrow { color:#789084; }
  .welcome h2 { margin:11px 0 9px; font:600 36px/1.16 'Playfair Display', Georgia,serif; letter-spacing:-.025em; }
  .welcome p { margin:0; color:#75827c; font-size:14px; }
  .switcher { display:flex; padding:4px; margin-bottom:28px; background:#eeefe9; border-radius:10px; }
  .switcher button { flex:1; padding:11px 12px; border:0; border-radius:7px; color:#74827b; background:transparent; font-size:13px; font-weight:600; cursor:pointer; transition: color .2s, background .2s, box-shadow .2s; }
  .switcher button[aria-pressed=true] { color:#24483d; background:#fff; box-shadow:0 2px 8px rgba(29,57,47,.09); }
  .field { margin:0 0 18px; }
  .field label { display:block; margin-bottom:8px; color:#344c43; font-size:12px; font-weight:700; }
  .field input { width:100%; height:50px; padding:0 15px; border:1px solid #dce1da; border-radius:8px; outline:none; background:#fff; color:#19352e; transition:border-color .2s, box-shadow .2s; }
  .field input::placeholder { color:#a7b0aa; }
  .field input:focus { border-color:#4c7866; box-shadow:0 0 0 3px rgba(76,120,102,.15); }
  .field input:disabled { background:#f5f6f2; color:#7b8881; }
  .submit { display:flex; align-items:center; justify-content:center; gap:10px; width:100%; min-height:51px; margin-top:8px; border:0; border-radius:8px; background:#244c40; color:white; font-weight:700; cursor:pointer; transition:background .2s, transform .2s, box-shadow .2s; }
  .submit:hover:not(:disabled) { background:#183d33; box-shadow:0 7px 16px rgba(31,68,55,.18); transform:translateY(-1px); }
  .submit:focus-visible, .switcher button:focus-visible { outline:3px solid #96b7a5; outline-offset:3px; }
  .submit:disabled { cursor:wait; opacity:.78; }
  .status { margin:16px 0 0; padding:12px 14px; border-radius:8px; font-size:13px; line-height:1.5; }
  .status[role=alert] { color:#873c35; background:#fbefec; border:1px solid #f1d4ce; }
  .status.success { color:#276048; background:#edf6ef; border:1px solid #cfe4d4; }
  .fine-print { margin-top:22px; color:#95a099; font-size:11px; line-height:1.6; text-align:center; }
  .spinner { width:15px; height:15px; border:2px solid rgba(255,255,255,.4); border-top-color:white; border-radius:50%; animation: spin .7s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }
  @keyframes arrive { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  @media (max-width: 760px) { .auth-shell { grid-template-columns:1fr; } .auth-aside { min-height:250px; padding:24px 28px; } .aside-copy { padding:30px 0 22px; } .aside-copy h1 { margin:10px 0; font-size:40px; } .aside-copy p, .aside-foot { display:none; } .auth-main { padding:38px 24px 52px; } .welcome { margin-bottom:27px; } .welcome h2 { font-size:32px; } }
  @media (max-width: 380px) { .auth-aside { min-height:220px; } .aside-copy h1 { font-size:34px; } .auth-main { padding-inline:18px; } }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior:auto !important; animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; } }
`;

export interface AppProps { title?: string }

export function App({ title = 'Tide & Timber' }: AppProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const result = await authenticate(mode, email.trim(), password);
      if (result.token) localStorage.setItem('resort_customer_token', result.token);
      setStatus({
        type: 'success',
        message: mode === 'login' ? `Welcome back, ${result.customer.email}.` : 'Your account is ready. You can now sign in.'
      });
      if (mode === 'signup') {
        setMode('login');
        setPassword('');
      }
    } catch (error) {
      setStatus({ type: 'error', message: error instanceof Error ? error.message : 'Something went wrong. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  function changeMode(next: Mode) {
    if (loading || next === mode) return;
    setMode(next);
    setPassword('');
    setStatus(null);
  }

  const signingUp = mode === 'signup';
  return (
    <>
      <style>{styles}</style>
      <main className="auth-shell">
        <aside className="auth-aside" aria-label="Tide and Timber Resort">
          <div className="brand"><span className="brand-mark" aria-hidden="true">T</span><span>{title}</span></div>
          <div className="aside-copy">
            <div className="eyebrow">A quieter kind of escape</div>
            <h1>Find your way<br />back to stillness.</h1>
            <p>Make room for slow mornings, salt air, and the moments that stay with you.</p>
          </div>
          <div className="aside-foot">YOUR COASTAL RETREAT · PHILIPPINES</div>
        </aside>
        <section className="auth-main" aria-labelledby="form-title">
          <div className="auth-card">
            <div className="welcome">
              <div className="eyebrow">WELCOME TO {title.toUpperCase()}</div>
              <h2 id="form-title">{signingUp ? 'Create your account' : 'Welcome back'}</h2>
              <p>{signingUp ? 'Create an account to make your next escape yours.' : 'Sign in to continue to your account.'}</p>
            </div>
            <div className="switcher" role="group" aria-label="Account access">
              <button type="button" aria-pressed={!signingUp} onClick={() => changeMode('login')} disabled={loading}>Sign in</button>
              <button type="button" aria-pressed={signingUp} onClick={() => changeMode('signup')} disabled={loading}>Create account</button>
            </div>
            <form onSubmit={handleSubmit} aria-busy={loading}>
              <div className="field">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} disabled={loading} />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} placeholder={signingUp ? 'At least 8 characters' : 'Enter your password'} value={password} onChange={event => setPassword(event.target.value)} required minLength={signingUp ? 8 : 1} maxLength={128} disabled={loading} />
              </div>
              <button className="submit" type="submit" disabled={loading}>
                {loading && <span className="spinner" aria-hidden="true" />}
                {loading ? 'Please wait…' : signingUp ? 'Create account' : 'Sign in'}
              </button>
            </form>
            {status && <p className={`status ${status.type}`} role={status.type === 'error' ? 'alert' : 'status'} aria-live="polite">{status.message}</p>}
            <p className="fine-print">By continuing, you agree to our guest terms and privacy policy.</p>
          </div>
        </section>
      </main>
    </>
  );
}
