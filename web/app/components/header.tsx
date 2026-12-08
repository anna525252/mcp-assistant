import Link from "next/link";
import Image from "next/image";

export default function Header() {
    return (
        <header className="inset-x-0 top-0 z-50 absolute items-center">
            <Link href="/" className="absolute left-12 top-5">
                <Image src="logo/logo.svg" alt="На главную" width={338} height={139} className="h-15 px-7 w-auto object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]" />
            </Link>
            <div className="flex mx-auto max-w-4xl items-center justify-center px-6 py-5 ">
                <nav className="flex gap-8 items-center justify-between bg-white/20 backdrop-blur-md px-7 py-3 text-xl font-semibold rounded-[30px] text-[#FAF8F3] border-2 border-milk/50">
                    <Link href="/">Все брони</Link>
                    <Link href="/">Забронировать</Link>
                    <Link href="/">Каталог</Link>
                    <Link href="/">Ассистент</Link>
                </nav>
            </div>
        </header>
    );
}