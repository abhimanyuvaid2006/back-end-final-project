/**
 * Represents a ticket booking in the system
 */
export interface Ticket {
    id: string;
    eventId: string;
    userId: string;
    quantity: number;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}