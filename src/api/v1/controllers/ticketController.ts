import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import * as ticketService from "../services/ticketService";
import type { Ticket } from "../models/ticketModel";
import { successResponse } from "../models/responseModel";

/**
 * Retrieves all tickets
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const getAllTickets = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const tickets: Ticket[] = await ticketService.getAllTickets();
        res.status(HTTP_STATUS.OK).json(
            successResponse(tickets, "Tickets retrieved successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Retrieves a single ticket by ID
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const getTicketById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        const ticket: Ticket = await ticketService.getTicketById(id);
        res.status(HTTP_STATUS.OK).json(
            successResponse(ticket, "Ticket retrieved successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Books new tickets
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const createTicket = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // The user ID comes from the verified token, not the request body
        const { eventId, quantity } = req.body;
        const ticketData = { eventId, userId: res.locals.uid, quantity };

        const newTicket: Ticket = await ticketService.createTicket(ticketData);
        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newTicket, "Ticket booked successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Updates an existing ticket
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const updateTicket = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        const { quantity, status } = req.body;

        // Create update data object with only the fields that can be updated
        const updateData = { quantity, status };

        const updatedTicket: Ticket = await ticketService.updateTicket(
            id,
            updateData
        );
        res.status(HTTP_STATUS.OK).json(
            successResponse(updatedTicket, "Ticket updated successfully")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Deletes (cancels) a ticket
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const deleteTicket = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        await ticketService.deleteTicket(id);
        res.status(HTTP_STATUS.OK).json(
            successResponse(null, "Ticket cancelled successfully")
        );
    } catch (error) {
        next(error);
    }
};