import { faker } from '@faker-js/faker';
import { sequelize } from './config/database.js';
import { Restaurant, User, MenuItem } from './models/indexModel.js';

const restaurantData = {
    "Armenian": {
        names: ["Caucasus Tavern", "Lavash", "Sherep", "Gayane's", "Old Yerevan", "Pandok Yerevan", "Tsirani"],
        dishes: ["Khorovats", "Dolma", "Kyufta", "Harissa", "Spas", "Zhingyalov Hats", "Ishkhan Fish", "Basturma", "Aveluk Salad"],
        drinks: ["Tan", "Homemade Wine", "Ararat Brandy", "Jermuk Water", "Armenian Coffee"],
        tag: "kebab,grill"
    },
    "Italian": {
        names: ["Mamma Mia", "Pizza Di Roma", "Pomodoro", "Gusto", "Felicita", "Venice"],
        dishes: ["Pizza Margherita", "Pasta Carbonara", "Lasagna", "Risotto", "Tiramisu", "Four Cheese Pizza", "Fettuccine"],
        drinks: ["Limoncello", "Aperol Spritz", "Cappuccino", "Espresso", "Italian Wine"],
        tag: "pizza,pasta"
    },
    "Georgian": {
        names: ["Genatsvale", "Khachapuri & Wine", "Tbiliso", "Caucasian Tavern", "Dedo"],
        dishes: ["Khinkali", "Adjarian Khachapuri", "Satsivi", "Ojakhuri", "Pkhali", "Chakhokhbili"],
        drinks: ["Kindzmarauli", "Borjomi", "Tarkhun", "Saperavi", "Chacha"],
        tag: "khinkali,georgian"
    },
    "Asian": {
        names: ["Samurai", "Tokyo", "Lotus", "Wok Way", "Kyoto", "Asia Gourmet"],
        dishes: ["Sushi Set", "Ramen", "Tom Yum", "Philadelphia Rolls", "California Rolls", "Tempura"],
        drinks: ["Sake", "Green Tea", "Bubble Tea", "Asian Lemonade", "Japanese Beer"],
        tag: "sushi,ramen"
    },
    "European": {
        names: ["Bernard", "Charles", "Europe", "Metropol", "Grand Residence"],
        dishes: ["Ribeye Steak", "Caesar Salad", "Greek Salad", "Cream Soup", "Schnitzel", "Ratatouille"],
        drinks: ["Champagne", "Red Wine", "White Wine", "Tea Selection", "Fresh Juice"],
        tag: "steak,dinner"
    },
    "Burgers": {
        names: ["Burger House", "Meat & Fire", "Black Star Burger", "Griller", "Burger Station"],
        dishes: ["Cheeseburger", "Double Burger", "French Fries", "Onion Rings", "Bacon Burger", "Chicken Wings"],
        drinks: ["Coca-Cola", "Classic Lemonade", "Beer", "Milkshake"],
        tag: "burger,fastfood"
    },
    "Seafood": {
        names: ["Ocean", "Fish House", "Seaside", "Poseidon", "Aquarium"],
        dishes: ["Fried Shrimp", "Mussels in Wine", "Salmon Steak", "Grilled Squid", "Seafood Salad"],
        drinks: ["White Wine", "Iced Tea", "Lemon Water", "Light Cocktail"],
        tag: "seafood,fish"
    }
};

const armenianCities = [
    { name: "Yerevan", lat: 40.1792, lng: 44.5134 },
    { name: "Gyumri", lat: 40.7821, lng: 43.8461 },
    { name: "Vanadzor", lat: 40.8146, lng: 44.4839 },
    { name: "Dilijan", lat: 40.7411, lng: 44.8608 },
    { name: "Tsaghkadzor", lat: 40.5332, lng: 44.7078 },
    { name: "Etchmiadzin", lat: 40.1717, lng: 44.2920 },
    { name: "Hrazdan", lat: 40.4975, lng: 44.7663 },
    { name: "Sevan", lat: 40.5546, lng: 44.9507 },
    { name: "Jermuk", lat: 39.8413, lng: 45.6708 }
];

async function seed() {
    try {
        await sequelize.authenticate();
        await sequelize.sync({ force: true });
        console.log("Database synced (English mode).");

        const admin = await User.create({
            username: faker.internet.username(),
            email: faker.internet.email(),
            password: "password123",
            role: "admin"
        });

        const cuisines = Object.keys(restaurantData);

        for (let i = 1; i <= 100; i++) {
            const cuisineType = faker.helpers.arrayElement(cuisines);
            const info = restaurantData[cuisineType];
            const cityData = faker.helpers.arrayElement(armenianCities);

            const restaurant = await Restaurant.create({
                name: faker.helpers.arrayElement(info.names) + " " + i,
                description: faker.lorem.paragraph(1),
                cuisineType: cuisineType,
                address: `${faker.location.street()}, ${faker.location.buildingNumber()}, ${cityData.name}`,
                latitude: parseFloat((cityData.lat + (Math.random() * 0.02 - 0.01)).toFixed(6)),
                longitude: parseFloat((cityData.lng + (Math.random() * 0.02 - 0.01)).toFixed(6)),
                rating: faker.number.float({ min: 3.5, max: 5.0, multipleOf: 0.1 }),
                priceRange: faker.helpers.arrayElement(['$', '$$', '$$$', '$$$$']),
                phone: faker.helpers.fromRegExp(/\+374(91|99|77|55)\d{6}/),
                image: `https://loremflickr.com/600/400/${info.tag}?lock=${i}`,
                ownerId: admin.id,
                city: cityData.name
            });

            const allItems = [...info.dishes, ...info.drinks];
            const menuToCreate = allItems.map((itemName, index) => {
                const isDrink = info.drinks.includes(itemName);
                return {
                    name: itemName,
                    price: isDrink ? faker.number.int({ min: 500, max: 3000 }) : faker.number.int({ min: 2000, max: 15000 }),
                    restaurant_id: restaurant.id,
                    image: `https://loremflickr.com{isDrink ? 'drink,bottle' : 'food,plate'}?lock=${i}${index}`
                };
            });

            await MenuItem.bulkCreate(menuToCreate);
        }

        console.log(" Seed finished successfully!");
        process.exit(0);
    } catch (err) {
        console.error(" Error:", err.message);
        process.exit(1);
    }
}

seed();
