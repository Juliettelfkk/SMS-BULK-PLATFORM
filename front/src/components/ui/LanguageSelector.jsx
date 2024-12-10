import "../../i18n";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
const LanguageSelector = () => {
  const { t , i18n } = useTranslation();
  useEffect(() => {
    const browserLanguage = navigator.language || navigator.userLanguage;
    i18n.changeLanguage(browserLanguage);
    document.documentElement.dir = browserLanguage === "ar" ? "rtl" : "ltr";
  }, [i18n]);

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value; // Get the selected language
    i18n.changeLanguage(selectedLanguage);//Change the language in i18next
    document.documentElement.dir = selectedLanguage === "ar" ? "rtl" : "ltr"; //Set the text direction
  };
  return (
    <div className="text-right top-4 right-4">
      <select 
      onChange={handleLanguageChange}
      defaultValue={navigator.language || "en"}  //checks the user's browser language if it's not available it will set it to 'en'
      className=" p-2 border-2 border-gray-300 rounded-md bg-white text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 " >
        <option value="en" >English</option>
        <option value="fr">French</option>
        <option value="ar">arabic</option>
      </select>
    </div>
  )
}

export default LanguageSelector;