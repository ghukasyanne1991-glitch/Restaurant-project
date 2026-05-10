import joi from 'joi';

export const registerSchema = joi.object({
    username: joi.string().min(3).max(100).required(),
    email: joi.string().email().required(),
    password: joi.string().min(6).max(255).required(),
    role: joi.string().valid('user', 'owner').optional()
});

export const loginSchema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(6).required()
});

export const checkoutSchema = joi.object({
    restaurantName: joi.string().required(),
    price: joi.number().positive().required(),
    orderId: joi.number().integer().optional()
});