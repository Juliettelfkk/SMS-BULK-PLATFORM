export function calculateSmsParts(message: string, language: string): { parts: number; maxLength: number } {
  const iseUnicode = ["Arabic" , "Amazigh"].includes(language);

  //if it was unicode, set the limit to 70 characters for fr / eng 160 characters
  const singleLimit = iseUnicode ? 70 : 160;
  const multiLimit = iseUnicode ? 67 : 153;

  const length = message.length;

  if (length <= singleLimit) {
    return { parts: 1, maxLength: singleLimit };
  }

  const parts = Math.ceil(length / multiLimit);

  return { parts, maxLength: multiLimit };

}
