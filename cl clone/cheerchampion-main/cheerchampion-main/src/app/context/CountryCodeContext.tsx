"use client";
import { browserCountryCode } from "@/helpers/utils";
import { createContext, useContext, useEffect, useState } from "react";

type CountryCodeContextType = {
    countryCode: string;
    setCountryCode: (countryCode: string) => void;
};

const CountryCodeContext = createContext<CountryCodeContextType | undefined>(
  undefined
);

export const CountryCodeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [countryCode, setCountryCode] = useState(
    browserCountryCode.dialCode
  );

  useEffect(() => {
    const storedCountryCode = localStorage.getItem("countryCode");
    if (storedCountryCode) {
      setCountryCode(storedCountryCode);
    }
  }, []);

    useEffect(() => {
        localStorage.setItem("countryCode", countryCode);
    }, [countryCode]);
  

  return (
    <CountryCodeContext.Provider
      value={{ countryCode, setCountryCode }}
    >
      {children}
    </CountryCodeContext.Provider>
  );
};

export const useCountryCode = () => {
  const context = useContext(CountryCodeContext);
  if (!context)
    throw new Error("useCountryCode must be used within a CountryCodeProvider");
  return context;
};
