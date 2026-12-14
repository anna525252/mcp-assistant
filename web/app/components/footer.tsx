import Image from "next/image";
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t-3 border-milk/90 px-4 md:px-10 pt-7 pb-5 bg-stone">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-5 sm:items-center">
                    <Link href="/" className="">
                        <Image src="logo/logo.svg" alt="На главную" width={338} height={139} className="h-15 w-auto object-contain" />
                    </Link>
                    <Image src="line.svg" alt="Тире" width={200} height={200} className="w-10 h-10 hidden sm:block"></Image>
                    <p className="text-xl font-bold text-milk">Бронирование турбазы/домиков</p>
                </div>
                <div className="flex flex-col md:items-end items-start gap-3">
                    <p className="text-lg font-semibold text-milk">
                        Управление бронированиями
                    </p>
                    <p className="text-base text-milk/70">Выбирайте домик и планируйте свой отдых</p>
                </div>
            </div>

            <div className="mt-7 flex flex-col gap-4 lg:items-center lg:justify-between lg:flex-row border-t border-milk/30 pt-5">
                <nav className="flex flex-wrap gap-x-6 pa-y-3 nxt-base md:text-xl font-bold text-milk">
                    <Link href="/">Главная</Link>
                    <Link href="/bookings">Все брони</Link>
                    <Link href="bookings/new">Забронировать</Link>
                    <Link href="/reference">Каталог</Link>
                    <Link href="/chat">Ассистент</Link>
                </nav>
                <p className="text-base font-medium text-milk/70">
                    © 2026 Stay. Все права защищены.
                </p>
            </div>
        </footer >
    );
}