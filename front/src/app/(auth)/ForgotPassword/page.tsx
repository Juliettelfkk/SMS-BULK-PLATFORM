import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-md">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Forgot Password
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
           Forgot your password? No problem. Just let us know your email address and we will email you a password reset link that will allow you to choose a new one.
          </p>
        </div>
        <form action="#"  className="mt-8 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input type="email" id="email" placeholder="Enter your email" 
           required
          //  value={''}
          //  onChange={() => {}}
          className="
           mt-1 
                block 
                w-full 
                px-3 
                py-3
                mb-3
                border 
                border-gray-500
                rounded-md 
                shadow-sm 
                focus:outline-none 
                focus:ring-blue-500 
                focus:border-blue-500
          "
          />
                         <button
              type="submit"
              // disabled={isLoading}
              className="
                w-full 
                flex 
                justify-center 
                py-2 
                px-4 
                border 
                border-transparent 
                rounded-md 
                shadow-sm 
                text-sm 
                font-medium 
                text-white 
                bg-blue-600 
                hover:bg-blue-700 
                focus:outline-none 
                focus:ring-2 
                focus:ring-offset-2 
                focus:ring-blue-500
                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            >
              {/* {isLoading 
                ? t('common.sending') 
                : t('auth.resetPassword')
              } */}
              Reset Password
            </button>

          </div>
        </form>
        <div className="text-center">
          <Link href="/login" className="  text-sm 
              text-blue-600 
              hover:text-blue-800 
              hover:underline">
            Back to Login
          </Link>

        </div>
        </div>

      </div>
      );
}