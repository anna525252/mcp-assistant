import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";
import Link from "next/link";
import Image from "next/image";
export const dynamic = "force-dynamic";
import { readJson } from "@/lib/resource";
import type { Cabin, Booking } from "@/types";
type Status = { ok: boolean; text: string };

async function checkMcp(): Promise<Status> {
  try {
    const mcp = await openMcp();
    try {
      const tools = await mcp.tools();
      return {
        ok: true,
        text: `Подключено, инструментов: ${Object.keys(tools).length}`,
      };
    } finally {
      await mcp.close();
    }
  } catch (error) {
    return {
      ok: false,
      text: describeError(error)
    };
  }
}

async function checkModel(): Promise<Status> {
  const provider = process.env.LLM_PROVIDER ?? "ollama";
  const model = process.env.LLM_MODEL ?? "qwen3:4b-instruct";
  if (provider !== "ollama") {
    return { ok: true, text: `${model} (${provider})` };
  }
  try {
    const response = await fetch("http://127.0.0.1:11434/api/tags", {
      signal: AbortSignal.timeout(2000),
    });
    const data: { models: { name: string }[] } = await response.json();
    const installed = data.models.some((item) => item.name === model);
    if (!installed) {
      return {
        ok: false,
        text: `Модель ${model} не установлена.`,
      };
    }
    return {
      ok: true,
      text: `${model} (ollama)`
    };
  } catch {
    return {
      ok: false,
      text: "Ollama не запущена."
    };
  }
}

export default async function HomePage() {
  const [mcp, model, cabins, bookings] = await Promise.all([checkMcp(), checkModel(), readJson<Cabin[]>("cabins://catalog").catch(() => [] as Cabin[]), readJson<Booking[]>("bookings://list").catch(() => [] as Booking[]),]);
  const today = new Date().toLocaleDateString("sv-SE");
  const occupiedCabinIds = new Set(
    bookings.filter((booking) => (booking.status === "booked" || booking.status === "checked_in") && booking.check_in <= today && booking.check_out > today).map((booking) => booking.cabin_id)
  );
  const totalCabins = cabins.length;
  const availableCabins = totalCabins - occupiedCabinIds.size;

    return (
    <section className="relative flex-1 min-h-screen">
      <Image src="/hero/bg.jpg" alt="" fill priority className="object-cover object-center" />

      <div className="relative z-10 grid min-h-screen w-full grid-cols-1 content-center gap-10 px-4 pt-24 pb-10 sm:px-8 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-center xl:px-20 xl:pt-32">
        <div className="flex min-w-0 flex-col gap-5 text-milk">
          <h1 className="text-[32px] sm:text-5xl xl:text-[64px] font-bold leading-[1.1] drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
            Забронируйте<br />ваш домик<br />на выходные
          </h1>
          <p className="max-w-[500px] text-base sm:text-[20px] font-[450]">
            Свободные даты, расчёт стоимости, заселение, выселение и дополнительные услуги.
          </p>
          <div className="flex flex-wrap items-center gap-6 pt-4 text-xl sm:text-2xl font-semibold">
            <Link href="/bookings/new" className="rounded-3xl border-2 border-milk/50 bg-milk/20 px-6 py-2">
              Забронировать
            </Link>
            <Link href="/chat" className="border-b-2 border-white py-2">
              Ассистент
            </Link>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-6 text-milk md:grid-cols-2 xl:grid-cols-1">
          <div className="flex flex-col gap-5 rounded-2xl border-2 border-milk/50 bg-white/10 px-4 py-4 sm:px-6 backdrop-blur-xs">
            <h2 className="text-center text-2xl sm:text-[32px] font-bold">Каталог</h2>
            <div className="flex justify-between gap-4 border-b-2 border-white/50 pb-4 font-semibold sm:text-xl">
              <span>Всего коттеджей</span>
              <span>{totalCabins}</span>
            </div>
            <div className="flex justify-between gap-4 border-b-2 border-white/50 pb-4 font-semibold sm:text-xl">
              <span>Свободно на сегодня</span>
              <span>{availableCabins}</span>
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-2xl border-2 border-milk/50 bg-white/10 px-4 py-4 sm:px-6 backdrop-blur-xs">
            <h2 className="text-center text-2xl sm:text-[32px] font-bold">Состояние системы</h2>
            <div className="flex justify-between gap-4 border-b-2 border-white/50 pb-4 font-semibold sm:text-xl">
              <span>MCP-сервер</span>
              <span>{mcp.ok ? "Работает" : "Недоступен"}</span>
            </div>
            <div className="flex justify-between gap-4 border-b-2 border-white/50 pb-4 font-semibold sm:text-xl">
              <span>Модель</span>
              <span>{model.ok ? "Доступна" : "Недоступна"}</span>
            </div>
            {!mcp.ok && <p className="text-sm break-words">{mcp.text}</p>}
            {!model.ok && <p className="text-sm break-words">{model.text}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}