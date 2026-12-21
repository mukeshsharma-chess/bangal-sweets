//services/fechApi.js

import Api from '.';
import { endpoints } from './endpoints';

export default class fetchApi extends Api {

    storefrontRequest(url, method = "GET", data, token, options = {}) {
        const headers = {};
        if (data !== undefined) headers["Content-Type"] = "application/json";
        if (token) headers.Authorization = `Bearer ${token}`;
        return this.request(url, {
            method,
            headers,
            ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
            cache: method === "GET" ? "no-store" : undefined,
            ...options,
        });
    }

    GetBhavanaNavigation() {
        return this.request(
            `${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.storefront.navigation}`,
            { cache: "no-store" }
        );
    }
    // GetBhavanaNavigation() { return this.request(endpoints.Bhavana.storefront.navigation, { cache: "no-store" }); }
    GetAdminUser(token) { return this.storefrontRequest(endpoints.AdminLogin.profile, "GET", undefined, token); }
    GetAdminUsers(token) { return this.storefrontRequest(endpoints.AdminLogin.users, "GET", undefined, token); }
    GetAdminOrders(page = 1, limit = 25, status = "all", token) {
        const query = `?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}&status=${encodeURIComponent(status)}`;
        return this.storefrontRequest(`${endpoints.AdminLogin.orders}${query}`, "GET", undefined, token);
    }
    GetAdminRevenueReport(token) { return this.storefrontRequest(endpoints.AdminReports.revenue, "GET", undefined, token); }
    SendContactMessage(data) { return this.storefrontRequest(endpoints.Contact.submit, "POST", data); }
    // GetBhavanaProducts() { return this.request(endpoints.Bhavana.storefront.products, { cache: "no-store" }); }
    GetBhavanaProducts() {
        return this.request(
            `${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.storefront.products}`,
            { cache: "no-store" }
        );
    }
    GetBhavanaBanners(category) {
        const query = category ? `?category=${encodeURIComponent(category)}` : "";
        return this.request(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.storefront.banners}${query}`, { cache: "no-store" });
    }
    GetBhavanaProductReviews(slug, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.productReviews(slug), "GET", undefined, token); }
    SaveBhavanaProductReview(slug, data, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.productReviews(slug), "POST", data, token); }
    SendBhavanaOtp(data) { return this.storefrontRequest(endpoints.Bhavana.storefront.sendOtp, "POST", data); }
    VerifyBhavanaOtp(data) { return this.storefrontRequest(endpoints.Bhavana.storefront.verifyOtp, "POST", data); }
    GetBhavanaAccount(token, ordersPage = 1) { return this.storefrontRequest(`${endpoints.Bhavana.storefront.account}?ordersPage=${encodeURIComponent(ordersPage)}`, "GET", undefined, token); }
    UpdateBhavanaAccount(data, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.account, "PATCH", data, token); }
    GetBhavanaAddresses(token) { return this.storefrontRequest(endpoints.Bhavana.storefront.addresses, "GET", undefined, token); }
    SaveBhavanaAddress(data, token, id) { return this.storefrontRequest(id ? endpoints.Bhavana.storefront.address(id) : endpoints.Bhavana.storefront.addresses, id ? "PATCH" : "POST", data, token); }
    DeleteBhavanaAddress(id, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.address(id), "DELETE", undefined, token); }
    GetBhavanaDeliveryQuote(addressId, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.deliveryQuote(addressId), "GET", undefined, token); }
    GetBhavanaGeocode(latitude, longitude) { return this.request(endpoints.Bhavana.storefront.geocode(latitude, longitude), { cache: "no-store" }); }
    GetBhavanaOrder(id, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.order(id), "GET", undefined, token); }
    CreateBhavanaPaymentOrder(data, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.paymentOrder, "POST", data, token); }
    VerifyBhavanaPayment(data, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.paymentVerify, "POST", data, token); }
    ReportBhavanaPaymentFailure(data, token) { return this.storefrontRequest(endpoints.Bhavana.storefront.paymentFailure, "POST", data, token, { keepalive: true }); }

    GetBhavanaSweetCategories() { return this.request(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.sweetCategories}`); }
    GetBhavanaSweets() { return this.request(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.sweets}`); }
    GetBhavanaAdminBanners(category) {
        const query = category ? `?category=${encodeURIComponent(category)}` : "";
        return this.storefrontRequest(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.banners}${query}`, "GET");
    }
    SaveBhavanaBanner(data, token, id) {
        const url = `${endpoints.Bhavana.backendUrl}${id ? endpoints.Bhavana.admin.banner(id) : endpoints.Bhavana.admin.banners}`;
        return this.storefrontRequest(url, id ? "PUT" : "POST", data, token);
    }
    DeleteBhavanaBanner(id, token) { return this.storefrontRequest(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.banner(id)}`, "DELETE", undefined, token); }
    SaveBhavanaSweet(data, token, id) { return this.storefrontRequest(`${endpoints.Bhavana.backendUrl}${id ? endpoints.Bhavana.admin.sweet(id) : endpoints.Bhavana.admin.sweets}`, id ? "PUT" : "POST", data, token); }
    DeleteBhavanaSweet(id, token) { return this.storefrontRequest(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.sweet(id)}`, "DELETE", undefined, token); }
    GetBhavanaNamkeenCategories() { return this.request(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.namkeenCategories}`); }
    GetBhavanaNamkeen() { return this.request(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.namkeen}`); }
    SaveBhavanaNamkeen(data, token, id) { return this.storefrontRequest(`${endpoints.Bhavana.backendUrl}${id ? endpoints.Bhavana.admin.namkeenItem(id) : endpoints.Bhavana.admin.namkeen}`, id ? "PUT" : "POST", data, token); }
    DeleteBhavanaNamkeen(id, token) { return this.storefrontRequest(`${endpoints.Bhavana.backendUrl}${endpoints.Bhavana.admin.namkeenItem(id)}`, "DELETE", undefined, token); }
    UploadBhavanaImage(formData) { return this.request(endpoints.Bhavana.admin.upload, { method: "POST", body: formData }); }
    GetBhavanaAdminTestimonials() { return this.request(`${endpoints.Bhavana.admin.testimonials}?all=true`, { cache: "no-store" }); }
    SaveBhavanaAdminTestimonial(data, id) { return this.storefrontRequest(id ? endpoints.Bhavana.admin.testimonial(id) : endpoints.Bhavana.admin.testimonials, id ? "PUT" : "POST", data); }
    DeleteBhavanaAdminTestimonial(id) { return this.storefrontRequest(endpoints.Bhavana.admin.testimonial(id), "DELETE"); }

    AddNewPuja(data) {
        let url = this.buildUrl(endpoints.Pujas.puja, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    GetAllPuja(data) {
        let url = this.buildUrl(endpoints.Pujas.puja, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    GetAllWebPuja(data) {
        let url = this.buildUrl(endpoints.Web.puja, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    GetPujaDetails(data) {
        let url = this.buildUrl(endpoints.Pujas.puja, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    GetPujaBySlug(data) {
        let url = this.buildUrl(endpoints.Web.puja, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    UpdetePuja(data) {
        let url = this.buildUrl(endpoints.Pujas.puja, "full")
        if (data.id) {
            return this.fetchParams(url, "PUT", JSON.stringify(data), `/${data.id}`).then(response => response)
        }
    }

    DeletePuja(data) {
        let url = this.buildUrl(endpoints.Pujas.puja, "full")
        if (data.id) {
            return this.fetchParams(url, "DELETE", null, `/${data.id}`).then(response => response)
        }
    }

    AddNewChadhava(data) {
        let url = this.buildUrl(endpoints.Chadhava.chadhava, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    GetAllChadhava(data) {
        let url = this.buildUrl(endpoints.Chadhava.chadhava, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    GetAllWebChadhava(data) {
        let url = this.buildUrl(endpoints.Web.chadhava, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    GetChadhavaWebDetails(data) {
        let url = this.buildUrl(endpoints.Web.chadhava, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    GetChadhavaDetails(data) {
        let url = this.buildUrl(endpoints.Chadhava.chadhava, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    UpdeteChadhava(data) {
        let url = this.buildUrl(endpoints.Chadhava.chadhava, "full")
        if (data.id) {
            return this.fetchParams(url, "PUT", JSON.stringify(data), `/${data.id}`).then(response => response)
        }
    }

    DeleteChadhava(data) {
        let url = this.buildUrl(endpoints.Chadhava.chadhava, "full")
        if (data.id) {
            return this.fetchParams(url, "DELETE", null, `/${data.id}`).then(response => response)
        }
    }

    GetAllHome(data) {
        let url = this.buildUrl(endpoints.Home.home, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    
    AddNewCart(data) {
        let url = this.buildUrl(endpoints.Cart.cart, "full");
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response);
    }

    GetAllCart(data) {
        let url = this.buildUrl(endpoints.Cart.cart, "full");
        return this.fetch(url, "GET", null, data).then(response => response);
    }

    UpdateCart(data) {
        let url = this.buildUrl(endpoints.Cart.cart, "full");
        if (data.id) {
            return this.fetchParams(url, "PUT", JSON.stringify(data), `/${data.id}`).then(response => response);
        }
    }

    AddNewOffering(data) {
        let url = this.buildUrl(endpoints.Offerings.offering, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    GetAllOffering(data) {
        let url = this.buildUrl(endpoints.Offerings.offering, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    GetOfferingDetails(data) {
        let url = this.buildUrl(endpoints.Offerings.offering, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    UpdeteOffering(data) {
        let url = this.buildUrl(endpoints.Offerings.offering, "full")
        if (data.id) {
            return this.fetchParams(url, "PUT", JSON.stringify(data), `/${data.id}`).then(response => response)
        }
    }

    DeleteOffering(data) {
        let url = this.buildUrl(endpoints.Offerings.offering, "full")
        if (data.id) {
            return this.fetchParams(url, "DELETE", null, `/${data.id}`).then(response => response)
        }
    }

    AddNewFaqs(data) {
        let url = this.buildUrl(endpoints.Faqs.faq, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    GetAllFaqs(data) {
        let url = this.buildUrl(endpoints.Faqs.faq, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    GetFaqsDetails(data) {
        let url = this.buildUrl(endpoints.Faqs.faq, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    UpdeteFaqs(data) {
        let url = this.buildUrl(endpoints.Faqs.faq, "full")
        return this.fetchNormal(url, "PUT", JSON.stringify(data)).then(response => response)
    }

    DeleteFaqs(data) {
        let url = this.buildUrl(endpoints.Faqs.faq, "full")
        if (data.id) {
            return this.fetchParams(url, "DELETE", null, `/${data.id}`).then(response => response)
        }
    }


    GetAllPackage(data) {
        let url = this.buildUrl(endpoints.Packages.package, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    AddNewPackage(data) {
        let url = this.buildUrl(endpoints.Packages.package, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    GetPackageDetails(data) {
        let url = this.buildUrl(endpoints.Packages.package, "full")
        return this.fetchParams(url, "GET", null, `/${data}`).then(response => response)
    }

    UpdetePackage(data) {
        console.log("UpdetePackage", data);
        let url = this.buildUrl(endpoints.Packages.package, "full")
        return this.fetchNormal(url, "PUT", JSON.stringify(data), `/${data.id}`).then(response => response)
    }

    DeletePackage(data) {
        let url = this.buildUrl(endpoints.Packages.package, "full")
        if (data.id) {
            return this.fetchParams(url, "DELETE", null, `/${data.id}`).then(response => response)
        }
    }

    GetAllUserDetail(data) {
        let url = this.buildUrl(endpoints.UserDetail.userdetail, "full")
        return this.fetch(url, "GET", null, data).then(response => response)
    }

    AddNewUserDetail(data) {
        let url = this.buildUrl(endpoints.UserDetail.userdetail, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    PaymentOrder(data) {
        let url = this.buildUrl(endpoints.Payment.Order, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    PaymentVerify(data) {
        let url = this.buildUrl(endpoints.Payment.Verify, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }
    
    CheckLogin(data) {
        let url = this.buildUrl(endpoints.AdminLogin.adminLogin, "full")
        return this.fetchNormal(url, "POST", JSON.stringify(data)).then(response => response)
    }

    Registration(data) {
        return this.storefrontRequest(endpoints.AdminLogin.register, "POST", data).then((response) => response.json())
    }

    GetCartById(id) {
        let url = this.buildUrl(endpoints.Web.cart, "full")
        return this.fetchParams(url, "GET", null, `/${id}`).then(response => response)
    }


}
