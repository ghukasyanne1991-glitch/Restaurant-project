import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

class Favorite extends Model {}

Favorite.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'user_id',
        references: {
            model: 'users',
            key: 'id'
        }
    },
    restaurantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'restaurant_id',
        references: {
            model: 'restaurants',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Favorite',
    tableName: 'favorites',
    underscored: true,
    timestamps: true
});

export default Favorite;