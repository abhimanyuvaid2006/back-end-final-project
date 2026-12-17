import { Ticket } from "../models/ticketModel";
import {
    createDocument,
    getDocuments,
    getDocumentById,
    updateDocument,
    deleteDocument,
} from "../repositories/firestoreRepository";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const COLLECTION = "tickets";
const EVENT_COLLECTION = "events";

/**
 * Checks that booking the given quantity would not exceed the event's maxTickets
 * @param eventId - The ID of the event being booked
 * @param quantity - The number of tickets being booked
 * @param excludeTicketId - A ticket to leave out of the count (used when updating)
 * @throws ServiceError if the event is not found or does not have enough tickets left
 */
const checkCapacity = async (
    eventId: string,
    quantity: number,
    excludeTicketId?: string
): Promise<void> => {
    const eventDoc = await getDocumentById(EVENT_COLLECTION, eventId);
    if (!eventDoc) {
        throw new ServiceError(
            `Event with ID ${eventId} not found`,
            "EVENT_NOT_FOUND",
            HTTP_STATUS.NOT_FOUND
        );
    }

    const maxTickets: number = eventDoc.data()?.maxTickets;
    const snapshot = await getDocuments(COLLECTION);

    // Add up the quantity of every booked ticket for this event
    const bookedTickets: number = snapshot.docs
        .filter((doc) => {
            const data = doc.data();
            return (
                data.eventId === eventId &&
                data.status === "booked" &&
                doc.id !== excludeTicketId
            );
        })
        .reduce((total: number, doc) => total + doc.data().quantity, 0);

    if (bookedTickets + quantity > maxTickets) {
        throw new ServiceError(
            `Not enough tickets available for event ${eventId}`,
            "EVENT_FULL",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Retrieves all tickets from Firestore
 * @returns Array of all tickets
 */
export const getAllTickets = async (): Promise<Ticket[]> => {
    try {
        const snapshot = await getDocuments(COLLECTION);
        const tickets: Ticket[] = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
                updatedAt: data.updatedAt?.toDate() || new Date(),
            } as Ticket;
        });
        return tickets;
    } catch (error) {
        throw error;
    }
};

/**
 * Books new tickets in Firestore
 * @param ticketData - The data for the new ticket
 * @returns The created ticket with generated ID
 * @throws ServiceError if the event does not exist or is full
 */
export const createTicket = async (ticketData: {
    eventId: string;
    userId: string;
    quantity: number;
}): Promise<Ticket> => {
    try {
        await checkCapacity(ticketData.eventId, ticketData.quantity);

        const now = new Date();
        const newTicketData = {
            ...ticketData,
            status: "booked",
            createdAt: now,
            updatedAt: now,
        };

        const id = await createDocument<Ticket>(COLLECTION, newTicketData);
        return { id, ...newTicketData } as Ticket;
    } catch (error) {
        throw error;
    }
};

/**
 * Retrieves a single ticket by ID from Firestore
 * @param id - The ID of the ticket to retrieve
 * @returns The ticket if found
 * @throws ServiceError if ticket not found
 */
export const getTicketById = async (id: string): Promise<Ticket> => {
    try {
        const doc = await getDocumentById(COLLECTION, id);
        if (!doc) {
            throw new ServiceError(
                `Ticket with ID ${id} not found`,
                "TICKET_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        const data = doc.data();
        const ticket: Ticket = {
            id: doc.id,
            ...data,
            createdAt: data?.createdAt?.toDate() || new Date(),
            updatedAt: data?.updatedAt?.toDate() || new Date(),
        } as Ticket;

        return ticket;
    } catch (error) {
        throw error;
    }
};

/**
 * Updates an existing ticket in Firestore
 * @param id - The ID of the ticket to update
 * @param ticketData - The fields to update
 * @returns The updated ticket
 * @throws ServiceError if ticket not found or the event does not have enough tickets left
 */
export const updateTicket = async (
    id: string,
    ticketData: Pick<Ticket, "quantity" | "status">
): Promise<Ticket> => {
    try {
        // Check that the ticket exists before updating
        const existingTicket: Ticket = await getTicketById(id);

        // Only a booked ticket takes up space, so only check capacity then
        if (ticketData.status === "booked") {
            await checkCapacity(
                existingTicket.eventId,
                ticketData.quantity,
                id
            );
        }

        const updateData = {
            ...ticketData,
            updatedAt: new Date(),
        };

        await updateDocument<Ticket>(COLLECTION, id, updateData);

        // Return the updated ticket
        const updatedTicket = await getTicketById(id);
        return updatedTicket;
    } catch (error) {
        throw error;
    }
};

/**
 * Deletes (cancels) a ticket from Firestore
 * @param id - The ID of the ticket to delete
 * @throws ServiceError if ticket not found
 */
export const deleteTicket = async (id: string): Promise<void> => {
    try {
        // Check if ticket exists before deleting
        const doc = await getDocumentById(COLLECTION, id);
        if (!doc) {
            throw new ServiceError(
                `Ticket with ID ${id} not found`,
                "TICKET_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        await deleteDocument(COLLECTION, id);
    } catch (error) {
        throw error;
    }
};