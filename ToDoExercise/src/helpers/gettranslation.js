import translations from '../translations.json'

export const getTranslation = (labelName) => {
  const userLocale = navigator.languages?.[0] ?? navigator.language;

  return translations[userLocale]?.[labelName] ?? translations['en-US'][labelName]
}