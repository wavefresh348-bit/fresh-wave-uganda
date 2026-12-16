"use client";
import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError(res.error === "CredentialsSignin" ? "Invalid email or password" : res.error);
        setLoading(false);
        return;
      }

      // Fetch the fresh session to get the user's role
      const session = await getSession();
      const role = (session?.user as { role?: string })?.role;

      // Redirect based on role
      if (role === "ADMIN" || role === "SUPPORT") {
        router.push("/dashboard/admin");
      } else if (role === "FARMER") {
        router.push("/dashboard/farmer");
      } else if (role === "TRADER") {
        router.push("/dashboard/trader");
      } else if (role === "AGENT") {
        router.push("/dashboard/agent");
      } else {
        router.push("/dashboard");
      }
      
      router.refresh();
    } catch {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-green-800 mb-6">
          Login to Fresh Wave
        </h2>
        
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input 
              type="email" 
              required 
              className="mt-1 w-full p-2 border rounded text-gray-900"
              value={email}
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input 
              type="password" 
              required 
              className="mt-1 w-full p-2 border rounded text-gray-900"
              value={password}
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-700 text-white p-2 rounded hover:bg-green-800 transition disabled:bg-green-400"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        
        <p className="text-center text-sm text-gray-600 mt-4">
           Don&apos;t have an account? <Link href="/register" className="text-green-700 font-semibold">Register here</Link>
        </p>
      </div>
    </div>
  );
}