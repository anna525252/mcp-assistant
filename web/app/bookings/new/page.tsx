import Link from "next/link";
import NewBookingForm from "@/app/components/NewbookingForm";
import { describeError } from "@/lib/error";
import { readJson } from "@/lib/resource";
import type { Cabin, Service } from "@/types";

export const dynamic = "force-dynamic";

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ cabin?: string; check_in?: string; check_out?: string; guests_count?: string }>;
}) {
  const query = await searchParams;

  let cabins: Cabin[] = [];
  let services: Service[] = [];
  let problem: string | null = null;
  try {
    cabins = await readJson<Cabin[]>("cabins://catalog");
    services = await readJson<Service[]>("services://list");
  } catch (error) {
    problem = describeError(error);
  }

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-20 xl:pt-28 text-stone">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <h1 className="text-3xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Забронировать</h1>
        <Link
          href="/bookings"
          className="shrink-0 rounded-3xl border-2 border-stone bg-stone px-7 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)]"
        >
          Все брони
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 md:mt-12 border-b border-stone/20 pb-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-stone/50">
          Новая бронь
        </p>
        <div className="flex flex-wrap gap-6 text-sm font-semibold uppercase tracking-widest text-stone/50">
          <p>
            Домиков: <span className="text-stone">{cabins.length}</span>
          </p>
          <p>
            Услуг: <span className="text-stone">{services.length}</span>
          </p>
        </div>
      </div>

      {problem ? (
        <p role="alert" className="mt-7 max-w-xl rounded-2xl border-2 border-[#a3492f] p-5 text-xl font-semibold">
          {problem}
        </p>
      ) : (
        <NewBookingForm
          cabins={cabins}
          services={services}
          today={new Date().toLocaleDateString("sv-SE")}
          initial={{
            cabin: query.cabin ?? "",
            check_in: query.check_in ?? "",
            check_out: query.check_out ?? "",
            guests_count: query.guests_count ?? "",
          }}
        />
      )}
    </section>
  );
}