import { Venue } from "../models/venueModel";
import {
    createDocument,
    getDocuments,
    getDocumentById,
    updateDocument,
    deleteDocument,
} from "../repositories/firestoreRepository";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const COLLECTION = "venues";

/**
 * Retrieves all venues from Firestore
 * @returns Array of all venues
 */
export const getAllVenues = async (): Promise<Venue[]> => {
    try {
        const snapshot = await getDocuments(COLLECTION);
        const venues: Venue[] = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
                updatedAt: data.updatedAt?.toDate() || new Date(),
            } as Venue;
        });
        return venues;
    } catch (error) {
        throw error;
    }
};

/**
 * Creates a new venue in Firestore
 * @param venueData - The data for the new venue
 * @returns The created venue with generated ID
 */
export const createVenue = async (venueData: {
    name: string;
    address: string;
    city: string;
    capacity: number;
}): Promise<Venue> => {
    try {
        const now = new Date();
        const newVenueData = {
            ...venueData,
            createdAt: now,
            updatedAt: now,
        };

        const id = await createDocument<Venue>(COLLECTION, newVenueData);
        return { id, ...newVenueData } as Venue;
    } catch (error) {
        throw error;
    }
};

/**
 * Retrieves a single venue by ID from Firestore
 * @param id - The ID of the venue to retrieve
 * @returns The venue if found
 * @throws ServiceError if venue not found
 */
export const getVenueById = async (id: string): Promise<Venue> => {
    try {
        const doc = await getDocumentById(COLLECTION, id);
        if (!doc) {
            throw new ServiceError(
                `Venue with ID ${id} not found`,
                "VENUE_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        const data = doc.data();
        const venue: Venue = {
            id: doc.id,
            ...data,
            createdAt: data?.createdAt?.toDate() || new Date(),
            updatedAt: data?.updatedAt?.toDate() || new Date(),
        } as Venue;

        return venue;
    } catch (error) {
        throw error;
    }
};

/**
 * Updates an existing venue in Firestore
 * @param id - The ID of the venue to update
 * @param venueData - The fields to update
 * @returns The updated venue
 * @throws ServiceError if venue not found
 */
export const updateVenue = async (
    id: string,
    venueData: Pick<Venue, "name" | "address" | "city" | "capacity">
): Promise<Venue> => {
    try {
        // Check if venue exists before updating
        await getVenueById(id);

        const updateData = {
            ...venueData,
            updatedAt: new Date(),
        };

        await updateDocument<Venue>(COLLECTION, id, updateData);

        // Return the updated venue
        const updatedVenue = await getVenueById(id);
        return updatedVenue;
    } catch (error) {
        throw error;
    }
};

/**
 * Deletes a venue from Firestore
 * @param id - The ID of the venue to delete
 * @throws ServiceError if venue not found
 */
export const deleteVenue = async (id: string): Promise<void> => {
    try {
        // Check if venue exists before deleting
        const doc = await getDocumentById(COLLECTION, id);
        if (!doc) {
            throw new ServiceError(
                `Venue with ID ${id} not found`,
                "VENUE_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        await deleteDocument(COLLECTION, id);
    } catch (error) {
        throw error;
    }
};