import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export default getRequestConfig(async () => {
  // Retrieve the 'language' cookie or default to 'en'
  const locale = (await cookies()).get('language')?.value || 'en';
  
  // Dynamically import the messages file based on the locale
  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages
  };
});
