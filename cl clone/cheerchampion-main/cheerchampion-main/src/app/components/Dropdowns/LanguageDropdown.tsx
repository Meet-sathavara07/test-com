"use client";
import React, { useEffect, useRef } from "react";
import { useState } from "react";
import dropdownIcon from "@/assets/icon/dropdown-black.svg";
import Image from "next/image";
import { flags, languages } from "@/helpers/constants";
import { useLanguage } from "@/app/context/LanguageContext";
import { initI18n } from "@/i18n";
initI18n();

interface Language {
  value: string;
  label: string;
}

export default function LanguageDropdown() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { selectedLanguage, setLanguage } = useLanguage();
  const dropdownRef = useRef<any>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current?.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectLanguage = (lang: Language) => {
    setLanguage(lang);
    setDropdownOpen(false);
  };


  return (
    <div className="relative mr-4" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="px-3 py-2 btn bg-[#FFFFFF] border-[1px] border-[#E6E6E6] rounded-[5px] flex items-center justify-between w-[116px]"
      >
        <div className="flex items-center">
          <Image
            src={flags[selectedLanguage.value]}
            alt="flag"
            className="w-[25px] h-[15] mr-1"
          />
          <span className="text-xs font-libre font-normal ">
            {selectedLanguage.label}
          </span>
        </div>

        <Image
            src={dropdownIcon}
            alt="flag"
            className={`w-[10px] h-[10px] ${dropdownOpen ? "rotate-180" : ""}`}
          />
      </button>

      {dropdownOpen && (
        <div className="absolute mt-2 w-full rounded-md border-[1px] border-[#E6E6E6] z-10">
          {languages
            .filter((lang) => lang.value !== selectedLanguage.value)
            .map((lang) => (
              <button
                key={lang.value}
                onClick={() => selectLanguage(lang)}
                className="flex btn w-full px-4 py-2"
              >
                <Image
                  src={flags[lang.value]}
                  alt="flag"
                  className="w-[25px] h-[15] mr-2"
                />
                <span className="text-xs font-libre font-normal ">
                  {lang.label}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
