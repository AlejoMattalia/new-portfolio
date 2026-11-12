import { ArrowUpRight } from "lucide-react";
import { useCustomTranslation } from "@/hooks/use-custom-translation";

export const VentureCards = () => {
  const { t } = useCustomTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
      <article className="flex flex-col gap-5 rounded-3xl border border-border bg-white/60 dark:bg-zinc-900/40 p-6 md:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white border border-zinc-200">
            <img src="/brands/argoyard.svg" alt="" width="36" height="36" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted">{t("ventures.company_label")}</p>
            <h3 className="text-3xl font-bold text-foreground">Argoyard</h3>
          </div>
        </div>
        <p className="font-semibold text-foreground">{t("ventures.role")}</p>
        <p className="text-muted leading-relaxed">{t("ventures.company_description")}</p>
        <p className="text-muted text-sm leading-relaxed">{t("ventures.founder_description")}</p>
        <a href="https://argoyard.com/" target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 font-semibold text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
          {t("ventures.company_cta")} <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </article>

      <article className="flex flex-col gap-5 rounded-3xl border border-blue-500/25 bg-blue-50/60 dark:bg-blue-950/20 p-6 md:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white border border-blue-100">
            <img src="/brands/cuenti.svg" alt="" width="34" height="37" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted">{t("ventures.product_label")}</p>
            <h3 className="text-3xl font-bold text-foreground">Cuenti</h3>
          </div>
        </div>
        <p className="font-semibold text-foreground">{t("ventures.product_tagline")}</p>
        <p className="text-muted leading-relaxed">{t("ventures.product_description")}</p>
        <ol className="flex flex-wrap gap-2" aria-label={t("ventures.product_flow")}>
          {["quote", "contract", "invoice"].map((step, index) => (
            <li key={step} className="rounded-full border border-blue-500/20 px-3 py-1.5 text-xs font-medium text-foreground">
              {index + 1}. {t(`ventures.steps.${step}`)}
            </li>
          ))}
        </ol>
        <a href="https://wa.me/5493468411365" target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 font-semibold text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
          {t("ventures.product_cta")} <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </article>
    </div>
  );
};

export const Ventures = () => {
  const { t } = useCustomTranslation();

  return (
    <section id="argoyard" aria-labelledby="ventures-title" className="relative z-20 w-full max-w-[1200px] mx-auto px-6 md:px-12 scroll-mt-28">
      <div className="max-w-[720px] mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted mb-3">{t("ventures.eyebrow")}</p>
        <h2 id="ventures-title" className="text-3xl md:text-5xl font-bold text-foreground tracking-tight">{t("ventures.title")}</h2>
        <p className="text-muted mt-4 leading-relaxed">{t("ventures.subtitle")}</p>
      </div>
      <VentureCards />
    </section>
  );
};
