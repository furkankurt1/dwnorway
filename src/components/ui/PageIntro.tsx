import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  id?: string;
};

export default function PageIntro({ eyebrow, title, description, children, tone = "light", className = "", id }: Props) {
  return (
    <section id={id} className={`page-intro ${tone === "dark" ? "page-intro-dark" : ""} ${className}`}>
      <div className="site-container">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="max-w-4xl text-4xl leading-[1.12] tracking-tight md:text-5xl lg:text-[3.5rem]">{title}</h1>
        {description && <p className="speakable-intro intro-description mt-5 max-w-3xl text-lg leading-relaxed">{description}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
