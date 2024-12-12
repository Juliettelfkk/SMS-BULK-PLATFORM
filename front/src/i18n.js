import i18n from "i18next";
import { initReactI18next } from "react-i18next";

i18n.use(initReactI18next).init({
  debug: false,
  //set it to true to get a console.log() for missing translations
  fallbackLng: "en", // default language (  //checks the user's browser language if it's not available it will set it to 'en')
  lng: navigator.language || navigator.userLanguage, // Detect browser language

  resources: {
    en: {
      translation: {
        loginPage: {
          message: "Welcome to BULK SMS Platform",
          label : "Email ",
          passwordLabel : "Password",
          email: "Enter your email",
          password: "Enter your password",
          login: "Sign In",
          loading: "Signing in...",
          forgotPassword: "Forgot password?",

        }
      },
    },
    fr: {
      translation: {
        loginPage: {
          message: "Bienvenue sur la plateforme BULK SMS",
          label : "Adresse email",
          passwordLabel : "Mot de passe",
          email: "Entrez votre email",
          password: "Entrez votre mot de passe",
          login: "Se connecter",
          loading: "Chargement...",
          forgotPassword: "Mot de passe oublié?",
        }
      },
    },
    ar: {
      translation: {
        loginPage: {
          message: "مرحبًا بك في منصة BULK SMS",
          label : "عنوان البريد الإلكتروني",
          email: "أدخل بريدك الإلكتروني",
          passwordLabel : "كلمة المرور",
          password: "أدخل كلمة المرور",
          login: "تسجيل الدخول",
          loading: "جاري التحميل...",
          forgotPassword: "هل نسيت كلمة المرور؟",
        }
      },
    },
  },
});
