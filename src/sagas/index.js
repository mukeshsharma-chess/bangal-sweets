import { all, takeLatest } from "redux-saga/effects";
import { FAQS_DATA_REQUEST, ADD_NEW_FAQS_DATA_REQUEST, UPDATE_FAQS_DATA_REQUEST, DELETE_FAQS_DATA_REQUEST } from "@/redux/types/faqTypes";
import { USER_LOGIN_REQUEST, USER_REGISTRATION_REQUEST } from "@/redux/types/usersLoginTypes";
import { addNewFaqsSaga, deleteFaqsSaga, fetchAllFaqsSaga, updateFaqsSaga } from "./faqsSaga";
import { userLoginSaga, userRegistrationSaga } from "./userLoginSaga";

export default function* rootSaga() {
  yield all([
    takeLatest(FAQS_DATA_REQUEST, fetchAllFaqsSaga),
    takeLatest(ADD_NEW_FAQS_DATA_REQUEST, addNewFaqsSaga),
    takeLatest(UPDATE_FAQS_DATA_REQUEST, updateFaqsSaga),
    takeLatest(DELETE_FAQS_DATA_REQUEST, deleteFaqsSaga),
    takeLatest(USER_LOGIN_REQUEST, userLoginSaga),
    takeLatest(USER_REGISTRATION_REQUEST, userRegistrationSaga),
  ]);
}
