export  function ResetPasswordPage({password , setPassword, passwordConfirmation, setPasswordConfirmation, email, setEmail , message, error, handleSubmit}: {
  password: string;
  setPassword: (password: string) => void;
  passwordConfirmation: string;
  setPasswordConfirmation: (passwordConfirmation: string) => void;
  email: any;
  setEmail: (email: string) => void;
  message: string;
  error: string;
  handleSubmit: (e: React.FormEvent) => void;
}) {

  return (
    <div className="min-h-screen flex items-center justify-center ">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm bg-gray-50 p-8 rounded-xl shadow-xl">
      <h1 className="mt-8 text-center text-2xl font-bold tracking-tight text-gray-800">
      Reset Password</h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(email)}
            className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300"
            required

          />
          <input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            required
            className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300"
          />
          <button type="submit"
          className="flex w-full justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >Reset Password
          </button>
          {message && <div className="text-green-500">{message}</div>}
          {error && <div className="text-red-500">{error}</div>}
        </form>
      </div>
    </div>
  );
}
