'use client'


import { Link } from "@/shared/i18n";
import { useTranslations } from "@/features/marketing/model/translations";
import { useState } from "react";
import { ROUTES } from "@/shared/routes";
import { SectionHeader } from "@/shared/ui/section-header";

export default function Pricing() {
  const t = useTranslations("Marketing");
  const [isYearly, setIsYearly] = useState(false);

  const planConfigs = [
    {
      key: "starter",
      name: t("Pricing.starter"),
      price: isYearly ? t("Pricing.starterYearlyPrice") : t("Pricing.starterMonthlyPrice"),
      tasks: t("Pricing.starterTasks"),
      brands: t("Pricing.starterBrands"),
      capabilities: t("Pricing.starterCapabilities"),
      availability: t("Pricing.starterAvailability"),
      featured: false,
    },
    {
      key: "growth",
      name: t("Pricing.growth"),
      price: isYearly ? t("Pricing.growthYearlyPrice") : t("Pricing.growthMonthlyPrice"),
      tasks: t("Pricing.growthTasks"),
      brands: t("Pricing.growthBrands"),
      capabilities: t("Pricing.growthCapabilities"),
      availability: t("Pricing.growthAvailability"),
      featured: true,
    },
    {
      key: "director",
      name: t("Pricing.director"),
      price: isYearly ? t("Pricing.directorYearlyPrice") : t("Pricing.directorMonthlyPrice"),
      tasks: t("Pricing.directorTasks"),
      brands: t("Pricing.directorBrands"),
      capabilities: t("Pricing.directorCapabilities"),
      availability: t("Pricing.directorAvailability"),
      featured: false,
    },
  ] as const;

  const rows = [
    { label: t("Pricing.price"), getValue: (p: (typeof planConfigs)[number]) => `${p.price} ${t("Pricing.egpCurrency")} ${t("Pricing.perMonth")}` },
    { label: t("Pricing.usageLimits"), getValue: (p: (typeof planConfigs)[number]) => p.tasks },
    { label: t("Pricing.workspacesChannels"), getValue: (p: (typeof planConfigs)[number]) => p.brands },
    { label: t("Pricing.includedCapabilities"), getValue: (p: (typeof planConfigs)[number]) => p.capabilities },
    { label: t("Pricing.availability"), getValue: (p: (typeof planConfigs)[number]) => p.availability },
  ] as const;

  return (
    <section id="pricing" className="relative w-full overflow-hidden bg-transparent px-4 pb-0 pt-24 text-white sm:px-6 sm:pt-28 lg:px-8">
      <div className="mx-auto max-w-[1506.5px]">
        <SectionHeader
          theme="cosmic"
          className="mb-8 max-w-4xl sm:mb-10"
          title={
            <>
              {t("Pricing.clearExpectations")}
              <br />
              {t("Pricing.pricingToCome")}
            </>
          }
          description={t("Pricing.busmoraIsInDevelopmentPlanNamesAreIllustrativePrices")}
        >
          <div className="mx-auto mt-8 flex w-fit max-w-full flex-wrap justify-center items-center gap-2 rounded-xl bg-purple-accent/40 px-5 py-3 text-sm sm:mt-9 sm:gap-4 sm:px-7 sm:py-3.5">
            <button type="button" onClick={() => setIsYearly(false)} className={`min-h-11 transition ${!isYearly ? "text-white" : "text-white/55"}`}>{t("Pricing.monthlyPlan")}</button>
            <button
              type="button"
              role="switch"
              aria-checked={isYearly}
              aria-label={t("Pricing.toggleYearlyPricing")}
              onClick={() => setIsYearly((value) => !value)}
              className={`relative h-11 w-14 shrink-0 rounded-full border border-white/10 transition ${isYearly ? "bg-primary" : "bg-cosmic-active"}`}
            >
              <span className={`absolute top-2.5 h-6 w-6 rounded-full bg-white shadow transition-all ${isYearly ? "left-7" : "left-1"}`} />
            </button>
            <button type="button" onClick={() => setIsYearly(true)} className={`min-h-11 transition ${isYearly ? "text-white" : "text-white/55"}`}>{t("Pricing.yearlyPlan")}</button>
          </div>
        </SectionHeader>

        <div className="overflow-hidden rounded-[28px] border border-white/[.06] bg-cosmic-card p-4 shadow-2xl sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            <div className="flex min-h-44 flex-col justify-between gap-4 rounded-2xl bg-cosmic-raised px-5 py-6 sm:px-6">
              <div>
                <span className="inline-flex rounded-full border border-purple-focus/40 bg-primary/20 px-3 py-1 text-xs font-semibold text-purple-focus">
                  {t("Pricing.inviteBadge")}
                </span>
                <div className="mt-3 text-xl font-semibold text-white">{t("Pricing.inviteOnlyTitle")}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{t("Pricing.noPricesOrDiscountsHaveBeenAnnounced")}</p>
              </div>
              <Link
                href={ROUTES.APP.SIGNUP}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <span>{t("Pricing.redeemPromoCode")}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            {planConfigs.map((plan) => (
              <div key={plan.key} className={`relative flex min-h-44 flex-col items-center justify-center rounded-2xl px-6 py-5 text-center ${plan.featured ? "mt-7 bg-gradient-to-br from-primary to-purple-accent shadow-[0_20px_50px_rgba(100,55,252,.28)] xl:mt-0" : "bg-cosmic-card border border-white/[.06]"}`}>
                {plan.featured && <span className="absolute -top-7 left-1/2 w-[82%] -translate-x-1/2 rounded-t-xl bg-white py-1.5 text-sm font-bold text-cosmic-canvas">{t("Pricing.pROPOSEDPLAN")}</span>}
                <div className="text-lg font-semibold uppercase tracking-wide">{plan.name}</div>
                <div className="mt-1 text-sm text-white/60">{isYearly ? t("Pricing.annual") : t("Pricing.monthly")}</div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-5xl font-semibold leading-none">{plan.price}</span>
                  <span className="text-base font-medium text-white/80">{t("Pricing.egpCurrency")}</span>
                  <span className="text-sm text-white/60">{t("Pricing.perMonth")}</span>
                </div>
                <div className="mt-2 text-sm font-medium text-white/85">{plan.tasks}</div>
              </div>
            ))}
          </div>

          <div role="region" aria-label={t("Pricing.plans")} tabIndex={0} className="mt-5 overflow-x-auto overscroll-x-contain rounded-xl focus-visible:outline-2 focus-visible:outline-purple-focus">
            <table id="pricing-comparison" aria-label={t("Pricing.plans")} className="w-full min-w-[760px] border-collapse text-[15.9px] leading-[20.67px]">
              <thead className="sr-only">
                <tr><th scope="col">{t("Pricing.plans")}</th>{planConfigs.map((plan) => <th key={plan.key} scope="col">{plan.name}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={row.label} className={rowIndex % 2 ? "bg-cosmic-raised" : "bg-cosmic-card"}>
                    <th scope="row" className="w-1/4 px-8 py-4 text-start font-medium">
                      <span>{row.label}</span>
                    </th>
                    {planConfigs.map((plan) => (
                      <td key={plan.key} className="w-1/4 px-6 py-3 text-center text-white/85"><span>{row.getValue(plan)}</span></td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-cosmic-raised">
                  <td />
                  {planConfigs.map((plan) => (
                    <td key={plan.key} className="px-6 py-5 text-center">
                      <Link href={ROUTES.MARKETING.DEMO} className={`inline-flex rounded-full px-8 py-3 font-semibold transition hover:-translate-y-0.5 ${plan.featured ? "bg-primary shadow-[0_10px_30px_rgba(100,55,252,.3)]" : "bg-purple-accent"}`}>
                        {t("Pricing.exploreTheProduct")}
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-center text-sm text-white/70">{t("Pricing.topUpNote")}</p>
        </div>
      </div>
    </section>
  );
}
