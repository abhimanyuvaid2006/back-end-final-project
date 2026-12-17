/**
 * Represents a venue in the system
 */
export interface Venue {
    id: string;
    name: string;
    address: string;
    city: string;
    capacity: number;
    createdAt: Date;
    updatedAt: Date;
}