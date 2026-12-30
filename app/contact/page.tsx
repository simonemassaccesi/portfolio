"use client";

import { useEffect, useRef, useState } from "react";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  contacts,
  CONTACT_HEADING,
  AVAILABLE_FOR_WORK_TITLE,
  AVAILABLE_FOR_WORK_TEXT,
} from "@/lib/data";

interface FormData {
  name: string;
  email: string;
  message: string;
}

const INITIAL_FORM_STATE: FormData = {
  name: "",
  email: "",
  message: "",
};

const TOAST_DURATION = 4000; // milliseconds

type FieldStatus =
  | { kind: "error"; text: string }
  | { kind: "valid"; text: string }
  | null;

export default function Contact() {
  const { isTransitioning } = useTransition();
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_STATE);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [attempted, setAttempted] = useState<boolean>(false);

  useGSAP(
    () => {
      if (isTransitioning) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(headerRef.current, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
        });

        const rows = gsap.utils.toArray<HTMLElement>("[data-contact-row]");
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: row,
                start: "top 90%",
                once: true,
              },
            },
          );
        });

        if (formRef.current) {
          gsap.fromTo(
            formRef.current,
            { y: 48, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: formRef.current,
                start: "top 92%",
                once: true,
              },
            },
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [isTransitioning] },
  );

  // Auto-hide success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), TOAST_DURATION);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Auto-hide error message
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), TOAST_DURATION);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // ----------------------------------------
  // Validation (logic unchanged)
  // ----------------------------------------

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isFieldValid = (field: keyof FormData, value: string): boolean => {
    if (field === "email") {
      return value.trim() !== "" && validateEmail(value);
    }
    return value.trim() !== "";
  };

  const isFormValid: boolean =
    isFieldValid("name", formData.name) &&
    isFieldValid("email", formData.email) &&
    isFieldValid("message", formData.message);

  const getFieldStatus = (
    field: keyof FormData,
    value: string,
  ): FieldStatus => {
    const trimmed = value.trim();
    if (trimmed !== "" && isFieldValid(field, value)) {
      return { kind: "valid", text: "Looks good" };
    }
    if (field === "email" && trimmed !== "" && !validateEmail(value)) {
      return { kind: "error", text: "Enter a valid email" };
    }
    if (trimmed === "" && attempted) {
      return { kind: "error", text: "Required" };
    }
    return null;
  };

  const getFieldClass = (field: keyof FormData, value: string): string => {
    const status = getFieldStatus(field, value);
    if (status?.kind === "valid") return "contact-field-valid";
    if (status?.kind === "error") return "contact-field-error";
    return "";
  };

  // ----------------------------------------
  // Event Handlers (logic unchanged)
  // ----------------------------------------

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setAttempted(true);

    // Frontend validation - block if invalid
    if (!isFormValid) {
      setError("All fields are required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      // Success: reset form
      setSuccess(true);
      setFormData(INITIAL_FORM_STATE);
      setAttempted(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------
  // Render
  // ----------------------------------------

  const renderField = (
    field: keyof FormData,
    label: string,
    placeholder: string,
    type: "text" | "email" | "textarea",
  ) => {
    const status = getFieldStatus(field, formData[field]);
    const statusId = `contact-${field}-status`;
    const sharedProps = {
      id: field,
      name: field,
      value: formData[field],
      onChange: handleChange,
      className: "contact-input",
      placeholder,
      "aria-invalid": status?.kind === "error" ? true : undefined,
      "aria-describedby": status ? statusId : undefined,
    };

    return (
      <div
        key={field}
        className={`flex flex-col gap-3 ${getFieldClass(field, formData[field])}`}
      >
        <label
          htmlFor={field}
          className="font-jetbrains text-sm uppercase tracking-[0.12em] text-light-primary"
        >
          {label}
        </label>
        {type === "textarea" ? (
          <textarea
            {...sharedProps}
            rows={5}
            className="contact-input resize-none"
          />
        ) : type === "email" ? (
          <input type="email" inputMode="email" {...sharedProps} />
        ) : (
          <input type="text" {...sharedProps} />
        )}
        <p
          id={statusId}
          className={`min-h-5 text-sm font-medium ${
            status?.kind === "valid"
              ? "contact-status-valid"
              : "contact-status-error"
          }`}
          aria-hidden={!status}
        >
          {status?.text ?? ""}
        </p>
      </div>
    );
  };

  return (
    <main ref={rootRef} className="overflow-x-clip">
      {/* Header */}
      <header
        ref={headerRef}
        className="px-[clamp(1rem,4vw,4rem)] pt-[clamp(9rem,18vw,10rem)] pb-[clamp(3rem,7vw,5rem)]"
      >
        <h1 className="page-title text-light-primary">{CONTACT_HEADING}</h1>
      </header>

      {/* Details + Form */}
      <section
        aria-label="Contact"
        className="grid gap-[clamp(3rem,7vw,5rem)] px-[clamp(1rem,4vw,4rem)] pb-[clamp(4rem,10vw,8rem)] lg:grid-cols-12"
      >
        {/* Contact details, hairline rows */}
        <div className="lg:col-span-5">
          <div className="border-b border-light">
            {contacts.map((contact) => {
              const Icon = contact.icon;
              const isEmail = contact.title === "Email";
              return (
                <div
                  key={contact.title}
                  data-contact-row
                  className={`grid gap-2 border-t border-light py-6 ${
                    isEmail
                      ? ""
                      : "sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-6"
                  }`}
                >
                  <span className="flex items-center gap-2 font-jetbrains text-sm uppercase tracking-[0.12em] text-light-secondary">
                    <Icon aria-hidden="true" size={16} />
                    {contact.title}
                  </span>
                  {contact.href ? (
                    <a
                      href={contact.href}
                      target={
                        contact.href.startsWith("mailto:")
                          ? undefined
                          : "_blank"
                      }
                      rel={
                        contact.href.startsWith("mailto:")
                          ? undefined
                          : "noopener noreferrer"
                      }
                      className={`[overflow-wrap:anywhere] font-semibold leading-snug text-light-primary underline-offset-4 transition-colors hover:text-[var(--accent)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                        isEmail
                          ? "text-[clamp(1.2rem,2vw,2rem)]"
                          : "text-lg md:text-xl"
                      }`}
                    >
                      {contact.value}
                    </a>
                  ) : (
                    <span className="text-lg text-light-primary md:text-xl">
                      {contact.value}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Available For Work */}
            <div
              data-contact-row
              className="grid gap-2 border-t border-light py-6 sm:grid-cols-[7.5rem_1fr] sm:items-start sm:gap-6"
            >
              <span className="flex items-center gap-2 font-jetbrains text-sm uppercase tracking-[0.12em] text-light-secondary">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16a34a] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#16a34a]" />
                </span>
                Status
              </span>
              <div>
                <p className="text-lg font-bold text-light-primary md:text-xl">
                  {AVAILABLE_FOR_WORK_TITLE}
                </p>
                <p className="mt-2 max-w-[40ch] text-base text-light-secondary">
                  {AVAILABLE_FOR_WORK_TEXT}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          aria-label="Contact form"
          noValidate
          className="lg:col-span-7"
        >
          <div className="flex flex-col gap-7">
            {renderField("name", "Name", "Your name", "text")}
            {renderField("email", "Email", "your@email.com", "email")}
            {renderField("message", "Message", "Your message...", "textarea")}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full bg-[#3455ff] py-4 px-6 rounded-md font-jetbrains text-sm uppercase tracking-[0.12em] text-white font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] disabled:cursor-wait disabled:opacity-50"
            >
              {isLoading ? "Sending..." : "Send Message"}
            </button>
          </div>
        </form>
      </section>

      {/* Toast Notifications */}
      {success && (
        <div role="status" className="toast toast-success animate-fade-in">
          Message sent successfully
        </div>
      )}

      {error && (
        <div role="alert" className="toast toast-error animate-fade-in">
          {error}
        </div>
      )}
    </main>
  );
}
