import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';

dotenv.config();

const { DB_NAME, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD } = process.env;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
        ssl: {
            rejectUnauthorized: false
        }
    },
    define: {
        underscored: true
    }
});
console.log(sequelize)
try {
    await sequelize.authenticate();
    console.log('Connected to Aiven MySQL via Sequelize');
} catch (error) {
    console.error('Unable to connect to the database:', error);
}


async function fix() {
    try {
        console.log("🛠 Синхронизация базы данных...");
        await sequelize.sync({ force: true });
        console.log("База данных успешно обновлена! Все колонки (address, description и т.д.) добавлены.");
    } catch (err) {
        console.error(" Ошибка при обновлении:", err);
    } finally {
        process.exit();
    }
}

export default sequelize; fix;