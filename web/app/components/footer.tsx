import Image from "next/image";
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t-3 border-[#0F4C59]/90 px-10 pt-7 pb-5">
            <div className="flex items-center justify-between">
                <div className="flex gap-5 items-center">
                    <Link href="/" className="">
                        <Image src="logo//logo-dark.svg" alt="На главную" width={338} height={139} className="h-15 w-auto object-contain" />
                    </Link>
                    <Image src="line.svg" alt="Тире" width={200} height={200} className="w-10 h-10"></Image>
                    <p className="text-xl font-bold text-[#0F4C59]">Бронирование турбазы/домиков</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                    <p className="text-lg font-semibold text-[#0F4C59]">
                        Управление бронированиями
                    </p>
                    <p className="text-base text-[#0F4C59]/70">Выбирайте домик и планируйте свой отдых</p>
                </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-[#0F4C59]/30 pt-5">
                <nav className="flex items-center gap-8 text-xl font-bold text-[#0F4C59]">
                    <Link href="/">Главная</Link>
                    <Link href="/bookings">Все брони</Link>
                    <Link href="bookings/new">Забронировать</Link>
                    <Link href="/reference">Каталог</Link>
                    <Link href="/chat">Ассистент</Link>
                </nav>
                <p className="text-base font-medium text-[#0F4C59]/70">
                    © 2026 Stay. Все права защищены.
                </p>
            </div>
        </footer >
    );
}