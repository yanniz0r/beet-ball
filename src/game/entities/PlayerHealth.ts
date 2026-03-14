export class PlayerHealth {
    private current: number;
    private readonly max: number;
    private onChange: (current: number) => void;

    constructor(max: number, onChange: (current: number) => void) {
        this.max = max;
        this.current = max;
        this.onChange = onChange;
    }

    get value(): number {
        return this.current;
    }

    get maximum(): number {
        return this.max;
    }

    deduct(): void {
        if (this.current > 0) {
            this.current--;
            this.onChange(this.current);
        }
    }

    add(amount: number): void {
        this.current = Math.min(this.current + amount, this.max);
        this.onChange(this.current);
    }

    reset(): void {
        this.current = this.max;
        this.onChange(this.current);
    }
}
