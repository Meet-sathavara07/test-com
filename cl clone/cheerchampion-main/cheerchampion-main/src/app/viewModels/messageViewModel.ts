"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePostContext } from "@/app/context/KudoPostContext";
import * as Yup from "yup";
import { useFormik } from "formik";
import { generateMessageFromAI } from "../models/kudoPostModel";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/LanguageContext";

const sentimentPrompt = (
  message: string
) => `For the below message, suggest only one title on the lines of
1. You are the best
2. Thank you
3. You rock
4. You are brilliant
5. You are kind
6. You are sunshine

## Message
${message}`;
const randomNumber = Math.floor(Math.random() * 3) + 1;
export default function useKudoMessageViewModel() {
  const { selectedLanguage } = useLanguage();
  const messagePrompt = `Write a heartfelt appreciation message in ${selectedLanguage.label} language with a maximum of 80 words.`;
  const { formData, setFormData, initialKudo }: any = usePostContext();
  const [textGenerateByAI, setTextGenerateByAI] = useState("");
  const [isLoading, setLoading] = useState(false);
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const { t } = useTranslation();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { message: formData.message },
    validationSchema: Yup.object({
      message: Yup.string()
        .min(3, "Too short!")
        .max(1000, "Too long!")
        .required("Message is required"),
    }),
    onSubmit: async (values) => {
      try {
        let sentimentGenerateByAI = "Thank You";
        if (process.env.NODE_ENV === "production") {
          setLoading(true);
          sentimentGenerateByAI = await generateMessageFromAI(
            sentimentPrompt(values.message)
          );
        }
        setFormData({
          ...formData,
          message: values.message,
          sentiment: sentimentGenerateByAI,
        });
        router.push("/kudo/library");
      } catch (error: any) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    },
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (formData.isKudoSent) {
      setFormData(initialKudo);
    }
  }, [formData]);

  const generateAIMessageHandler = async (e: any) => {
    e.preventDefault();
    if (isLoading) return;
    try {
      setLoading(true);
      const message = await generateMessageFromAI(
        `${messagePrompt} \n ${formik.values.message}`
      );
      setTextGenerateByAI(message);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUseAIText = (e: any) => {
    e.preventDefault();
    formik.setFieldValue("message", textGenerateByAI);
    setTextGenerateByAI("");
  };

  return {
    formik,
    textGenerateByAI,
    generateAIMessageHandler,
    handleUseAIText,
    isLoading,
    randomNumber: randomNumber,
    isClient,
    t,
  };
}
