import User from './userModel.js';
import Restaurant from './restaurantModel.js';
import Review from './reviewModel.js';
import Favorite from './favoriteModel.js';
import RestaurantImage from './ImageModel.js';
import MenuItem from './MenuItem.js';
import { Notification } from './notificationModel.js';
import { Message } from './messageModel.js';
import { Reservation } from './ReservationModel.js';
import { sequelize } from '../config/database.js';


// --- 1
User.hasMany(Restaurant, { foreignKey: 'owner_id', as: 'ownedRestaurants' });
Restaurant.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// --- 2
Restaurant.hasMany(Review, { foreignKey: 'restaurant_id', as: 'Reviews' });
Review.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// --- 3
User.hasMany(Review, { foreignKey: 'user_id' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// --- 4
User.hasMany(Favorite, { foreignKey: 'user_id' });
Favorite.belongsTo(User, { foreignKey: 'user_id' });
Restaurant.hasMany(Favorite, { foreignKey: 'restaurant_id' });
Favorite.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });


// --- 5
Restaurant.hasMany(RestaurantImage, { foreignKey: 'restaurant_id', as: 'images', onDelete: 'CASCADE' });

// --- 6
Restaurant.hasMany(MenuItem, { foreignKey: 'restaurant_id', as: 'menuItems', onDelete: 'CASCADE' });
MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurant_id' });


//----7
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id' });


// ---- 8
User.hasMany(Message, { foreignKey: 'sender_id', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'receiver_id', as: 'receivedMessages' });


Message.belongsTo(User, {
    foreignKey: 'sender_id',
    as: 'sender'
});
Message.belongsTo(User, {
    foreignKey: 'receiver_id',
    as: 'receiver'
});


//----9
User.hasMany(Reservation, { foreignKey: 'user_id', as: 'reservations' });
Reservation.belongsTo(User, { foreignKey: 'user_id', as: 'user' });


Restaurant.hasMany(Reservation, { foreignKey: 'restaurant_id', as: 'reservations' });
Reservation.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });



// ---10.
export {
    User,
    Restaurant,
    Review,
    Favorite,
    RestaurantImage,
    MenuItem,
    Notification,
    Message,
    Reservation,
    sequelize
};


