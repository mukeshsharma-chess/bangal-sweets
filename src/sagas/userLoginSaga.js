import fetchApi from "../../services/fetchApi";
import { saveState } from "../../utils/localstorage";

const api = new fetchApi();

export function* userLoginSaga({ payload, resolve, reject }) {
  try {
    const response = yield api.CheckLogin(payload);
    if (response.status === 200) {
      saveState("token", response.token);
      saveState("user", response.user);
    }
    resolve?.(response);
  } catch (error) {
    reject?.(error);
  }
}

export function* userRegistrationSaga({ payload, resolve, reject }) {
  try {
    const response = yield api.Registration(payload);
    resolve?.(response);
  } catch (error) {
    reject?.(error);
  }
}
