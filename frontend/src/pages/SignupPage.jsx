import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordField from '../components/PasswordField';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      const apiError = err?.response?.data;
      if (Array.isArray(apiError?.errors) && apiError.errors.length > 0) {
        setError(apiError.errors.map((item) => item.msg).join(' '));
      } else {
        setError(apiError?.message || 'Signup failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid-noise min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="panel w-full max-w-md p-6 space-y-4">
        <h1 className="text-2xl font-semibold text-[#E8F1F2]">Create Valnexis Account</h1>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <input
          className="w-full rounded-xl border border-[#7A9E7E]/30 bg-[#001A23]/55 px-4 py-3 text-[#E8F1F2] outline-none focus:border-[#B3EFB2]"
          type="text"
          placeholder="Full name"
          required
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
        />
        <input
          className="w-full rounded-xl border border-[#7A9E7E]/30 bg-[#001A23]/55 px-4 py-3 text-[#E8F1F2] outline-none focus:border-[#B3EFB2]"
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
        />
        <PasswordField
          placeholder="Password"
          autoComplete="new-password"
          name="password"
          minLength={12}
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          helperText="Password must be 12+ chars with uppercase, lowercase, number, and symbol."
        />
        <button disabled={loading} className="w-full rounded-xl bg-[#B3EFB2] py-3 font-semibold text-[#001A23] shadow-lg shadow-[#B3EFB2]/10">
          {loading ? 'Creating...' : 'Create Account'}
        </button>
        <p className="text-sm text-[#E8F1F2]/70">
          Already have account? <Link className="text-[#B3EFB2]" to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
