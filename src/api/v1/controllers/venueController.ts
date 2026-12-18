import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import * as venueService from "../services/venueService";
import type { Venue } from "../models/venueModel";
import { successResponse } from "../models/responseModel";

/**
 * Retrieves all venues
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const getAllVenues = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const venues: Venue[] = await venueService.getAllVenues();
        res.status(HTTP_STATUS.OK).json(
            successResponse(venues, "Venues retrieved successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Retrieves a single venue by ID
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const getVenueById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        const venue: Venue = await venueService.getVenueById(id);
        res.status(HTTP_STATUS.OK).json(
            successResponse(venue, "Venue retrieved successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Creates a new venue
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const createVenue = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Extract validated data from request body
        const { name, address, city, capacity } = req.body;
        const venueData = {
            name,
            address,
            city,
            capacity,
            createdBy: res.locals.uid,
        };

        const newVenue: Venue = await venueService.createVenue(venueData);
        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newVenue, "Venue created successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Updates an existing venue
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const updateVenue = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, address, city, capacity } = req.body;

        // Create update data object with only the fields that can be updated
        const updateData = { name, address, city, capacity };

        const updatedVenue: Venue = await venueService.updateVenue(
            id,
            updateData
        );
        res.status(HTTP_STATUS.OK).json(
            successResponse(updatedVenue, "Venue updated successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Deletes a venue
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const deleteVenue = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        await venueService.deleteVenue(id);
        res.status(HTTP_STATUS.OK).json(
            successResponse(null, "Venue deleted successfully")
        );
    } catch (error) {
        next(error);
    }
};