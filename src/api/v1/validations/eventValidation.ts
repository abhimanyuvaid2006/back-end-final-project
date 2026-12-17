import Joi from "joi";

// Event operation schemas organized by request part
export const eventSchemas = {
    // POST /events - Create new event
    create: {
        body: Joi.object({
            title: Joi.string().required().messages({
                "any.required": "Title is required",
                "string.empty": "Title cannot be empty",
            }),
            description: Joi.string().required().messages({
                "any.required": "Description is required",
                "string.empty": "Description cannot be empty",
            }),
            venueId: Joi.string().required().messages({
                "any.required": "Venue ID is required",
                "string.empty": "Venue ID cannot be empty",
            }),
            date: Joi.string().required().messages({
                "any.required": "Date is required",
                "string.empty": "Date cannot be empty",
            }),
            ticketPrice: Joi.number().required().min(0).messages({
                "any.required": "Ticket price is required",
                "number.min": "Ticket price must be a positive value",
            }),
            maxTickets: Joi.number().required().min(1).messages({
                "any.required": "Max tickets is required",
                "number.min": "Max tickets must be at least 1",
            }),
        }),
    },

    // GET /events/:id - Get single event
    getById: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Event ID is required",
                "string.empty": "Event ID cannot be empty",
            }),
        }),
    },

    // PUT /events/:id - Update event
    update: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Event ID is required",
                "string.empty": "Event ID cannot be empty",
            }),
        }),
        body: Joi.object({
            title: Joi.string().required().messages({
                "any.required": "Title is required",
                "string.empty": "Title cannot be empty",
            }),
            description: Joi.string().required().messages({
                "any.required": "Description is required",
                "string.empty": "Description cannot be empty",
            }),
            venueId: Joi.string().required().messages({
                "any.required": "Venue ID is required",
                "string.empty": "Venue ID cannot be empty",
            }),
            date: Joi.string().required().messages({
                "any.required": "Date is required",
                "string.empty": "Date cannot be empty",
            }),
            ticketPrice: Joi.number().required().min(0).messages({
                "any.required": "Ticket price is required",
                "number.min": "Ticket price must be a positive value",
            }),
            maxTickets: Joi.number().required().min(1).messages({
                "any.required": "Max tickets is required",
                "number.min": "Max tickets must be at least 1",
            }),
            status: Joi.string().required().messages({
                "any.required": "Status is required",
                "string.empty": "Status cannot be empty",
            }),
        }),
    },

    // DELETE /events/:id - Delete event
    delete: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Event ID is required",
                "string.empty": "Event ID cannot be empty",
            }),
        }),
    },
};