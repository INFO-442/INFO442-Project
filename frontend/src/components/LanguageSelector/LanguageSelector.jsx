import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext.jsx";
import { LANGUAGES } from "@/i18n/translations";
import styles from "./LanguageSelector.module.css";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext.jsx";

function LanguageSelector() {
  const { t, language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const selectorRef = useRef(null);
  const toggleRef = useRef(null);
  const { session } = useAuth();

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (!selectorRef.current.contains(event.target)) setOpen(false);
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const current = LANGUAGES.find((lang) => lang.code === language);

  async function chooseLanguage(code) {
    setLanguage(code);
    setOpen(false);
    toggleRef.current?.focus();
    if (session) {
        await supabase
        .from("restaurants")
        .update({ interface_language: code })
        .eq("owner_id", session.user.id);
        }
    }

  return (
    <div className={styles.selector} ref={selectorRef}>
      <button
        type="button"
        ref={toggleRef}
        className={styles.toggle}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {t("nav.language")}: {current.label} ▾
      </button>

      {open && (
        <ul className={styles.menu}>
          {LANGUAGES.map((lang) => (
            <li key={lang.code}>
              <button
                type="button"
                lang={lang.code}
                className={lang.code === language ? styles.selected : ""}
                onClick={() => chooseLanguage(lang.code)}
              >
                <span className={styles.check}>{lang.code === language ? "✓" : ""}</span>
                {lang.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LanguageSelector;