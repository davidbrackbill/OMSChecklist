import { mount } from "svelte";

import "@fontsource-variable/inter";
import "./styles/tokens.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
