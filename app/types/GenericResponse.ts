export type GenericResponse<T> = {
    status: string;
    code: number;
    data?: T;
    message?: string
}