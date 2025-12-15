"use client";
import { createContext, useState, useEffect, useContext } from "react";

export const FormContext = createContext<FormContextType | null>(null);

const kudo = {
  message: "",
  file: "",
  recipients: [],
  sentiment: "",
  isKudoSent: false,
};

interface FormContextType {
  formData: typeof kudo;
  initialKudo: typeof kudo;
  setFormData: React.Dispatch<React.SetStateAction<typeof kudo>>;
}
export const FormProvider = ({ children }: { children: React.ReactNode }) => {
  const [formData, setFormData] = useState(() => {
    // Retrieve user data from localStorage on initial load
    const savedPost =
      typeof window !== "undefined" ? localStorage?.getItem("postData") : null;
    return savedPost ? JSON.parse(savedPost) : kudo;
  });

  // Update localStorage whenever user state changes

  // Load stored form data on mount
  useEffect(() => {
    if (formData) {
      localStorage.setItem("postData", JSON.stringify(formData));
    }
  }, [formData]);

  return (
    <FormContext.Provider value={{ formData, setFormData, initialKudo: kudo }}>
      {children}
    </FormContext.Provider>
  );
};

export const usePostContext = () => {
  const context = useContext(FormContext);
  return context;
};
