/**
 * Project budgets are stored and summed as entered, so an amount is expressed in the national
 * currency of its country, not in USD. The currency knows how to present an amount.
 */
export class Currency {
    readonly id: number;
    readonly code: string;

    constructor(id: number, code: string) {
        this.id = id;
        this.code = code;
    }

    /** Amount with the currency symbol, no decimals. Falls back to "<amount> <code>" for codes Intl does not know. */
    format(amount: number): string {
        try {
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: this.code,
                minimumFractionDigits: 0,
            }).format(amount);
        } catch {
            return `${Currency.formatPlain(amount)} ${this.code}`;
        }
    }

    /** "1.25 million TOP" */
    formatMillions(amount: number): string {
        return `${(amount / 1_000_000).toFixed(2)} million ${this.code}`;
    }

    /** Amount without currency, for when the country has none. */
    static formatPlain(amount: number): string {
        return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
    }
}
