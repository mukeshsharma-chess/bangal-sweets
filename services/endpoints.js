//services/endpoints.js

const baseApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const backendUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/$/, "");


export const endpoints = {

    AdminReports: {
        revenue: "/api/admin/reports/revenue"
    },
    Contact: {
        submit: "/api/contact"
    },

    AdminLogin: {
        adminLogin: "/api/users/login",
        register: "/api/users/register",
        profile: "/api/users/me",
        users: "/api/users",
        orders: "/api/admin/orders"
    },

    
    Faqs: {
        faq: `${baseApiUrl}/faqs`,
    },

   

    Payment: {
        Order: `${baseApiUrl}/payment/order`,
        Verify: `${baseApiUrl}/payment/verify`,
    },

    Web: {
        puja:`${baseApiUrl}/web/pujas`,
        chadhava:`${baseApiUrl}/web/chadhavas`,
        cart:`${baseApiUrl}/web/cart`
    },

    Bhavana: {
        storefront: {
            navigation: `${backendUrl}/api/storefront/navigation`,
            products: `${backendUrl}/api/storefront/products`,
            productReviews: (slug) => `${backendUrl}/api/storefront/products/${encodeURIComponent(slug)}/reviews`,
            banners: `${backendUrl}/api/banners`,
            sendOtp: `${backendUrl}/api/storefront/auth/send-otp`,
            verifyOtp: `${backendUrl}/api/storefront/auth/verify-otp`,
            account: `${backendUrl}/api/storefront/account`,
            addresses: `${backendUrl}/api/storefront/addresses`,
            address: (id) => `${backendUrl}/api/storefront/addresses/${encodeURIComponent(id)}`,
            deliveryQuote: (addressId) => `${backendUrl}/api/storefront/delivery/quote?addressId=${encodeURIComponent(addressId)}`,
            geocode: (latitude, longitude) => `${backendUrl}/api/storefront/geocode?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}`,
            order: (id) => `${backendUrl}/api/storefront/orders/${encodeURIComponent(id)}`,
            paymentOrder: `${backendUrl}/api/storefront/payment/order`,
            paymentVerify: `${backendUrl}/api/storefront/payment/verify`,
            paymentFailure: `${backendUrl}/api/storefront/payment/failure`,
        },
        admin: {
            sweets: "/api/sweets",
            sweet: (id) => `/api/sweets/${encodeURIComponent(id)}`,
            sweetCategories: "/api/sweets/categories",
            namkeen: "/api/namkeen",
            namkeenItem: (id) => `/api/namkeen/${encodeURIComponent(id)}`,
            namkeenCategories: "/api/namkeen/categories",
            banners: "/api/banners/admin",
            banner: (id) => `/api/banners/${encodeURIComponent(id)}`,
            upload: "/api/uploads",
            testimonials: "/api/testimonials",
            testimonial: (id) => `/api/testimonials/${encodeURIComponent(id)}`,
        },
    },
}
