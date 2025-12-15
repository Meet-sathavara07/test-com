"use client";
import { useInstantDB } from "@/app/context/InstantProvider";
import { useUserContext } from "@/app/context/UserContext";
import { kudoQueries, updateUserProfile } from "../models/profileModel";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { sendOTP } from "../models/authModel";
import { useTranslation } from "react-i18next";
import { useCountryCode } from "../context/CountryCodeContext";

// Define the type for a Kudo
export interface Kudo {
  id: string;
  kudo?: string; // Optional to prevent missing property errors
  $users?: any[]; // Optional array
  kudo_receiver?: any[];
  createdAt?: string;
}

interface Values {
  name: string;
  bio: string;
  mobile: string;
  email: string;
  profileImage: any;
  countryCode: string;
}
const phoneRegex = /^\d{7,15}$/; // Allows a numeric phone number (without country code)
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email validation
export function useUpdateProfileViewModel() {
  const db = useInstantDB();
  const router = useRouter();
  const { user, setUser } = useUserContext();
  const userProfile: any = db.useQuery(kudoQueries.userProfile(user?.id || ""));
  const profile = userProfile.data?.user_profile[0];
  const [initProfile, setInitProfile] = useState({
    name: "",
    bio: "",
    mobile: "",
    countryCode: "1",
    email: "",
    profileImage: null,
  });
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();
  const [isMobileVerified, setMobileVerified] = useState(false);
  const [isEmailVerified, setEmailVerified] = useState(false);
  const [isOTPSending, setOTPSending] = useState(false);
  const fileInputRef = useRef<any>(null);
  const [isOpenOTPModal, setOpenOTPModal] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [OTPSentTo, setOtpSentTo] = useState({ identifier: "", code: "" });
  const [accountExist, setAccountExist] = useState({
    identifier: "",
    code: "",
    userID: "",
  });
  const [imagePreview, setImagePreview] = useState<any>(null);
  const handleUploadFile = () => {
    fileInputRef.current?.click(); // Trigger file input click
  };
  const [isOpenMergeAccountModal, setOpenMergeAccountModal] = useState(false);
  const [isMergeConfirm, setMergeConfirm] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const { countryCode, setCountryCode } = useCountryCode();

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name must be at most 50 characters")
      .required("Name is required"),

    bio: Yup.string()
      .min(8, "Bio must be at least 8 characters")
      .max(200, "Bio must be at most 200 characters"),

    mobile: Yup.string()
      .matches(phoneRegex, "Invalid phone number")
      .test("mobile-verified", "Mobile must be verified", function (value) {
        return !value || isMobileVerified;
      }),
    email: Yup.string()
      .email("Invalid email address")
      .test("email-verified", "Email must be verified", function (value) {
        return !value || isEmailVerified;
      }),
  });

  useEffect(() => {
    if (profile) {
      const isEmailVerify = profile.$users.email.includes("@cheerchampion.com");
      const code = profile.mobile1_country_code
        ? profile.mobile1_country_code
        : countryCode;
      setInitProfile({
        name: profile.name,
        bio: profile.bio ? profile.bio : "",
        mobile: profile.mobile1 ? profile.mobile1 : "",
        countryCode: code,
        email: isEmailVerify ? "" : profile.$users.email,
        profileImage: profile?.$files?.url || null,
      });
      setCountryCode(code);
      setMobileVerified(!!profile.mobile1);
      setEmailVerified(!isEmailVerify);
    }
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
      setOpenMergeAccountModal(false);
      setAccountExist({ identifier: "", code: "", userID: "" });
      if (fileInputRef.current?.value) {
        fileInputRef.current.value = null;
      }
    };
  }, [profile]);

  const formik = useFormik({
    initialValues: initProfile,
    enableReinitialize: true,
    validationSchema,
    onSubmit: (values: Values) => {
      handleSaveProfile(values);
    },
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImagePreview(URL.createObjectURL(file));
      formik.setFieldValue("profileImage", file);
    }
  };

  const onOTPVerify = (userAccountExist: any) => {
    if (OTPSentTo.code) {
      setMobileVerified(true);
      formik.setFieldError("mobile", "");
    } else {
      setEmailVerified(true);
      formik.setFieldError("email", "");
    }
    if (userAccountExist) {
      setAccountExist({ ...OTPSentTo, userID: userAccountExist.id });
    }
    setOtpSentTo({ identifier: "", code: "" });
  };

  const handleSaveProfile = async (values: Values) => {
    if (!user) return;
    if (accountExist.userID && !isMergeConfirm) {
      setOpenMergeAccountModal(true);
      return;
    }
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("bio", values.bio);
      formData.append("mobile1", values.mobile);
      formData.append("mobile1_country_code", values.countryCode);
      formData.append("email", values.email);
      formData.append("profileImage", imagePreview ? values.profileImage : null);
      formData.append("userID", user.id);
      formData.append("userExistID", accountExist.userID);
      const response = await updateUserProfile(formData);
      if (response.data?.success) {
        if (values.email) {
          setUser({ ...user, email: values.email });
        }
        toast.success(response.data.message);
        router.push(`/profile/${user.id}`);
      } else {
        toast.error("Failed to update profile.");
        setLoading(false);
      }
    } catch (error: any) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailHandler = (e: any) => {
    e.preventDefault();
    if (isOTPSending) return;
    if (!formik.values.email) {
      formik.setErrors({ email: "Email is required" });
      return;
    }
    if (!emailRegex.test(formik.values.email.trim())) {
      formik.setErrors({ email: "Invalid email address" });
      return;
    }
    sendOTPHandler("", formik.values.email.trim());
  };

  const sendOTPHandler = async (countryCode: string, value: string) => {
    try {
      setOTPSending(true);
      await sendOTP(value, countryCode, "verify");
      setOpenOTPModal(true);
      // setOtpType(type);
      setOtpSentTo({ identifier: value, code: countryCode });
      // toast.success(`OTP sent to ${value}`);
    } catch (error: any) {
      toast.error(error);
    } finally {
      setOTPSending(false);
    }
  };

  const verifyMobileHandler = (e: any) => {
    e.preventDefault();
    if (isOTPSending) return;
    if (!formik.values.mobile) {
      formik.setErrors({ mobile: "Mobile number is required" });
      return;
    }
    if (!phoneRegex.test(formik.values.mobile.trim())) {
      formik.setErrors({ mobile: "Invalid phone number" });
      return;
    }
    sendOTPHandler(formik.values.countryCode, formik.values.mobile.trim());
  };

  const cancelAccountMergeHandler = () => {
    if (accountExist.code) {
      setMobileVerified(false);
      formik.setFieldValue("mobile", "");
    } else {
      formik.setFieldValue("email", "");
      setEmailVerified(false);
    }
    setOpenMergeAccountModal(false);
    setAccountExist({ identifier: "", code: "", userID: "" });
  };
  const accountMergeHandler = () => {
    setMergeConfirm(true);
    formik.handleSubmit();
  };

  const onSelect = (code: string) => {
    formik.setFieldValue("countryCode", code);
    setCountryCode(code);
  };

  return {
    redirectToProfile: () => router.push(`/profile/${user?.id}`),
    formik,
    handleImageUpload,
    isMobileVerified,
    isEmailVerified,
    isDataLoading: userProfile.isLoading,
    handleUploadFile,
    fileInputRef,
    verifyMobileHandler,
    verifyEmailHandler,
    isOpenOTPModal,
    setOpenOTPModal,
    OTPSentTo,
    onOTPVerify,
    imagePreview,
    isLoading,
    backToFeedsHandler: () => router.push("/feeds"),
    isOpenMergeAccountModal,
    setOpenMergeAccountModal,
    accountExist: accountExist,
    cancelAccountMergeHandler,
    accountMergeHandler,
    isSidebarOpen,
    setSidebarOpen,
    t,
    profile,
    isOpen,
    setOpen,
    onSelect,
  };
}
