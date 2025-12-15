"use client";
// const isProduction = process.env.NODE_ENV === "production";

// export const log = (...args) => {
//   if (!isProduction) {
//     console.log(...args);
//   }
// };

import { allCountries } from "country-telephone-data";

const preferredCountryByDialCode: Record<string, string> = {
  "1": "us",
  "44": "gb",
  "61": "au",
  "358": "fi",
  "7": "ru",
  "599": "cw",
};

const getBrowserLocaleCountry = () => {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale;
  const parts = locale.split("-");
  return parts[1]?.toLowerCase() || "us";
};

export const CountryCodes = allCountries.filter((country) => {
  const preferredIso2 = preferredCountryByDialCode[country.dialCode];
  return preferredIso2 ? country.iso2 === preferredIso2 : true;
});

export const browserCountryCode:any = CountryCodes.find(
  (c: any) => c.iso2.toLowerCase() === getBrowserLocaleCountry()
);

export const sanitizeMobileNumber = (value:string) => {
  return value.replace(/\D/g, ""); // Remove all non-digit characters
};