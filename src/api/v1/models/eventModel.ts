/**
 * Represents an event in the system
 */
export interface Event {
    id: string;
    title: string;
    description: string;
    venueId: string;
    date: string;
    ticketPrice: number;
    maxTickets: number;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}