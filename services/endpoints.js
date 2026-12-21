//services/endpoints.js

const baseApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;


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

    Pujas: {
        puja:`${baseApiUrl}/pujas`
    },
    
    Chadhava: {
        chadhava: `${baseApiUrl}/chadhava`,
    },

    Home: {
        home: `${baseApiUrl}/home`,
    },

    Offerings: {
        offering: `${baseApiUrl}/offerings`,
    },

    Faqs: {
        faq: `${baseApiUrl}/faqs`,
    },

    Packages: {
        package: `${baseApiUrl}/packages`,
    },

    UserDetail: {
        userdetail: `${baseApiUrl}/user_details`,
    },

    Cart: {
        cart: `${baseApiUrl}/cart`,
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
        backendUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/$/, ""),
        storefront: {
            navigation: "/api/storefront/navigation",
            products: "/api/storefront/products",
            productReviews: (slug) => `/api/storefront/products/${encodeURIComponent(slug)}/reviews`,
        banners: "/api/banners",
            sendOtp: "/api/storefront/auth/send-otp",
            verifyOtp: "/api/storefront/auth/verify-otp",
            account: "/api/storefront/account",
            addresses: "/api/storefront/addresses",
            address: (id) => `/api/storefront/addresses/${encodeURIComponent(id)}`,
            deliveryQuote: (addressId) => `/api/storefront/delivery/quote?addressId=${encodeURIComponent(addressId)}`,
            geocode: (latitude, longitude) => `/api/storefront/geocode?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}`,
            order: (id) => `/api/storefront/orders/${encodeURIComponent(id)}`,
            paymentOrder: "/api/storefront/payment/order",
            paymentVerify: "/api/storefront/payment/verify",
            paymentFailure: "/api/storefront/payment/failure",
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
