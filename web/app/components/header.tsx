"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function Header() {
    const isHome = usePathname() === "/";
    const tone = isHome ? "bg-milk/20 text-milk border-milk/50" : "bg-stone/20 text-stone border-stone50";
    const logoShadow = isHome ? "drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]" : "";
    const bar = isHome ? "" : "border-b-2 border-stone/20 backdrop-blur-sm bg-milk/20";
    const links = [
    ["/bookings", "Все брони"],
    ["/bookings/new", "Забронировать"],
    ["/reference", "Каталог"],
    ["/chat", "Ассистент"],
];

return (
    <header className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 xl:justify-center xl:py-5 ${bar}`}>
        <Link href="/" className="xl:absolute xl:left-12 xl:top-5">
            <Image src={isHome ? "/logo/logo.svg" : "/logo/logo-dark.svg"} alt="На главную" width={338} height={139} className={`h-10 w-auto xl:h-15 xl:px-7 ${logoShadow}`} />
        </Link>

        <nav className={`hidden xl:flex gap-8 backdrop-blur-md px-7 py-3 text-xl font-semibold rounded-[30px] border-2 ${tone}`}>
            {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>

        <button type="button" popoverTarget="mobile-menu" aria-label="Меню" className={`xl:hidden rounded-xl border-2 px-3 py-1 text-2xl ${tone}`}>☰</button>

        <nav id="mobile-menu" popover="auto" className="fixed inset-x-4 top-20 bottom-auto m-0 w-auto flex-col gap-4 rounded-3xl bg-stone p-6 text-lg font-semibold text-milk open:flex xl:hidden!">
            {links.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => document.getElementById("mobile-menu")?.hidePopover()}>{label}</Link>
            ))}
        </nav>
    </header>
);
}