import type { Currency } from "@/features/currency/models/Currency";

export interface Country {
    id: number,
    name: string,
    currency?: Currency
}
