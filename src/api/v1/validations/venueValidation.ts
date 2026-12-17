import Joi from "joi";

// Venue operation schemas organized by request part
export const venueSchemas = {
    // POST /venues - Create new venue
    create: {
        body: Joi.object({
            name: Joi.string().required().messages({
                "any.required": "Name is required",
                "string.empty": "Name cannot be empty",
            }),
            address: Joi.string().required().messages({
                "any.required": "Address is required",
                "string.empty": "Address cannot be empty",
            }),
            city: Joi.string().required().messages({
                "any.required": "City is required",
                "string.empty": "City cannot be empty",
            }),
            capacity: Joi.number().required().min(1).messages({
                "any.required": "Capacity is required",
                "number.min": "Capacity must be at least 1",
            }),
        }),
    },

    // GET /venues/:id - Get single venue
    getById: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Venue ID is required",
                "string.empty": "Venue ID cannot be empty",
            }),
        }),
    },

    // PUT /venues/:id - Update venue
    update: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Venue ID is required",
                "string.empty": "Venue ID cannot be empty",
            }),
        }),
        body: Joi.object({
            name: Joi.string().required().messages({
                "any.required": "Name is required",
                "string.empty": "Name cannot be empty",
            }),
            address: Joi.string().required().messages({
                "any.required": "Address is required",
                "string.empty": "Address cannot be empty",
            }),
            city: Joi.string().required().messages({
                "any.required": "City is required",
                "string.empty": "City cannot be empty",
            }),
            capacity: Joi.number().required().min(1).messages({
                "any.required": "Capacity is required",
                "number.min": "Capacity must be at least 1",
            }),
        }),
    },

    // DELETE /venues/:id - Delete venue
    delete: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Venue ID is required",
                "string.empty": "Venue ID cannot be empty",
            }),
        }),
    },
};