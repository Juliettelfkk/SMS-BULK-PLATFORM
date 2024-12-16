import "../../i18n";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";



const LanguageSelector = () => {
  const { t, i18n } = useTranslation();
  useEffect(() => {
    const browserLanguage = navigator.language || navigator.language;
    i18n.changeLanguage(browserLanguage);
    document.documentElement.dir = browserLanguage === "ar" ? "rtl" : "ltr";
  }, [i18n]);

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedLanguage = event.target.value; // Get the selected language
    i18n.changeLanguage(selectedLanguage);//Change the language in i18next
    document.documentElement.dir = selectedLanguage === "ar" ? "rtl" : "ltr"; //Set the text direction
  };
  return (

    <div className="fixed top-4 right-4 z-50">
      <div className="relative inline-block ">
        <select
          onChange={handleLanguageChange}
          defaultValue={navigator.language || "en"}  //checks the user's browser language if it's not available it will set it to 'en'
          className="appearance-none w-25 px-3 py-2 border-2 border-gray-300 rounded-md bg-white text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"      >
          <option value="en" className="flex items-center">
            English
          </option>
          <option value="fr" className="flex items-center">
            Français
          </option>
          <option value="ar" className="flex items-center">             العربية
          </option>
        </select>

        <div className="absolute right-1 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg className="w-2 h-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </div>
      </div>

    </div>
  )
}

export default LanguageSelector;