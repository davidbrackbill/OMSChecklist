import { mount } from "svelte";

import "./app.css";
import "./styles/tokens.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
