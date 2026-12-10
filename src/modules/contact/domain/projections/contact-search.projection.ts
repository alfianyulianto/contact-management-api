export interface ContactSearchFilter {
    q?: string;
    order_by?: string;
    order_direction?: string;
    page: number;
    per_page: number;
}