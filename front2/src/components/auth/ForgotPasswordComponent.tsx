export function ForgotPassword({ email, setEmail, message, error, loading, handleSubmit }:{
  email: string;
  setEmail: (email: string) => void;
  message: string;
  error: string;
  loading: boolean;
  handleSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center ">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm bg-gray-50 p-8 rounded-xl shadow-xl">
        <div>
          <h1 className="mt-8 text-center text-2xl font-bold tracking-tight text-gray-800">
            Forgot Password
          </h1>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit} method="POST">
          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {message && (
            <div className="text-green-600 text-center">{message}</div>
          )}
          {error && (
            <div className="text-red-600 text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      </div>
    </div>
  );
}
