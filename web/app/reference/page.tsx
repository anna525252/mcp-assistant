import { describeError } from "@/lib/error";
import { readJson } from "@/lib/resource";
import type { Cabin, Service } from "@/types";

export const dynamic = "force-dynamic";

export default async function ReferencePage() {
    let cabins: Cabin[] = [];
    let services: Service[] = [];
    let problem: string | null = null;
    try {
        cabins = await readJson<Cabin[]>("cabins://catalog");
        services = await readJson<Service[]>("services://list");
    } catch (error) {
        problem = describeError(error);
    }

    if (problem) {
        return (
            <>
                <h1>Каталог</h1>
                <p>{problem}</p>
            </>
        );
    }

    return (
        <>
            <h1>Каталог</h1>
            <h2>Домики</h2>
            <ul>
                {cabins.map((cabin) => (
                    <li key={cabin.id}>
                        <h3>{cabin.name}</h3>
                        <p>Вместимость: {cabin.capacity}</p>
                        <p>Цена за ночь: {cabin.price_per_night}</p>
                        <p>{cabin.description}</p>
                    </li>
                ))}
            </ul>
            <h2>Доп. услуги</h2>
            <ul>
                {services.map((service) => (
                    <li key={service.id}>
                        {service.name}, {service.price} рублей
                    </li>
                ))}
            </ul>
        </>
    );
}