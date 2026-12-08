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
  const [mcp, model, cabins, bookings] = await Promise.all([checkMcp(), checkModel(), readJson<Cabin[]>("cabins://catalog"), readJson<Booking[]>("bookings://list"),]);
  const today = new Date().toLocaleDateString("sv-SE");
  const occupiedCabinIds = new Set(
    bookings.filter((booking) => (booking.status === "booked" || booking.status === "checked_in") && booking.check_in <= today && booking.check_out > today).map((booking) => booking.cabin_id)
  );
  const totalCabins = cabins.length;
  const availableCabins = totalCabins - occupiedCabinIds.size;

  return (
    <>
      <section className="relative overflow-hidden h-[80vh]">
        <Image src="/hero/bg.jpg" alt="hero-bg" fill priority className="object-cover object-center"></Image>
        <div className="mx-auto w-full max-w-[1600px]">
          <section className="absolute inset-0 z-10 overflow-hidden flex mx-auto items-center justify-between px-20">
            <div className="flex flex-col text-milk gap-5 max-w-[780px]">
              <h1 className="flex flex-col leading-[1.1] text-[64px] font-bold drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
                <span>Забронируйте</span>
                <span>ваш домик</span>
                <span>на выходные</span>
              </h1>
              <p className="text-[20px] max-w-[500px] font-[450]">
                Свободные даты, расчёт стоимости, заселение,
                выселение и дополнительные услуги.
              </p>
              <div className="flex flex-wrap gap-10 items-center font-semibold text-2xl pt-6">
                <Link href={"/bookings/new"} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] w-60 text-center rounded-3xl py-2 px-5 bg-milk/20 border-2 border-milk/50 text-milk">
                  Забронировать
                </Link>
                <Link href={"/chat"} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] border-b-2 border-white py-2 text-milk">
                  Ассистент
                </Link>
              </div>
            </div>
            <div className=" flex flex-col gap-6 items-center justify-center">
              <div className="flex flex-col text-milk gap-5 px-6 min-w-[300px] bg-white/10 py-4 rounded-2xl border-2 border-milk/50 w-full min-w-[420px] backdrop-blur-xs">
                <h2 className="text-center text-[40px] font-bold leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
                  Каталог
                </h2>

                <div className="flex flex-col gap-5 text-xl">
                  <div className="flex items-center justify-between gap-10 border-b-2 border-white/50 pb-4 font-semibold text-[22px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                    <span>Всего коттеджей</span>
                    <span>
                      {totalCabins}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-10 border-b-2 border-white/50 pb-4 font-semibold text-[22px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                    <span>Свободно на сегодня</span>
                    <span>
                      {availableCabins}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col text-milk gap-5 px-6 min-w-[300px] bg-white/10 py-4 rounded-2xl border-2 border-milk/50 w-full min-w-[420px] backdrop-blur-xs">
                <h2 className="text-[40px] font-bold leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
                  Состояние системы
                </h2>

                <div className="flex flex-col gap-5 text-xl">
                  <div className="flex items-center justify-between gap-10 border-b-2 border-white/50 pb-4 font-semibold text-[22px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                    <span>MCP-сервер</span>
                    <span>
                      {mcp.ok ? "Работает" : "Недоступен"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-10 border-b-2 border-white/50 pb-4 font-semibold text-[22px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                    <span>Модель</span>
                    <span>
                      {model.ok ? "Доступна" : "Недоступна"}
                    </span>
                  </div>
                </div>

                {!mcp.ok && <p className="text-sm font-semibold text-milk drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">{mcp.text}</p>}
                {!model.ok && <p className="text-sm font-semibold text-milk drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">{model.text}</p>}
              </div>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}