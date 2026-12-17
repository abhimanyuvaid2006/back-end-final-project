import { Event } from "../models/eventModel";
import {
    createDocument,
    getDocuments,
    getDocumentById,
    updateDocument,
    deleteDocument,
} from "../repositories/firestoreRepository";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const COLLECTION = "events";
const VENUE_COLLECTION = "venues";

/**
 * Checks that a venue exists in Firestore
 * @param venueId - The ID of the venue to check
 * @throws ServiceError if venue not found
 */
const checkVenueExists = async (venueId: string): Promise<void> => {
    const venueDoc = await getDocumentById(VENUE_COLLECTION, venueId);
    if (!venueDoc) {
        throw new ServiceError(
            `Venue with ID ${venueId} not found`,
            "VENUE_NOT_FOUND",
            HTTP_STATUS.NOT_FOUND
        );
    }
};

/**
 * Retrieves all events from Firestore
 * @returns Array of all events
 */
export const getAllEvents = async (): Promise<Event[]> => {
    try {
        const snapshot = await getDocuments(COLLECTION);
        const events: Event[] = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
                updatedAt: data.updatedAt?.toDate() || new Date(),
            } as Event;
        });
        return events;
    } catch (error) {
        throw error;
    }
};

/**
 * Creates a new event in Firestore
 * @param eventData - The data for the new event
 * @returns The created event with generated ID
 * @throws ServiceError if the venue does not exist
 */
export const createEvent = async (eventData: {
    title: string;
    description: string;
    venueId: string;
    date: string;
    ticketPrice: number;
    maxTickets: number;
}): Promise<Event> => {
    try {
        await checkVenueExists(eventData.venueId);

        const now = new Date();
        const newEventData = {
            ...eventData,
            status: "upcoming",
            createdAt: now,
            updatedAt: now,
        };

        const id = await createDocument<Event>(COLLECTION, newEventData);
        return { id, ...newEventData } as Event;
    } catch (error) {
        throw error;
    }
};

/**
 * Retrieves a single event by ID from Firestore
 * @param id - The ID of the event to retrieve
 * @returns The event if found
 * @throws ServiceError if event not found
 */
export const getEventById = async (id: string): Promise<Event> => {
    try {
        const doc = await getDocumentById(COLLECTION, id);
        if (!doc) {
            throw new ServiceError(
                `Event with ID ${id} not found`,
                "EVENT_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        const data = doc.data();
        const event: Event = {
            id: doc.id,
            ...data,
            createdAt: data?.createdAt?.toDate() || new Date(),
            updatedAt: data?.updatedAt?.toDate() || new Date(),
        } as Event;

        return event;
    } catch (error) {
        throw error;
    }
};

/**
 * Updates an existing event in Firestore
 * @param id - The ID of the event to update
 * @param eventData - The fields to update
 * @returns The updated event
 * @throws ServiceError if event or venue not found
 */
export const updateEvent = async (
    id: string,
    eventData: Pick<
        Event,
        | "title"
        | "description"
        | "venueId"
        | "date"
        | "ticketPrice"
        | "maxTickets"
        | "status"
    >
): Promise<Event> => {
    try {
        // Check that the event and the venue exist before updating
        await getEventById(id);
        await checkVenueExists(eventData.venueId);

        const updateData = {
            ...eventData,
            updatedAt: new Date(),
        };

        await updateDocument<Event>(COLLECTION, id, updateData);

        // Return the updated event
        const updatedEvent = await getEventById(id);
        return updatedEvent;
    } catch (error) {
        throw error;
    }
};

/**
 * Deletes an event from Firestore
 * @param id - The ID of the event to delete
 * @throws ServiceError if event not found
 */
export const deleteEvent = async (id: string): Promise<void> => {
    try {
        // Check if event exists before deleting
        const doc = await getDocumentById(COLLECTION, id);
        if (!doc) {
            throw new ServiceError(
                `Event with ID ${id} not found`,
                "EVENT_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        await deleteDocument(COLLECTION, id);
    } catch (error) {
        throw error;
    }
};