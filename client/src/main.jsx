import React from "react";

import ReactDOM from "react-dom/client";

import { Provider } from "react-redux";

import store from "./redux/store";

import { fetchCart } from "./redux/cartSlice";

import { loadUser } from "./redux/authSlice";

import App from "./App";

import "./index.css";

// Restore user session and load customer cart
const restoreSession = async () => {
  if (localStorage.getItem("token")) {

    const result = await store.dispatch(loadUser());

    // Check whether authentication restoration succeeded
    if (loadUser.fulfilled.match(result)) {

      const user = store.getState().auth.user;

      // Load cart only for customers
      if (user?.role === "customer") {
        store.dispatch(fetchCart());
      }

    }

  } else {
    store.dispatch({
      type: "auth/logout"
    });
  }
};

restoreSession();

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>

    <Provider store={store}>

      <App />

    </Provider>

  </React.StrictMode>
);