import Link from "next/link";
import NewBookingForm from "@/app/components/NewbookingForm";
import { describeError } from "@/lib/error";
import { readJson } from "@/lib/resource";
import type { Cabin } from "@/types";

export const dynamic = "force-dynamic";

export default async function NewBookingPage() {
    let cabins: Cabin[] = [];
    let problem: string | null = null;
    try {
        cabins = await readJson<Cabin[]>("cabins://catalog");
    } catch (error) {
        problem = describeError(error);
    }

    return (
        <>
            <p>
                <Link href="/bookings">Все брони</Link>
            </p>
            <h1>Заброинровать</h1>
            {problem ? <p>{problem}</p> : <NewBookingForm cabins={cabins} />}
        </>
    );
}