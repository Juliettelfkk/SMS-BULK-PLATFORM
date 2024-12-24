import Image from "next/image"; 
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function AuthForm({
  email,
  password,
  setEmail,
  setPassword,
  handleSubmit,
  loading,
  error,
}: {
  email: string;
  password: string;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  error: string | null;
}) {
  const t = useTranslations("loginPage");

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-600 to-red-700">
      <div className="flex min-h-screen flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm bg-gray-50 p-8 rounded-xl shadow-xl">
          <Image
            className="mx-auto"
            src="/images/Logo.png"
            alt="Company's logo"
            width={80}
            height={80}
          />
          <h2 className="mt-8 text-center text-2xl font-bold tracking-tight text-gray-800">
            {t("message")}
          </h2>

          <div className="mt-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="text-red-500 text-center text-sm">{error}</div>
              )}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 dark:text-white mb-2 cursor-pointer select-none"
                >
                  {t("label")}
                </label>
                <div className="mt-2">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder={t("email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="block w-full rounded-lg border border-gray-200 bg-white py-2.5 px-4 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 dark:text-white mb-2 cursor-pointer select-none"
                >
                  {t("passwordLabel")}
                </label>
                <div className="mt-2">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder={t("password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="block w-full rounded-lg border border-gray-200 bg-white py-2.5 px-4 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {loading ? t("loading") : t("login")}
                </button>
              </div>
              <div className="text-sm text-right">
                <Link
                  href="/ForgotPassword"
                  className="font-semibold text-red-600 hover:text-red-500 cursor-pointer hover:underline focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-md transition-colors duration-200"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
