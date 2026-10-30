export function formatCurrency(amount: number, code: string): string {
    const formatted = amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return `${formatted} ${code}`;
}
