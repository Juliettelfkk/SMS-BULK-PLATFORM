// components/auth/AuthForm.jsx
"use client";
import Image from "next/image";
import LanguageSelector from "../ui/LanguageSelector";
import { useTranslation } from "react-i18next";
import Link from "next/link";

export default function AuthForm({
  email,
  password,
  setEmail,
  setPassword,
  handleSubmit,
  loading,
  error
}: {
  email: string;
  password: string;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  error: string | null;
}
) {
  const { t } = useTranslation(); // Use the useTranslation hook to fetch translations

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-600 to-red-700">
      <LanguageSelector  />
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
        {t('loginPage.message')}          </h2>

          <div className="mt-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && <div className="text-red-500 text-center text-sm">{error}</div>}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold  font-medium text-gray-700 dark:text-white mb-2 cursor-pointer select-none">
                {t('loginPage.label')}
                </label>
                <div className="mt-2">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder={t('loginPage.email')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="block w-full rounded-lg border border-gray-200 bg-white py-2.5 px-4 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <div className="">
                <label htmlFor="Password" className="block text-sm font-semibold  font-medium text-gray-700 dark:text-white mb-2 cursor-pointer select-none">
                  {t('loginPage.passwordLabel')}
                  </label>
                
                </div>
                <div className="mt-2">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder={t('loginPage.password')}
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
                  {loading ? t('loginPage.loading') : t('loginPage.login')}
                  </button>
              </div>
              <div className="text-sm text-right">
                      <Link href="/ForgotPassword" className="font-semibold text-red-600 hover:text-red-500 cursor-pointer hover:underline focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-md transition-colors duration-200">
                      {t('loginPage.forgotPassword')}

                      </Link>
                  </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}