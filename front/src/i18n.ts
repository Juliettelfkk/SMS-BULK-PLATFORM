import i18next from "i18next";
import { initReactI18next } from "react-i18next";

i18next.use(initReactI18next).init({
  // debug: true,  // Set to true during development to log missing translations to the console
  fallbackLng: "en", // Default language if browser language is unavailable
  lng: (navigator.languages && navigator.languages[0]) || navigator.language, // Use the first language in the list or fallback to navigator.language

  resources: {
    en: {
      translation: {
        loginPage: {
          message: "Welcome to BULK SMS Platform",
          label: "Email",
          passwordLabel: "Password",
          email: "Enter your email",
          password: "Enter your password",
          login: "Sign In",
          loading: "Signing in...",
          forgotPassword: "Forgot password?",
        },
        dashboard: {
          title: "Dashboard",
          welcome: "Welcome back, {name}!",
          users: "Users",
          roles: "Roles",
          settings: "Settings",
        },
        role: {
          title: "Roles Management",
          addRole: "Add Role",
          editRole: "Edit Role",
          deleteRole: "Delete Role",
          permissions: "Permissions",
        },
        user: {
          title: "User Management",
          addUser: "Add User",
          editUser: "Edit User",
          deleteUser: "Delete User",
          username: "Username",
          email: "Email",
          password: "Password",
        },
      },
    },
    fr: {
      translation: {
        loginPage: {
          message: "Bienvenue sur la plateforme BULK SMS",
          label: "Adresse email",
          passwordLabel: "Mot de passe",
          email: "Entrez votre email",
          password: "Entrez votre mot de passe",
          login: "Se connecter",
          loading: "Chargement...",
          forgotPassword: "Mot de passe oublié?",
        },
        dashboard: {
          title: "Tableau de bord",
          welcome: "Bienvenue, {name}!",
          users: "Utilisateurs",
          roles: "Rôles",
          settings: "Paramètres",
        },
        role: {
          title: "Gestion des rôles",
          addRole: "Ajouter un rôle",
          editRole: "Modifier le rôle",
          deleteRole: "Supprimer le rôle",
          permissions: "Permissions",
        },
        user: {
          title: "Gestion des utilisateurs",
          addUser: "Ajouter un utilisateur",
          editUser: "Modifier un utilisateur",
          deleteUser: "Supprimer un utilisateur",
          username: "Nom d'utilisateur",
          email: "Email",
          password: "Mot de passe",
        },
      },
    },
    ar: {
      translation: {
        loginPage: {
          message: "مرحبًا بك في منصة BULK SMS",
          label: "عنوان البريد الإلكتروني",
          email: "أدخل بريدك الإلكتروني",
          passwordLabel: "كلمة المرور",
          password: "أدخل كلمة المرور",
          login: "تسجيل الدخول",
          loading: "جاري التحميل...",
          forgotPassword: "هل نسيت كلمة المرور؟",
        },
        dashboard: {
          title: "لوحة القيادة",
          welcome: "مرحبًا بك مرة أخرى، {name}!",
          users: "المستخدمين",
          roles: "الأدوار",
          settings: "الإعدادات",
        },
        role: {
          title: "إدارة الأدوار",
          addRole: "إضافة دور",
          editRole: "تعديل الدور",
          deleteRole: "حذف الدور",
          permissions: "الأذونات",
        },
        user: {
          title: "إدارة المستخدمين",
          addUser: "إضافة مستخدم",
          editUser: "تعديل مستخدم",
          deleteUser: "حذف مستخدم",
          username: "اسم المستخدم",
          email: "البريد الإلكتروني",
          password: "كلمة المرور",
        },
      },
    },
  },

  // Detect language from browser settings (or fallback to 'en' if unsupported)
  interpolation: {
    escapeValue: false, // Don't escape the translation values (useful for HTML)
  },
});
