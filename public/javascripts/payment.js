const payNow = async (name, price) => {
    try {
        const res = await fetch('/payment/create-checkout-session', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                restaurantName: name || 'Premium Listing',
                price: price || 10
            }),
        });
        const data = await res.json();

        if (data.url) {
            window.location.href = data.url;
        } else {
            console.error("The URL was not found on the responding server.", data);
        }
    } catch (error) {
        console.error("Request Error", error);
    }
};
