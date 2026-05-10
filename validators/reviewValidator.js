import Joi from 'joi';

export const reviewSchema = Joi.object({
    rating: Joi.number().integer().min(1).max(5).required().messages({
        'number.min': 'The rating cannot be less than 1',
        'number.max': 'The rating cannot be higher than 5.'
    }),
    comment: Joi.string().min(10).max(1000).required().messages({
        'string.min': 'Review is too short (minimum 10 characters)',
        'string.empty': 'Write at least a few words about the restaurant'
    })
});