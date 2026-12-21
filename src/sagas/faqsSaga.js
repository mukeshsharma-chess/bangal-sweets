import { put } from "redux-saga/effects";
import fetchApi from "../../services/fetchApi";
import {
  ADD_NEW_FAQS_DATA_FAILED,
  ADD_NEW_FAQS_DATA_RESPONSE,
  DELETE_FAQS_DATA_FAILED,
  DELETE_FAQS_DATA_RESPONSE,
  FAQS_DATA_FAILED,
  FAQS_DATA_RESPONSE,
  UPDATE_FAQS_DATA_FAILED,
  UPDATE_FAQS_DATA_RESPONSE,
} from "@/redux/types/faqTypes";

const api = new fetchApi();

function* runFaqRequest({ payload, resolve, reject }, method, successType, failureType) {
  try {
    const response = yield api[method](payload);
    const { data, status } = response;
    if (status === 200) {
      yield put({ type: successType, payload: data });
      resolve?.(response);
    } else {
      yield put({ type: failureType, payload: data });
      resolve?.(response);
    }
  } catch (error) {
    yield put({ type: failureType, payload: error });
    reject?.(error);
  }
}

export function* fetchAllFaqsSaga(action) {
  yield* runFaqRequest(action, "GetAllFaqs", FAQS_DATA_RESPONSE, FAQS_DATA_FAILED);
}

export function* addNewFaqsSaga(action) {
  yield* runFaqRequest(action, "AddNewFaqs", ADD_NEW_FAQS_DATA_RESPONSE, ADD_NEW_FAQS_DATA_FAILED);
}

export function* updateFaqsSaga(action) {
  yield* runFaqRequest(action, "UpdeteFaqs", UPDATE_FAQS_DATA_RESPONSE, UPDATE_FAQS_DATA_FAILED);
}

export function* deleteFaqsSaga(action) {
  yield* runFaqRequest(action, "DeleteFaqs", DELETE_FAQS_DATA_RESPONSE, DELETE_FAQS_DATA_FAILED);
}
