import joi from 'joi';

export const createRestaurantSchema = joi.object({
    name: joi.string().min(3).max(255).required(),
    description: joi.string().allow('', null),
    cuisineType: joi.string().max(100),
    city: joi.string().required(),
    address: joi.string().required(),
    latitude: joi.number().min(-90).max(90).required(),
    longitude: joi.number().min(-180).max(180).required(),
    priceRange: joi.string().valid('$','$$','$$$','$$$$'),
    phone: joi.string().max(20).allow('', null),
    image: joi.string().allow('', null)
});

export const searchSchema = joi.object({
    name: joi.string().allow(''),
    city: joi.string().allow(''),
    category: joi.string().allow(''),
    price: joi.string().valid('', '$', '$$', '$$$', '$$$$'),
    min_rating: joi.number().min(0).max(5).default(0),
    page: joi.number().integer().min(1).optional(),
    limit: joi.number().integer().min(1).max(100).optional()
});

export const nearbySchema = joi.object({
    latitude: joi.number().min(-90).max(90).required(),
    longitude: joi.number().min(-180).max(180).required(),
    radius: joi.number().min(1).max(100).default(20),
    cuisineType: joi.string().allow('')
});