"use client";
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import {
  sendKudo,
  Recipient,
  getValidationSchema,
} from "@/app/models/kudoPostModel";
import { usePostContext } from "@/app/context/KudoPostContext";
import { useUserContext } from "@/app/context/UserContext";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useCountryCode } from "../context/CountryCodeContext";
import { getGoogleContacts } from "../models/authModel";
import { sanitizeMobileNumber } from "@/helpers/utils";
import parsePhoneNumberFromString from "libphonenumber-js";
// const phoneRegex = /^\d{10,15}$/; // Allows a numeric phone number (without country code)
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email validation
export function useRecipientViewModel() {
  const { formData, setFormData, initialKudo }: any = usePostContext();
  const { user } = useUserContext();
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);
  const [isOpenPostSuccess, setOpenPostSuccess] = useState(false);
  const [isOpenNotLoggedIn, setOpenNotLoggedIn] = useState(false);
  const [isConfirmKudoSend, setConfirmKudoSend] = useState(false);
  const [recipients, setRecipients] = useState<Recipient[]>(
    formData.recipients || []
  );
  const { t } = useTranslation();
  const [hasMounted, setHasMounted] = useState(false);
  const [googleContacts, setGoogleContacts] = useState<any[]>([]);
  const [emailSuggestions, setEmailSuggestions] = useState<any[]>([]);
  const [phoneSuggestions, setPhoneSuggestions] = useState<any[]>([]);
  const { countryCode, setCountryCode } = useCountryCode();


  const onChangeEmail = (e: any) => {
    const value = e.target.value;
    formik.setFieldValue("email", value);
    if(googleContacts.length){
      const matched = googleContacts.filter(
        (contact) =>
          ((contact.emailAddress?.toLowerCase().includes(value.toLowerCase()) ||
        contact.name.toLowerCase().includes(value.toLowerCase())) && contact.emailAddress)
      );
      setEmailSuggestions(matched.slice(0, 5)); // limit to top 5
    }
  };

  const onSelectEmail = (suggest: any) => {
    formik.setFieldValue("email", suggest.emailAddress);
    setEmailSuggestions([]);
  };

  const onChangePhone = (e: any) => {
    const cleanedPhoneNumber = sanitizeMobileNumber(e.target.value);
    formik.setFieldValue("mobile", cleanedPhoneNumber);
     if(googleContacts.length){
       const matched = googleContacts.filter((contact) =>
         contact.phoneNumberWithCode?.includes(cleanedPhoneNumber)
       );
       setPhoneSuggestions(matched.slice(0, 5)); // limit to top 5
     }
  };

  const onSelectPhone = (suggest: any) => {
    setCountryCode(suggest.countryCode);
    formik.setFieldValue("mobile", suggest.phoneNumber);
    setPhoneSuggestions([]);
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { email: "", mobile: "" },
    validationSchema: getValidationSchema(recipients,countryCode),
    onSubmit: async (values) => {
      if (values.email) {
        const isEmailExist = recipients.find(
          (recipient) => recipient.email === values.email.trim()
        );

        if (isEmailExist) {
          formik.setErrors({ email: "Email address already added" });
          return;
        }
      }
      if (values.mobile) {
        const isMobileExist = recipients.find(
          (recipient) => recipient.mobile === values.mobile.trim()
        );
        
        if (isMobileExist) {
          formik.setErrors({ mobile: "Phone number already added" });
          return;
        }
      }
      const addRecipients = [];
      if (values.email) {
        const newRecipient = {
          email: values.email.trim(),
          mobile: "",
          countryCode: "",
        };
        addRecipients.push(newRecipient)
      }
      if (values.mobile) {
        const newRecipient = {
          email: "",
          mobile: values.mobile.trim(),
          countryCode: countryCode,
        };
        addRecipients.push(newRecipient)
      }
      const postData = { ...formData, recipients: [...recipients, ...addRecipients] };
      if (user) {
        handleSendKudo(postData);
      } else {
        setFormData(postData);
        setOpenNotLoggedIn(true);
      }
    },
  });

  const handleSendKudo = async (postData: any, isSendAnyway: boolean = false) => {
    setLoading(true);
    try {
       const kudoFormData = new FormData();
      kudoFormData.append("message", postData.message);
      kudoFormData.append("file_url", postData.file_url);
      kudoFormData.append("fileType", postData.fileType);
      kudoFormData.append("file", postData.file);
    //  kudoFormData.append("isSendAnyway", isSendAnyway);

      await sendKudo(kudoFormData,isSendAnyway);
      setFormData({ ...formData, isKudoSent: true });
      formik.resetForm();
      setRecipients([]);
      setOpenPostSuccess(true);
      setConfirmKudoSend(false);
    } catch (error: any) {
      if (error.message === "You’ve already sent this kudo recently. Please wait a moment.") {
        setFormData(postData);
        setConfirmKudoSend(true);
        return;
      }
      toast.error(error?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getGoogleContactsHandler = async () => {
    if (!user || !user.googleAccessToken) return;
    const contacts = await getGoogleContacts(user.googleAccessToken);
    setGoogleContacts(contacts?.length ? contacts : []);
  };

  useEffect(() => {
    const { message, recipients, file } = formData || {};
    if (user && recipients?.length && message && file) {
      handleSendKudo(formData);
    }

    if (user) {
      getGoogleContactsHandler();
    }

    return () => {
      setOpenPostSuccess(false);
      setOpenNotLoggedIn(false);
      if (formData.isKudoSent) {
        setFormData(initialKudo);
      }
    };
  }, [user]);

  const handleAddEmail = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const { email } = formik.values;
    if (event.key === "Enter" && email.trim()) {
      event.preventDefault();
      if (!emailRegex.test(email.trim())) {
        formik.setErrors({ email: "Invalid email address" });
        return;
      }

      const isEmailExist = recipients.find(
        (recipient) => recipient.email === email.trim()
      );

      if (isEmailExist) {
        formik.setErrors({ email: "Email address already added!" });
        return;
      }
      const newRecipient = {
        email: email.trim(),
        mobile: "",
        countryCode: "",
      };
      setRecipients([...recipients, newRecipient]);
      formik.setFieldValue("email", "");
    }
  };

  const handleAddPhone = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const { mobile } = formik.values;
    if (event.key === "Enter" && mobile.trim()) {
      event.preventDefault();
       const phoneNumber = parsePhoneNumberFromString(`+${countryCode}${mobile.trim()}`);
      if (!phoneNumber?.isValid()) {
        formik.setErrors({ mobile: "Invalid phone number with country code" });
        return;
      }
      const isMobileExist = recipients.find(
        (recipient) =>
          recipient.mobile === mobile.trim() &&
          recipient.countryCode === countryCode
      );

      if (isMobileExist) {
        formik.setErrors({ mobile: "Phone number already added" });
        return;
      }
      const newRecipient = {
        email: "",
        mobile: mobile.trim(),
        countryCode: countryCode,
      };
      setRecipients([...recipients, newRecipient]);
      formik.setFieldValue("mobile", "");
    }
  };

  const handleRemoveRecipient = (index: number) => {
    const newRecipients = recipients.filter((_, i) => i !== index);
    setRecipients(newRecipients);
    formik.setFieldValue("recipients", newRecipients);
  };

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return {
    formik,
    isLoading,
    isOpenPostSuccess,
    setOpenPostSuccess,
    recipients,
    handleAddEmail,
    handleAddPhone,
    handleRemoveRecipient,
    formData,
    goBackHandler: () => router.push("/kudo/library"),
    isOpenNotLoggedIn,
    setOpenNotLoggedIn,
    t,
    hasMounted,
    googleContacts,
    emailSuggestions,
    onSelectEmail,
    onChangeEmail,
    onChangePhone,
    onSelectPhone,
    phoneSuggestions,
    isConfirmKudoSend,
     setConfirmKudoSend,
     onConfirm: () => handleSendKudo(formData, true)
  };
}
