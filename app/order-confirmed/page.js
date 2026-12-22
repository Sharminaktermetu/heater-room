import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "অর্ডার নিশ্চিত হয়েছে | Daily Hut",
};

export default function OrderConfirmedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16">
      <section
        aria-labelledby="order-confirmed-title"
        className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12"
      >
        <CheckCircle2
          aria-hidden="true"
          className="mx-auto h-16 w-16 text-emerald-600"
        />
        <h1
          id="order-confirmed-title"
          className="mt-6 text-3xl font-black text-slate-900 sm:text-4xl"
        >
          আপনার অর্ডার নিশ্চিত হয়েছে!
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          অর্ডারটি গ্রহণ করা হয়েছে। আমাদের প্রতিনিধি শিগগিরই আপনার সঙ্গে
          যোগাযোগ করবেন।
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl bg-cyan-400 px-6 py-3 font-bold text-black transition hover:bg-cyan-300"
        >
          হোম পেজে ফিরে যান
        </Link>
      </section>
    </main>
  );
}
