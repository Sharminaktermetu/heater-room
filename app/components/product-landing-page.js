"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Clock3,
  Flame,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
} from "lucide-react";
import { PRODUCTS } from "../product-data";

export default function ProductLandingPage({ productId = PRODUCTS[0].id }) {
  const PRODUCT = PRODUCTS.find((product) => product.id === productId);
  if (!PRODUCT) {
    throw new Error(`Product "${productId}" was not found in product data.`);
  }

  const router = useRouter();
  const [openFaq, setOpenFaq] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [deliveryArea, setDeliveryArea] = useState("");
  const cycleDurationSeconds = PRODUCT.promotionDurationHours * 60 * 60;
  const [cycleSecondsRemaining, setCycleSecondsRemaining] = useState(
    cycleDurationSeconds,
  );
  const [status, setStatus] = useState({
    loading: false,
    error: "",
  });

  const [selectedVariantId, setSelectedVariantId] = useState(
    PRODUCT.variants[0].id,
  );
  const selectedVariant =
    PRODUCT.variants.find((variant) => variant.id === selectedVariantId) ||
    PRODUCT.variants[0];
  const selectedPrice = selectedVariant.price;
  const deliveryCharge = deliveryArea
    ? PRODUCT.deliveryCharges[deliveryArea]
    : null;
  const total =
    deliveryCharge === null || selectedPrice === null
      ? null
      : selectedPrice * quantity + deliveryCharge;

  useEffect(() => {
    const cycleStartedAt = Date.now();
    const timerId = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - cycleStartedAt) / 1000);
      setCycleSecondsRemaining(
        cycleDurationSeconds - (elapsedSeconds % cycleDurationSeconds),
      );
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [cycleDurationSeconds]);

  const cycleCountdown = [
    Math.floor(cycleSecondsRemaining / 3600),
    Math.floor((cycleSecondsRemaining % 3600) / 60),
    cycleSecondsRemaining % 60,
  ]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");

  const scrollToOrder = () => {
    document.getElementById("order")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (status.loading) return;
    if (selectedPrice === null) {
      setStatus({
        loading: false,
        error: "অর্ডার করার আগে পণ্যের দাম নির্ধারণ করুন।",
      });
      return;
    }

    const form = e.currentTarget;
    const fd = new FormData(form);

    const variant = selectedVariant;
    const unitPrice = selectedPrice;
    const deliveryCharge = Number(PRODUCT.deliveryCharges[deliveryArea] ?? 0);

    setStatus({ loading: true, error: "" });
    try {
      const res = await fetch(PRODUCT.orderEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: fd.get("name"),
            phone: fd.get("phone"),
            address: fd.get("address"),
          },
          product: {
            name: PRODUCT.name,
            price: unitPrice,
            variantId: variant.id,
            variantLabel: variant.label,
          },
          quantity,
          deliveryArea, // insideDhaka / outsideDhaka
          deliveryCharge,
          amount: unitPrice * quantity + deliveryCharge,
          note: `Variant: ${variant.label} · Quantity: ${quantity} · Delivery: ${deliveryArea}`,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "অর্ডার পাঠানো যায়নি।");
      router.push("/order-confirmed");
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || "অর্ডার পাঠানো যায়নি।",
      });
    }
  }

  return (
    <main className="min-h-screen bg-white pb-20 text-slate-900 lg:pb-0">
      {/* ================= HEADER ================= */}
      <header className="fixed top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2 lg:flex-nowrap lg:gap-2 lg:px-8">
          <div className="flex items-center gap-2">
            <div>
              <Image
                src="/images/logo.jpeg"
                alt={PRODUCT.brand}
                width={40}
                height={40}
                priority
                className="h-10 w-10 rounded-full object-cover"
              />
            </div>
          </div>

          <div className="order-3 flex w-full justify-center lg:order-none lg:w-auto">
            <div
              aria-label={`${PRODUCT.promotionDurationHours} ঘণ্টার পুনরাবৃত্ত টাইমার`}
              className="inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-700 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm"
            >
              <Clock3 size={14} className="shrink-0 text-cyan-700" />
              <span className="whitespace-nowrap text-xs sm:text-sm lg:text-2xl">
                বাকি মাত্র{" "}
                <time className="font-mono font-bold tabular-nums text-red-600">
                  {cycleCountdown}
                </time>{" "}
                ঘন্টা{" "}
              </span>
            </div>
          </div>

          <button
            onClick={scrollToOrder}
            className="shrink-0 rounded-full bg-[#22d3ee] px-3 py-2 text-xs font-bold text-black transition hover:bg-[#67e8f9] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            অর্ডার করুন
          </button>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden pt-28">
        {/* Background glow */}
        <div className="absolute left-[-200px] top-[150px] h-[400px] w-[400px] rounded-full bg-cyan-400/10 blur-[120px]" />
        <div className="absolute right-[-200px] top-[100px] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[140px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-8 lg:grid-cols-2 lg:px-8 lg:pb-28">
          {/* LEFT */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-700">
              <Sparkles size={15} />
              {PRODUCT.tagline}
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.05] sm:text-5xl lg:text-7xl">
              {PRODUCT.name}
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              {PRODUCT.shortDescription}
            </p>

            {/* Feature pills */}
            <div className="mt-7 flex flex-wrap gap-3">
              {PRODUCT.highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
                >
                  <Flame size={16} className="text-cyan-700" />
                  {highlight}
                </div>
              ))}
            </div>

            {/* Price */}
            <div className="mt-8 flex items-end gap-4">
              <div>
                <p className="text-sm text-slate-500">বর্তমান মূল্য</p>

                <div className="flex items-center gap-3">
                  <span className="text-4xl font-black text-cyan-700">
                    {selectedPrice === null
                      ? "দাম জানতে কল করুন"
                      : `৳${selectedPrice.toLocaleString("bn-BD")}`}
                  </span>

                  {PRODUCT.regularPrice !== null &&
                    selectedPrice !== null &&
                    PRODUCT.regularPrice > selectedPrice && (
                    <span className="text-lg text-slate-500 line-through">
                      ৳{PRODUCT.regularPrice.toLocaleString("bn-BD")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={scrollToOrder}
                className="group flex items-center justify-center gap-3 rounded-xl bg-[#22d3ee] px-7 py-4 font-black text-black transition hover:scale-[1.02] hover:bg-[#67e8f9]"
              >
                <ShoppingCart size={20} />
                অর্ডার করুন
              </button>

              <a
                href={`tel:${PRODUCT.contactPhone}`}
                className="flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-7 py-4 font-bold transition hover:bg-slate-100"
              >
                কল করুন
              </a>
            </div>

            {/* Trust */}
            <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Truck size={17} className="text-cyan-700" />
                সারাদেশে ডেলিভারি
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-cyan-700" />
                মানসম্মত পণ্য
              </div>
            </div>
          </div>

          {/* RIGHT PRODUCT */}
          <div className="relative">
            <div className="absolute inset-10 rounded-full bg-cyan-400/20 blur-[100px]" />

            <div className="relative overflow-hidden rounded-[35px] border border-slate-200 bg-white shadow-2xl shadow-cyan-400/10">
              {PRODUCT.image ? (
                <Image
                  src={PRODUCT.image}
                  alt={PRODUCT.imageAlt}
                  width={1200}
                  height={1200}
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="h-auto w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-orange-50 via-amber-100 to-orange-200">
                  <Flame
                    aria-hidden="true"
                    className="h-40 w-40 text-orange-500"
                    strokeWidth={1}
                  />
                </div>
              )}
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-5 -left-3 rounded-2xl border border-cyan-400/30 bg-white/95 px-5 py-4 shadow-xl backdrop-blur-xl sm:left-[-25px]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-400/10">
                  <Flame className="text-cyan-700" />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    {PRODUCT.heroBadge.description}
                  </p>
                  <p className="font-bold">{PRODUCT.heroBadge.title}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PRODUCT SHOWCASE ================= */}
      <section className="relative overflow-hidden bg-slate-50">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
              {PRODUCT.showcase.eyebrow}
            </span>
            <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
              {PRODUCT.showcase.title}
            </h2>
            <p className="mt-4 text-slate-600">
              {PRODUCT.showcase.description}
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-3xl space-y-4 text-left leading-7 text-slate-600">
            {PRODUCT.description
              .trim()
              .split("\n\n")
              .map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
          </div>

          <div
            className={`mt-10 grid gap-6 ${
              PRODUCT.variants.length === 1 ? "grid-cols-1" : "md:grid-cols-2"
            }`}
          >
            {PRODUCT.variants.map((variant) => (
              <article
                key={variant.id}
                className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ${
                  PRODUCT.variants.length === 1 ? "mx-auto w-full max-w-3xl" : ""
                }`}
              >
                <div className="w-full bg-slate-100">
                  {variant.image || PRODUCT.image ? (
                    <Image
                      src={variant.image || PRODUCT.image}
                      alt={variant.imageAlt || PRODUCT.imageAlt}
                      width={1200}
                      height={1800}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="block h-auto w-full"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-orange-50 via-amber-100 to-orange-200">
                      <Flame
                        aria-hidden="true"
                        className="h-24 w-24 text-orange-500"
                        strokeWidth={1}
                      />
                    </div>
                  )}
                </div>

                <div className="p-6 sm:p-8">
                  <h3 className="text-2xl font-black">{variant.label}</h3>
                  <p className="mt-3 min-h-14 leading-7 text-slate-600">
                    {variant.description}
                  </p>

                  <details className="mt-5 rounded-xl border border-slate-200 p-4 bg-amber-100">
                    <summary className="cursor-pointer font-semibold text-red-700 bg">
                      বিস্তারিত জানতে ক্লিক করুন
                    </summary>
                    <div className="mt-4 space-y-5 text-sm leading-7 text-slate-600">
                      <div className="space-y-3">
                        <p>{variant.intro}</p>
                        <p>{variant.details}</p>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          পণ্যের বিশেষ বৈশিষ্ট্য
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {variant.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          কেন ব্যবহার করবেন
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {variant.whyChoose.map((reason) => (
                            <li key={reason}>{reason}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          কোথায় ব্যবহার করতে পারবেন
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {PRODUCT.usageAreas.map((area) => (
                            <li key={area}>{area}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          পণ্যের স্পেসিফিকেশন
                        </h4>
                        <dl className="mt-2 space-y-1">
                          {PRODUCT.specifications.map(([name, value]) => (
                            <div
                              key={name}
                              className="grid gap-1 sm:grid-cols-[170px_1fr]"
                            >
                              <dt className="font-semibold text-slate-800">
                                {name}
                              </dt>
                              <dd>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          প্যাকেজে যা থাকছে
                        </h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {variant.packageItems.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        <p className="mt-2">
                          {PRODUCT.packageNote}
                        </p>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          ব্যবহার ও নিরাপত্তা
                        </h4>
                        <p className="mt-2">{PRODUCT.installationNote}</p>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {PRODUCT.safetyInstructions.map((instruction) => (
                            <li key={instruction}>{instruction}</li>
                          ))}
                        </ul>
                        <p className="mt-2">{PRODUCT.performanceNote}</p>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          মূল্য, ডেলিভারি ও পেমেন্ট
                        </h4>
                        <p className="mt-2">
                          বর্তমান মূল্য{" "}
                          {variant.price === null
                            ? "জেনে নিন"
                            : `৳${variant.price.toLocaleString("bn-BD")}`}
                          । ঢাকার ভিতরে ডেলিভারি ৳
                          {PRODUCT.deliveryCharges.insideDhaka.toLocaleString(
                            "bn-BD",
                          )}
                          , ঢাকার বাইরে ৳
                          {PRODUCT.deliveryCharges.outsideDhaka.toLocaleString(
                            "bn-BD",
                          )}
                          । সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে।
                        </p>
                        <p className="mt-2">
                          পণ্য হাতে পেয়ে অর্ডারের সঙ্গে পণ্য মিলিয়ে নিন।
                        </p>
                      </div>
                    </div>
                  </details>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-2xl font-black text-cyan-700">
                      {variant.price === null
                        ? "দাম জানতে কল করুন"
                        : `৳${variant.price.toLocaleString("bn-BD")}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        scrollToOrder();
                      }}
                      className="rounded-xl bg-[#22d3ee] px-5 py-3 font-bold text-black transition hover:bg-[#67e8f9]"
                    >
                      অর্ডার করুন
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
            সহজ অর্ডার প্রক্রিয়া
          </span>

          <h2 className="mt-3 text-3xl font-black sm:text-5xl">
            অর্ডার করবেন যেভাবে
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PRODUCT.orderSteps.map((item) => (
            <div
              key={item.number}
              className="relative rounded-3xl border border-slate-200 bg-slate-50 p-8"
            >
              <div className="text-6xl font-black text-cyan-700/10">
                {item.number}
              </div>

              <h3 className="mt-3 text-xl font-bold">{item.title}</h3>

              <p className="mt-3 leading-7 text-slate-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

    

      {/* ================= ORDER ================= */}
      <section
        id="order"
        className="relative overflow-hidden bg-slate-50 px-4 py-20"
      >
        <div className="absolute right-[-200px] top-[-200px] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[130px]" />

        <div className="relative mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
              অর্ডার করুন
            </span>

            <h2 className="mt-3 text-3xl font-black sm:text-5xl">
              আপনার অর্ডারটি দিন
            </h2>

            <p className="mt-4 text-slate-600">
              নিচের তথ্যগুলো পূরণ করুন। আমাদের প্রতিনিধি আপনার সাথে যোগাযোগ
              করবে।
            </p>
          </div>

          <div className="mt-10 grid gap-8 rounded-[30px] border border-slate-200 bg-slate-50 p-5 sm:p-8 lg:grid-cols-[1fr_360px]">
            {/* FORM */}
             {status.error && (
                      <p
                        role="alert"
                        className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600"
                      >
                        {status.error}
                      </p>
                    )}
            <form onSubmit={handleSubmit} className="space-y-5">
              {PRODUCT.variants.length > 1 && (
                <fieldset className="space-y-3">
                <legend className="text-sm font-semibold">
                  পণ্যের ধরন নির্বাচন করুন
                </legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {PRODUCT.variants.map((variant) => (
                    <label
                      key={variant.id}
                      className={`cursor-pointer rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-cyan-300 ${
                        selectedVariantId === variant.id
                          ? "border-cyan-400 bg-cyan-400/10"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="product-variant"
                        value={variant.id}
                        checked={selectedVariantId === variant.id}
                        onChange={() => setSelectedVariantId(variant.id)}
                        className="sr-only"
                      />
                      <span className="block font-bold">{variant.label}</span>
                      <span className="mt-1 block text-sm text-slate-600">
                        {variant.description}
                      </span>
                    </label>
                  ))}
                </div>
                </fieldset>
              )}

              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  আপনার নাম
                </label>

                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  required
                  placeholder="আপনার নাম লিখুন"
                  autoComplete="name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="mb-2 block text-sm font-semibold"
                >
                  মোবাইল নম্বর
                </label>

                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  autoComplete="tel"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="shipping-address"
                  className="mb-2 block text-sm font-semibold"
                >
                  সম্পূর্ণ ঠিকানা
                </label>

                <textarea
                  id="shipping-address"
                  name="address"
                  required
                  rows={4}
                  placeholder="আপনার সম্পূর্ণ ঠিকানা লিখুন"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-area"
                  className="mb-2 block text-sm font-semibold"
                >
                  ডেলিভারি এলাকা
                </label>
                <select
                  id="delivery-area"
                  name="deliveryArea"
                  value={deliveryArea}
                  onChange={(event) => setDeliveryArea(event.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none transition focus:border-cyan-400"
                >
                  <option value="">ডেলিভারি এলাকা নির্বাচন করুন</option>
                  <option value="insideDhaka">
                    ঢাকার ভিতরে — ৳
                    {PRODUCT.deliveryCharges.insideDhaka.toLocaleString(
                      "bn-BD",
                    )}
                  </option>
                  <option value="outsideDhaka">
                    ঢাকার বাইরে — ৳
                    {PRODUCT.deliveryCharges.outsideDhaka.toLocaleString(
                      "bn-BD",
                    )}
                  </option>
                </select>
              </div>

              <button
                type="submit"
                disabled={status.loading || selectedPrice === null}
                aria-busy={status.loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#22d3ee] py-4 font-black text-black transition hover:bg-[#67e8f9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ShoppingCart size={20} />
                {status.loading
                  ? "Processing..."
                  : selectedPrice === null
                    ? "পণ্যের দাম নির্ধারিত নয়"
                    : "অর্ডার কনফার্ম করুন"}
              </button>
            </form>

            {/* ORDER SUMMARY */}
            <div className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {selectedVariant.image || PRODUCT.image ? (
                    <Image
                      src={selectedVariant.image || PRODUCT.image}
                      alt={selectedVariant.imageAlt || PRODUCT.imageAlt}
                      fill
                      sizes="96px"
                      className="object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-orange-100">
                      <Flame
                        aria-hidden="true"
                        className="h-10 w-10 text-orange-500"
                        strokeWidth={1}
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold">{PRODUCT.name}</h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedVariant.label}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                {selectedVariant.details}
              </p>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">পরিমাণ</span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="পরিমাণ কমান"
                      className="h-8 w-8 rounded-lg border border-slate-200 bg-slate-50"
                    >
                      -
                    </button>

                    <span className="w-5 text-center font-bold">
                      {quantity}
                    </span>
                   
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      aria-label="পরিমাণ বাড়ান"
                      className="h-8 w-8 rounded-lg border border-slate-200 bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">পণ্যের মূল্য</span>

                    <span>
                      ৳{(selectedPrice * quantity).toLocaleString("bn-BD")}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-600">ডেলিভারি চার্জ</span>

                    <span>
                      {deliveryCharge === null
                        ? "এলাকা নির্বাচন করুন"
                        : `৳${deliveryCharge.toLocaleString("bn-BD")}`}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-5">
                  <span className="font-bold">সর্বমোট</span>

                  <span className="text-2xl font-black text-cyan-700">
                    {total === null ? "—" : `৳${total.toLocaleString("bn-BD")}`}
                  </span>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-500">
                  ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। পণ্য হাতে পেয়ে অর্ডারের সঙ্গে
                  মিলিয়ে নিন।
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
        {/* ================= FAQ ================= */}
      <section className="mx-auto max-w-4xl px-4 py-20">
        <div className="text-center">
          <span className="text-sm font-bold uppercase tracking-[4px] text-cyan-700">
            সাধারণ প্রশ্নাবলি
          </span>

          <h2 className="mt-3 text-3xl font-black sm:text-5xl">
            সাধারণ প্রশ্ন
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {PRODUCT.faqs.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left"
                >
                  <span className="font-bold">{faq.question}</span>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-cyan-700 transition ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  id={`faq-answer-${index}`}
                  hidden={!isOpen}
                  className="border-t border-slate-200 px-5 pb-5 pt-4 text-sm leading-7 text-slate-600"
                >
                  {faq.answer}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-slate-200 bg-white px-4 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-xl font-black">
              <span className="text-cyan-700">{PRODUCT.brand}</span>
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              দৈনন্দিন জীবনের প্রয়োজনীয় পণ্য, {PRODUCT.brand}-এর সঙ্গে।
            </p>
          </div>

          <p className="text-xs text-slate-500">
            {/* © {new Date().getFullYear()} DailyHut. All rights reserved. */}
          </p>
        </div>
      </footer>

      {/* ================= MOBILE STICKY CTA ================= */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[10px] text-slate-500">বর্তমান মূল্য</p>

            <p className="text-xl font-black text-cyan-700">
              {selectedPrice === null
                ? "দাম জানতে কল করুন"
                : `৳${selectedPrice.toLocaleString("bn-BD")}`}
            </p>
          </div>

          <button
            onClick={scrollToOrder}
            className="flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-black text-black"
          >
            <ShoppingCart size={18} />
            অর্ডার করুন
          </button>
        </div>
      </div>
    </main>
  );
}
