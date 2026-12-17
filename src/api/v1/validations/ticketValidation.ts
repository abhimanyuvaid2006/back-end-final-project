import Joi from "joi";

// Ticket operation schemas organized by request part
export const ticketSchemas = {
    // POST /tickets - Book new tickets
    create: {
        body: Joi.object({
            eventId: Joi.string().required().messages({
                "any.required": "Event ID is required",
                "string.empty": "Event ID cannot be empty",
            }),
            userId: Joi.string().required().messages({
                "any.required": "User ID is required",
                "string.empty": "User ID cannot be empty",
            }),
            quantity: Joi.number().required().min(1).messages({
                "any.required": "Quantity is required",
                "number.min": "Quantity must be at least 1",
            }),
        }),
    },

    // GET /tickets/:id - Get single ticket
    getById: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Ticket ID is required",
                "string.empty": "Ticket ID cannot be empty",
            }),
        }),
    },

    // PUT /tickets/:id - Update ticket
    update: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Ticket ID is required",
                "string.empty": "Ticket ID cannot be empty",
            }),
        }),
        body: Joi.object({
            quantity: Joi.number().required().min(1).messages({
                "any.required": "Quantity is required",
                "number.min": "Quantity must be at least 1",
            }),
            status: Joi.string().required().messages({
                "any.required": "Status is required",
                "string.empty": "Status cannot be empty",
            }),
        }),
    },

    // DELETE /tickets/:id - Cancel ticket
    delete: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Ticket ID is required",
                "string.empty": "Ticket ID cannot be empty",
            }),
        }),
    },
};