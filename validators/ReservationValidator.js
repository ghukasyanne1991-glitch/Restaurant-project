import joi from 'joi';

const ReservationSchema = joi.object({
    restaurantId: joi.number().required(),
    guestsCount: joi.number().min(1).max(20).required(),
    comment: joi.string().allow('').max(500),
    reservationDate: joi.date().greater('now').required()
        .messages({
            'date.greater': 'Cannot be booked for past time',
            'date.base': 'Incorrect date format'
        })
});

export const validateReservation = (req, res, next) => {
    const { error, value } = ReservationSchema.validate(req.body);
    if (error) {
        return res.status(400).send(error.details[0].message);
    }
    req.body = value;
    next();
};